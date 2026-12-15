import { Router } from 'express';
import { signToken, requireRole } from '../auth.js';
import { config } from '../config.js';
import { sendLoginCode } from '../sms.js';
import { HttpError, normalizePhone, randomCode, randomDigits, requireString, sha256 } from '../util.js';
import { publicBusiness } from './business.js';

export function customerRouter(db) {
  const r = Router();
  const auth = requireRole('customer');

  const getCustomer = (id) => {
    const c = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
    if (!c) throw new HttpError(401, 'Müşteri bulunamadı.');
    return c;
  };

  const uniqueCardCode = () => {
    let code;
    do code = randomCode(8);
    while (db.prepare('SELECT 1 FROM customers WHERE card_code = ?').get(code));
    return code;
  };

  const view = (c) => ({ name: c.name, phone: c.phone, code: c.card_code });

  r.post('/otp', async (req, res) => {
    const phone = normalizePhone(req.body?.phone);
    if (!phone) throw new HttpError(400, 'Geçerli bir cep telefonu numarası girin (5XX XXX XX XX).');
    const now = Date.now();
    const existing = db.prepare('SELECT * FROM otp_codes WHERE phone = ?').get(phone);
    if (existing && now - existing.sent_at < config.otpResendMs) {
      throw new HttpError(429, 'Yeni kod istemeden önce biraz bekleyin.');
    }
    const code = randomDigits(6);
    db.prepare(
      `INSERT INTO otp_codes (phone, code_hash, expires_at, attempts, sent_at) VALUES (?, ?, ?, 0, ?)
       ON CONFLICT (phone) DO UPDATE SET code_hash = excluded.code_hash,
         expires_at = excluded.expires_at, attempts = 0, sent_at = excluded.sent_at`,
    ).run(phone, sha256(`${phone}:${code}`), now + config.otpTtlMs, now);
    const { devCode } = await sendLoginCode(phone, code);
    res.json({ phone, ...(devCode ? { devCode } : {}) });
  });

  r.post('/verify', (req, res) => {
    const phone = normalizePhone(req.body?.phone);
    const code = String(req.body?.code || '').trim();
    const otp = phone && db.prepare('SELECT * FROM otp_codes WHERE phone = ?').get(phone);
    if (!otp || otp.expires_at < Date.now() || otp.attempts >= config.otpMaxAttempts) {
      throw new HttpError(400, 'Kodun süresi doldu, yeni kod isteyin.');
    }
    if (sha256(`${phone}:${code}`) !== otp.code_hash) {
      db.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE phone = ?').run(phone);
      throw new HttpError(400, 'Kod hatalı.');
    }
    db.prepare('DELETE FROM otp_codes WHERE phone = ?').run(phone);
    let customer = db.prepare('SELECT * FROM customers WHERE phone = ?').get(phone);
    if (!customer) {
      const { lastInsertRowid } = db
        .prepare('INSERT INTO customers (phone, card_code) VALUES (?, ?)')
        .run(phone, uniqueCardCode());
      customer = getCustomer(lastInsertRowid);
    }
    res.json({ token: signToken('customer', customer.id), customer: view(customer) });
  });

  r.get('/me', auth, (req, res) => {
    res.json({ customer: view(getCustomer(req.userId)) });
  });

  r.patch('/me', auth, (req, res) => {
    const name = requireString(req.body?.name, 'İsim', { max: 60 });
    db.prepare('UPDATE customers SET name = ? WHERE id = ?').run(name, req.userId);
    res.json({ customer: view(getCustomer(req.userId)) });
  });

  // Issues a new card code, e.g. if a screenshot of the old QR was shared.
  r.post('/me/rotate-code', auth, (req, res) => {
    db.prepare('UPDATE customers SET card_code = ? WHERE id = ?').run(uniqueCardCode(), req.userId);
    res.json({ customer: view(getCustomer(req.userId)) });
  });

  r.get('/cards', auth, (req, res) => {
    const rows = db
      .prepare(
        `SELECT c.stamps, c.rewards_redeemed, c.updated_at, b.* FROM cards c
         JOIN businesses b ON b.id = c.business_id
         WHERE c.customer_id = ? ORDER BY c.updated_at DESC`,
      )
      .all(req.userId);
    res.json({
      cards: rows.map((row) => ({
        business: publicBusiness(row),
        stamps: row.stamps,
        rewardsRedeemed: row.rewards_redeemed,
        rewardsAvailable: Math.floor(row.stamps / row.stamps_required),
        updatedAt: row.updated_at,
      })),
    });
  });

  return r;
}
