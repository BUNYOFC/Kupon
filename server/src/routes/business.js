import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { signToken, requireRole } from '../auth.js';
import { tx } from '../db.js';
import { HttpError, requireInt, requireString, slugify, randomCode } from '../util.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function publicBusiness(b) {
  return {
    id: b.id,
    name: b.name,
    slug: b.slug,
    stampsRequired: b.stamps_required,
    rewardText: b.reward_text,
    color: b.color,
  };
}

function maskPhone(phone) {
  return phone.slice(0, 6) + ' *** ** ' + phone.slice(-2);
}

function cardView(card, business) {
  return {
    stamps: card.stamps,
    rewardsRedeemed: card.rewards_redeemed,
    rewardsAvailable: Math.floor(card.stamps / business.stamps_required),
    updatedAt: card.updated_at,
  };
}

export function businessRouter(db) {
  const r = Router();
  const auth = requireRole('business');

  const getBusiness = (id) => {
    const b = db.prepare('SELECT * FROM businesses WHERE id = ?').get(id);
    if (!b) throw new HttpError(401, 'İşletme bulunamadı.');
    return b;
  };

  const findCustomerByCode = (code) => {
    const clean = typeof code === 'string' ? code.trim().toUpperCase() : '';
    const customer = clean && db.prepare('SELECT * FROM customers WHERE card_code = ?').get(clean);
    if (!customer) throw new HttpError(404, 'Bu koda ait müşteri bulunamadı.');
    return customer;
  };

  r.post('/register', (req, res) => {
    const name = requireString(req.body?.name, 'İşletme adı', { max: 80 });
    const email = requireString(req.body?.email, 'E-posta', { max: 120 }).toLowerCase();
    const password = req.body?.password;
    if (!EMAIL_RE.test(email)) throw new HttpError(400, 'E-posta geçersiz.');
    if (typeof password !== 'string' || password.length < 8) {
      throw new HttpError(400, 'Şifre en az 8 karakter olmalı.');
    }
    if (db.prepare('SELECT 1 FROM businesses WHERE email = ?').get(email)) {
      throw new HttpError(409, 'Bu e-posta ile zaten bir işletme kayıtlı.');
    }
    let slug = slugify(name);
    while (db.prepare('SELECT 1 FROM businesses WHERE slug = ?').get(slug)) {
      slug = `${slugify(name)}-${randomCode(4).toLowerCase()}`;
    }
    const hash = bcrypt.hashSync(password, 10);
    const { lastInsertRowid } = db
      .prepare('INSERT INTO businesses (name, slug, email, password_hash) VALUES (?, ?, ?, ?)')
      .run(name, slug, email, hash);
    const business = getBusiness(lastInsertRowid);
    res.status(201).json({ token: signToken('business', business.id), business: publicBusiness(business) });
  });

  r.post('/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const b = db.prepare('SELECT * FROM businesses WHERE email = ?').get(email);
    if (!b || !bcrypt.compareSync(password, b.password_hash)) {
      throw new HttpError(401, 'E-posta veya şifre hatalı.');
    }
    res.json({ token: signToken('business', b.id), business: publicBusiness(b) });
  });

  r.get('/me', auth, (req, res) => {
    res.json({ business: publicBusiness(getBusiness(req.userId)) });
  });

  r.patch('/me', auth, (req, res) => {
    const b = getBusiness(req.userId);
    const body = req.body || {};
    const name = body.name !== undefined ? requireString(body.name, 'İşletme adı', { max: 80 }) : b.name;
    const stampsRequired =
      body.stampsRequired !== undefined
        ? requireInt(body.stampsRequired, 'Gereken damga sayısı', { min: 2, max: 30 })
        : b.stamps_required;
    const rewardText =
      body.rewardText !== undefined ? requireString(body.rewardText, 'Ödül metni', { max: 120 }) : b.reward_text;
    const color = body.color !== undefined ? String(body.color) : b.color;
    if (!COLOR_RE.test(color)) throw new HttpError(400, 'Renk #RRGGBB biçiminde olmalı.');
    db.prepare(
      'UPDATE businesses SET name = ?, stamps_required = ?, reward_text = ?, color = ? WHERE id = ?',
    ).run(name, stampsRequired, rewardText, color, b.id);
    res.json({ business: publicBusiness(getBusiness(b.id)) });
  });

  // Shows a customer's card at this business before stamping (does not create one).
  r.get('/customers/:code', auth, (req, res) => {
    const b = getBusiness(req.userId);
    const customer = findCustomerByCode(req.params.code);
    const card = db
      .prepare('SELECT * FROM cards WHERE business_id = ? AND customer_id = ?')
      .get(b.id, customer.id) || { stamps: 0, rewards_redeemed: 0, updated_at: null };
    res.json({
      customer: { name: customer.name, phone: maskPhone(customer.phone), code: customer.card_code },
      card: cardView(card, b),
    });
  });

  r.post('/stamp', auth, (req, res) => {
    const b = getBusiness(req.userId);
    const customer = findCustomerByCode(req.body?.code);
    const count = requireInt(req.body?.count ?? 1, 'Damga sayısı', { min: 1, max: 20 });
    const card = tx(db, () => {
      db.prepare(
        `INSERT INTO cards (business_id, customer_id, stamps) VALUES (?, ?, ?)
         ON CONFLICT (business_id, customer_id)
         DO UPDATE SET stamps = stamps + excluded.stamps, updated_at = datetime('now')`,
      ).run(b.id, customer.id, count);
      const c = db.prepare('SELECT * FROM cards WHERE business_id = ? AND customer_id = ?').get(b.id, customer.id);
      db.prepare("INSERT INTO card_events (card_id, type, amount) VALUES (?, 'stamp', ?)").run(c.id, count);
      return c;
    });
    res.json({ card: cardView(card, b) });
  });

  r.post('/redeem', auth, (req, res) => {
    const b = getBusiness(req.userId);
    const customer = findCustomerByCode(req.body?.code);
    const card = tx(db, () => {
      const c = db.prepare('SELECT * FROM cards WHERE business_id = ? AND customer_id = ?').get(b.id, customer.id);
      if (!c || c.stamps < b.stamps_required) {
        throw new HttpError(409, 'Kartta kullanılabilir ödül yok.');
      }
      db.prepare(
        `UPDATE cards SET stamps = stamps - ?, rewards_redeemed = rewards_redeemed + 1,
         updated_at = datetime('now') WHERE id = ?`,
      ).run(b.stamps_required, c.id);
      db.prepare("INSERT INTO card_events (card_id, type, amount) VALUES (?, 'redeem', ?)").run(
        c.id,
        b.stamps_required,
      );
      return db.prepare('SELECT * FROM cards WHERE id = ?').get(c.id);
    });
    res.json({ card: cardView(card, b) });
  });

  r.get('/customers', auth, (req, res) => {
    const b = getBusiness(req.userId);
    const rows = db
      .prepare(
        `SELECT c.*, cu.name, cu.phone, cu.card_code FROM cards c
         JOIN customers cu ON cu.id = c.customer_id
         WHERE c.business_id = ? ORDER BY c.updated_at DESC LIMIT 200`,
      )
      .all(b.id);
    res.json({
      customers: rows.map((row) => ({
        name: row.name,
        phone: maskPhone(row.phone),
        code: row.card_code,
        card: cardView(row, b),
      })),
    });
  });

  r.get('/stats', auth, (req, res) => {
    const b = getBusiness(req.userId);
    const totals = db
      .prepare(
        `SELECT
           COUNT(DISTINCT c.id) AS customers,
           COALESCE(SUM(CASE WHEN e.type = 'stamp' THEN e.amount END), 0) AS stamps,
           COALESCE(SUM(CASE WHEN e.type = 'redeem' THEN 1 END), 0) AS redeems,
           COALESCE(SUM(CASE WHEN e.type = 'stamp' AND e.created_at >= date('now') THEN e.amount END), 0) AS stampsToday
         FROM cards c LEFT JOIN card_events e ON e.card_id = c.id
         WHERE c.business_id = ?`,
      )
      .get(b.id);
    res.json({ stats: { ...totals } });
  });

  return r;
}
