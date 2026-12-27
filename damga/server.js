import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { recognize } from './places.js';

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

export function createApp({ dataDir, recognizer = recognize }) {
  const photoDir = path.join(dataDir, 'photos');
  fs.mkdirSync(photoDir, { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, 'damga.db'));
  db.exec(SCHEMA);
  const statements = new Map();
  const q = (sql) => {
    if (!statements.has(sql)) statements.set(sql, db.prepare(sql));
    return statements.get(sql);
  };
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  const attempts = new Map(); // başarısız giriş denemeleri

  const POST_SELECT = `SELECT p.id, p.photo, p.note, p.taken_at AS takenAt, p.tz, u.username, u.avatar,
      pl.id AS placeId, pl.name AS placeName, pl.district, pl.city, pl.kind,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments,
      EXISTS (SELECT 1 FROM likes WHERE post_id = p.id AND user_id = :me) AS liked
    FROM posts p JOIN users u ON u.id = p.user_id JOIN places pl ON pl.id = p.place_id`;
  const shapePost = (r) => ({
    id: r.id, photo: `/photos/${r.photo}`, note: r.note, takenAt: r.takenAt, tz: r.tz,
    user: { username: r.username, avatar: r.avatar && `/photos/${r.avatar}` },
    place: { id: r.placeId, name: r.placeName, district: r.district, city: r.city, kind: r.kind },
    likes: r.likes, comments: r.comments, liked: !!r.liked,
  });
  const getPost = (id, me) => {
    const r = q(`${POST_SELECT} WHERE p.id = :id`).get({ me: me.id, id });
    return r ? shapePost(r) : fail(404, 'Bu damga bulunamadı.');
  };
  const shapeUser = (u) => ({ username: u.username, bio: u.bio, avatar: u.avatar && `/photos/${u.avatar}` });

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

  const removePhoto = (name) => fs.promises.rm(path.join(photoDir, name), { force: true });

  const routes = [
    ['POST', '/api/register', async (ctx) => {
      const username = text(ctx.body.username, 40, 'Kullanıcı adı').toLowerCase();
      const { password } = ctx.body;
      if (!/^[a-z0-9_.]{3,20}$/.test(username)) {
        fail(400, 'Kullanıcı adı 3–20 karakter olmalı; harf (a–z), rakam, nokta ve alt çizgi kullanılabilir.');
      }
      if (typeof password !== 'string' || password.length < 8 || password.length > 200) fail(400, 'Şifre en az 8 karakter olmalı.');
      const hash = await hashPassword(password);
      const r = q('INSERT INTO users (username, password, created_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING')
        .run(username, hash, Date.now());
      if (!r.changes) fail(409, 'Bu kullanıcı adı alınmış.');
      startSession(ctx, r.lastInsertRowid);
      return { username, bio: '', avatar: null };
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
      return shapeUser(user);
    }, true],
    ['POST', '/api/logout', (ctx) => {
      q('DELETE FROM sessions WHERE token = ?').run(sha(tokenOf(ctx.req)));
      setCookie(ctx, '', 0);
      return {};
    }],
    ['GET', '/api/me', ({ me }) => shapeUser(me)],
    ['PATCH', '/api/me', ({ me, body }) => {
      if ('bio' in body) q('UPDATE users SET bio = ? WHERE id = ?').run(text(body.bio, 160, 'Hakkında'), me.id);
      if ('avatarPost' in body) {
        const p = q('SELECT photo FROM posts WHERE id = ? AND user_id = ?').get(Number(body.avatarPost), me.id)
          ?? fail(404, 'Bu damga bulunamadı.');
        q('UPDATE users SET avatar = ? WHERE id = ?').run(p.photo, me.id);
      }
      return shapeUser(q('SELECT * FROM users WHERE id = ?').get(me.id));
    }],

    ['POST', '/api/nearby', ({ body }) => recognizer(readPoint(body))],
    ['POST', '/api/posts', async ({ me, body }) => {
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(typeof body.photo === 'string' ? body.photo : '');
      const photo = m && Buffer.from(m[1], 'base64');
      if (!photo || photo.length < 100 || photo.readUIntBE(0, 3) !== 0xffd8ff) fail(400, 'Fotoğraf okunamadı. Tekrar çek.');
      const note = text(body.note, 300, 'Not');
      const place = await resolvePlace(body);
      // Çekim saati cihazdan gelir; son bir saat dışındaysa sunucu saati kullanılır.
      const now = Date.now();
      const takenAt = Number.isInteger(body.takenAt) && body.takenAt <= now && body.takenAt > now - 3600e3 ? body.takenAt : now;
      const tz = readTimeZone(body.tz);
      const hour = Number(new Intl.DateTimeFormat('en', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(takenAt));
      const file = `${randomBytes(16).toString('hex')}.jpg`;
      await fs.promises.writeFile(path.join(photoDir, file), photo);
      try {
        q('INSERT INTO places (key, name, district, city, kind) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING')
          .run(place.key, place.name, place.district ?? null, place.city ?? null, place.kind);
        const { id: placeId } = q('SELECT id FROM places WHERE key = ?').get(place.key);
        const r = q('INSERT INTO posts (user_id, place_id, photo, note, taken_at, tz, hour) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .run(me.id, placeId, file, note, takenAt, tz, hour);
        return getPost(r.lastInsertRowid, me);
      } catch (e) { await removePhoto(file); throw e; }
    }],
    ['GET', '/api/posts', ({ me, query }) => {
      const where = ['p.id < :before'];
      const args = { me: me.id, before: Number(query.get('before')) || Number.MAX_SAFE_INTEGER };
      if (query.has('user')) { where.push('u.username = :user'); args.user = query.get('user'); }
      if (query.has('place')) { where.push('p.place_id = :place'); args.place = Number(query.get('place')) || 0; }
      const rows = q(`${POST_SELECT} WHERE ${where.join(' AND ')} ORDER BY p.id DESC LIMIT ${PAGE + 1}`).all(args);
      return { posts: rows.slice(0, PAGE).map(shapePost), more: rows.length > PAGE };
    }],
    ['GET', '/api/posts/:id', ({ me, params }) => getPost(params.id, me)],
    ['DELETE', '/api/posts/:id', async ({ me, params }) => {
      const p = q('SELECT photo FROM posts WHERE id = ? AND user_id = ?').get(params.id, me.id) ?? fail(404, 'Bu damga bulunamadı.');
      q('UPDATE users SET avatar = NULL WHERE avatar = ?').run(p.photo);
      q('DELETE FROM posts WHERE id = ?').run(params.id);
      await removePhoto(p.photo);
      return {};
    }],
    ['PUT', '/api/posts/:id/like', ({ me, params }) => {
      getPost(params.id, me);
      q('INSERT INTO likes VALUES (?, ?) ON CONFLICT DO NOTHING').run(params.id, me.id);
      return getPost(params.id, me);
    }],
    ['DELETE', '/api/posts/:id/like', ({ me, params }) => {
      q('DELETE FROM likes WHERE post_id = ? AND user_id = ?').run(params.id, me.id);
      return getPost(params.id, me);
    }],
    ['GET', '/api/posts/:id/comments', ({ me, params }) => q(`SELECT c.id, c.body, c.created_at AS createdAt, u.username,
        (c.user_id = :me OR p.user_id = :me) AS canDelete
      FROM comments c JOIN users u ON u.id = c.user_id JOIN posts p ON p.id = c.post_id
      WHERE c.post_id = :id ORDER BY c.id LIMIT 500`).all({ me: me.id, id: params.id })],
    ['POST', '/api/posts/:id/comments', ({ me, params, body }) => {
      getPost(params.id, me);
      const t = text(body.body, 500, 'Yorum') || fail(400, 'Boş yorum gönderilemez.');
      const r = q('INSERT INTO comments (post_id, user_id, body, created_at) VALUES (?, ?, ?, ?)').run(params.id, me.id, t, Date.now());
      return { id: Number(r.lastInsertRowid) };
    }],
    ['DELETE', '/api/comments/:id', ({ me, params }) => {
      const r = q(`DELETE FROM comments WHERE id = :id AND (user_id = :me OR post_id IN
        (SELECT id FROM posts WHERE user_id = :me))`).run({ id: params.id, me: me.id });
      return r.changes ? {} : fail(404, 'Yorum bulunamadı.');
    }],

    ['GET', '/api/users', ({ query }) => {
      const s = (query.get('q') ?? '').trim().replace(/^@/, '').toLowerCase().slice(0, 40);
      if (!s) return [];
      return q('SELECT * FROM users WHERE instr(username, ?) > 0 ORDER BY instr(username, ?), username LIMIT 20').all(s, s).map(shapeUser);
    }],
    ['GET', '/api/users/:name', ({ params }) => {
      const u = q('SELECT * FROM users WHERE username = ?').get(params.name) ?? fail(404, 'Böyle bir kullanıcı yok.');
      return { ...shapeUser(u), createdAt: u.created_at, ...badges(u.id) };
    }],
    ['GET', '/api/places', () => q(`SELECT pl.id, pl.name, pl.district, pl.city, pl.kind, COUNT(*) AS posts,
        (SELECT '/photos/' || photo FROM posts WHERE place_id = pl.id ORDER BY id DESC LIMIT 1) AS cover
      FROM places pl JOIN posts p ON p.place_id = pl.id GROUP BY pl.id ORDER BY posts DESC, MAX(p.id) DESC LIMIT 30`).all()],
    ['GET', '/api/places/:id', ({ params }) => q(`SELECT pl.id, pl.name, pl.district, pl.city, pl.kind,
        COUNT(p.id) AS posts, COUNT(DISTINCT p.user_id) AS visitors
      FROM places pl LEFT JOIN posts p ON p.place_id = pl.id WHERE pl.id = ? GROUP BY pl.id`).get(params.id) ?? fail(404, 'Bu mekan bulunamadı.')],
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
    '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg' };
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
      const asset = /^\/([\w-]+\.(?:js|css|svg|png|webmanifest))$/.exec(url.pathname);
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
