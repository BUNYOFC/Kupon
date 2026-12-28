import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { gzip as gzipCb } from 'node:zlib';
import { DatabaseSync } from 'node:sqlite';
import { recognize, keepGeocodes } from './places.js';
import { mailerFromEnv } from './mail.js';
import { createPush, validSubscription } from './push.js';
import { tale, addStories } from './stories.js';
import { texts } from './wiki-stories.js';
import { texts as abroad } from './world-stories.js';
import { landmarks } from './landmarks.js';
import { known } from './known.js';
import { world } from './world.js';
import { routes as tours, progress, completed } from './routes.js';
import { recap, recapYears } from './public/recap.js';
import { badgesOf } from './public/badges.js';
import { markOf } from './public/marks.js';
import { fold, placeFilter, byName } from './public/atlas.js';
import { listReports, resolveReport, removePhotoFiles, photosOf, addNotice, mailHash } from './moderation.js';
import { adminRoutes } from './admin.js';
import { hashPassword, checkPassword } from './password.js';
import { backup } from './backup.js';
import { writeZip } from './zip.js';

const gzip = promisify(gzipCb);
const DAY = 864e5;
const atlas = new Map([...landmarks, ...known, ...world].map((l) => [l.key, l]));
const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const PUBLIC = path.join(import.meta.dirname, 'public');
const SESSION_DAYS = 60;
const PAGE = 12;
const PLACES = 60;            // pasaport sayfası
const COMMENTS = 200;
const MAX_PHOTOS = 4;
const HOLD_AFTER = 3;         // bu kadar kişi şikâyet edince içerik incelenene kadar gizlenir
const DELAYS = [0, 60, 180, 1440]; // paylaşımı geciktirme seçenekleri, dakika
const BODY_LIMIT = 12 * 1024 * 1024;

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
// Sürüm 5: gidilecekler, herkese açık bağlantı, e-posta doğrulama, yönetici, ad değişikliği
const READY = `
ALTER TABLE users ADD COLUMN admin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN email_at INTEGER;
ALTER TABLE users ADD COLUMN verified_at INTEGER;
ALTER TABLE users ADD COLUMN renamed_at INTEGER;
UPDATE users SET email_at = created_at, verified_at = created_at WHERE email IS NOT NULL;
ALTER TABLE posts ADD COLUMN share TEXT;
CREATE UNIQUE INDEX posts_share ON posts(share) WHERE share IS NOT NULL;
CREATE TABLE wishes (
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, place_key TEXT NOT NULL,
  created_at INTEGER NOT NULL, PRIMARY KEY (user_id, place_key));
CREATE TABLE verifies (
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, email TEXT NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE old_names (
  username TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, until INTEGER NOT NULL);
PRAGMA user_version = 5;
`;
// Sürüm 6: gizli hesap, gecikmeli paylaşım, çoklu fotoğraf, sessize alma, mekan yorumları, şikâyet sonuçları, yurt dışı
const GROWN = `
ALTER TABLE users ADD COLUMN private INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN quiet TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN warned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN suspended_until INTEGER;
ALTER TABLE posts ADD COLUMN rank INTEGER NOT NULL DEFAULT 0;
UPDATE posts SET rank = id;
CREATE INDEX posts_rank ON posts(rank);
ALTER TABLE posts ADD COLUMN visible_at INTEGER;
CREATE INDEX posts_wait ON posts(visible_at) WHERE visible_at IS NOT NULL;
ALTER TABLE posts ADD COLUMN hide_time INTEGER NOT NULL DEFAULT 0;
ALTER TABLE posts ADD COLUMN client TEXT;
CREATE UNIQUE INDEX posts_client ON posts(user_id, client) WHERE client IS NOT NULL;
ALTER TABLE posts ADD COLUMN hidden_at INTEGER;
ALTER TABLE posts ADD COLUMN cleared_at INTEGER;
ALTER TABLE comments ADD COLUMN hidden_at INTEGER;
ALTER TABLE comments ADD COLUMN cleared_at INTEGER;
ALTER TABLE places ADD COLUMN country TEXT;
ALTER TABLE places ADD COLUMN lat REAL;
ALTER TABLE places ADD COLUMN lng REAL;
CREATE TABLE post_photos (
  post_id INTEGER NOT NULL REFERENCES posts ON DELETE CASCADE, n INTEGER NOT NULL, photo TEXT NOT NULL, PRIMARY KEY (post_id, n));
CREATE TABLE follow_requests (
  follower_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  followed_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at INTEGER NOT NULL, PRIMARY KEY (follower_id, followed_id));
CREATE INDEX requests_followed ON follow_requests(followed_id);
CREATE TABLE mutes (
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  muted_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, PRIMARY KEY (user_id, muted_id));
CREATE TABLE notices (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  title TEXT NOT NULL, body TEXT NOT NULL, url TEXT, created_at INTEGER NOT NULL);
CREATE INDEX notices_user ON notices(user_id, id);
CREATE TABLE banned (email TEXT PRIMARY KEY, until INTEGER NOT NULL);
CREATE TABLE tips (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  place_id INTEGER NOT NULL REFERENCES places ON DELETE CASCADE, stars INTEGER NOT NULL, best TEXT, body TEXT NOT NULL,
  created_at INTEGER NOT NULL, hidden_at INTEGER, cleared_at INTEGER, UNIQUE (user_id, place_id));
CREATE INDEX tips_place ON tips(place_id, id);
CREATE TABLE geocodes (id TEXT PRIMARY KEY, found TEXT NOT NULL, day INTEGER NOT NULL) WITHOUT ROWID;
PRAGMA user_version = 6;
`;
// Sürüm 7: resmi hesap, yönetim kaydı
const OFFICIAL = `
ALTER TABLE users ADD COLUMN official INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN temp_password INTEGER NOT NULL DEFAULT 0;
CREATE INDEX users_official ON users(username) WHERE official = 1;
CREATE TABLE admin_log (
  id INTEGER PRIMARY KEY, admin TEXT NOT NULL, action TEXT NOT NULL, target TEXT NOT NULL, detail TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX admin_log_target ON admin_log(target);
PRAGMA user_version = 7;
`;
// Sürüm 8: yorum düzenleme, şikâyete açıklama, sorun bildirme
const VOICE = `
ALTER TABLE comments ADD COLUMN edited_at INTEGER;
ALTER TABLE comments ADD COLUMN reported_body TEXT;
ALTER TABLE reports ADD COLUMN note TEXT NOT NULL DEFAULT '';
CREATE TABLE problems (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  body TEXT NOT NULL, device TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX problems_user ON problems(user_id);
PRAGMA user_version = 8;
`;
// Sürüm 9: yanlış yeri düzeltme, yer hatası bildirme, damga gönderme
const FIXING = `
CREATE TABLE place_options (
  post_id INTEGER PRIMARY KEY REFERENCES posts ON DELETE CASCADE, found TEXT NOT NULL, until INTEGER NOT NULL);
ALTER TABLE problems ADD COLUMN place_key TEXT;
ALTER TABLE problems ADD COLUMN place_name TEXT;
CREATE UNIQUE INDEX notifications_send ON notifications(actor_id, user_id, post_id) WHERE kind = 'send';
PRAGMA user_version = 9;
`;
/** Resmi hesap sanılmasın diye alınamayan adlar; nokta, alt çizgi ve rakamlar yok sayılır. */
const RESERVED = new Set(['damga', 'damgaapp', 'damgaresmi', 'resmidamga', 'damgadestek', 'damgayonetim', 'damgaekibi', 'admin', 'administrator', 'yonetim', 'yonetici', 'moderator', 'destek', 'resmi', 'resmihesap', 'official', 'support']);
const reserved = (name) => RESERVED.has(name.replace(/[^a-z]/g, ''));
const BEST = ['sabah', 'gunduz', 'gunbatimi', 'aksam'];
/** Bildirim türlerinin ayarlardaki öbekleri */
const GROUPS = { like: 'begeni', clike: 'begeni', comment: 'yorum', reply: 'yorum', mention: 'etiket', with: 'etiket', follow: 'takip', invite: 'takip', request: 'takip', accept: 'takip', send: 'gonderi' };
/** Bir mekanın bilgisinde bildirilebilecek yanlışlıklar */
const ISSUES = { ad: 'Adı yanlış', konum: 'Haritadaki yeri yanlış', kapali: 'Artık yok ya da kapanmış', diger: 'Başka bir yanlışlık' };
const REASONS = ['spam', 'taciz', 'uygunsuz', 'gizlilik', 'diger'];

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
function readUsername(value) {
  const name = text(value, 40, 'Kullanıcı adı').toLowerCase();
  return /^[a-z0-9_.]{3,20}$/.test(name) ? name : fail(400, 'Kullanıcı adı 3–20 karakter olmalı; harf (a–z), rakam, nokta ve alt çizgi kullanılabilir.');
}
/** İstemcinin adresi. Önünde vekil sunucu varsa (özel ağ adresi) onun bildirdiği adres kullanılır. IPv6'da ağın tamamı sayılır. */
function ipOf(req) {
  let ip = (req.socket.remoteAddress ?? '').replace(/^::ffff:/, '');
  if (/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1$|f[cd])/i.test(ip)) {
    ip = req.headers['x-forwarded-for']?.split(',').at(-1).trim() || ip;
  }
  return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
}
const mentions = (s) => new Set([...s.toLowerCase().matchAll(/@([a-z0-9_.]*[a-z0-9_])/g)].map((m) => m[1]));

function readPoint(b) {
  const { lat, lng, accuracy } = b;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    fail(400, 'Konum bilgisi eksik ya da hatalı.');
  }
  return { lat, lng, accuracy: Number.isFinite(accuracy) ? Math.max(0, accuracy) : 0 };
}

const clocks = new Map(); // saat dilimi başına biçimleyici: her satırda yeniden kurmak yavaştır
function localTime(t, tz) {
  if (!clocks.has(tz)) clocks.set(tz, new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }));
  const p = Object.fromEntries(clocks.get(tz).formatToParts(t).map((x) => [x.type, Number(x.value)]));
  return { hour: p.hour, minute: p.minute, month: p.month, year: p.year };
}
/** Saati gizlenen damganın yalnızca günü bilinir: herkese o günün öğlesi gönderilir. */
function dayOnly(t, tz) {
  const { hour, minute } = localTime(t, tz);
  return Math.floor(t / 6e4) * 6e4 + ((12 - hour) * 60 - minute) * 6e4;
}
function readTimeZone(tz) {
  try { return new Intl.DateTimeFormat('tr', { timeZone: tz }).resolvedOptions().timeZone; } catch { return 'UTC'; }
}

addStories([...texts, ...abroad]);

export function createApp({ dataDir, recognizer = recognize, mailer = mailerFromEnv(), publicUrl = process.env.PUBLIC_URL, pusher, backupDir }) {
  const photoDir = path.join(dataDir, 'photos');
  fs.mkdirSync(photoDir, { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, 'damga.db'));
  db.exec(SCHEMA);
  if (db.prepare('PRAGMA user_version').get().user_version < 2) db.exec(`BEGIN; ${SOCIAL} COMMIT;`);
  if (db.prepare('PRAGMA user_version').get().user_version < 3) db.exec(`BEGIN; ${MARKS} COMMIT;`);
  if (db.prepare('PRAGMA user_version').get().user_version < 4) db.exec(`BEGIN; ${TOGETHER} COMMIT;`);
  if (db.prepare('PRAGMA user_version').get().user_version < 5) db.exec(`BEGIN; ${READY} COMMIT;`);
  if (db.prepare('PRAGMA user_version').get().user_version < 6) db.exec(`BEGIN; ${GROWN} COMMIT;`);
  if (db.prepare('PRAGMA user_version').get().user_version < 7) db.exec(`BEGIN; ${OFFICIAL} COMMIT;`);
  if (db.prepare('PRAGMA user_version').get().user_version < 8) db.exec(`BEGIN; ${VOICE} COMMIT;`);
  if (db.prepare('PRAGMA user_version').get().user_version < 9) db.exec(`BEGIN; ${FIXING} COMMIT;`);
  const push = pusher ?? createPush(path.join(dataDir, 'push-key.json'), publicUrl ?? 'https://damga.invalid');
  db.function('sade', { deterministic: true }, fold); // Türkçe harf farkı gözetmeden aramak için
  db.function('yil', { deterministic: true }, (t, tz) => localTime(t, tz).year); // damganın basıldığı yerin saatine göre
  const statements = new Map();
  const q = (sql) => {
    if (!statements.has(sql)) statements.set(sql, db.prepare(sql));
    return statements.get(sql);
  };
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  for (const t of ['resets', 'verifies']) db.prepare(`DELETE FROM ${t} WHERE expires_at < ?`).run(Date.now());
  db.prepare('DELETE FROM banned WHERE until < ?').run(Date.now());
  db.prepare('DELETE FROM admin_log WHERE created_at < ?').run(Date.now() - 365 * DAY);
  db.prepare('DELETE FROM geocodes WHERE day < ?').run(Math.floor(Date.now() / DAY) - 90);
  // Adres önbelleği kalıcıdır; yalnızca gün yazılır, kimin sorduğu yazılmaz.
  if (recognizer === recognize) keepGeocodes({ get: (id) => { const g = db.isOpen && q('SELECT found FROM geocodes WHERE id = ?').get(id); return g ? JSON.parse(g.found) : null; },
    set: (id, found) => db.isOpen && q('INSERT INTO geocodes VALUES (?, ?, ?) ON CONFLICT DO NOTHING').run(id, JSON.stringify(found), Math.floor(Date.now() / DAY)) });
  const attempts = new Map(); // giriş, kayıt ve şifre isteği denemeleri
  /** `id` için `ms` içinde en çok `max` deneme; aşılırsa 429. Sayaç döner, başarılı girişte silinebilir. */
  function limit(id, max, ms, message) {
    const now = Date.now();
    if (attempts.size > 10000) for (const [k, a] of attempts) if (a.until < now || attempts.size > 20000) attempts.delete(k);
    let a = attempts.get(id);
    if (!a || a.until < now) attempts.set(id, a = { count: 0, until: now + ms });
    if (a.count >= max) fail(429, message);
    a.count++;
  }
  const writes = new Map();   // kullanıcı başına dakikalık yazma sayısı
  setInterval(() => writes.clear(), 60e3).unref();

  /** İki yönlü engel: engelleyen de engellenen de karşı tarafı görmez. */
  const visible = (col, me = ':me') => `NOT EXISTS (SELECT 1 FROM blocks b WHERE
    (b.user_id = ${me} AND b.blocked_id = ${col}) OR (b.user_id = ${col} AND b.blocked_id = ${me}))`;

  /** Damgayı kim görür: sahibi her zaman; diğerleri yayınlanmış ve incelemede değilse. Gizli hesapta takipçiler ve etiketlenenler. */
  const seen = (p, me = ':me') => `(${p}.user_id = ${me} OR (${p}.visible_at IS NULL AND ${p}.hidden_at IS NULL AND ${visible(`${p}.user_id`, me)} AND (
    NOT EXISTS (SELECT 1 FROM users o WHERE o.id = ${p}.user_id AND o.private = 1)
    OR EXISTS (SELECT 1 FROM follows WHERE follower_id = ${me} AND followed_id = ${p}.user_id)
    OR EXISTS (SELECT 1 FROM post_people WHERE post_id = ${p}.id AND user_id = ${me}))))`;
  const unmuted = (col) => `NOT EXISTS (SELECT 1 FROM mutes WHERE user_id = :me AND muted_id = ${col})`;
  const unheld = (c) => `(${c}.hidden_at IS NULL OR ${c}.user_id = :me)`;

  const POST_SELECT = `SELECT p.id, p.photo, p.note, p.taken_at AS takenAt, p.tz, p.user_id AS userId, u.username, u.name, u.avatar,
      pl.id AS placeId, pl.key AS placeKey, pl.name AS placeName, pl.district, pl.city, pl.country, pl.kind, pl.mark, p.hide_time AS hideTime, p.visible_at AS visibleAt, p.hidden_at AS hiddenAt,
      (SELECT json_group_array(photo) FROM (SELECT photo FROM post_photos WHERE post_id = p.id ORDER BY n)) AS more,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id AND ${unheld('c')} AND ${visible('c.user_id')}) AS comments,
      p.edited_at AS editedAt, (SELECT json_group_array(json_object('username', w.username, 'name', w.name, 'avatar', w.avatar))
        FROM post_people pp JOIN users w ON w.id = pp.user_id WHERE pp.post_id = p.id AND ${visible('w.id')}) AS people,
      (p.share IS NOT NULL AND p.user_id = :me) AS shared, (p.user_id = :me AND EXISTS (SELECT 1 FROM place_options WHERE post_id = p.id AND until > unixepoch() * 1000)) AS fixable, EXISTS (SELECT 1 FROM likes WHERE post_id = p.id AND user_id = :me) AS liked,
      EXISTS (SELECT 1 FROM saves WHERE post_id = p.id AND user_id = :me) AS saved,
      EXISTS (SELECT 1 FROM follows WHERE follower_id = :me AND followed_id = p.user_id) AS following, u.private, EXISTS (SELECT 1 FROM mutes WHERE user_id = :me AND muted_id = p.user_id) AS muted
    FROM posts p JOIN users u ON u.id = p.user_id JOIN places pl ON pl.id = p.place_id`;
  const thumbOf = (photo) => `/photos/${photo.replace('.jpg', '-k.jpg')}`;
  // Onay işareti: resmi hesaplar çok azdır, adları kısa süre bellekte tutulur.
  let officials = { names: new Set(), until: 0 };
  const isOfficial = (name) => {
    if (officials.until < Date.now()) officials = { names: new Set(q('SELECT username FROM users WHERE official = 1').all().map((r) => r.username)), until: Date.now() + 5e3 };
    return officials.names.has(name);
  };
  const shapeUser = (u) => ({ username: u.username, name: u.name, avatar: u.avatar && `/photos/${u.avatar}`, ...(isOfficial(u.username) && { official: true }) });
  /** Yönetim paneli açılmadan önce yapılması gerekenler. */
  const setup = (u) => (u.admin ? [u.temp_password && 'sifre', !u.email ? 'eposta' : mailer && !u.verified_at && 'onay'].filter(Boolean) : []);
  const shapeMe = (u) => ({ ...shapeUser(u), bio: u.bio, email: u.email, needsEmail: !u.email, unverified: !!(mailer && u.email && !u.verified_at), admin: !!u.admin, ...(u.admin && { setup: setup(u) }),
    private: !!u.private, quiet: u.quiet.split(',').filter(Boolean), suspendedUntil: u.suspended_until > Date.now() ? u.suspended_until : null });
  const shapePost = (r) => ({
    id: r.id, photo: `/photos/${r.photo}`, thumb: thumbOf(r.photo), photos: [r.photo, ...JSON.parse(r.more)].map((f) => `/photos/${f}`), note: r.note, takenAt: r.hideTime ? dayOnly(r.takenAt, r.tz) : r.takenAt, tz: r.tz, hideTime: !!r.hideTime,
    waitsUntil: r.visibleAt, held: !!r.hiddenAt, user: { ...shapeUser(r), following: !!r.following, muted: !!r.muted, private: !!r.private },
    place: { id: r.placeId, name: r.placeName, district: r.district, city: r.city, country: r.country, kind: r.kind, mark: r.mark, ...tale(r.placeKey) },
    likes: r.likes, comments: r.comments, liked: !!r.liked, saved: !!r.saved, shared: !!r.shared, ...(r.fixable && { fixable: true }), edited: !!r.editedAt, people: JSON.parse(r.people).map(shapeUser),
  });
  /** Bilinen yer ya da daha önce damga basılmış mekan. */
  function placeByKey(key, me) {
    const l = atlas.get(key);
    const row = q('SELECT id, key, name, district, city, country, kind, mark, lat, lng FROM places WHERE key = ?').get(key);
    const has = row && q(`SELECT 1 FROM posts p WHERE place_id = :id AND ${seen('p')}`).get({ id: row.id, me: me.id });
    if (!l && !has) return null;
    const { name, district, city, country, mark, lat, lng } = l ?? row;
    return { id: has ? row.id : null, key, name, district: district ?? null, city: city ?? null, country: country ?? null, mark: mark ?? null, kind: l ? 'landmark' : row.kind, lat: lat ?? null, lng: lng ?? null };
  }
  const wished = (key, me) => !!q('SELECT 1 FROM wishes WHERE user_id = ? AND place_key = ?').get(me.id, key);
  /** E-postasını bir gün içinde doğrulamayan hesap paylaşım ve yorum yapamaz. */
  function mustBeVerified(me) {
    if (!me.email) fail(403, 'Devam etmek için önce hesabına e-posta bağla: Ayarlar > E-posta.');
    if (mailer && me.email_at && !me.verified_at && Date.now() - me.email_at > DAY) fail(403, 'Devam etmek için e-postanı doğrula. Ayarlar’daki E-posta bölümünden yeni bağlantı isteyebilirsin.');
  }
  function sendVerification(user) {
    if (!mailer) return;
    const token = randomBytes(32).toString('base64url');
    q('DELETE FROM verifies WHERE user_id = ?').run(user.id);
    q('INSERT INTO verifies VALUES (?, ?, ?, ?)').run(sha(token), user.id, user.email, Date.now() + 3 * DAY);
    mailer({ to: user.email, subject: 'Damga e-postanı doğrula',
      text: `Merhaba ${user.username},\n\nE-posta adresini doğrulamak için bu bağlantıyı aç:\n${publicUrl}/onay/${token}\n\nBağlantı üç gün geçerlidir. Damga'da hesap açmadıysan bu e-postayı yok say.\n\nDamga` })
      .catch((e) => console.error(e.message));
  }
  const nameTaken = (name, userId = 0) => q('SELECT 1 FROM users WHERE username = ? AND id <> ?').get(name, userId)
    || q('SELECT 1 FROM old_names WHERE username = ? AND user_id <> ? AND until > ?').get(name, userId, Date.now());
  /** Aynı e-postayla ikinci hesap açılmaz. Doğrulanmamış bir hesap adresi yalnızca bir gün tutar, yoksa başkasının adresi kapatılabilirdi. */
  function claimEmail(email, userId = 0) {
    if (q('SELECT 1 FROM banned WHERE email = ? AND until > ?').get(mailHash(email), Date.now())) fail(403, 'Bu e-postayla hesap açılamaz.');
    if (mailer) q('UPDATE users SET email = NULL WHERE email = ? AND verified_at IS NULL AND email_at < ? AND id <> ?').run(email, Date.now() - DAY, userId);
    if (q('SELECT 1 FROM users WHERE email = ? AND id <> ?').get(email, userId)) fail(409, 'Bu e-postayla açılmış bir hesap var. Giriş yap ya da şifreni yenile.');
  }
  /** Eski kullanıcı adıyla gelen bağlantılar yeni hesaba gider. */
  const nowOf = (name) => (q('SELECT 1 FROM users WHERE username = ?').get(name) ? name
    : q('SELECT u.username FROM old_names o JOIN users u ON u.id = o.user_id WHERE o.username = ?').get(name)?.username ?? name);
  const ownerOf = (postId) => q('SELECT user_id FROM posts WHERE id = ?').get(postId).user_id;
  const getPost = (id, me) => {
    const r = q(`${POST_SELECT} WHERE p.id = :id AND ${seen('p')}`).get({ me: me.id, id })
      // Yönetici, şikâyet edilen damgayı gizli hesapta ya da incelemede olsa da görür.
      ?? (me.admin && q(`${POST_SELECT} WHERE p.id = :id AND EXISTS (SELECT 1 FROM reports r WHERE (r.kind = 'post' AND r.target_id = p.id) OR (r.kind = 'comment' AND r.target_id IN (SELECT id FROM comments WHERE post_id = p.id)))`).get({ me: me.id, id }));
    return r ? shapePost(r) : fail(404, 'Bu damga bulunamadı.');
  };
  const getUser = (name, me) => q(`SELECT * FROM users u WHERE username = :name AND ${visible('u.id')}`).get({ name: nowOf(name), me: me.id })
    ?? fail(404, 'Böyle bir kullanıcı yok.');
  function notify(userId, actorId, kind, postId = null, commentId = null) {
    if (userId === actorId) return;
    q('INSERT INTO notifications (user_id, actor_id, kind, post_id, comment_id, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(userId, actorId, kind, postId, commentId, Date.now());
    pushTo(userId, actorId, kind, postId, commentId);
  }
  const SAY = { like: 'fotoğrafını beğendi', follow: 'seni takip etmeye başladı', invite: 'davetinle katıldı', comment: 'yorum yaptı', reply: 'yorumuna yanıt verdi',
    mention: 'senden bahsetti', clike: 'yorumunu beğendi', with: 'seni bir damgaya etiketledi', request: 'seni takip etmek istiyor', accept: 'takip isteğini kabul etti', send: 'sana bir damga gönderdi' };
  function pushTo(userId, actorId, kind, postId, commentId) {
    // Kapatılan türler ve sessize alınan kişiler telefona gitmez, Bildirimler sayfasında görünür.
    if (q('SELECT quiet FROM users WHERE id = ?').get(userId).quiet.split(',').includes(GROUPS[kind]) || q('SELECT 1 FROM mutes WHERE user_id = ? AND muted_id = ?').get(userId, actorId)) return;
    const { username } = q('SELECT username FROM users WHERE id = ?').get(actorId);
    const body = commentId && kind !== 'clike' ? q('SELECT body FROM comments WHERE id = ?').get(commentId).body : '';
    sendPush(userId, { title: `${username} ${SAY[kind]}`, body: body.slice(0, 140), url: kind === 'request' ? '/bildirimler' : postId ? `/d/${postId}` : `/u/${username}` });
  }
  /** Uygulamanın kendi duyurusu: şikâyet sonucu, uyarı, yöneticiye yeni şikâyet. */
  const tell = (userId, title, body, url) => announce([addNotice(db, userId, title, body, url)]);
  const announce = (list) => list.forEach((n) => sendPush(n.userId, { title: n.title, body: n.body.slice(0, 140), url: n.url ?? '/bildirimler' }));
  function sendPush(userId, message) {
    for (const d of q('SELECT * FROM push_devices WHERE user_id = ?').all(userId)) {
      push.send(d, message).then((ok) => { if (!ok && db.isOpen) q('DELETE FROM push_devices WHERE endpoint = ?').run(d.endpoint); })
        .catch((e) => console.warn('Bildirim gönderilemedi:', e.message));
    }
  }
  /** Metinde adı geçenlere haber verir; `told` içindekiler zaten haberdardır. */
  function notifyMentions(names, me, told, postId, commentId = null) {
    for (const name of [...names].slice(0, 5)) {
      const u = q(`SELECT id FROM users u WHERE username = :name AND ${visible('u.id')}`).get({ name: nowOf(name), me: me.id });
      if (u && !told.has(u.id) && q(`SELECT 1 FROM posts p WHERE p.id = :id AND ${seen('p')}`).get({ id: postId, me: u.id })) notify(u.id, me.id, 'mention', postId, commentId);
    }
  }
  /** Birlikte gidilenler: yalnızca takipleştiğin (tek yönlü de olur) kişiler eklenebilir. */
  function readPeople(value, me) {
    if (!Array.isArray(value) || value.length > 10) fail(400, 'En fazla 10 kişi ekleyebilirsin.');
    return [...new Set(value)].map((name) => q(`SELECT u.id FROM users u WHERE u.username = :name AND u.id <> :me AND ${visible('u.id')} AND EXISTS
      (SELECT 1 FROM follows WHERE (follower_id = :me AND followed_id = u.id) OR (follower_id = u.id AND followed_id = :me))`)
      .get({ name: String(name), me: me.id })?.id ?? fail(400, 'Yalnızca takipleştiğin kişileri ekleyebilirsin.'));
  }
  function setPeople(postId, me, ids, silent) {
    const old = q('SELECT user_id AS id FROM post_people WHERE post_id = ?').all(postId).map((r) => r.id);
    for (const id of old) if (!ids.includes(id)) dropPerson(postId, id);
    for (const id of ids) if (!old.includes(id)) { q('INSERT INTO post_people VALUES (?, ?)').run(postId, id); if (!silent) notify(id, me.id, 'with', postId); }
  }
  /** Akış sırası: yayınlanma anı. Aynı milisaniyeye düşenler çakışmasın diye hep artar. */
  const nextRank = () => Math.max(Date.now(), (q('SELECT MAX(rank) AS n FROM posts').get().n ?? 0) + 1);
  /** Bekletilen damgayı yayınlar; etiketlenenler ancak şimdi haber alır. */
  function publish({ id, user_id: userId, note }) {
    q('UPDATE posts SET visible_at = NULL, rank = ? WHERE id = ?').run(nextRank(), id);
    const people = q('SELECT user_id AS id FROM post_people WHERE post_id = ?').all(id).map((r) => r.id);
    for (const p of people) notify(p, userId, 'with', id);
    notifyMentions(mentions(note), { id: userId }, new Set(people), id);
  }
  const release = (now = Date.now()) => {
    q('SELECT id, user_id, note FROM posts WHERE visible_at <= ?').all(now).forEach(publish);
    q('DELETE FROM place_options WHERE until <= ?').run(now);
  };
  function dropPerson(postId, userId) {
    q('DELETE FROM post_people WHERE post_id = ? AND user_id = ?').run(postId, userId);
    q("DELETE FROM notifications WHERE kind = 'with' AND post_id = ? AND user_id = ?").run(postId, userId);
  }
  const unnotify = (actorId, kind, col, id) => q(`DELETE FROM notifications WHERE actor_id = ? AND kind = ? AND ${col} = ?`).run(actorId, kind, id);
  /** Gönderilen damga sonradan görünmez olduysa bildirimi de görünmez. */
  const STILL = `(n.kind <> 'send' OR EXISTS (SELECT 1 FROM posts s WHERE s.id = n.post_id AND ${seen('s')}))`;
  const LIST_USER = `SELECT u.username, u.name, u.avatar, u.bio, u.private,
    EXISTS (SELECT 1 FROM follow_requests WHERE follower_id = :me AND followed_id = u.id) AS requested,
    EXISTS (SELECT 1 FROM follows WHERE follower_id = :me AND followed_id = u.id) AS following FROM users u`;
  const SEND_TO = `SELECT x.*, EXISTS (SELECT 1 FROM notifications WHERE kind = 'send' AND actor_id = :me AND user_id = x.id AND post_id = :post) AS sent
    FROM (${LIST_USER.replace('SELECT ', 'SELECT u.id, ')}) x JOIN users u ON u.id = x.id JOIN posts p ON p.id = :post
    WHERE u.id <> :me AND u.id <> p.user_id AND ${visible('u.id')} AND ${seen('p', 'u.id')}
      AND EXISTS (SELECT 1 FROM follows WHERE (follower_id = :me AND followed_id = u.id) OR (follower_id = u.id AND followed_id = :me))`;
  const sendable = (post) => (post.waitsUntil || post.held) && fail(409, post.held ? 'Bu damga incelemede, şimdilik gönderilemez.' : 'Bu damga henüz yayınlanmadı.');
  const shapeListed = (u) => ({ ...shapeUser(u), bio: u.bio, private: !!u.private, following: !!u.following, requested: !!u.requested });
  const follow = (a, b) => q('INSERT INTO follows VALUES (?, ?, ?) ON CONFLICT DO NOTHING').run(a, b, Date.now()).changes;
  function accept(from, me) {
    if (!q('DELETE FROM follow_requests WHERE follower_id = ? AND followed_id = ?').run(from, me.id).changes) return;
    unnotify(from, 'request', 'user_id', me.id);
    if (follow(from, me.id)) notify(from, me.id, 'accept');
  }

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
    return token && q(`SELECT u.*, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token = ? AND s.expires_at > ?`).get(sha(token), Date.now());
  }
  /** Uygulamayı kullanan kişinin oturumu kapanmaz: süre günde bir uzatılır. */
  function renew(ctx) {
    if (ctx.me.expires_at > Date.now() + (SESSION_DAYS - 1) * DAY) return;
    const token = tokenOf(ctx.req);
    q('UPDATE sessions SET expires_at = ? WHERE token = ?').run(Date.now() + SESSION_DAYS * DAY, sha(token));
    setCookie(ctx, token, SESSION_DAYS * 86400);
  }

  /** Başkasının göreceği damgalar: bekletilenler ve incelemedekiler sayılmaz. */
  const PUBLIC_ONLY = 'p.visible_at IS NULL AND p.hidden_at IS NULL';
  const badges = (userId, own = true) => badgesOf(q(`SELECT p.hour, p.taken_at, p.tz, pl.id, pl.name, pl.kind, pl.mark, pl.city, pl.country
    FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.user_id = ? ${own ? '' : `AND ${PUBLIC_ONLY}`}`).all(userId)
    .map(({ hour, taken_at: t, tz, ...place }) => ({ hour, month: localTime(t, tz).month, place })), completed(visitsOf(userId, own)).length);

  /** Aynı yere bir günde en fazla 5 damga. */
  function roomAt(me, key) {
    if (q('SELECT COUNT(*) AS n FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.user_id = ? AND p.rank > ? AND pl.key = ?').get(me.id, Date.now() - DAY, key).n >= 5) {
      fail(429, 'Bu yere son 24 saatte 5 damga bastın. Aynı gezinin fotoğraflarını tek damgada toplayabilirsin.');
    }
  }
  function placeId(place) {
    q('INSERT INTO places (key, name, district, city, country, kind, mark, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING')
      .run(place.key, place.name, place.district ?? null, place.city ?? null, place.country ?? null, place.kind, place.mark ?? null, place.lat ?? null, place.lng ?? null);
    return q('SELECT id FROM places WHERE key = ?').get(place.key).id;
  }
  /** Yeri sonradan düzeltebilmek için o an bulunan yerlerin adları saklanır. Uzaklıklar yazılmaz: onlardan konum hesaplanabilirdi. */
  const keepOptions = (postId, { candidates, area }) => q('INSERT INTO place_options VALUES (?, ?, ?)')
    .run(postId, JSON.stringify({ candidates: candidates.map((c) => ({ ...c, distance: null })), area }), Date.now() + DAY);
  const optionsOf = (postId, me) => JSON.parse(q('SELECT o.found FROM place_options o JOIN posts p ON p.id = o.post_id WHERE o.post_id = ? AND p.user_id = ? AND o.until > ?')
    .get(postId, me.id, Date.now())?.found ?? fail(404, 'Yer yalnızca ilk 24 saat içinde düzeltilebilir.'));

  /** Bulunan yerlerden (`candidates`, `area`) seçileni mekana çevirir. */
  function choosePlace(b, { candidates, area }) {
    const { country = null } = area ?? {};
    // Bağlantı yokken çekilen damganın yeri, gönderilirken burada bulunur.
    if (b.placeKey === 'auto') b = { ...b, placeKey: candidates[0]?.key ?? 'area' };
    if (b.placeKey === 'area') {
      if (!area?.city) fail(422, 'İlçe bilgisi bulunamadı. Başka bir seçenek dene.');
      const name = [area.district, area.city].filter(Boolean).join(', ');
      return { key: `area:${country ? `${country}:` : ''}${name}`, name, ...area, kind: 'area' };
    }
    if (b.placeKey === 'custom') {
      const name = text(b.placeName, 60, 'Mekan adı');
      if (name.length < 2) fail(400, 'Mekanın adını yaz.');
      const where = [area?.district, area?.city].filter(Boolean).join(', ');
      return { key: `custom:${country ? `${country}:` : ''}${where}:${name.toLocaleLowerCase('tr')}`, name, district: area?.district, city: area?.city, country, kind: 'custom' };
    }
    const c = candidates.find((x) => x.key === b.placeKey);
    if (!c) fail(422, 'Seçilen mekan bulunduğun konumla eşleşmiyor.');
    return { ...c, kind: c.landmark ? 'landmark' : 'osm' };
  }

  const readJpeg = (data) => {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(typeof data === 'string' ? data : '');
    const photo = m && Buffer.from(m[1], 'base64');
    return !photo || photo.length < 100 || photo.readUIntBE(0, 3) !== 0xffd8ff ? fail(400, 'Fotoğraf okunamadı. Tekrar dene.') : photo;
  };
  /** data:image/jpeg metnini (varsa küçük kopyasıyla) dosyaya yazar, dosya adını döndürür. */
  async function savePhoto(data, thumb) {
    const photo = readJpeg(data); const small = thumb == null ? null : readJpeg(thumb);
    const name = randomBytes(16).toString('hex');
    await fs.promises.writeFile(path.join(photoDir, `${name}.jpg`), photo);
    if (small) await fs.promises.writeFile(path.join(photoDir, `${name}-k.jpg`), small);
    return `${name}.jpg`;
  }
  /** Kullanıcının her yere ilk gidişi. */
  const visitsOf = (userId, own = true) => new Map(q(`SELECT pl.key, MIN(p.taken_at) AS at, p.tz, p.hide_time AS hide FROM posts p JOIN places pl ON pl.id = p.place_id
    WHERE p.user_id = ? ${own ? '' : `AND ${PUBLIC_ONLY}`} GROUP BY pl.id`).all(userId).map(({ hide, ...r }) => [r.key, { ...r, at: hide ? dayOnly(r.at, r.tz) : r.at }]));
  const recapRows = (me) => q(`SELECT p.id, p.taken_at, p.tz, pl.id AS placeId, pl.name, pl.city, pl.country, pl.kind, pl.mark,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes
    FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.user_id = ?`).all(me.id)
    .map((r) => ({ id: r.id, takenAt: r.taken_at, tz: r.tz, likes: r.likes, place: { id: r.placeId, name: r.name, city: r.city, country: r.country, kind: r.kind, mark: r.mark } }));
  const removePhoto = async (name) => removePhotoFiles(photoDir, name);

  /** Gezilen yerler, ilk gidiş sırasıyla; devamı olup olmadığı anlaşılsın diye bir fazla döner. */
  const placesOf = (userId, own, from = 0, city = null) => q(`SELECT pl.id, pl.name, pl.district, pl.city, pl.country, pl.kind, pl.mark, COUNT(*) AS posts, MIN(p.taken_at) AS firstAt, p.tz, p.hide_time AS hideTime
      FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.user_id = :id ${own ? '' : `AND ${PUBLIC_ONLY}`} AND (:city IS NULL OR (pl.city = :city AND pl.country IS NULL))
      GROUP BY pl.id ORDER BY firstAt DESC, pl.id DESC LIMIT ${PLACES + 1} OFFSET :from`).all({ id: userId, city, from })
    .map((p) => ({ ...p, hideTime: !!p.hideTime, firstAt: p.hideTime ? dayOnly(p.firstAt, p.tz) : p.firstAt }));
  /** Listeleri görülebilen kişi: gizli hesapta yalnızca takipçiler. */
  function open(name, me) {
    const u = getUser(name, me);
    if (u.private && u.id !== me.id && !q('SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?').get(me.id, u.id)) fail(403, 'Bu hesap gizli.');
    return u;
  }

  const shared = (token) => q(`${POST_SELECT} WHERE p.share = :token AND ${PUBLIC_ONLY}`).get({ me: 0, token });

  /** Yeni şikâyet: yöneticiye haber gider; yeterince kişi şikâyet ettiyse içerik incelenene kadar gizlenir. */
  function triage(kind, id) {
    const total = q('SELECT COUNT(*) AS n FROM reports WHERE kind = ? AND target_id = ?').get(kind, id).n;
    if (total === 1) for (const a of q('SELECT id FROM users WHERE admin = 1').all()) tell(a.id, 'Yeni şikâyet', 'İncelemek için dokun.', '/yonetim');
    if (kind === 'user') return;
    // Yeni açılmış hesaplarla içerik gizletilemesin diye en az bir günlük hesaplar sayılır.
    const old = q('SELECT COUNT(*) AS n FROM reports r JOIN users u ON u.id = r.reporter_id WHERE r.kind = ? AND r.target_id = ? AND u.created_at < ?').get(kind, id, Date.now() - DAY).n;
    const [table, what] = { post: ['posts', 'Damgan'], comment: ['comments', 'Yorumun'], tip: ['tips', 'Mekan yorumun'] }[kind];
    if (old >= HOLD_AFTER && q(`UPDATE ${table} SET hidden_at = ? WHERE id = ? AND hidden_at IS NULL AND cleared_at IS NULL`).run(Date.now(), id).changes) {
      tell(q(`SELECT user_id AS id FROM ${table} WHERE id = ?`).get(id).id, `${what} incelemeye alındı`, 'Birkaç kişi şikâyet etti. İnceleme bitene kadar yalnızca sen görüyorsun; sonucu buradan bildireceğiz.', kind === 'post' ? `/d/${id}` : null);
    }
  }
  /** Haritadaki bütün bilinen yerler: [anahtar, ad, ilçe, şehir, ülke, enlem, boylam, simge]. Herkes için aynıdır, bir kez hazırlanır. */
  let atlasFile;
  const atlasReply = async () => {
    if (!atlasFile) {
      const raw = Buffer.from(JSON.stringify([...atlas.values()].map((l) => [l.key, l.name, l.district ?? '', l.city ?? '', l.country ?? '', l.lat, l.lng, markOf(l).glyph])));
      atlasFile = { raw, gz: await gzip(raw) };
    }
    return atlasFile;
  };

  const admin = adminRoutes({ db, q, fail, text, limit, checkPassword, announce, sendPush, setup, publicOnly: PUBLIC_ONLY, postSelect: POST_SELECT, shapePost, shapeUser, photoDir, fold, sessionDays: SESSION_DAYS });
  const routes = [
    ...admin.routes,
    ['POST', '/api/register', async (ctx) => {
      const username = readUsername(ctx.body.username);
      const { password } = ctx.body;
      // E-posta kayıtta istenmez; paylaşım ve yorumdan önce bağlanması gerekir.
      const email = ctx.body.email == null ? null : readEmail(ctx.body.email);
      readPassword(password);
      if (ctx.body.terms !== true) fail(400, 'Devam etmek için kullanım koşullarını kabul etmelisin.');
      limit(`kayit-dene|${ipOf(ctx.req)}`, 60, 60 * 60e3, 'Çok fazla deneme yapıldı. Bir saat sonra tekrar dene.');
      if (reserved(username)) fail(409, 'Bu kullanıcı adı ayrılmış.');
      if (nameTaken(username)) fail(409, 'Bu kullanıcı adı alınmış.');
      if (email) claimEmail(email);
      limit(`kayit|${ipOf(ctx.req)}`, 20, 60 * 60e3, 'Bu bağlantıdan çok fazla hesap açıldı. Bir saat sonra tekrar dene.');
      const hash = await hashPassword(password);
      if (email) claimEmail(email); // bu sırada başkası almış olabilir
      q('DELETE FROM old_names WHERE username = ?').run(username);
      const r = q('INSERT INTO users (username, password, email, email_at, terms_at, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING')
        .run(username, hash, email, email && Date.now(), Date.now(), Date.now());
      if (!r.changes) fail(409, 'Bu kullanıcı adı alınmış.');
      const id = Number(r.lastInsertRowid);
      // Davetle gelen kişi ile davet eden birbirini takip eder.
      const host = typeof ctx.body.invitedBy === 'string' && q('SELECT id FROM users WHERE username = ?').get(nowOf(ctx.body.invitedBy));
      if (host && host.id !== id) {
        for (const [a, b] of [[id, host.id], [host.id, id]]) q('INSERT INTO follows VALUES (?, ?, ?) ON CONFLICT DO NOTHING').run(a, b, Date.now());
        notify(host.id, id, 'invite');
      }
      startSession(ctx, id);
      const user = q('SELECT * FROM users WHERE id = ?').get(id);
      if (email) sendVerification(user);
      return shapeMe(user);
    }, true],
    // Şifremi unuttum: hesabın var olup olmadığı yanıttan anlaşılmaz.
    ['POST', '/api/forgot', ({ req, body }) => {
      if (!mailer) fail(503, 'E-posta gönderimi henüz ayarlanmadı.');
      const who = text(body.who, 200, 'Kullanıcı adı ya da e-posta').toLowerCase().replace(/^@/, '') || fail(400, 'Kullanıcı adını ya da e-postanı yaz.');
      const now = Date.now();
      const late = 'Çok fazla istek gönderildi. Bir saat sonra tekrar dene.';
      limit(`sifre-ip|${ipOf(req)}`, 20, 60 * 60e3, late);
      limit(`sifre|${who}`, 3, 60 * 60e3, late);
      const users = q('SELECT id, username, email FROM users WHERE email IS NOT NULL AND (username = ?1 OR email = ?1) LIMIT 5').all(nowOf(who));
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
      q('UPDATE users SET password = ?, temp_password = 0, verified_at = COALESCE(verified_at, ?) WHERE id = ?').run(hash, Date.now(), user.id); // bağlantı e-postaya gitti
      q('DELETE FROM sessions WHERE user_id = ?').run(user.id); // eski şifreyle açılmış oturumlar kapanır
      startSession(ctx, user.id);
      return shapeMe(q('SELECT * FROM users WHERE id = ?').get(user.id));
    }, true],
    ['POST', '/api/verify', ({ body }) => {
      const v = q('SELECT * FROM verifies WHERE token = ? AND expires_at > ?').get(sha(String(body.token ?? '')), Date.now())
        ?? fail(410, 'Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Ayarlar’daki E-posta bölümünden yenisini iste.');
      q('DELETE FROM verifies WHERE user_id = ?').run(v.user_id);
      q('UPDATE users SET verified_at = ? WHERE id = ? AND email = ?').run(Date.now(), v.user_id, v.email);
      return {};
    }, true],
    ['POST', '/api/me/verify', ({ me }) => {
      if (!mailer) fail(503, 'E-posta gönderimi henüz ayarlanmadı.');
      if (!me.email || me.verified_at) return {};
      limit(`onay|${me.id}`, 3, 60 * 60e3, 'Çok fazla istek gönderildi. Bir saat sonra tekrar dene.');
      sendVerification(me);
      return {};
    }],
    ['POST', '/api/me/password', async (ctx) => {
      const { me, body } = ctx;
      const next = readPassword(body.next);
      limit(`sifre-degis|${me.id}`, 10, 15 * 60e3, 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar dene.');
      if (typeof body.password !== 'string' || !(await checkPassword(body.password.slice(0, 200), me.password))) fail(403, 'Şu anki şifren yanlış.');
      q('UPDATE users SET password = ?, temp_password = 0 WHERE id = ?').run(await hashPassword(next), me.id);
      q('DELETE FROM sessions WHERE user_id = ? AND token <> ?').run(me.id, sha(tokenOf(ctx.req)));
      q('DELETE FROM resets WHERE user_id = ?').run(me.id);
      return {};
    }],
    // Eski ad 30 gün başkasına verilmez, böylece hemen taklit edilemez.
    ['POST', '/api/me/username', ({ me, body }) => {
      const name = readUsername(body.username);
      if (name === me.username) return shapeMe(me);
      if (me.official) fail(403, 'Resmi hesabın adı değiştirilemez.');
      if (reserved(name)) fail(409, 'Bu kullanıcı adı ayrılmış.');
      const left = Math.ceil(((me.renamed_at ?? 0) + 30 * DAY - Date.now()) / DAY);
      if (left > 0) fail(429, `Kullanıcı adını 30 günde bir değiştirebilirsin. ${left} gün kaldı.`);
      if (nameTaken(name, me.id)) fail(409, 'Bu kullanıcı adı alınmış.');
      q('DELETE FROM old_names WHERE username = ?').run(name);
      q('INSERT INTO old_names VALUES (?, ?, ?) ON CONFLICT (username) DO UPDATE SET user_id = excluded.user_id, until = excluded.until').run(me.username, me.id, Date.now() + 30 * DAY);
      q('UPDATE users SET username = ?, renamed_at = ? WHERE id = ?').run(name, Date.now(), me.id);
      return shapeMe(q('SELECT * FROM users WHERE id = ?').get(me.id));
    }],
    ['GET', '/api/me/export', async ({ me, res }) => {
      limit(`indir|${me.id}`, 5, 60 * 60e3, 'Verilerini saatte en çok 5 kez indirebilirsin.');
      const all = (sql) => db.prepare(sql).all({ id: me.id });
      const when = (rows) => rows.map((r) => ({ ...r, ...(r.tarih && { tarih: new Date(r.tarih).toISOString() }) }));
      const posts = all('SELECT p.id, p.photo AS fotograf, p.note AS aciklama, pl.name AS mekan, pl.district AS ilce, pl.city AS il, p.taken_at AS tarih, p.tz AS saatDilimi FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.user_id = :id ORDER BY p.id');
      const names = (sql) => all(sql).map((r) => r.ad);
      const data = { kullaniciAdi: me.username, ad: me.name, hakkinda: me.bio, eposta: me.email, kayitTarihi: new Date(me.created_at).toISOString(), profilFotografi: me.avatar,
        gizliHesap: !!me.private, damgalar: when(posts), sorunBildirimleri: when(all('SELECT body AS yazi, place_name AS mekan, device AS cihaz, created_at AS tarih FROM problems WHERE user_id = :id')), mekanYorumlari: when(all('SELECT pl.name AS mekan, t.stars AS puan, t.body AS yorum, t.created_at AS tarih FROM tips t JOIN places pl ON pl.id = t.place_id WHERE t.user_id = :id')), yorumlar: when(all('SELECT post_id AS damga, body AS yorum, created_at AS tarih FROM comments WHERE user_id = :id ORDER BY id')),
        begenilenDamgalar: names('SELECT post_id AS ad FROM likes WHERE user_id = :id'), kaydedilenDamgalar: names('SELECT post_id AS ad FROM saves WHERE user_id = :id'),
        gidilecekler: names('SELECT place_key AS ad FROM wishes WHERE user_id = :id').map((k) => atlas.get(k)?.name ?? k),
        takipEdilenler: names('SELECT u.username AS ad FROM follows f JOIN users u ON u.id = f.followed_id WHERE f.follower_id = :id'),
        takipciler: names('SELECT u.username AS ad FROM follows f JOIN users u ON u.id = f.follower_id WHERE f.followed_id = :id'),
        sessizeAlinanlar: names('SELECT u.username AS ad FROM mutes m JOIN users u ON u.id = m.muted_id WHERE m.user_id = :id'),
        engellenenler: names('SELECT u.username AS ad FROM blocks b JOIN users u ON u.id = b.blocked_id WHERE b.user_id = :id') };
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="damga-verilerim.zip"', 'Cache-Control': 'no-store' });
      await writeZip(res, [['veriler.json', async () => Buffer.from(JSON.stringify(data, null, 2))],
        ...[...new Set([me.avatar, ...photosOf(db, 'user_id', me.id)].filter(Boolean))].map((f) => [`fotograflar/${f}`, () => fs.promises.readFile(path.join(photoDir, f))])]);
    }],
    ['POST', '/api/login', async (ctx) => {
      const username = nowOf(text(ctx.body.username, 40, 'Kullanıcı adı').toLowerCase().replace(/^@/, ''));
      const password = typeof ctx.body.password === 'string' ? ctx.body.password.slice(0, 200) : '';
      const id = `${ipOf(ctx.req)}|${username}`;
      limit(id, 10, 15 * 60e3, 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar dene.');
      const user = q('SELECT * FROM users WHERE username = ?').get(username);
      if (!user || !(await checkPassword(password, user.password))) fail(401, 'Kullanıcı adı ya da şifre yanlış.');
      attempts.delete(id);
      startSession(ctx, user.id);
      return shapeMe(user);
    }, true],
    // Davet sayfası giriş yapmadan açılır; yalnızca ad döner.
    ['GET', '/api/invite/:name', ({ params }) => q('SELECT username, name FROM users WHERE username = ?').get(nowOf(params.name))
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
      if (me.suspended_until > Date.now() && ['name', 'bio', 'avatar'].some((k) => k in body)) fail(403, 'Hesabın askıdayken profilini değiştiremezsin.');
      // E-posta hesabı geri almaya yarar; bu yüzden değiştirmek şifre ister.
      if ('email' in body && body.email !== me.email) {
        const email = readEmail(body.email);
        limit(`eposta|${me.id}`, 10, 15 * 60e3, 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar dene.');
        if (typeof body.password !== 'string' || !(await checkPassword(body.password.slice(0, 200), me.password))) fail(403, 'Şifre yanlış.');
        claimEmail(email, me.id);
        q('UPDATE users SET email = ?, email_at = ?, verified_at = NULL WHERE id = ?').run(email, Date.now(), me.id);
        sendVerification({ ...me, email });
        q('DELETE FROM resets WHERE user_id = ?').run(me.id);
      }
      if ('name' in body) q('UPDATE users SET name = ? WHERE id = ?').run(text(body.name, 40, 'Ad'), me.id);
      if ('bio' in body) q('UPDATE users SET bio = ? WHERE id = ?').run(text(body.bio, 160, 'Hakkında'), me.id);
      if ('private' in body) {
        q('UPDATE users SET private = ? WHERE id = ?').run(body.private === true ? 1 : 0, me.id);
        // Hesap açılınca bekleyen istekler kendiliğinden kabul edilir.
        if (body.private !== true) for (const x of q('SELECT follower_id AS id FROM follow_requests WHERE followed_id = ?').all(me.id)) accept(x.id, me);
      }
      if ('quiet' in body) q('UPDATE users SET quiet = ? WHERE id = ?').run([...new Set(Object.values(GROUPS))].filter((g) => Array.isArray(body.quiet) && body.quiet.includes(g)).join(','), me.id);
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
      if (me.official) fail(403, 'Resmi hesap silinemez.');
      if (typeof body.password !== 'string' || !(await checkPassword(body.password.slice(0, 200), me.password))) fail(403, 'Şifre yanlış.');
      const files = photosOf(db, 'user_id', me.id);
      q('DELETE FROM users WHERE id = ?').run(me.id);
      await Promise.all([...files, me.avatar].filter(Boolean).map(removePhoto));
      setCookie(ctx, '', 0);
      return {};
    }],
    ['GET', '/api/me/blocked', ({ me }) => q(`SELECT u.username, u.name, u.avatar FROM blocks b JOIN users u ON u.id = b.blocked_id
      WHERE b.user_id = ? ORDER BY u.username`).all(me.id).map(shapeUser)],
    ['GET', '/api/me/muted', ({ me }) => q(`SELECT u.username, u.name, u.avatar FROM mutes m JOIN users u ON u.id = m.muted_id
      WHERE m.user_id = ? ORDER BY u.username`).all(me.id).map(shapeUser)],
    ['GET', '/api/requests', ({ me }) => q(`${LIST_USER} JOIN follow_requests f ON f.follower_id = u.id WHERE f.followed_id = :me AND ${visible('u.id')}
      ORDER BY f.created_at DESC LIMIT 100`).all({ me: me.id }).map(shapeListed)],
    ['PUT', '/api/requests/:name', ({ me, params }) => { accept(getUser(params.name, me).id, me); return {}; }],
    ['DELETE', '/api/requests/:name', ({ me, params }) => {
      const u = getUser(params.name, me);
      q('DELETE FROM follow_requests WHERE follower_id = ? AND followed_id = ?').run(u.id, me.id);
      unnotify(u.id, 'request', 'user_id', me.id);
      return {};
    }],

    ['GET', '/api/notifications', ({ me }) => {
      const rows = q(`SELECT n.id, n.kind, n.created_at AS createdAt, n.post_id AS postId, n.comment_id AS commentId, u.username, u.name, u.avatar,
          p.photo, pl.name AS place, c.body, n.created_at > :seen AS fresh,
          EXISTS (SELECT 1 FROM follows WHERE follower_id = :me AND followed_id = u.id) AS following
        FROM notifications n JOIN users u ON u.id = n.actor_id LEFT JOIN posts p ON p.id = n.post_id
        LEFT JOIN comments c ON c.id = n.comment_id LEFT JOIN places pl ON pl.id = p.place_id
        WHERE n.user_id = :me AND n.kind <> 'request' AND ${STILL} AND ${visible('n.actor_id')} ORDER BY n.id DESC LIMIT 400`).all({ me: me.id, seen: me.seen_at });
      // Aynı şeyin beğenileri tek satırda toplanır: "mert34 ve 12 kişi daha".
      const groups = new Map();
      for (const r of rows) {
        const key = r.kind === 'like' ? `like${r.postId}` : r.kind === 'clike' ? `clike${r.commentId}` : r.id;
        if (groups.has(key)) { groups.get(key).others++; continue; }
        groups.set(key, { id: r.id, kind: r.kind, createdAt: r.createdAt, postId: r.postId, body: r.body, fresh: !!r.fresh, others: 0, ...(r.kind === 'send' && { place: r.place }),
          photo: r.photo && thumbOf(r.photo), user: { ...shapeUser(r), following: !!r.following } });
      }
      const notices = q('SELECT id, title, body, url, created_at AS createdAt, created_at > ? AS fresh FROM notices WHERE user_id = ? ORDER BY id DESC LIMIT 60').all(me.seen_at, me.id)
        .map((n) => ({ ...n, id: `d${n.id}`, kind: 'notice', fresh: !!n.fresh }));
      return [...groups.values(), ...notices].sort((a, b) => b.createdAt - a.createdAt).slice(0, 60);
    }],
    ['GET', '/api/notifications/count', ({ me }) => q(`SELECT (SELECT COUNT(*) FROM notifications n
      WHERE n.user_id = :me AND n.created_at > :seen AND ${STILL} AND ${visible('n.actor_id')}) + (SELECT COUNT(*) FROM notices WHERE user_id = :me AND created_at > :seen) AS count`).get({ me: me.id, seen: me.seen_at })],
    ['POST', '/api/notifications/seen', ({ me }) => { q('UPDATE users SET seen_at = ? WHERE id = ?').run(Date.now(), me.id); return {}; }],

    ['POST', '/api/nearby', ({ body }) => recognizer(readPoint(body))],
    ['POST', '/api/posts', async ({ me, body }) => {
      mustBeVerified(me);
      // Yanıt telefona ulaşmadıysa aynı damga yeniden gönderilir; ikinci kez basılmaz.
      const client = /^[\w-]{8,64}$/.test(body.client ?? '') ? body.client : null;
      const twin = () => client && q('SELECT id FROM posts WHERE user_id = ? AND client = ?').get(me.id, client);
      const again = () => ({ ...getPost(twin().id, me), first: false, completed: [], earned: [] });
      if (twin()) return again();
      const note = text(body.note, 300, 'Not');
      const people = readPeople(body.people ?? [], me);
      const extra = body.more ?? [];
      if (!Array.isArray(extra) || extra.length >= MAX_PHOTOS) fail(400, `Bir damgaya en fazla ${MAX_PHOTOS} fotoğraf eklenir.`);
      const delay = body.delay ?? 0;
      if (!DELAYS.includes(delay)) fail(400, 'Paylaşma zamanını listeden seç.');
      const found = await recognizer(readPoint(body));
      const place = choosePlace(body, found);
      // Çekim saati cihazdan gelir. Bağlantısız çekilenler sonradan gönderilebildiği için bir haftaya kadar kabul edilir.
      const now = Date.now();
      const takenAt = Number.isInteger(body.takenAt) && body.takenAt <= now && body.takenAt > now - 7 * DAY ? body.takenAt : now;
      const tz = readTimeZone(body.tz);
      const { hour } = localTime(takenAt, tz);
      const visibleAt = takenAt + delay * 6e4 > now ? takenAt + delay * 6e4 : null;
      if (q('SELECT COUNT(*) AS n FROM posts WHERE user_id = ? AND rank > ?').get(me.id, now - DAY).n >= 60) fail(429, 'Bir günde en fazla 60 damga basabilirsin.');
      roomAt(me, place.key);
      const files = [];
      try {
        for (const x of [body, ...extra]) files.push(await savePhoto(x?.photo, x?.thumb));
        if (twin()) { await Promise.all(files.map(removePhoto)); return again(); }
        const at = placeId(place);
        const first = place.kind !== 'area' && !q('SELECT 1 FROM posts WHERE place_id = ?').get(at);
        const had = new Set(completed(visitsOf(me.id)).map((t) => t.slug));
        const won = new Set(badges(me.id).badges.filter((b) => b.earned).map((b) => b.id));
        const id = Number(q('INSERT INTO posts (user_id, place_id, photo, note, taken_at, tz, hour, rank, visible_at, hide_time, client) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .run(me.id, at, files[0], note, takenAt, tz, hour, nextRank(), visibleAt, body.hideTime === true ? 1 : 0, client).lastInsertRowid);
        files.slice(1).forEach((f, n) => q('INSERT INTO post_photos VALUES (?, ?, ?)').run(id, n + 1, f));
        q('DELETE FROM wishes WHERE user_id = ? AND place_key = ?').run(me.id, place.key); // gidildi
        keepOptions(id, found);
        setPeople(id, me, people, !!visibleAt);
        if (!visibleAt) notifyMentions(mentions(note), me, new Set(people), id);
        return { ...getPost(id, me), first, completed: completed(visitsOf(me.id)).filter((t) => !had.has(t.slug)), earned: badges(me.id).badges.filter((b) => b.earned && !won.has(b.id)) };
      } catch (e) { await Promise.all(files.map(removePhoto)); throw e; }
    }],
    ['GET', '/api/posts', ({ me, query }) => {
      const where = [seen('p')];
      const args = { me: me.id };
      if (query.has('before')) { where.push('p.rank < (SELECT rank FROM posts WHERE id = :before)'); args.before = Number(query.get('before')) || 0; }
      if (!['user', 'place', 'saved'].some((k) => query.has(k))) where.push(unmuted('p.user_id'));
      if (query.has('user')) { where.push('u.username = :user'); args.user = query.get('user'); }
      if (query.has('user') && query.has('year')) { where.push('yil(p.taken_at, p.tz) = :year'); args.year = Number(query.get('year')) || 0; }
      if (query.has('place')) { where.push('p.place_id = :place'); args.place = Number(query.get('place')) || 0; }
      if (query.get('feed') === 'following') {
        where.push('(p.user_id = :me OR p.user_id IN (SELECT followed_id FROM follows WHERE follower_id = :me))');
      }
      if (query.has('saved')) where.push('EXISTS (SELECT 1 FROM saves WHERE post_id = p.id AND user_id = :me)');
      const rows = q(`${POST_SELECT} WHERE ${where.join(' AND ')} ORDER BY p.rank DESC LIMIT ${PAGE + 1}`).all(args);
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
      const p = q('SELECT id, user_id, note, visible_at FROM posts WHERE id = ? AND user_id = ?').get(params.id, me.id) ?? fail(404, 'Bu damga bulunamadı.');
      if ('hideTime' in body) q('UPDATE posts SET hide_time = ? WHERE id = ?').run(body.hideTime === true ? 1 : 0, p.id);
      const people = 'people' in body ? readPeople(body.people, me) : null;
      if ('note' in body) {
        const note = text(body.note, 300, 'Açıklama');
        if (note !== p.note) {
          q('UPDATE posts SET note = ?, edited_at = ? WHERE id = ?').run(note, Date.now(), params.id);
          const before = mentions(p.note);
          if (!p.visible_at) notifyMentions([...mentions(note)].filter((n) => !before.has(n)), me, new Set(people ?? []), params.id);
        }
      }
      if (people) setPeople(params.id, me, people, !!p.visible_at);
      if (body.now === true && p.visible_at) publish(q('SELECT id, user_id, note FROM posts WHERE id = ?').get(p.id)); // beklemeden yayınla
      return getPost(params.id, me);
    }],
    // Yanlış seçilen yer ilk 24 saat içinde, o an yakında bulunan başka bir yerle değiştirilir.
    ['GET', '/api/posts/:id/place', ({ me, params }) => ({ ...optionsOf(params.id, me), current: q('SELECT pl.key FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.id = ?').get(params.id).key })],
    ['PUT', '/api/posts/:id/place', ({ me, params, body }) => {
      const place = choosePlace(body, optionsOf(params.id, me));
      const { key } = q('SELECT pl.key FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.id = ?').get(params.id);
      if (place.key !== key) {
        roomAt(me, place.key);
        q('UPDATE posts SET place_id = ?, edited_at = ? WHERE id = ?').run(placeId(place), Date.now(), params.id);
        q('DELETE FROM wishes WHERE user_id = ? AND place_key = ?').run(me.id, place.key);
      }
      return getPost(params.id, me);
    }],
    // Damga göndermek: yalnızca takipleşilen (tek yönlü de olur) ve o damgayı görebilen kişilere. Bildirimlerine düşer.
    ['GET', '/api/posts/:id/send', ({ me, params, query }) => {
      sendable(getPost(params.id, me));
      return q(`${SEND_TO} AND (:term = '' OR instr(sade(u.username || ' ' || u.name), :term) > 0) ORDER BY following DESC, u.username LIMIT 200`)
        .all({ me: me.id, post: params.id, term: fold((query.get('q') ?? '').trim().slice(0, 40)) }).map((u) => ({ ...shapeListed(u), sent: !!u.sent }));
    }],
    ['PUT', '/api/posts/:id/send', ({ me, params, body }) => {
      mustBeVerified(me);
      sendable(getPost(params.id, me));
      const u = q(`${SEND_TO} AND u.username = :name`).get({ me: me.id, post: params.id, name: String(body.to) }) ?? fail(404, 'Bu kişiye gönderilemiyor.');
      if (u.sent) return {};
      limit(`gonder|${me.id}`, 50, DAY, 'Bir günde en fazla 50 damga gönderebilirsin.');
      notify(u.id, me.id, 'send', params.id);
      return {};
    }],
    // Etiketlenen kişi kendini çıkarabilir.
    ['DELETE', '/api/posts/:id/with', ({ me, params }) => { dropPerson(params.id, me.id); return getPost(params.id, me); }],
    ['DELETE', '/api/posts/:id', async ({ me, params }) => {
      const p = q('SELECT photo FROM posts WHERE id = ? AND user_id = ?').get(params.id, me.id) ?? fail(404, 'Bu damga bulunamadı.');
      const files = photosOf(db, 'id', params.id);
      q('UPDATE users SET avatar = NULL WHERE avatar = ?').run(p.photo);
      q('DELETE FROM posts WHERE id = ?').run(params.id);
      await Promise.all(files.map(removePhoto));
      return {};
    }],
    // Herkese açık bağlantıyı yalnızca fotoğrafın sahibi oluşturur; adres tahmin edilemez.
    ['POST', '/api/posts/:id/share', ({ me, params }) => {
      const p = q('SELECT share, visible_at, hidden_at FROM posts WHERE id = ? AND user_id = ?').get(params.id, me.id) ?? fail(404, 'Bu damga bulunamadı.');
      if (p.visible_at || p.hidden_at) fail(409, p.visible_at ? 'Bu damga henüz yayınlanmadı.' : 'Bu damga incelemede, şimdilik paylaşılamaz.');
      const token = p.share ?? randomBytes(16).toString('base64url');
      if (!p.share) q('UPDATE posts SET share = ? WHERE id = ?').run(token, params.id);
      return { url: `/p/${token}` };
    }],
    ['DELETE', '/api/posts/:id/share', ({ me, params }) => { q('UPDATE posts SET share = NULL WHERE id = ? AND user_id = ?').run(params.id, me.id); return {}; }],
    ['GET', '/api/share/:token', ({ params }) => {
      const p = shared(params.token) ?? fail(404, 'Bu bağlantı artık geçerli değil.');
      return { id: p.id, photo: `/p/${params.token}.jpg`, photos: ['', ...JSON.parse(p.more).map((_, i) => `.${i + 1}`)].map((n) => `/p/${params.token}${n}.jpg`), note: p.note,
        takenAt: p.hideTime ? dayOnly(p.takenAt, p.tz) : p.takenAt, hideTime: !!p.hideTime, tz: p.tz, user: { username: p.username, name: p.name },
        place: { name: p.placeName, district: p.district, city: p.city, country: p.country, kind: p.kind, mark: p.mark } };
    }, true],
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
    ['GET', '/api/posts/:id/likes', ({ me, params }) => {
      getPost(params.id, me);
      return q(`${LIST_USER} JOIN likes l ON l.user_id = u.id WHERE l.post_id = :id AND ${visible('u.id')} ORDER BY following DESC, l.rowid DESC LIMIT 500`).all({ me: me.id, id: params.id }).map(shapeListed);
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
    ['GET', '/api/posts/:id/comments', ({ me, params, query }) => {
      getPost(params.id, me);
      return q(`SELECT c.id, c.body, c.created_at AS createdAt, c.edited_at AS editedAt, c.parent_id AS parentId, u.username, u.name, u.avatar,
          (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) AS likes, EXISTS (SELECT 1 FROM comment_likes WHERE comment_id = c.id AND user_id = :me) AS liked,
          c.user_id = :me AS mine, (c.user_id = :me OR p.user_id = :me) AS canDelete
        FROM comments c JOIN users u ON u.id = c.user_id JOIN posts p ON p.id = c.post_id
        WHERE c.post_id = :id AND c.id > :after AND ${visible('c.user_id')} AND ${unheld('c')} ORDER BY c.id LIMIT ${COMMENTS}`).all({ me: me.id, id: params.id, after: Number(query.get('after')) || 0 })
        .map((c) => ({ id: c.id, body: c.body, createdAt: c.createdAt, edited: !!c.editedAt, parentId: c.parentId, likes: c.likes, liked: !!c.liked, user: shapeUser(c), mine: !!c.mine, canDelete: !!c.canDelete }));
    }],
    ['POST', '/api/posts/:id/comments', ({ me, params, body }) => {
      mustBeVerified(me);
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
    ['PATCH', '/api/comments/:id', ({ me, params, body }) => {
      mustBeVerified(me);
      const c = q('SELECT id, post_id AS postId, parent_id AS parentId, body FROM comments WHERE id = ? AND user_id = ?').get(params.id, me.id) ?? fail(404, 'Yorum bulunamadı.');
      getPost(c.postId, me);
      const t = text(body.body, 500, 'Yorum') || fail(400, 'Yorum boş olamaz.');
      if (t === c.body) return {};
      // Şikâyet edilmiş yorumun ilk hâli incelemede görünür. Değişen yorum yeniden kendiliğinden gizlenebilir.
      q(`UPDATE comments SET body = :body, edited_at = :now, cleared_at = NULL, reported_body = COALESCE(reported_body,
        CASE WHEN EXISTS (SELECT 1 FROM reports WHERE kind = 'comment' AND target_id = :id) THEN body END) WHERE id = :id`).run({ id: c.id, body: t, now: Date.now() });
      const before = mentions(c.body);
      const parent = c.parentId && q('SELECT user_id AS id FROM comments WHERE id = ?').get(c.parentId)?.id;
      notifyMentions([...mentions(t)].filter((n) => !before.has(n)), me, new Set([ownerOf(c.postId), parent]), c.postId, c.id);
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
      return q(`${LIST_USER} WHERE (instr(u.username, :user) > 0 OR instr(sade(u.name), :name) > 0) AND ${visible('u.id')}
        ORDER BY instr(u.username, :user) = 0, instr(u.username, :user), u.username LIMIT 20`)
        .all({ me: me.id, user: fold(s), name: fold(s) }).map(shapeListed);
    }],
    // Bu hafta damga basanlar: önce sen, sonra takip ettiklerin, yer kalırsa diğerleri
    ['GET', '/api/week', ({ me }) => {
      const people = new Map();
      const rows = q(`${POST_SELECT} WHERE p.taken_at > :since AND ${seen('p')} AND ${unmuted('p.user_id')}
        ORDER BY p.user_id = :me DESC, EXISTS (SELECT 1 FROM follows WHERE follower_id = :me AND followed_id = p.user_id) DESC, p.rank DESC LIMIT 100`)
        .all({ me: me.id, since: Date.now() - 7 * 864e5 }).map(shapePost);
      for (const p of rows) {
        if (!people.has(p.user.username)) people.set(p.user.username, { user: p.user, posts: [] });
        people.get(p.user.username).posts.unshift(p);
      }
      return [...people.values()].slice(0, 15);
    }],
    // Öneri: takip etmediğin, en çok takip edilen ve paylaşımı olan hesaplar
    ['GET', '/api/suggestions', ({ me }) => q(`${LIST_USER} WHERE u.id <> :me AND ${visible('u.id')} AND ${unmuted('u.id')} AND COALESCE(u.suspended_until, 0) < unixepoch() * 1000
        AND NOT EXISTS (SELECT 1 FROM follows WHERE follower_id = :me AND followed_id = u.id)
        AND NOT EXISTS (SELECT 1 FROM follow_requests WHERE follower_id = :me AND followed_id = u.id)
        AND (u.official = 1 OR EXISTS (SELECT 1 FROM posts p WHERE p.user_id = u.id AND ${PUBLIC_ONLY}))
      ORDER BY u.official DESC, (SELECT COUNT(*) FROM follows WHERE followed_id = u.id) DESC, u.id DESC LIMIT 8`).all({ me: me.id }).map(shapeListed)],
    ['GET', '/api/users/:name', ({ me, params }) => {
      const u = getUser(params.name, me);
      const count = (col) => q(`SELECT COUNT(*) AS n FROM follows WHERE ${col} = ?`).get(u.id).n;
      const own = u.id === me.id;
      const following = !!q('SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?').get(me.id, u.id);
      const locked = !!u.private && !own && !following;
      const { stats, badges: list } = badges(u.id, own);
      const col = (sql) => q(`SELECT DISTINCT ${sql} FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.user_id = ? ${own ? '' : `AND ${PUBLIC_ONLY}`}`).all(u.id).map((r) => r.v).filter(Boolean);
      const places = locked ? [] : placesOf(u.id, own);
      return { ...shapeUser(u), bio: u.bio, createdAt: u.created_at, private: !!u.private, locked, badges: locked ? [] : list, years: locked ? [] : col('yil(p.taken_at, p.tz) AS v').sort((a, b) => b - a), places: places.slice(0, PLACES), more: places.length > PLACES,
        provinces: locked ? [] : col('CASE WHEN pl.country IS NULL THEN pl.city END AS v'), countries: locked ? [] : col('pl.country AS v'), tours: locked ? [] : completed(visitsOf(u.id, own)),
        stats: { ...(locked ? { posts: stats.posts, places: 0, cities: 0, countries: 0 } : stats), followers: count('followed_id'), following: count('follower_id') }, following,
        requested: !!q('SELECT 1 FROM follow_requests WHERE follower_id = ? AND followed_id = ?').get(me.id, u.id), muted: !!q('SELECT 1 FROM mutes WHERE user_id = ? AND muted_id = ?').get(me.id, u.id),
        followsMe: !!q('SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?').get(u.id, me.id) };
    }],
    // Pasaportun devamı (`from`) ya da haritada seçilen ilin damgaları (`city`)
    ['GET', '/api/users/:name/places', ({ me, params, query }) => {
      const u = open(params.name, me);
      const rows = placesOf(u.id, u.id === me.id, Math.max(0, Number(query.get('from')) || 0), query.get('city'));
      return { places: rows.slice(0, PLACES), more: rows.length > PLACES };
    }],
    ...[['followers', 'follower_id', 'followed_id'], ['following', 'followed_id', 'follower_id']].map(([list, who, of]) =>
      ['GET', `/api/users/:name/${list}`, ({ me, params, query }) => q(`${LIST_USER} JOIN follows f ON f.${who} = u.id
        WHERE f.${of} = :id AND ${visible('u.id')} AND (:term = '' OR instr(sade(u.username || ' ' || u.name), :term) > 0) ORDER BY f.created_at DESC LIMIT 500`)
        .all({ me: me.id, id: open(params.name, me).id, term: fold((query.get('q') ?? '').trim().slice(0, 40)) }).map(shapeListed)]),
    ['PUT', '/api/users/:name/follow', ({ me, params }) => {
      const u = getUser(params.name, me);
      if (u.id === me.id) fail(400, 'Kendini takip edemezsin.');
      limit(`takip|${me.id}`, 200, 60 * 60e3, 'Çok hızlı gidiyorsun. Bir saat sonra tekrar dene.');
      if (u.private && !q('SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?').get(me.id, u.id)) {
        if (q('INSERT INTO follow_requests VALUES (?, ?, ?) ON CONFLICT DO NOTHING').run(me.id, u.id, Date.now()).changes) notify(u.id, me.id, 'request');
        return { requested: true };
      }
      if (follow(me.id, u.id)) notify(u.id, me.id, 'follow');
      return { following: true };
    }],
    ['DELETE', '/api/users/:name/follow', ({ me, params }) => {
      const u = getUser(params.name, me);
      q('DELETE FROM follows WHERE follower_id = ? AND followed_id = ?').run(me.id, u.id);
      q('DELETE FROM follow_requests WHERE follower_id = ? AND followed_id = ?').run(me.id, u.id);
      for (const kind of ['follow', 'request']) unnotify(me.id, kind, 'user_id', u.id);
      return {};
    }],
    // Takipçiyi çıkarmak: karşı tarafa haber gitmez.
    ['DELETE', '/api/users/:name/follower', ({ me, params }) => { q('DELETE FROM follows WHERE follower_id = ? AND followed_id = ?').run(getUser(params.name, me).id, me.id); return {}; }],
    ['PUT', '/api/users/:name/mute', ({ me, params }) => {
      const u = getUser(params.name, me);
      if (u.id === me.id) fail(400, 'Kendini sessize alamazsın.');
      q('INSERT INTO mutes VALUES (?, ?) ON CONFLICT DO NOTHING').run(me.id, u.id);
      return {};
    }],
    ['DELETE', '/api/users/:name/mute', ({ me, params }) => { q('DELETE FROM mutes WHERE user_id = ? AND muted_id = ?').run(me.id, getUser(params.name, me).id); return {}; }],
    ['PUT', '/api/users/:name/block', ({ me, params }) => {
      const u = getUser(params.name, me);
      if (u.id === me.id) fail(400, 'Kendini engelleyemezsin.');
      q('INSERT INTO blocks VALUES (?, ?) ON CONFLICT DO NOTHING').run(me.id, u.id);
      for (const t of ['follows', 'follow_requests']) q(`DELETE FROM ${t} WHERE (follower_id = :a AND followed_id = :b) OR (follower_id = :b AND followed_id = :a)`).run({ a: me.id, b: u.id });
      return {};
    }],
    ['DELETE', '/api/users/:name/block', ({ me, params }) => {
      q('DELETE FROM blocks WHERE user_id = ? AND blocked_id = (SELECT id FROM users WHERE username = ?)').run(me.id, nowOf(params.name));
      return {};
    }],
    ['POST', '/api/reports', ({ me, body }) => {
      if (!REASONS.includes(body.reason)) fail(400, 'Bir neden seç.');
      const note = text(body.note, 300, 'Açıklama');
      let id;
      if (body.kind === 'post') ({ id } = getPost(Number(body.id), me));
      else if (body.kind === 'user') ({ id } = getUser(String(body.id), me));
      else if (body.kind === 'comment') id = q('SELECT id FROM comments WHERE id = ?').get(Number(body.id))?.id;
      else if (body.kind === 'tip') id = q('SELECT id FROM tips WHERE id = ?').get(Number(body.id))?.id;
      if (!id) fail(404, 'Şikâyet edilen içerik bulunamadı.');
      const r = q('INSERT INTO reports (reporter_id, kind, target_id, reason, note, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING')
        .run(me.id, body.kind, id, body.reason, note, Date.now());
      if (r.changes) triage(body.kind, id);
      return {};
    }],
    // Uygulamayla ilgili sorunlar yönetim paneline düşer.
    ['POST', '/api/problems', ({ me, body }) => {
      if (body.place != null) { // bir mekanın bilgisi yanlışsa
        const p = placeByKey(String(body.place), me); const note = text(body.body, 300, 'Açıklama');
        if (!p || p.kind === 'area') fail(404, 'Bu mekan bulunamadı.');
        if (!Object.hasOwn(ISSUES, body.issue)) fail(400, 'Neyin yanlış olduğunu seç.');
        if (body.issue === 'diger' && note.length < 3) fail(400, 'Neyin yanlış olduğunu birkaç kelimeyle yaz.');
        limit(`yer|${me.id}`, 10, DAY, 'Bugün yeterince bildirim gönderdin. Yarın yine yazabilirsin.');
        q('INSERT INTO problems (user_id, body, device, created_at, place_key, place_name) VALUES (?, ?, ?, ?, ?, ?)').run(me.id, [ISSUES[body.issue], note].filter(Boolean).join('. '), '', Date.now(), p.key, p.name);
        for (const a of q('SELECT id FROM users WHERE admin = 1 AND id <> ?').all(me.id)) tell(a.id, 'Yer bilgisi bildirimi', `${p.name}: ${ISSUES[body.issue]}`, '/yonetim/sorunlar');
        return {};
      }
      const t = text(body.body, 600, 'Yazdığın');
      if (t.length < 5) fail(400, 'Ne olduğunu birkaç kelimeyle yaz.');
      limit(`sorun|${me.id}`, 5, DAY, 'Bugün yeterince bildirim gönderdin. Yarın yine yazabilirsin.');
      q('INSERT INTO problems (user_id, body, device, created_at) VALUES (?, ?, ?, ?)').run(me.id, t, text(body.device, 300, 'Cihaz bilgisi'), Date.now());
      for (const a of q('SELECT id FROM users WHERE admin = 1 AND id <> ?').all(me.id)) tell(a.id, 'Yeni sorun bildirimi', t.slice(0, 140), '/yonetim/sorunlar');
      return {};
    }],
    ['GET', '/api/reports', ({ me }) => { admin.boss(me); return listReports(db).map((r) => ({ ...r, photo: r.photo && `/photos/${r.photo}`, thumb: r.photo && thumbOf(r.photo), extra: r.extra.map((f) => `/photos/${f}`) })); }],
    ['POST', '/api/reports/:id', ({ me, params, body }) => {
      admin.boss(me);
      const r = listReports(db).find((x) => x.id === params.id) ?? fail(404, 'Bu şikâyet zaten sonuçlandırılmış.');
      if (r.admin && (body.action === 'aski' || (body.action === 'sil' && r.kind === 'user'))) fail(403, 'Yönetici hesabına bu işlem yapılamaz.');
      announce(resolveReport(db, photoDir, params.id, body.action) || fail(400, 'Bir işlem seç.'));
      admin.log(me, { kapat: 'Şikâyeti kapattı', uyar: 'Şikâyet üzerine uyardı', sil: 'Şikâyet edileni sildi', aski: 'Şikâyet üzerine askıya aldı' }[body.action], `@${r.username}`, { post: 'Damga', comment: 'Yorum', tip: 'Mekan yorumu', user: 'Hesap' }[r.kind]);
      return {};
    }],
    ['GET', '/api/landmarks', ({ query }) => {
      // Gezilecek yerler önce, ulaşım ve tesisler sonda
      const dull = (l) => ['ucak', 'tren', 'stadyum', 'baraj'].includes(l.mark);
      const all = [...landmarks, ...known].filter((l) => l.city === query.get('city')).sort((a, b) => dull(a) - dull(b));
      return { total: all.length, places: all.slice(0, 15).map(({ key, name, district, city, lat, lng, mark }) => ({ key, name, district, city, lat, lng, mark, ...tale(key) })) };
    }],
    ['GET', '/api/routes', ({ me }) => { const v = visitsOf(me.id); return tours.map((t) => progress(t, v)); }],
    ['GET', '/api/routes/:name', ({ me, params }) => {
      const tour = tours.find((t) => t.slug === params.name) ?? fail(404, 'Böyle bir rota yok.');
      const v = visitsOf(me.id);
      return { ...progress(tour, v), stops: tour.stops.map((s) => ({ key: s.key, mark: s.mark, name: s.name, district: s.district, city: s.city, lat: s.lat, lng: s.lng, ...tale(s.key), at: v.get(s.key)?.at ?? null, tz: v.get(s.key)?.tz ?? null })) };
    }],
    ['GET', '/api/atlas', async ({ req, res }) => {
      const a = await atlasReply(); const small = zipped(req);
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'private, max-age=86400', Vary: 'Accept-Encoding', ...(small && { 'Content-Encoding': 'gzip' }) });
      res.end(small ? a.gz : a.raw);
    }],
    // Haritada kişiye özel olanlar: gidilenler, gidilecekler ve listede olmayan ama damga basılmış mekanlar
    ['GET', '/api/map', ({ me }) => ({ been: [...visitsOf(me.id).keys()], wished: q('SELECT place_key AS key FROM wishes WHERE user_id = ?').all(me.id).map((w) => w.key),
      extra: q(`SELECT pl.key, pl.name, pl.district, pl.city, pl.country, pl.lat, pl.lng, pl.mark, pl.kind FROM places pl WHERE pl.lat IS NOT NULL
        AND EXISTS (SELECT 1 FROM posts p WHERE p.place_id = pl.id AND ${seen('p')}) ORDER BY pl.id DESC LIMIT 3000`).all({ me: me.id })
        .filter((p) => !atlas.has(p.key)).map((p) => [p.key, p.name, p.district ?? '', p.city ?? '', p.country ?? '', p.lat, p.lng, markOf(p).glyph]) })],
    // Arama ve süzgeç yoksa damga basılmış yerler; varsa bilinen bütün yerler de aranır.
    ['GET', '/api/places', ({ me, query }) => {
      const f = { q: (query.get('q') ?? '').trim().slice(0, 60), city: query.get('city') ?? '', type: query.get('type') ?? '' };
      const fits = placeFilter(f);
      const stamped = q(`SELECT pl.id, pl.key, pl.name, pl.district, pl.city, pl.country, pl.kind, pl.mark, COUNT(*) AS posts,
          (SELECT photo FROM posts x WHERE place_id = pl.id AND ${seen('x')} ORDER BY rank DESC LIMIT 1) AS cover
        FROM places pl JOIN posts p ON p.place_id = pl.id
        WHERE ${seen('p')} AND (pl.country IS NOT NULL OR instr(sade(pl.name || ' ' || COALESCE(pl.district, '') || ' ' || COALESCE(pl.city, '')), :term) > 0) AND (:city = '' OR pl.city = :city)
        GROUP BY pl.id ORDER BY posts DESC, MAX(p.rank) DESC LIMIT 300`)
        .all({ me: me.id, term: fold(f.q).split(/\s+/)[0], city: f.city }).filter(fits).sort(byName(f.q)).slice(0, 20).map((p) => ({ ...p, cover: thumbOf(p.cover) }));
      if (!f.q && !f.city && !f.type) return stamped;
      const shown = new Set(stamped.map((p) => p.key));
      const rest = [...atlas.values()].filter((l) => !shown.has(l.key) && fits(l)).sort(byName(f.q)).slice(0, 40 - stamped.length);
      return [...stamped, ...rest.map(({ key, name, district, city, country, mark }) => ({ id: null, key, name, district, city, country: country ?? null, mark, kind: 'landmark', posts: 0, cover: null }))];
    }],
    ['GET', '/api/known/:key', ({ me, params }) => {
      const p = placeByKey(params.key, me) ?? fail(404, 'Bu mekan bulunamadı.');
      return { ...p, posts: 0, visitors: 0, visited: false, first: null, ...tale(p.key), wished: wished(p.key, me) };
    }],
    ['GET', '/api/wishes', ({ me }) => q('SELECT place_key AS key FROM wishes WHERE user_id = ? ORDER BY created_at DESC').all(me.id).map((w) => placeByKey(w.key, me)).filter(Boolean)],
    ['PUT', '/api/wishes', ({ me, body }) => {
      const p = placeByKey(String(body.key), me);
      if (!p || p.kind === 'area') fail(404, 'Bu mekan bulunamadı.');
      if (q('SELECT COUNT(*) AS n FROM wishes WHERE user_id = ?').get(me.id).n >= 500) fail(400, 'Listene en fazla 500 yer ekleyebilirsin.');
      q('INSERT INTO wishes VALUES (?, ?, ?) ON CONFLICT DO NOTHING').run(me.id, p.key, Date.now());
      return {};
    }],
    ['DELETE', '/api/wishes', ({ me, body }) => { q('DELETE FROM wishes WHERE user_id = ? AND place_key = ?').run(me.id, String(body.key)); return {}; }],
    // Mekan yorumu yalnızca oraya damga basmış kişilerden: gidip görmüş olsun.
    ['PUT', '/api/places/:id/tip', ({ me, params, body }) => {
      mustBeVerified(me);
      if (!q("SELECT 1 FROM posts p JOIN places pl ON pl.id = p.place_id WHERE p.place_id = ? AND p.user_id = ? AND pl.kind <> 'area'").get(params.id, me.id)) fail(403, 'Yorum yazmak için önce buraya damga basmalısın.');
      if (![1, 2, 3, 4, 5].includes(body.stars)) fail(400, 'Bir puan seç.');
      if (body.best != null && !BEST.includes(body.best)) fail(400, 'Zamanı listeden seç.');
      q(`INSERT INTO tips (user_id, place_id, stars, best, body, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (user_id, place_id)
        DO UPDATE SET stars = excluded.stars, best = excluded.best, body = excluded.body, created_at = excluded.created_at, cleared_at = NULL`)
        .run(me.id, params.id, body.stars, body.best ?? null, text(body.body, 280, 'Yorum'), Date.now());
      return {};
    }],
    ['DELETE', '/api/places/:id/tip', ({ me, params }) => { q('DELETE FROM tips WHERE place_id = ? AND user_id = ?').run(params.id, me.id); return {}; }],
    ['GET', '/api/places/:id/tips', ({ me, params, query }) => q(`SELECT t.id, t.stars, t.best, t.body, t.created_at AS createdAt, t.user_id = :me AS mine, t.hidden_at AS held, u.username, u.name, u.avatar
        FROM tips t JOIN users u ON u.id = t.user_id WHERE t.place_id = :id AND t.id < :before AND ${visible('t.user_id')} AND ${unheld('t')}
        ORDER BY t.id DESC LIMIT 20`).all({ me: me.id, id: params.id, before: Number(query.get('before')) || Number.MAX_SAFE_INTEGER })
      .map((t) => ({ id: t.id, stars: t.stars, best: t.best, body: t.body, createdAt: t.createdAt, mine: !!t.mine, held: !!t.held, user: shapeUser(t) }))],
    ['GET', '/api/places/:id', ({ me, params }) => {
      const p = q(`SELECT pl.id, pl.key, pl.name, pl.district, pl.city, pl.country, pl.kind, pl.mark, pl.lat, pl.lng,
        COUNT(p.id) AS posts, COUNT(DISTINCT p.user_id) AS visitors, MAX(p.user_id = :me) AS visited
      FROM places pl LEFT JOIN posts p ON p.place_id = pl.id AND ${seen('p')}
      WHERE pl.id = :id GROUP BY pl.id`).get({ me: me.id, id: params.id }) ?? fail(404, 'Bu mekan bulunamadı.');
      const { key } = p; const l = atlas.get(key);
      // Engellenen biri ilk basansa yerine başkası yazılmaz, satır gösterilmez.
      const f = p.kind === 'area' ? null : q(`SELECT u.username, u.name, u.avatar, p.taken_at AS at, p.tz, p.hide_time AS hide, ${seen('p')} AS ok
        FROM posts p JOIN users u ON u.id = p.user_id WHERE p.place_id = :id ORDER BY p.id LIMIT 1`).get({ me: me.id, id: params.id });
      const rate = q(`SELECT AVG(stars) AS stars, COUNT(*) AS count FROM tips t WHERE t.place_id = :id AND t.hidden_at IS NULL AND ${visible('t.user_id')}`).get({ me: me.id, id: params.id });
      const best = q('SELECT best FROM tips WHERE place_id = ? AND best IS NOT NULL AND hidden_at IS NULL GROUP BY best ORDER BY COUNT(*) DESC, best LIMIT 1').get(params.id)?.best ?? null;
      return { ...p, lat: l?.lat ?? p.lat, lng: l?.lng ?? p.lng, wished: wished(key, me), ...tale(key), rating: { stars: rate.stars && Math.round(rate.stars * 10) / 10, count: rate.count, best },
        first: f?.ok ? { user: shapeUser(f), at: f.hide ? dayOnly(f.at, f.tz) : f.at, tz: f.tz } : null };
    }],
  ].map(([method, pattern, handler, open]) => ({
    method, handler, open,
    re: new RegExp(`^${pattern.replace(':id', '(?<id>\\d{1,15})').replace(':key', '(?<key>[a-z]+:[a-z0-9-]+)').replace(':token', '(?<token>[\\w-]{16,64})').replace(':name', '(?<name>[a-z0-9_.]+)')}$`),
  }));

  /** Askıdaki hesap okuyabilir, çıkabilir, hesabını silebilir, istemediğini engelleyebilir. */
  const SUSPENDED_MAY = /^(POST \/api\/(logout|login|register|forgot|reset|verify|nearby|notifications\/seen|me\/(password|verify))|PATCH \/api\/me$|(PUT|DELETE) \/api\/(push|users\/[^/]+\/(block|mute))|DELETE )/;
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
  function sendFile(res, file, cacheControl, fallback) {
    const stream = fs.createReadStream(file);
    stream.on('open', () => {
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': cacheControl });
      stream.pipe(res);
    });
    stream.on('error', () => {
      if (fallback && !res.headersSent) return sendFile(res, fallback, cacheControl);
      if (!res.headersSent) res.writeHead(404);
      res.end();
    });
  }
  const zipped = (req) => /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
  /** Arayüz dosyaları sıkıştırılır; değişmediyse yeniden indirilmez. */
  const assets = new Map();
  async function sendAsset(req, res, name) {
    const file = path.join(PUBLIC, name);
    const stat = await fs.promises.stat(file).catch(() => fail(404, 'Bulunamadı.'));
    let a = assets.get(name);
    if (a?.mtime !== stat.mtimeMs) {
      const raw = await fs.promises.readFile(file);
      assets.set(name, a = { mtime: stat.mtimeMs, raw, etag: `W/"${sha(raw).slice(0, 20)}"`, gz: /\.(js|css|svg|webmanifest)$/.test(name) ? await gzip(raw) : null });
    }
    res.setHeader('ETag', a.etag); res.setHeader('Cache-Control', 'no-cache'); res.setHeader('Vary', 'Accept-Encoding');
    if (req.headers['if-none-match'] === a.etag) { res.writeHead(304); return res.end(); }
    const small = a.gz && zipped(req);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(name)], ...(small && { 'Content-Encoding': 'gzip' }) });
    return res.end(small ? a.gz : a.raw);
  }
  /** Bağlantı paylaşılınca mesaj uygulamalarının gösterdiği başlık ve görsel sayfaya yazılır. */
  function sendPage(req, res, pathname) {
    const base = publicUrl ?? `${req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http'}://${req.headers.host}`;
    let title = 'Damga'; let about = 'Gittiğin yerleri fotoğrafla, damganı bas.'; let image = '/icon-512.png'; let big = false;
    const p = shared(/^\/p\/([\w-]{16,64})$/.exec(pathname)?.[1] ?? '');
    const host = q('SELECT username, name FROM users WHERE username = ?').get(nowOf(/^\/davet\/([a-z0-9_.]+)$/.exec(pathname)?.[1] ?? ''));
    if (p) {
      title = [p.placeName, p.kind !== 'area' && p.city].filter(Boolean).join(', '); image = `${pathname}.jpg`; big = true;
      about = p.note || `@${p.username} buraya damgasını bastı.`;
    } else if (host) { title = `${host.name || `@${host.username}`} seni Damga’ya davet ediyor`; about = 'Hesap aç, otomatik olarak takipleşin. Gittiğin yerleri fotoğrafla, damganı bas.'; }
    const meta = Object.entries({ 'og:site_name': 'Damga', 'og:type': 'website', 'og:title': title, 'og:description': about, 'og:image': base + image, 'og:url': base + pathname, 'twitter:card': big ? 'summary_large_image' : 'summary' })
      .map(([k, v]) => `<meta ${k.startsWith('og') ? 'property' : 'name'}="${k}" content="${escape(v)}">`).join('\n');
    const html = fs.readFileSync(path.join(PUBLIC, 'index.html'), 'utf8').replace('</head>', () => `${meta}\n</head>`);
    res.writeHead(200, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-cache', ...(p && { 'X-Robots-Tag': 'noindex' }) });
    res.end(html);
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
        if (me) renew({ req, res, me });
        if (me?.suspended_until > Date.now() && req.method !== 'GET' && !SUSPENDED_MAY.test(`${req.method} ${url.pathname}`)) {
          fail(403, `Hesabın ${new Intl.DateTimeFormat('tr', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' }).format(me.suspended_until)} gününe kadar askıda. Bu sürede paylaşım ve yorum yapamazsın.`);
        }
        if (me && req.method !== 'GET') {
          const n = (writes.get(me.id) ?? 0) + 1;
          writes.set(me.id, n);
          if (n > 90) fail(429, 'Çok hızlı gidiyorsun. Bir dakika sonra tekrar dene.');
        }
        const params = { ...m.groups };
        if (params.id) params.id = Number(params.id);
        const body = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) ? await readBody(req) : null;
        const out = await route.handler({ req, res, me, params, body, query: url.searchParams });
        if (res.headersSent) return; // yanıtı kendisi yazdı
        const json = Buffer.from(JSON.stringify(out));
        const small = json.length > 1400 && zipped(req);
        const reply = small ? await gzip(json) : json;
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Accept-Encoding', ...(small && { 'Content-Encoding': 'gzip' }) });
        return res.end(reply);
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') fail(405, 'Bulunamadı.');
      const photo = /^\/photos\/([0-9a-f]{32})(-k)?\.jpg$/.exec(url.pathname);
      if (photo) {
        if (!currentUser(req)) fail(401, 'Önce giriş yap.');
        const full = path.join(photoDir, `${photo[1]}.jpg`);
        return sendFile(res, photo[2] ? path.join(photoDir, `${photo[1]}-k.jpg`) : full, 'private, max-age=86400', photo[2] && full);
      }
      const link = /^\/p\/([\w-]{16,64})(?:\.(\d))?\.jpg$/.exec(url.pathname);
      if (link) {
        const p = shared(link[1]);
        return sendFile(res, path.join(photoDir, (p && [p.photo, ...JSON.parse(p.more)][link[2] ?? 0]) ?? fail(404, 'Bulunamadı.')), 'public, max-age=3600');
      }
      const asset = /^\/([\w-]+\.(?:js|css|svg|png|woff2|webmanifest))$/.exec(url.pathname);
      if (asset) return await sendAsset(req, res, asset[1]);
      sendPage(req, res, url.pathname);
    } catch (e) {
      if (!e.status) console.error(e);
      if (res.headersSent) return res.end();
      if (e.status === 413) res.setHeader('Connection', 'close');
      res.writeHead(e.status ?? 500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.status ? e.message : 'Sunucuda bir sorun oluştu. Tekrar dene.' }));
    }
  });
  if (backupDir) {
    let busy = false;
    const run = async () => {
      if (busy || !db.isOpen) return;
      busy = true;
      try { await backup({ db, dataDir, backupDir }); } catch (e) { console.error('Yedek alınamadı:', e.message); } finally { busy = false; }
    };
    run();
    const timer = setInterval(run, 60 * 60e3); // günde bir dosya; saat başı bakılır
    timer.unref(); server.on('close', () => clearInterval(timer));
  } else if (backupDir === null) console.warn('Yedekleme kapalı. Açmak için BACKUP_DIR ayarını ver.');
  release();
  const waiting = setInterval(() => release(), 30e3); // süresi dolan bekletilmiş damgalar
  waiting.unref();
  server.release = release;
  server.on('close', () => { clearInterval(waiting); db.close(); });
  return server;
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const port = Number(process.env.PORT) || 3000;
  const dataDir = process.env.DATA_DIR || path.join(import.meta.dirname, 'data');
  createApp({ dataDir, backupDir: process.env.BACKUP_DIR || null }).listen(port, () => console.log(`Damga çalışıyor: http://localhost:${port}`));
}
