import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { recognize } from './places.js';
import { mailerFromEnv } from './mail.js';
import { createPush, validSubscription } from './push.js';
import { tale, addStories } from './stories.js';
import { texts } from './wiki-stories.js';
import { landmarks } from './landmarks.js';
import { known } from './known.js';
import { routes as tours, progress, completed } from './routes.js';
import { recap, recapYears } from './public/recap.js';

const scrypt = promisify(scryptCb);
const PUBLIC = path.join(import.meta.dirname, 'public');
const SESSION_DAYS = 60;
const PAGE = 12;
const BODY_LIMIT = 6 * 1024 * 1024;

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };
const sha = (s) => createHash('sha256').update(s).digest('hex');

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, password TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '', avatar TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS places (
  id INTEGER PRIMARY KEY, key TEXT NOT NULL UNIQUE, name TEXT NOT NULL, district TEXT, city TEXT,
  kind TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  place_id INTEGER NOT NULL REFERENCES places, photo TEXT NOT NULL, note TEXT NOT NULL,
  taken_at INTEGER NOT NULL, tz TEXT NOT NULL, hour INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS posts_user ON posts(user_id, id);
CREATE INDEX IF NOT EXISTS posts_place ON posts(place_id, id);
CREATE TABLE IF NOT EXISTS likes (
  post_id INTEGER NOT NULL REFERENCES posts ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, PRIMARY KEY (post_id, user_id));
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY, post_id INTEGER NOT NULL REFERENCES posts ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, body TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS comments_post ON comments(post_id, id);
`;

// Sürüm 2: sosyal özellikler. Var olan veritabanlarına da uygulanır.
const SOCIAL = `
ALTER TABLE users ADD COLUMN name TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN seen_at INTEGER NOT NULL DEFAULT 0;
CREATE TABLE follows (
  follower_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  followed_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at INTEGER NOT NULL, PRIMARY KEY (follower_id, followed_id));
CREATE INDEX follows_followed ON follows(followed_id);
CREATE TABLE blocks (
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  blocked_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, PRIMARY KEY (user_id, blocked_id));
CREATE INDEX blocks_blocked ON blocks(blocked_id);
CREATE TABLE saves (
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  post_id INTEGER NOT NULL REFERENCES posts ON DELETE CASCADE, PRIMARY KEY (user_id, post_id));
CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  actor_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, kind TEXT NOT NULL,
  post_id INTEGER REFERENCES posts ON DELETE CASCADE, comment_id INTEGER REFERENCES comments ON DELETE CASCADE,
  created_at INTEGER NOT NULL);
CREATE INDEX notifications_user ON notifications(user_id, id);
CREATE TABLE reports (
  id INTEGER PRIMARY KEY, reporter_id INTEGER REFERENCES users ON DELETE SET NULL,
  kind TEXT NOT NULL, target_id INTEGER NOT NULL, reason TEXT NOT NULL, created_at INTEGER NOT NULL,
  UNIQUE (reporter_id, kind, target_id));
PRAGMA user_version = 2;
`;
const MARKS = 'ALTER TABLE places ADD COLUMN mark TEXT; PRAGMA user_version = 3;';
// Sürüm 4: e-posta, şifre sıfırlama, anlık bildirim, yanıtlar, yorum beğenisi, birlikte gidilenler
const TOGETHER = `
ALTER TABLE users ADD COLUMN email TEXT;
ALTER TABLE users ADD COLUMN terms_at INTEGER;
ALTER TABLE posts ADD COLUMN edited_at INTEGER;
ALTER TABLE comments ADD COLUMN parent_id INTEGER REFERENCES comments ON DELETE CASCADE;
CREATE INDEX comments_parent ON comments(parent_id);
CREATE INDEX users_email ON users(email);
CREATE TABLE comment_likes (
  comment_id INTEGER NOT NULL REFERENCES comments ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, PRIMARY KEY (comment_id, user_id));
CREATE TABLE post_people (
  post_id INTEGER NOT NULL REFERENCES posts ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, PRIMARY KEY (post_id, user_id));
CREATE TABLE resets (
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE push_devices (
  endpoint TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, p256dh TEXT NOT NULL, auth TEXT NOT NULL);
CREATE INDEX push_devices_user ON push_devices(user_id);
PRAGMA user_version = 4;
`;
const REASONS = ['spam', 'taciz', 'uygunsuz', 'gizlilik', 'diger'];

async function hashPassword(pw) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await scrypt(pw, salt, 32)).toString('hex')}`;
}
async function checkPassword(pw, stored) {
  const [salt, hash] = stored.split(':').map((h) => Buffer.from(h, 'hex'));
  return timingSafeEqual(await scrypt(pw, salt, 32), hash);
}

function text(value, max, label) {
  if (value == null) return '';
  if (typeof value !== 'string') fail(400, `${label} metin olmalı.`);
  const s = value.trim();
  if (s.length > max) fail(400, `${label} en fazla ${max} karakter olabilir.`);
  return s;
}

function readEmail(value) {
  const s = text(value, 200, 'E-posta').toLowerCase();
  return /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(s) ? s : fail(400, 'Geçerli bir e-posta adresi yaz.');
}
function readPassword(value) {
  return typeof value === 'string' && value.length >= 8 && value.length <= 200 ? value : fail(400, 'Şifre en az 8 karakter olmalı.');
}
const mentions = (s) => new Set([...s.toLowerCase().matchAll(/@([a-z0-9_.]*[a-z0-9_])/g)].map((m) => m[1]));

function readPoint(b) {
  const { lat, lng, accuracy } = b;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    fail(400, 'Konum bilgisi eksik ya da hatalı.');
  }
  return { lat, lng, accuracy: Number.isFinite(accuracy) ? Math.max(0, accuracy) : 0 };
}

function readTimeZone(tz) {
  try { return new Intl.DateTimeFormat('tr', { timeZone: tz }).resolvedOptions().timeZone; } catch { return 'UTC'; }
}

addStories(texts);

export function createApp({ dataDir, recognizer = recognize, mailer = mailerFromEnv(), publicUrl = process.env.PUBLIC_URL, pusher }) {
  const photoDir = path.join(dataDir, 'photos');
  fs.mkdirSync(photoDir, { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, 'damga.db'));
  db.exec(SCHEMA);
  if (db.prepare('PRAGMA user_version').get().user_version < 2) db.exec(`BEGIN; ${SOCIAL} COMMIT;`);
  if (db.prepare('PRAGMA user_version').get().user_version < 3) db.exec(`BEGIN; ${MARKS} COMMIT;`);
  if (db.prepare('PRAGMA user_version').get().user_version < 4) db.exec(`BEGIN; ${TOGETHER} COMMIT;`);
  const push = pusher ?? createPush(path.join(dataDir, 'push-key.json'), publicUrl ?? 'https://damga.invalid');
  db.function('kucuk', { deterministic: true }, (v) => String(v ?? '').toLocaleLowerCase('tr'));
  const statements = new Map();
  const q = (sql) => {
    if (!statements.has(sql)) statements.set(sql, db.prepare(sql));
    return statements.get(sql);
  };
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('DELETE FROM resets WHERE expires_at < ?').run(Date.now());
  const attempts = new Map(); // başarısız giriş denemeleri
  const writes = new Map();   // kullanıcı başına dakikalık yazma sayısı
  setInterval(() => writes.clear(), 60e3).unref();

  /** İki yönlü engel: engelleyen de engellenen de karşı tarafı görmez. */
  const visible = (col) => `NOT EXISTS (SELECT 1 FROM blocks b WHERE
    (b.user_id = :me AND b.blocked_id = ${col}) OR (b.user_id = ${col} AND b.blocked_id = :me))`;

  const POST_SELECT = `SELECT p.id, p.photo, p.note, p.taken_at AS takenAt, p.tz, p.user_id AS userId, u.username, u.name, u.avatar,
      pl.id AS placeId, pl.key AS placeKey, pl.name AS placeName, pl.district, pl.city, pl.kind, pl.mark,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments,
      p.edited_at AS editedAt, (SELECT json_group_array(json_object('username', w.username, 'name', w.name, 'avatar', w.avatar))
        FROM post_people pp JOIN users w ON w.id = pp.user_id WHERE pp.post_id = p.id AND ${visible('w.id')}) AS people,
      EXISTS (SELECT 1 FROM likes WHERE post_id = p.id AND user_id = :me) AS liked,
      EXISTS (SELECT 1 FROM saves WHERE post_id = p.id AND user_id = :me) AS saved
    FROM posts p JOIN users u ON u.id = p.user_id JOIN places pl ON pl.id = p.place_id`;
  const shapeUser = (u) => ({ username: u.username, name: u.name, avatar: u.avatar && `/photos/${u.avatar}` });
  const shapeMe = (u) => ({ ...shapeUser(u), bio: u.bio, email: u.email });
  const shapePost = (r) => ({
    id: r.id, photo: `/photos/${r.photo}`, note: r.note, takenAt: r.takenAt, tz: r.tz,
    user: shapeUser(r),
    place: { id: r.placeId, name: r.placeName, district: r.district, city: r.city, kind: r.kind, mark: r.mark, ...tale(r.placeKey) },
    likes: r.likes, comments: r.comments, liked: !!r.liked, saved: !!r.saved, edited: !!r.editedAt, people: JSON.parse(r.people).map(shapeUser),
  });
  const ownerOf = (postId) => q('SELECT user_id FROM posts WHERE id = ?').get(postId).user_id;
  const getPost = (id, me) => {
    const r = q(`${POST_SELECT} WHERE p.id = :id AND ${visible('p.user_id')}`).get({ me: me.id, id });
    return r ? shapePost(r) : fail(404, 'Bu damga bulunamadı.');
  };
  const getUser = (name, me) => q(`SELECT * FROM users u WHERE username = :name AND ${visible('u.id')}`).get({ name, me: me.id })
    ?? fail(404, 'Böyle bir kullanıcı yok.');
  function notify(userId, actorId, kind, postId = null, commentId = null) {
    if (userId === actorId) return;
    q('INSERT INTO notifications (user_id, actor_id, kind, post_id, comment_id, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(userId, actorId, kind, postId, commentId, Date.now());
    pushTo(userId, actorId, kind, postId, commentId);
  }
  const SAY = { like: 'fotoğrafını beğendi', follow: 'seni takip etmeye başladı', invite: 'davetinle katıldı', comment: 'yorum yaptı', reply: 'yorumuna yanıt verdi',
    mention: 'senden bahsetti', clike: 'yorumunu beğendi', with: 'seni bir damgaya etiketledi' };
  function pushTo(userId, actorId, kind, postId, commentId) {
    const devices = q('SELECT * FROM push_devices WHERE user_id = ?').all(userId);
    if (!devices.length) return;
    const { username } = q('SELECT username FROM users WHERE id = ?').get(actorId);
    const body = commentId && kind !== 'clike' ? q('SELECT body FROM comments WHERE id = ?').get(commentId).body : '';
    const message = { title: `${username} ${SAY[kind]}`, body: body.slice(0, 140), url: postId ? `/d/${postId}` : `/u/${username}` };
    for (const d of devices) {
      push.send(d, message).then((ok) => { if (!ok && db.isOpen) q('DELETE FROM push_devices WHERE endpoint = ?').run(d.endpoint); })
        .catch((e) => console.warn('Bildirim gönderilemedi:', e.message));
    }
  }
  /** Metinde adı geçenlere haber verir; `told` içindekiler zaten haberdardır. */
  function notifyMentions(names, me, told, postId, commentId = null) {
    for (const name of [...names].slice(0, 5)) {
      const u = q(`SELECT id FROM users u WHERE username = :name AND ${visible('u.id')}`).get({ name, me: me.id });
      if (u && !told.has(u.id)) notify(u.id, me.id, 'mention', postId, commentId);
    }
  }
  /** Birlikte gidilenler: yalnızca takipleştiğin (tek yönlü de olur) kişiler eklenebilir. */
  function readPeople(value, me) {
    if (!Array.isArray(value) || value.length > 10) fail(400, 'En fazla 10 kişi ekleyebilirsin.');
    return [...new Set(value)].map((name) => q(`SELECT u.id FROM users u WHERE u.username = :name AND u.id <> :me AND ${visible('u.id')} AND EXISTS
      (SELECT 1 FROM follows WHERE (follower_id = :me AND followed_id = u.id) OR (follower_id = u.id AND followed_id = :me))`)
      .get({ name: String(name), me: me.id })?.id ?? fail(400, 'Yalnızca takipleştiğin kişileri ekleyebilirsin.'));
  }
  function setPeople(postId, me, ids) {
    const old = q('SELECT user_id AS id FROM post_people WHERE post_id = ?').all(postId).map((r) => r.id);
    for (const id of old) if (!ids.includes(id)) dropPerson(postId, id);
    for (const id of ids) if (!old.includes(id)) { q('INSERT INTO post_people VALUES (?, ?)').run(postId, id); notify(id, me.id, 'with', postId); }
  }
  function dropPerson(postId, userId) {
    q('DELETE FROM post_people WHERE post_id = ? AND user_id = ?').run(postId, userId);
    q("DELETE FROM notifications WHERE kind = 'with' AND post_id = ? AND user_id = ?").run(postId, userId);
  }
  const unnotify = (actorId, kind, col, id) => q(`DELETE FROM notifications WHERE actor_id = ? AND kind = ? AND ${col} = ?`).run(actorId, kind, id);
  const LIST_USER = `SELECT u.username, u.name, u.avatar, u.bio,
    EXISTS (SELECT 1 FROM follows WHERE follower_id = :me AND followed_id = u.id) AS following FROM users u`;
  const shapeListed = (u) => ({ ...shapeUser(u), bio: u.bio, following: !!u.following });

  function startSession(ctx, userId) {
    const token = randomBytes(32).toString('base64url');
    q('INSERT INTO sessions VALUES (?, ?, ?)').run(sha(token), userId, Date.now() + SESSION_DAYS * 864e5);
    setCookie(ctx, token, SESSION_DAYS * 86400);
  }
  function setCookie({ req, res }, value, maxAge) {
    const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    res.setHeader('Set-Cookie', `sid=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`);
  }
  const tokenOf = (req) => /(?:^|;\s*)sid=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1];
  function currentUser(req) {
    const token = tokenOf(req);
    return token && q(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token = ? AND s.expires_at > ?`).get(sha(token), Date.now());
  }

  function badges(userId) {
    const s = q(`SELECT COUNT(*) AS posts, COUNT(DISTINCT p.place_id) AS places, COUNT(DISTINCT pl.city) AS cities,
        COUNT(DISTINCT CASE WHEN pl.kind = 'landmark' THEN pl.id END) AS landmarks,
        COALESCE(SUM(p.hour >= 22 OR p.hour < 4), 0) AS night, COALESCE(SUM(p.hour BETWEEN 4 AND 6), 0) AS dawn
      FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.user_id = ?`).get(userId);
    const list = [
      ['İlk damga', 'İlk fotoğrafını paylaş', s.posts, 1],
      ['Kâşif', '5 farklı mekan', s.places, 5],
      ['Simge avcısı', '10 ünlü yer', s.landmarks, 10],
      ['Şehirlerarası', '3 farklı il', s.cities, 3],
      ['Gece kuşu', '22.00–04.00 arası bir damga', s.night, 1],
      ['Gün doğumu', '04.00–07.00 arası bir damga', s.dawn, 1],
    ].map(([name, hint, have, need]) => ({ name, hint, have: Math.min(have, need), need, earned: have >= need }));
    return { stats: { posts: s.posts, places: s.places, cities: s.cities }, badges: list };
  }

  async function resolvePlace(b) {
    const point = readPoint(b);
    const { candidates, area } = await recognizer(point);
    if (b.placeKey === 'area') {
      if (!area?.city) fail(422, 'İlçe bilgisi bulunamadı. Başka bir seçenek dene.');
      const name = [area.district, area.city].filter(Boolean).join(', ');
      return { key: `area:${name}`, name, ...area, kind: 'area' };
    }
    if (b.placeKey === 'custom') {
      const name = text(b.placeName, 60, 'Mekan adı');
      if (name.length < 2) fail(400, 'Mekanın adını yaz.');
      const where = [area?.district, area?.city].filter(Boolean).join(', ');
      return { key: `custom:${where}:${name.toLocaleLowerCase('tr')}`, name, district: area?.district, city: area?.city, kind: 'custom' };
    }
    const c = candidates.find((x) => x.key === b.placeKey);
    if (!c) fail(422, 'Seçilen mekan bulunduğun konumla eşleşmiyor.');
    return { ...c, kind: c.landmark ? 'landmark' : 'osm' };
  }

  /** data:image/jpeg metnini dosyaya yazar, dosya adını döndürür. */
  async function savePhoto(data) {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(typeof data === 'string' ? data : '');
    const photo = m && Buffer.from(m[1], 'base64');
    if (!photo || photo.length < 100 || photo.readUIntBE(0, 3) !== 0xffd8ff) fail(400, 'Fotoğraf okunamadı. Tekrar dene.');
    const file = `${randomBytes(16).toString('hex')}.jpg`;
    await fs.promises.writeFile(path.join(photoDir, file), photo);
    return file;
  }
  /** Kullanıcının her yere ilk gidişi. */
  const visitsOf = (userId) => new Map(q(`SELECT pl.key, MIN(p.taken_at) AS at, p.tz FROM posts p JOIN places pl ON pl.id = p.place_id
    WHERE p.user_id = ? GROUP BY pl.id`).all(userId).map((r) => [r.key, r]));
  const recapRows = (me) => q(`SELECT p.id, p.taken_at, p.tz, pl.id AS placeId, pl.name, pl.city, pl.kind, pl.mark,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes
    FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.user_id = ?`).all(me.id)
    .map((r) => ({ id: r.id, takenAt: r.taken_at, tz: r.tz, likes: r.likes, place: { id: r.placeId, name: r.name, city: r.city, kind: r.kind, mark: r.mark } }));
  const removePhoto = (name) => fs.promises.rm(path.join(photoDir, name), { force: true });

  const routes = [
    ['POST', '/api/register', async (ctx) => {
      const username = text(ctx.body.username, 40, 'Kullanıcı adı').toLowerCase();
      const { password } = ctx.body;
      if (!/^[a-z0-9_.]{3,20}$/.test(username)) {
        fail(400, 'Kullanıcı adı 3–20 karakter olmalı; harf (a–z), rakam, nokta ve alt çizgi kullanılabilir.');
      }
      const email = readEmail(ctx.body.email);
      readPassword(password);
      if (ctx.body.terms !== true) fail(400, 'Devam etmek için kullanım koşullarını kabul etmelisin.');
      const hash = await hashPassword(password);
      const r = q('INSERT INTO users (username, password, email, terms_at, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING')
        .run(username, hash, email, Date.now(), Date.now());
      if (!r.changes) fail(409, 'Bu kullanıcı adı alınmış.');
      const id = Number(r.lastInsertRowid);
      // Davetle gelen kişi ile davet eden birbirini takip eder.
      const host = typeof ctx.body.invitedBy === 'string' && q('SELECT id FROM users WHERE username = ?').get(ctx.body.invitedBy);
      if (host && host.id !== id) {
        for (const [a, b] of [[id, host.id], [host.id, id]]) q('INSERT INTO follows VALUES (?, ?, ?) ON CONFLICT DO NOTHING').run(a, b, Date.now());
        notify(host.id, id, 'invite');
      }
      startSession(ctx, id);
      return { username, name: '', bio: '', avatar: null, email };
    }, true],
    // Şifremi unuttum: hesabın var olup olmadığı yanıttan anlaşılmaz.
    ['POST', '/api/forgot', ({ body }) => {
      if (!mailer) fail(503, 'E-posta gönderimi henüz ayarlanmadı.');
      const who = text(body.who, 200, 'Kullanıcı adı ya da e-posta').toLowerCase().replace(/^@/, '') || fail(400, 'Kullanıcı adını ya da e-postanı yaz.');
      const now = Date.now();
      const id = `sifre|${who}`;
      if (attempts.size > 10000) attempts.clear();
      let a = attempts.get(id);
      if (!a || a.until < now) attempts.set(id, a = { count: 0, until: now + 60 * 60e3 });
      if (++a.count > 3) fail(429, 'Çok fazla istek gönderildi. Bir saat sonra tekrar dene.');
      const users = q('SELECT id, username, email FROM users WHERE email IS NOT NULL AND (username = ?1 OR email = ?1) LIMIT 5').all(who);
      for (const u of users) {
        const token = randomBytes(32).toString('base64url');
        q('DELETE FROM resets WHERE user_id = ?').run(u.id);
        q('INSERT INTO resets VALUES (?, ?, ?)').run(sha(token), u.id, now + 60 * 60e3);
        mailer({ to: u.email, subject: 'Damga şifreni yenile',
          text: `Merhaba ${u.username},\n\nYeni şifre belirlemek için bu bağlantıyı aç:\n${publicUrl}/sifre/${token}\n\nBağlantı bir saat geçerlidir ve bir kez kullanılabilir. Bu isteği sen yapmadıysan bu e-postayı yok say, şifren değişmez.\n\nDamga` })
          .catch((e) => console.error(e.message));
      }
      return {};
    }, true],
    ['POST', '/api/reset', async (ctx) => {
      const password = readPassword(ctx.body.password);
      const token = sha(String(ctx.body.token ?? ''));
      const find = () => q('SELECT u.* FROM resets r JOIN users u ON u.id = r.user_id WHERE r.token = ? AND r.expires_at > ?').get(token, Date.now())
        ?? fail(410, 'Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Yeni bir bağlantı iste.');
      find();
      const hash = await hashPassword(password);
      const user = find(); // bağlantı bu sırada kullanılmış olabilir
      q('DELETE FROM resets WHERE user_id = ?').run(user.id);
      q('UPDATE users SET password = ? WHERE id = ?').run(hash, user.id);
      q('DELETE FROM sessions WHERE user_id = ?').run(user.id); // eski şifreyle açılmış oturumlar kapanır
      startSession(ctx, user.id);
      return shapeMe(user);
    }, true],
    ['POST', '/api/login', async (ctx) => {
      const username = text(ctx.body.username, 40, 'Kullanıcı adı').toLowerCase();
      const password = typeof ctx.body.password === 'string' ? ctx.body.password.slice(0, 200) : '';
      const now = Date.now();
      const id = `${ctx.req.socket.remoteAddress}|${username}`;
      if (attempts.size > 10000) attempts.clear();
      let a = attempts.get(id);
      if (!a || a.until < now) attempts.set(id, a = { count: 0, until: now + 15 * 60e3 });
      if (a.count >= 10) fail(429, 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar dene.');
      a.count++;
      const user = q('SELECT * FROM users WHERE username = ?').get(username);
      if (!user || !(await checkPassword(password, user.password))) fail(401, 'Kullanıcı adı ya da şifre yanlış.');
      attempts.delete(id);
      startSession(ctx, user.id);
      return shapeMe(user);
    }, true],
    // Davet sayfası giriş yapmadan açılır; yalnızca ad döner.
    ['GET', '/api/invite/:name', ({ params }) => q('SELECT username, name FROM users WHERE username = ?').get(params.name)
      ?? fail(404, 'Bu davet bağlantısı geçersiz.'), true],
    ['POST', '/api/logout', (ctx) => {
      q('DELETE FROM sessions WHERE token = ?').run(sha(tokenOf(ctx.req)));
      setCookie(ctx, '', 0);
      return {};
    }],
    ['GET', '/api/me', ({ me }) => shapeMe(me)],
    ['GET', '/api/push', () => ({ key: push.publicKey })],
    ['PUT', '/api/push', ({ me, body }) => {
      if (!validSubscription(body)) fail(400, 'Bu tarayıcının bildirim servisi desteklenmiyor.');
      q('INSERT INTO push_devices VALUES (?, ?, ?, ?) ON CONFLICT (endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth')
        .run(body.endpoint, me.id, body.keys.p256dh, body.keys.auth);
      q('DELETE FROM push_devices WHERE user_id = ?1 AND rowid NOT IN (SELECT rowid FROM push_devices WHERE user_id = ?1 ORDER BY rowid DESC LIMIT 10)').run(me.id);
      return {};
    }],
    ['DELETE', '/api/push', ({ me, body }) => { q('DELETE FROM push_devices WHERE endpoint = ? AND user_id = ?').run(String(body.endpoint), me.id); return {}; }],
    ['PATCH', '/api/me', async ({ me, body }) => {
      // E-posta hesabı geri almaya yarar; bu yüzden değiştirmek şifre ister.
      if ('email' in body && body.email !== me.email) {
        const email = readEmail(body.email);
        if (typeof body.password !== 'string' || !(await checkPassword(body.password.slice(0, 200), me.password))) fail(403, 'Şifre yanlış.');
        q('UPDATE users SET email = ? WHERE id = ?').run(email, me.id);
        q('DELETE FROM resets WHERE user_id = ?').run(me.id);
      }
      if ('name' in body) q('UPDATE users SET name = ? WHERE id = ?').run(text(body.name, 40, 'Ad'), me.id);
      if ('bio' in body) q('UPDATE users SET bio = ? WHERE id = ?').run(text(body.bio, 160, 'Hakkında'), me.id);
      if ('avatar' in body) {
        const file = await savePhoto(body.avatar);
        const old = q('SELECT avatar FROM users WHERE id = ?').get(me.id).avatar;
        q('UPDATE users SET avatar = ? WHERE id = ?').run(file, me.id);
        if (old && !q('SELECT 1 FROM posts WHERE photo = ?').get(old)) await removePhoto(old);
      }
      return shapeMe(q('SELECT * FROM users WHERE id = ?').get(me.id));
    }],
    ['DELETE', '/api/me', async (ctx) => {
      const { me, body } = ctx;
      if (typeof body.password !== 'string' || !(await checkPassword(body.password.slice(0, 200), me.password))) fail(403, 'Şifre yanlış.');
      const files = q('SELECT photo FROM posts WHERE user_id = ?').all(me.id).map((p) => p.photo);
      q('DELETE FROM users WHERE id = ?').run(me.id);
      await Promise.all([...files, me.avatar].filter(Boolean).map(removePhoto));
      setCookie(ctx, '', 0);
      return {};
    }],
    ['GET', '/api/me/blocked', ({ me }) => q(`SELECT u.username, u.name, u.avatar FROM blocks b JOIN users u ON u.id = b.blocked_id
      WHERE b.user_id = ? ORDER BY u.username`).all(me.id).map(shapeUser)],

    ['GET', '/api/notifications', ({ me }) => {
      const rows = q(`SELECT n.id, n.kind, n.created_at AS createdAt, n.post_id AS postId, u.username, u.name, u.avatar,
          p.photo, c.body, n.created_at > :seen AS fresh,
          EXISTS (SELECT 1 FROM follows WHERE follower_id = :me AND followed_id = u.id) AS following
        FROM notifications n JOIN users u ON u.id = n.actor_id LEFT JOIN posts p ON p.id = n.post_id
        LEFT JOIN comments c ON c.id = n.comment_id
        WHERE n.user_id = :me AND ${visible('n.actor_id')} ORDER BY n.id DESC LIMIT 60`).all({ me: me.id, seen: me.seen_at });
      return rows.map((r) => ({ id: r.id, kind: r.kind, createdAt: r.createdAt, postId: r.postId, body: r.body, fresh: !!r.fresh,
        photo: r.photo && `/photos/${r.photo}`, user: { ...shapeUser(r), following: !!r.following } }));
    }],
    ['GET', '/api/notifications/count', ({ me }) => q(`SELECT COUNT(*) AS count FROM notifications n
      WHERE n.user_id = :me AND n.created_at > :seen AND ${visible('n.actor_id')}`).get({ me: me.id, seen: me.seen_at })],
    ['POST', '/api/notifications/seen', ({ me }) => { q('UPDATE users SET seen_at = ? WHERE id = ?').run(Date.now(), me.id); return {}; }],

    ['POST', '/api/nearby', ({ body }) => recognizer(readPoint(body))],
    ['POST', '/api/posts', async ({ me, body }) => {
      const note = text(body.note, 300, 'Not');
      const people = readPeople(body.people ?? [], me);
      const place = await resolvePlace(body);
      // Çekim saati cihazdan gelir; son bir saat dışındaysa sunucu saati kullanılır.
      const now = Date.now();
      const takenAt = Number.isInteger(body.takenAt) && body.takenAt <= now && body.takenAt > now - 3600e3 ? body.takenAt : now;
      const tz = readTimeZone(body.tz);
      const hour = Number(new Intl.DateTimeFormat('en', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(takenAt));
      const file = await savePhoto(body.photo);
      try {
        q('INSERT INTO places (key, name, district, city, kind, mark) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING')
          .run(place.key, place.name, place.district ?? null, place.city ?? null, place.kind, place.mark ?? null);
        const { id: placeId } = q('SELECT id FROM places WHERE key = ?').get(place.key);
        const first = place.kind !== 'area' && !q('SELECT 1 FROM posts WHERE place_id = ?').get(placeId);
        const had = new Set(completed(visitsOf(me.id)).map((t) => t.slug));
        const r = q('INSERT INTO posts (user_id, place_id, photo, note, taken_at, tz, hour) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .run(me.id, placeId, file, note, takenAt, tz, hour);
        setPeople(r.lastInsertRowid, me, people);
        notifyMentions(mentions(note), me, new Set(people), r.lastInsertRowid);
        return { ...getPost(r.lastInsertRowid, me), first, completed: completed(visitsOf(me.id)).filter((t) => !had.has(t.slug)) };
      } catch (e) { await removePhoto(file); throw e; }
    }],
    ['GET', '/api/posts', ({ me, query }) => {
      const where = ['p.id < :before', visible('p.user_id')];
      const args = { me: me.id, before: Number(query.get('before')) || Number.MAX_SAFE_INTEGER };
      if (query.has('user')) { where.push('u.username = :user'); args.user = query.get('user'); }
      if (query.has('place')) { where.push('p.place_id = :place'); args.place = Number(query.get('place')) || 0; }
      if (query.get('feed') === 'following') {
        where.push('(p.user_id = :me OR p.user_id IN (SELECT followed_id FROM follows WHERE follower_id = :me))');
      }
      if (query.has('saved')) where.push('EXISTS (SELECT 1 FROM saves WHERE post_id = p.id AND user_id = :me)');
      const rows = q(`${POST_SELECT} WHERE ${where.join(' AND ')} ORDER BY p.id DESC LIMIT ${PAGE + 1}`).all(args);
      return { posts: rows.slice(0, PAGE).map(shapePost), more: rows.length > PAGE };
    }],
    // Önceki yıllarda bugün: gün, damganın basıldığı yerin saatine göre karşılaştırılır.
    ['GET', '/api/memories', ({ me, query }) => {
      const day = (t, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(t); // YYYY-AA-GG
      const today = day(Date.now(), readTimeZone(query.get('tz') ?? 'UTC'));
      return q('SELECT id, taken_at, tz FROM posts WHERE user_id = ? AND taken_at < ? ORDER BY taken_at DESC').all(me.id, Date.now() - 300 * 864e5)
        .map((p) => ({ id: p.id, day: day(p.taken_at, p.tz) }))
        .filter((p) => p.day.slice(5) === today.slice(5)).slice(0, 10)
        .map((p) => ({ years: today.slice(0, 4) - p.day.slice(0, 4), post: getPost(p.id, me) }));
    }],
    ['GET', '/api/recap', ({ me }) => recapYears(recapRows(me))],
    ['GET', '/api/recap/:id', ({ me, params }) => {
      const { bestId, ...r } = recap(recapRows(me), params.id) ?? fail(404, 'Bu yıl hiç damga basmamışsın.');
      return { ...r, best: getPost(bestId, me) };
    }],
    ['GET', '/api/posts/:id', ({ me, params }) => getPost(params.id, me)],
    ['PATCH', '/api/posts/:id', ({ me, params, body }) => {
      const p = q('SELECT note FROM posts WHERE id = ? AND user_id = ?').get(params.id, me.id) ?? fail(404, 'Bu damga bulunamadı.');
      const people = 'people' in body ? readPeople(body.people, me) : null;
      if ('note' in body) {
        const note = text(body.note, 300, 'Açıklama');
        if (note !== p.note) {
          q('UPDATE posts SET note = ?, edited_at = ? WHERE id = ?').run(note, Date.now(), params.id);
          const before = mentions(p.note);
          notifyMentions([...mentions(note)].filter((n) => !before.has(n)), me, new Set(people ?? []), params.id);
        }
      }
      if (people) setPeople(params.id, me, people);
      return getPost(params.id, me);
    }],
    // Etiketlenen kişi kendini çıkarabilir.
    ['DELETE', '/api/posts/:id/with', ({ me, params }) => { dropPerson(params.id, me.id); return getPost(params.id, me); }],
    ['DELETE', '/api/posts/:id', async ({ me, params }) => {
      const p = q('SELECT photo FROM posts WHERE id = ? AND user_id = ?').get(params.id, me.id) ?? fail(404, 'Bu damga bulunamadı.');
      q('UPDATE users SET avatar = NULL WHERE avatar = ?').run(p.photo);
      q('DELETE FROM posts WHERE id = ?').run(params.id);
      await removePhoto(p.photo);
      return {};
    }],
    ['PUT', '/api/posts/:id/like', ({ me, params }) => {
      getPost(params.id, me);
      const r = q('INSERT INTO likes VALUES (?, ?) ON CONFLICT DO NOTHING').run(params.id, me.id);
      if (r.changes) notify(ownerOf(params.id), me.id, 'like', params.id);
      return getPost(params.id, me);
    }],
    ['DELETE', '/api/posts/:id/like', ({ me, params }) => {
      q('DELETE FROM likes WHERE post_id = ? AND user_id = ?').run(params.id, me.id);
      unnotify(me.id, 'like', 'post_id', params.id);
      return getPost(params.id, me);
    }],
    ['PUT', '/api/posts/:id/save', ({ me, params }) => {
      getPost(params.id, me);
      q('INSERT INTO saves VALUES (?, ?) ON CONFLICT DO NOTHING').run(me.id, params.id);
      return {};
    }],
    ['DELETE', '/api/posts/:id/save', ({ me, params }) => {
      q('DELETE FROM saves WHERE user_id = ? AND post_id = ?').run(me.id, params.id);
      return {};
    }],
    ['GET', '/api/posts/:id/comments', ({ me, params }) => {
      getPost(params.id, me);
      return q(`SELECT c.id, c.body, c.created_at AS createdAt, c.parent_id AS parentId, u.username, u.name, u.avatar,
          (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) AS likes, EXISTS (SELECT 1 FROM comment_likes WHERE comment_id = c.id AND user_id = :me) AS liked,
          c.user_id = :me AS mine, (c.user_id = :me OR p.user_id = :me) AS canDelete
        FROM comments c JOIN users u ON u.id = c.user_id JOIN posts p ON p.id = c.post_id
        WHERE c.post_id = :id AND ${visible('c.user_id')} ORDER BY c.id LIMIT 500`).all({ me: me.id, id: params.id })
        .map((c) => ({ id: c.id, body: c.body, createdAt: c.createdAt, parentId: c.parentId, likes: c.likes, liked: !!c.liked, user: shapeUser(c), mine: !!c.mine, canDelete: !!c.canDelete }));
    }],
    ['POST', '/api/posts/:id/comments', ({ me, params, body }) => {
      getPost(params.id, me);
      const t = text(body.body, 500, 'Yorum') || fail(400, 'Boş yorum gönderilemez.');
      // Yanıtlar tek düzeydir: bir yanıta verilen yanıt aynı zincire eklenir.
      const target = body.replyTo == null ? null : q(`SELECT c.id, c.parent_id AS parentId, c.user_id AS userId FROM comments c
        WHERE c.id = :id AND c.post_id = :post AND ${visible('c.user_id')}`).get({ id: Number(body.replyTo) || 0, post: params.id, me: me.id }) ?? fail(404, 'Yanıtladığın yorum silinmiş.');
      const r = q('INSERT INTO comments (post_id, user_id, body, created_at, parent_id) VALUES (?, ?, ?, ?, ?)')
        .run(params.id, me.id, t, Date.now(), target && (target.parentId ?? target.id));
      const id = Number(r.lastInsertRowid);
      const owner = ownerOf(params.id);
      if (target) notify(target.userId, me.id, 'reply', params.id, id);
      if (target?.userId !== owner) notify(owner, me.id, 'comment', params.id, id);
      notifyMentions(mentions(t), me, new Set([owner, target?.userId]), params.id, id);
      return { id };
    }],
    ['PUT', '/api/comments/:id/like', ({ me, params }) => {
      const c = q(`SELECT post_id AS postId, user_id AS userId FROM comments c WHERE id = :id AND ${visible('c.user_id')}`).get({ id: params.id, me: me.id }) ?? fail(404, 'Yorum bulunamadı.');
      getPost(c.postId, me);
      const r = q('INSERT INTO comment_likes VALUES (?, ?) ON CONFLICT DO NOTHING').run(params.id, me.id);
      if (r.changes) notify(c.userId, me.id, 'clike', c.postId, params.id);
      return {};
    }],
    ['DELETE', '/api/comments/:id/like', ({ me, params }) => {
      q('DELETE FROM comment_likes WHERE comment_id = ? AND user_id = ?').run(params.id, me.id);
      unnotify(me.id, 'clike', 'comment_id', params.id);
      return {};
    }],
    ['DELETE', '/api/comments/:id', ({ me, params }) => {
      const r = q(`DELETE FROM comments WHERE id = :id AND (user_id = :me OR post_id IN
        (SELECT id FROM posts WHERE user_id = :me))`).run({ id: params.id, me: me.id });
      return r.changes ? {} : fail(404, 'Yorum bulunamadı.');
    }],

    ['GET', '/api/users', ({ me, query }) => {
      const s = (query.get('q') ?? '').trim().replace(/^@/, '').slice(0, 40);
      if (!s) return [];
      return q(`${LIST_USER} WHERE (instr(u.username, :user) > 0 OR instr(kucuk(u.name), :name) > 0) AND ${visible('u.id')}
        ORDER BY instr(u.username, :user) = 0, instr(u.username, :user), u.username LIMIT 20`)
        .all({ me: me.id, user: s.toLowerCase(), name: s.toLocaleLowerCase('tr') }).map(shapeListed);
    }],
    // Bu hafta damga basanlar: önce sen, sonra takip ettiklerin, yer kalırsa diğerleri
    ['GET', '/api/week', ({ me }) => {
      const people = new Map();
      const rows = q(`${POST_SELECT} WHERE p.taken_at > :since AND ${visible('p.user_id')}
        ORDER BY p.user_id = :me DESC, EXISTS (SELECT 1 FROM follows WHERE follower_id = :me AND followed_id = p.user_id) DESC, p.id DESC LIMIT 100`)
        .all({ me: me.id, since: Date.now() - 7 * 864e5 }).map(shapePost);
      for (const p of rows) {
        if (!people.has(p.user.username)) people.set(p.user.username, { user: p.user, posts: [] });
        people.get(p.user.username).posts.unshift(p);
      }
      return [...people.values()].slice(0, 15);
    }],
    // Öneri: takip etmediğin, en çok takip edilen ve paylaşımı olan hesaplar
    ['GET', '/api/suggestions', ({ me }) => q(`${LIST_USER} WHERE u.id <> :me AND ${visible('u.id')}
        AND NOT EXISTS (SELECT 1 FROM follows WHERE follower_id = :me AND followed_id = u.id)
        AND EXISTS (SELECT 1 FROM posts WHERE user_id = u.id)
      ORDER BY (SELECT COUNT(*) FROM follows WHERE followed_id = u.id) DESC, u.id DESC LIMIT 8`).all({ me: me.id }).map(shapeListed)],
    ['GET', '/api/users/:name', ({ me, params }) => {
      const u = getUser(params.name, me);
      const count = (col) => q(`SELECT COUNT(*) AS n FROM follows WHERE ${col} = ?`).get(u.id).n;
      const { stats, badges: list } = badges(u.id);
      const places = q(`SELECT pl.id, pl.name, pl.district, pl.city, pl.kind, pl.mark, COUNT(*) AS posts, MIN(p.taken_at) AS firstAt, p.tz
        FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.user_id = ? GROUP BY pl.id ORDER BY firstAt DESC LIMIT 200`).all(u.id);
      const provinces = q(`SELECT DISTINCT pl.city FROM posts p JOIN places pl ON pl.id = p.place_id
        WHERE p.user_id = ? AND pl.city IS NOT NULL`).all(u.id).map((r) => r.city);
      return { ...shapeUser(u), bio: u.bio, createdAt: u.created_at, badges: list, places, provinces, tours: completed(visitsOf(u.id)),
        stats: { ...stats, followers: count('followed_id'), following: count('follower_id') },
        following: !!q('SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?').get(me.id, u.id),
        followsMe: !!q('SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?').get(u.id, me.id) };
    }],
    ...[['followers', 'follower_id', 'followed_id'], ['following', 'followed_id', 'follower_id']].map(([list, who, of]) =>
      ['GET', `/api/users/:name/${list}`, ({ me, params }) => q(`${LIST_USER} JOIN follows f ON f.${who} = u.id
        WHERE f.${of} = :id AND ${visible('u.id')} ORDER BY f.created_at DESC LIMIT 500`)
        .all({ me: me.id, id: getUser(params.name, me).id }).map(shapeListed)]),
    ['PUT', '/api/users/:name/follow', ({ me, params }) => {
      const u = getUser(params.name, me);
      if (u.id === me.id) fail(400, 'Kendini takip edemezsin.');
      const r = q('INSERT INTO follows VALUES (?, ?, ?) ON CONFLICT DO NOTHING').run(me.id, u.id, Date.now());
      if (r.changes) notify(u.id, me.id, 'follow');
      return {};
    }],
    ['DELETE', '/api/users/:name/follow', ({ me, params }) => {
      const u = getUser(params.name, me);
      q('DELETE FROM follows WHERE follower_id = ? AND followed_id = ?').run(me.id, u.id);
      unnotify(me.id, 'follow', 'user_id', u.id);
      return {};
    }],
    ['PUT', '/api/users/:name/block', ({ me, params }) => {
      const u = getUser(params.name, me);
      if (u.id === me.id) fail(400, 'Kendini engelleyemezsin.');
      q('INSERT INTO blocks VALUES (?, ?) ON CONFLICT DO NOTHING').run(me.id, u.id);
      q('DELETE FROM follows WHERE (follower_id = :a AND followed_id = :b) OR (follower_id = :b AND followed_id = :a)').run({ a: me.id, b: u.id });
      return {};
    }],
    ['DELETE', '/api/users/:name/block', ({ me, params }) => {
      q('DELETE FROM blocks WHERE user_id = ? AND blocked_id = (SELECT id FROM users WHERE username = ?)').run(me.id, params.name);
      return {};
    }],
    ['POST', '/api/reports', ({ me, body }) => {
      if (!REASONS.includes(body.reason)) fail(400, 'Bir neden seç.');
      let id;
      if (body.kind === 'post') ({ id } = getPost(Number(body.id), me));
      else if (body.kind === 'user') ({ id } = getUser(String(body.id), me));
      else if (body.kind === 'comment') id = q('SELECT id FROM comments WHERE id = ?').get(Number(body.id))?.id;
      if (!id) fail(404, 'Şikâyet edilen içerik bulunamadı.');
      q('INSERT INTO reports (reporter_id, kind, target_id, reason, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING')
        .run(me.id, body.kind, id, body.reason, Date.now());
      return {};
    }],
    ['GET', '/api/landmarks', ({ query }) => {
      // Gezilecek yerler önce, ulaşım ve tesisler sonda
      const dull = (l) => ['ucak', 'tren', 'stadyum', 'baraj'].includes(l.mark);
      const all = [...landmarks, ...known].filter((l) => l.city === query.get('city')).sort((a, b) => dull(a) - dull(b));
      return { total: all.length, places: all.slice(0, 15).map(({ key, name, district, city, lat, lng, mark }) => ({ name, district, city, lat, lng, mark, ...tale(key) })) };
    }],
    ['GET', '/api/routes', ({ me }) => { const v = visitsOf(me.id); return tours.map((t) => progress(t, v)); }],
    ['GET', '/api/routes/:name', ({ me, params }) => {
      const tour = tours.find((t) => t.slug === params.name) ?? fail(404, 'Böyle bir rota yok.');
      const v = visitsOf(me.id);
      return { ...progress(tour, v), stops: tour.stops.map((s) => ({ name: s.name, district: s.district, city: s.city, lat: s.lat, lng: s.lng, ...tale(s.key), at: v.get(s.key)?.at ?? null, tz: v.get(s.key)?.tz ?? null })) };
    }],
    ['GET', '/api/places', ({ me, query }) => q(`SELECT pl.id, pl.name, pl.district, pl.city, pl.kind, pl.mark, COUNT(*) AS posts,
        (SELECT '/photos/' || photo FROM posts x WHERE place_id = pl.id AND ${visible('x.user_id')} ORDER BY id DESC LIMIT 1) AS cover
      FROM places pl JOIN posts p ON p.place_id = pl.id
      WHERE ${visible('p.user_id')} AND instr(kucuk(pl.name || ' ' || COALESCE(pl.city, '')), :term) > 0
      GROUP BY pl.id ORDER BY posts DESC, MAX(p.id) DESC LIMIT 20`)
      .all({ me: me.id, term: (query.get('q') ?? '').trim().slice(0, 60).toLocaleLowerCase('tr') })],
    ['GET', '/api/places/:id', ({ me, params }) => {
      const p = q(`SELECT pl.id, pl.key, pl.name, pl.district, pl.city, pl.kind, pl.mark,
        COUNT(p.id) AS posts, COUNT(DISTINCT p.user_id) AS visitors, MAX(p.user_id = :me) AS visited
      FROM places pl LEFT JOIN posts p ON p.place_id = pl.id AND ${visible('p.user_id')}
      WHERE pl.id = :id GROUP BY pl.id`).get({ me: me.id, id: params.id }) ?? fail(404, 'Bu mekan bulunamadı.');
      const { key, ...rest } = p;
      // Engellenen biri ilk basansa yerine başkası yazılmaz, satır gösterilmez.
      const f = p.kind === 'area' ? null : q(`SELECT u.username, u.name, u.avatar, p.taken_at AS at, p.tz, ${visible('u.id')} AS ok
        FROM posts p JOIN users u ON u.id = p.user_id WHERE p.place_id = :id ORDER BY p.id LIMIT 1`).get({ me: me.id, id: params.id });
      return { ...rest, ...tale(key), first: f?.ok ? { user: shapeUser(f), at: f.at, tz: f.tz } : null };
    }],
  ].map(([method, pattern, handler, open]) => ({
    method, handler, open,
    re: new RegExp(`^${pattern.replace(':id', '(?<id>\\d{1,15})').replace(':name', '(?<name>[a-z0-9_.]+)')}$`),
  }));

  async function readBody(req) {
    if (!/^application\/json\b/.test(req.headers['content-type'] ?? '')) fail(415, 'İstek JSON olmalı.');
    const chunks = [];
    let size = 0;
    for await (const c of req) {
      if ((size += c.length) > BODY_LIMIT) fail(413, 'Fotoğraf çok büyük.');
      chunks.push(c);
    }
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch { fail(400, 'İstek okunamadı.'); }
    return body && typeof body === 'object' ? body : fail(400, 'İstek okunamadı.');
  }

  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg' };
  function sendFile(res, file, cacheControl) {
    const stream = fs.createReadStream(file);
    stream.on('open', () => {
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': cacheControl });
      stream.pipe(res);
    });
    stream.on('error', () => { if (!res.headersSent) res.writeHead(404); res.end(); });
  }

  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'");
    try {
      const url = new URL(req.url, 'http://x');
      if (url.pathname.startsWith('/api/')) {
        const hits = routes.map((r) => [r, r.re.exec(url.pathname)]).filter(([, m]) => m);
        const [route, m] = hits.find(([r]) => r.method === req.method) ?? fail(hits.length ? 405 : 404, 'Bulunamadı.');
        const me = currentUser(req);
        if (!route.open && !me) fail(401, 'Önce giriş yap.');
        if (me && req.method !== 'GET') {
          const n = (writes.get(me.id) ?? 0) + 1;
          writes.set(me.id, n);
          if (n > 90) fail(429, 'Çok hızlı gidiyorsun. Bir dakika sonra tekrar dene.');
        }
        const params = { ...m.groups };
        if (params.id) params.id = Number(params.id);
        const body = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) ? await readBody(req) : null;
        const out = await route.handler({ req, res, me, params, body, query: url.searchParams });
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        return res.end(JSON.stringify(out));
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') fail(405, 'Bulunamadı.');
      const photo = /^\/photos\/([0-9a-f]{32}\.jpg)$/.exec(url.pathname);
      if (photo) {
        if (!currentUser(req)) fail(401, 'Önce giriş yap.');
        return sendFile(res, path.join(photoDir, photo[1]), 'private, max-age=86400');
      }
      const asset = /^\/([\w-]+\.(?:js|css|svg|png|woff2|webmanifest))$/.exec(url.pathname);
      sendFile(res, path.join(PUBLIC, asset ? asset[1] : 'index.html'), 'no-cache');
    } catch (e) {
      if (!e.status) console.error(e);
      if (res.headersSent) return res.end();
      if (e.status === 413) res.setHeader('Connection', 'close');
      res.writeHead(e.status ?? 500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.status ? e.message : 'Sunucuda bir sorun oluştu. Tekrar dene.' }));
    }
  });
  server.on('close', () => db.close());
  return server;
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const port = Number(process.env.PORT) || 3000;
  createApp({ dataDir: process.env.DATA_DIR || path.join(import.meta.dirname, 'data') })
    .listen(port, () => console.log(`Damga çalışıyor: http://localhost:${port}`));
}
