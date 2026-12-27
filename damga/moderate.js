// Şikâyetleri gör ve içerik kaldır:
//   node moderate.js                     bekleyen şikâyetleri listeler
//   node moderate.js sil <şikâyet no>    şikâyet edilen içeriği kalıcı olarak siler
//   node moderate.js kapat <şikâyet no>  içeriğe dokunmadan şikâyeti kapatır
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dataDir = process.env.DATA_DIR || path.join(import.meta.dirname, 'data');
const db = new DatabaseSync(path.join(dataDir, 'damga.db'));
db.exec('PRAGMA foreign_keys = ON');
const [action, id] = process.argv.slice(2);

if (!action) {
  const rows = db.prepare(`SELECT r.id AS no, r.kind AS tur, r.reason AS neden, r.target_id AS hedef,
      COALESCE(p.note, c.body, u.username) AS icerik, p.photo AS foto, datetime(r.created_at / 1000, 'unixepoch') AS tarih
    FROM reports r LEFT JOIN posts p ON r.kind = 'post' AND p.id = r.target_id
    LEFT JOIN comments c ON r.kind = 'comment' AND c.id = r.target_id
    LEFT JOIN users u ON r.kind = 'user' AND u.id = r.target_id ORDER BY r.id`).all();
  if (rows.length) console.table(rows); else console.log('Bekleyen şikâyet yok.');
} else {
  const r = db.prepare('SELECT * FROM reports WHERE id = ?').get(Number(id));
  if (!r || !['sil', 'kapat'].includes(action)) { console.error('Böyle bir şikâyet ya da komut yok.'); process.exit(1); }
  if (action === 'sil') {
    const files = r.kind === 'comment' ? [] : db.prepare(`SELECT photo FROM posts WHERE ${r.kind === 'post' ? 'id' : 'user_id'} = ?`).all(r.target_id).map((p) => p.photo);
    if (r.kind === 'user') files.push(db.prepare('SELECT avatar FROM users WHERE id = ?').get(r.target_id)?.avatar);
    for (const f of files.filter(Boolean)) {
      db.prepare('UPDATE users SET avatar = NULL WHERE avatar = ?').run(f);
      fs.rmSync(path.join(dataDir, 'photos', f), { force: true });
    }
    db.prepare(`DELETE FROM ${{ post: 'posts', comment: 'comments', user: 'users' }[r.kind]} WHERE id = ?`).run(r.target_id);
  }
  db.prepare('DELETE FROM reports WHERE kind = ? AND target_id = ?').run(r.kind, r.target_id);
  console.log(action === 'sil' ? 'İçerik silindi.' : 'Şikâyet kapatıldı.');
}
