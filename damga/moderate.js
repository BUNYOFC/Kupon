// Komut satırından yönetim: node moderate.js | kapat <no> | uyar <no> | sil <no> | aski <no> | yonetici <kullanıcı adı> | yonetici-kaldir <kullanıcı adı> | resmi [kullanıcı adı] | sifre <kullanıcı adı>
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { listReports, resolveReport } from './moderation.js';
import { hashPassword, newPassword } from './password.js';

const dataDir = process.env.DATA_DIR || path.join(import.meta.dirname, 'data');
const db = new DatabaseSync(path.join(dataDir, 'damga.db'));
db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000');
const [action, arg] = process.argv.slice(2);

if (!action) {
  const rows = listReports(db);
  if (rows.length) console.table(rows.map(({ id, kind, count, reasons, username, text, photo }) => ({ no: id, tur: kind, kisi: count, neden: reasons.join(', '), hesap: username, icerik: text, foto: photo })));
  else console.log('Bekleyen şikâyet yok.');
} else if (action === 'resmi') {
  // Resmi hesap: onay işaretli, yönetici. Geçici şifre yalnızca burada, bir kez görünür.
  const name = (arg ?? 'damga').toLowerCase();
  if (!/^[a-z0-9_.]{3,20}$/.test(name)) { console.error('Kullanıcı adı 3–20 karakter olmalı.'); process.exit(1); }
  const old = db.prepare('SELECT official FROM users WHERE username = ?').get(name);
  if (old) { console.error(old.official ? 'Bu resmi hesap zaten var. Şifresini unuttuysan: node moderate.js sifre ' + name : 'Bu ad bir kullanıcıya ait, başka bir ad seç.'); process.exit(1); }
  const password = newPassword(); const now = Date.now();
  db.prepare('INSERT INTO users (username, password, name, bio, admin, official, temp_password, terms_at, created_at) VALUES (?, ?, ?, ?, 1, 1, 1, ?, ?)')
    .run(name, await hashPassword(password), 'Damga', 'Damga’nın resmi hesabı', now, now);
  console.log(`Resmi hesap açıldı.\nKullanıcı adı : ${name}\nGeçici şifre  : ${password}\nİlk girişte şifreni değiştirmen ve e-postanı bağlaman istenir.`);
} else if (action === 'sifre') {
  const u = db.prepare('SELECT id FROM users WHERE username = ?').get(arg ?? '');
  if (!u) { console.error('Böyle bir kullanıcı yok.'); process.exit(1); }
  const password = newPassword();
  db.prepare('UPDATE users SET password = ?, temp_password = 1 WHERE id = ?').run(await hashPassword(password), u.id);
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(u.id);
  console.log(`Geçici şifre: ${password}`);
} else if (action.startsWith('yonetici')) {
  const r = db.prepare('UPDATE users SET admin = ? WHERE username = ?').run(action === 'yonetici' ? 1 : 0, arg ?? '');
  console.log(r.changes ? 'Tamam.' : 'Böyle bir kullanıcı yok.');
} else if (resolveReport(db, path.join(dataDir, 'photos'), Number(arg), action)) {
  console.log({ sil: 'İçerik silindi.', kapat: 'Şikâyet kapatıldı.', uyar: 'Kişi uyarıldı.', aski: 'Hesap 7 gün askıya alındı.' }[action]);
} else { console.error('Böyle bir şikâyet ya da komut yok.'); process.exit(1); }
