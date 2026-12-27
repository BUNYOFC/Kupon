// Komut satırından yönetim: node moderate.js | kapat <no> | uyar <no> | sil <no> | aski <no> | yonetici <kullanıcı adı> | yonetici-kaldir <kullanıcı adı>
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { listReports, resolveReport } from './moderation.js';

const dataDir = process.env.DATA_DIR || path.join(import.meta.dirname, 'data');
const db = new DatabaseSync(path.join(dataDir, 'damga.db'));
db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000');
const [action, arg] = process.argv.slice(2);

if (!action) {
  const rows = listReports(db);
  if (rows.length) console.table(rows.map(({ id, kind, count, reasons, username, text, photo }) => ({ no: id, tur: kind, kisi: count, neden: reasons.join(', '), hesap: username, icerik: text, foto: photo })));
  else console.log('Bekleyen şikâyet yok.');
} else if (action.startsWith('yonetici')) {
  const r = db.prepare('UPDATE users SET admin = ? WHERE username = ?').run(action === 'yonetici' ? 1 : 0, arg ?? '');
  console.log(r.changes ? 'Tamam.' : 'Böyle bir kullanıcı yok.');
} else if (resolveReport(db, path.join(dataDir, 'photos'), Number(arg), action)) {
  console.log({ sil: 'İçerik silindi.', kapat: 'Şikâyet kapatıldı.', uyar: 'Kişi uyarıldı.', aski: 'Hesap 7 gün askıya alındı.' }[action]);
} else { console.error('Böyle bir şikâyet ya da komut yok.'); process.exit(1); }
