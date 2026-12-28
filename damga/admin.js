// Yönetim panelinin adresleri. Yalnızca yöneticiler; kendi şifresini belirlemiş ve e-postasını bağlamış olmalıdır.
import { accountAction, addNotice, erasePost } from './moderation.js';

const DAY = 864e5;
const PAGE = 30;
const FILTERS = { hepsi: '1', askida: 'u.suspended_until > :now', uyarili: 'u.warned > 0', postasiz: 'u.email IS NULL', yonetici: 'u.admin = 1' };
const DONE = { uyar: 'Uyardı', aski: 'Askıya aldı', 'aski-kaldir': 'Askıyı kaldırdı', sil: 'Hesabı sildi', yonetici: 'Yönetici yaptı', 'yonetici-kaldir': 'Yöneticiliği kaldırdı' };
/** "berk@ornek.com" → "b***@ornek.com": panelde adresin tamamı gösterilmez. */
export const maskEmail = (e) => e && e.replace(/^(.)[^@]*/, '$1***');

export function adminRoutes({ db, q, fail, text, limit, checkPassword, announce, sendPush, setup, publicOnly, postSelect, shapePost, shapeUser, photoDir, fold, sessionDays }) {
  const boss = (me) => {
    if (!me.admin) fail(404, 'Bulunamadı.');
    if (setup(me).length) fail(403, 'Yönetim için önce şifreni değiştir ve e-postanı bağla.');
  };
  const confirm = async (me, password) => {
    limit(`yonetim|${me.id}`, 10, 15 * 60e3, 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar dene.');
    if (typeof password !== 'string' || !(await checkPassword(password.slice(0, 200), me.password))) fail(403, 'Şifren yanlış.');
  };
  const log = (me, action, target = '', detail = '') => q('INSERT INTO admin_log (admin, action, target, detail, created_at) VALUES (?, ?, ?, ?, ?)').run(me.username, action, target, detail, Date.now());
  const one = (sql, ...args) => q(sql).get(...args).n;
  // Oturum her gün uzatılır; son görülme günü buradan bulunur.
  const SEEN = `(SELECT MAX(expires_at) FROM sessions s WHERE s.user_id = u.id) - ${sessionDays * DAY}`;
  const USER = `SELECT u.id, u.username, u.name, u.avatar, u.email, u.verified_at AS verifiedAt, u.created_at AS createdAt, u.warned, u.suspended_until AS suspendedUntil, u.admin, u.official, u.private,
    ${SEEN} AS seenAt, (SELECT COUNT(*) FROM posts WHERE user_id = u.id) AS posts FROM users u`;
  const shape = (u) => ({ ...shapeUser(u), id: u.id, email: maskEmail(u.email), verified: !!u.verifiedAt, createdAt: u.createdAt, seenAt: u.seenAt, posts: u.posts, warned: u.warned,
    suspendedUntil: u.suspendedUntil > Date.now() ? u.suspendedUntil : null, admin: !!u.admin, official: !!u.official, private: !!u.private });
  const find = (name) => q(`${USER} WHERE u.username = ?`).get(name) ?? fail(404, 'Böyle bir kullanıcı yok.');

  return { log, routes: [
    ['GET', '/api/admin', ({ me }) => {
      boss(me);
      const now = Date.now(); const today = Math.floor((now + 3 * 36e5) / DAY) * DAY - 3 * 36e5; // Türkiye saatiyle gün başı
      const count = (table, col) => ({ total: one(`SELECT COUNT(*) AS n FROM ${table}`), today: one(`SELECT COUNT(*) AS n FROM ${table} WHERE ${col} >= ?`, today) });
      const perDay = (table, col) => Array.from({ length: 14 }, (_, i) => one(`SELECT COUNT(*) AS n FROM ${table} WHERE ${col} >= ? AND ${col} < ?`, today - (13 - i) * DAY, today - (12 - i) * DAY));
      return { users: count('users', 'created_at'), posts: count('posts', 'rank'), comments: count('comments', 'created_at'),
        active: one('SELECT COUNT(DISTINCT user_id) AS n FROM sessions WHERE expires_at > ?', now + (sessionDays - 7) * DAY),
        reports: one('SELECT COUNT(*) AS n FROM (SELECT 1 FROM reports GROUP BY kind, target_id)'), suspended: one('SELECT COUNT(*) AS n FROM users WHERE suspended_until > ?', now),
        problems: one('SELECT COUNT(*) AS n FROM problems'), noEmail: one('SELECT COUNT(*) AS n FROM users WHERE email IS NULL'), days: { from: today - 13 * DAY, users: perDay('users', 'created_at'), posts: perDay('posts', 'rank') } };
    }],
    ['GET', '/api/admin/users', ({ me, query }) => {
      boss(me);
      const chosen = query.get('filter') ?? 'hepsi';
      const filter = Object.hasOwn(FILTERS, chosen) ? FILTERS[chosen] : fail(400, 'Böyle bir süzgeç yok.');
      const term = fold((query.get('q') ?? '').trim().replace(/^@/, '').slice(0, 60)); const mail = term.includes('@');
      // E-posta yalnızca tam yazılırsa bulunur: panel adres toplamaya yaramasın.
      const rows = q(`${USER} WHERE u.id < :before AND :now > 0 AND (${filter}) AND (:term = '' OR ${mail ? 'u.email = :term' : "instr(sade(u.username || ' ' || u.name), :term) > 0"}) ORDER BY u.id DESC LIMIT ${PAGE + 1}`)
        .all({ before: Number(query.get('before')) || Number.MAX_SAFE_INTEGER, term: mail ? (query.get('q') ?? '').trim().toLowerCase() : term, now: Date.now() });
      return { users: rows.slice(0, PAGE).map(shape), more: rows.length > PAGE };
    }],
    ['GET', '/api/admin/users/:name', ({ me, params }) => {
      boss(me);
      const u = find(params.name);
      return { ...shape(u), comments: one('SELECT COUNT(*) AS n FROM comments WHERE user_id = ?', u.id), followers: one('SELECT COUNT(*) AS n FROM follows WHERE followed_id = ?', u.id), following: one('SELECT COUNT(*) AS n FROM follows WHERE follower_id = ?', u.id),
        reports: one("SELECT COUNT(*) AS n FROM reports r WHERE (kind = 'user' AND target_id = :id) OR (kind = 'post' AND target_id IN (SELECT id FROM posts WHERE user_id = :id)) OR (kind = 'comment' AND target_id IN (SELECT id FROM comments WHERE user_id = :id)) OR (kind = 'tip' AND target_id IN (SELECT id FROM tips WHERE user_id = :id))", { id: u.id }),
        log: q('SELECT admin, action, detail, created_at AS createdAt FROM admin_log WHERE target = ? ORDER BY id DESC LIMIT 10').all(`@${u.username}`) };
    }],
    ['POST', '/api/admin/users/:name', async ({ me, params, body }) => {
      boss(me);
      const u = find(params.name); const { action } = body;
      if (!Object.hasOwn(DONE, action)) fail(400, 'Bir işlem seç.');
      const reason = text(body.reason, 200, 'Neden');
      if (u.id === me.id) fail(400, 'Kendi hesabına işlem yapamazsın.');
      if (action.startsWith('yonetici')) {
        if (!me.official) fail(403, 'Yöneticileri yalnızca resmi hesap belirler.');
        if (u.official) fail(403, 'Resmi hesabın yöneticiliği değiştirilemez.');
        await confirm(me, body.password);
      } else if (u.admin) fail(403, 'Yönetici hesabına bu işlem yapılamaz.');
      if (action === 'aski' && ![1, 7, 30].includes(body.days)) fail(400, 'Süre seç.');
      if (action === 'sil') await confirm(me, body.password);
      announce(accountAction(db, photoDir, u.id, action, { days: body.days, reason }));
      log(me, DONE[action], `@${u.username}`, [action === 'aski' && `${body.days} gün`, reason].filter(Boolean).join(', '));
      return {};
    }],
    // Son damgalar. Gizli hesapların paylaşımları şikâyet edilmedikçe burada görünmez.
    ['GET', '/api/admin/posts', ({ me, query }) => {
      boss(me);
      const rows = q(`${postSelect} WHERE p.rank < COALESCE((SELECT rank FROM posts WHERE id = :before), 9e15) AND ${publicOnly} AND u.private = 0 ORDER BY p.rank DESC LIMIT 25`).all({ me: me.id, before: Number(query.get('before')) || 0 });
      return { posts: rows.slice(0, 24).map(shapePost), more: rows.length > 24 };
    }],
    ['DELETE', '/api/admin/posts/:id', ({ me, params, body }) => {
      boss(me);
      const p = q('SELECT p.id, p.user_id, u.username, u.admin, u.private FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?').get(params.id);
      if (!p || (p.private && !p.admin)) fail(404, 'Bu damga bulunamadı.');
      if (p.admin && p.user_id !== me.id && !me.official) fail(403, 'Yönetici hesabına bu işlem yapılamaz.');
      const reason = text(body.reason, 200, 'Neden');
      announce(erasePost(db, photoDir, p, reason));
      log(me, 'Damga sildi', `@${p.username}`, reason);
      return {};
    }],
    // Duyuru herkesin Bildirimler sayfasına düşer; istenirse telefonlara da gider.
    ['POST', '/api/admin/announce', async ({ me, body }) => {
      boss(me);
      if (!me.official) fail(403, 'Duyuruyu yalnızca resmi hesap gönderir.');
      const title = text(body.title, 60, 'Başlık'); const message = text(body.body, 400, 'Duyuru');
      if (title.length < 3 || message.length < 3) fail(400, 'Başlığı ve duyuruyu yaz.');
      await confirm(me, body.password);
      limit(`duyuru|${me.id}`, 3, DAY, 'Günde en fazla 3 duyuru gönderebilirsin.');
      const { changes } = q("INSERT INTO notices (user_id, title, body, url, created_at) SELECT id, ?, ?, NULL, ? FROM users WHERE id <> ?").run(title, message, Date.now(), me.id);
      log(me, 'Duyuru gönderdi', '', title);
      if (body.push === true) {
        const ids = q('SELECT DISTINCT user_id AS id FROM push_devices WHERE user_id <> ?').all(me.id).map((r) => r.id);
        const step = () => { if (!db.isOpen) return; for (const id of ids.splice(0, 20)) sendPush(id, { title, body: message.slice(0, 140), url: '/bildirimler' }); if (ids.length) setTimeout(step, 1000).unref(); };
        step();
      }
      return { sent: Number(changes) };
    }],
    ['GET', '/api/admin/problems', ({ me }) => {
      boss(me);
      return q('SELECT p.id, p.body, p.device, p.created_at AS createdAt, p.place_key AS placeKey, p.place_name AS placeName, pl.id AS placeId, u.username, u.name, u.avatar, u.official FROM problems p JOIN users u ON u.id = p.user_id LEFT JOIN places pl ON pl.key = p.place_key ORDER BY p.id LIMIT 100').all()
        .map((p) => ({ id: p.id, body: p.body, device: p.device, createdAt: p.createdAt, place: p.placeKey && { id: p.placeId ?? p.placeKey, name: p.placeName }, user: shapeUser(p) }));
    }],
    // Kapatılan bildirim silinir; yanıt yazıldıysa kişinin Bildirimler sayfasına düşer.
    ['POST', '/api/admin/problems/:id', ({ me, params, body }) => {
      boss(me);
      const p = q('SELECT p.user_id AS userId, p.body, u.username FROM problems p JOIN users u ON u.id = p.user_id WHERE p.id = ?').get(params.id) ?? fail(404, 'Bu bildirim zaten kapatılmış.');
      const reply = text(body.reply, 400, 'Yanıt');
      q('DELETE FROM problems WHERE id = ?').run(params.id);
      if (reply) announce([addNotice(db, p.userId, 'Bildirdiğin sorun hakkında', reply)]);
      log(me, reply ? 'Sorun bildirimini yanıtladı' : 'Sorun bildirimini kapattı', `@${p.username}`, p.body.slice(0, 80));
      return {};
    }],
    ['GET', '/api/admin/log', ({ me, query }) => {
      boss(me);
      const rows = q('SELECT id, admin, action, target, detail, created_at AS createdAt FROM admin_log WHERE id < ? ORDER BY id DESC LIMIT 51').all(Number(query.get('before')) || Number.MAX_SAFE_INTEGER);
      return { rows: rows.slice(0, 50), more: rows.length > 50 };
    }],
  ], boss };
}
