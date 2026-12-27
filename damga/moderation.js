// Şikâyetlerin listesi ve sonuçlandırılması. Yönetim sayfası ve moderate.js ortak kullanır.
import fs from 'node:fs';
import path from 'node:path';

export function listReports(db) {
  return db.prepare(`SELECT MIN(r.id) AS id, r.kind, r.target_id AS target, COUNT(*) AS count, GROUP_CONCAT(DISTINCT r.reason) AS reasons, MIN(r.created_at) AS createdAt,
      COALESCE(p.note, c.body, u.bio) AS text, p.photo, COALESCE(p.id, c.post_id) AS postId, w.username, w.admin
    FROM reports r LEFT JOIN posts p ON r.kind = 'post' AND p.id = r.target_id
    LEFT JOIN comments c ON r.kind = 'comment' AND c.id = r.target_id
    LEFT JOIN users u ON r.kind = 'user' AND u.id = r.target_id
    JOIN users w ON w.id = COALESCE(p.user_id, c.user_id, u.id)
    GROUP BY r.kind, r.target_id ORDER BY count DESC, id LIMIT 100`).all().map((r) => ({ ...r, reasons: r.reasons.split(','), admin: !!r.admin }));
}

export function removePhotoFiles(photoDir, name) {
  for (const f of [name, name.replace('.jpg', '-k.jpg')]) fs.rmSync(path.join(photoDir, f), { force: true });
}

/** action: 'sil' içeriği kalıcı olarak siler, 'kapat' dokunmadan kapatır. */
export function resolveReport(db, photoDir, id, action) {
  const r = db.prepare('SELECT * FROM reports WHERE id = ?').get(id);
  if (!r || !['sil', 'kapat'].includes(action)) return false;
  if (action === 'sil') {
    const files = r.kind === 'comment' ? [] : db.prepare(`SELECT photo FROM posts WHERE ${r.kind === 'post' ? 'id' : 'user_id'} = ?`).all(r.target_id).map((p) => p.photo);
    if (r.kind === 'user') files.push(db.prepare('SELECT avatar FROM users WHERE id = ?').get(r.target_id)?.avatar);
    for (const f of files) db.prepare('UPDATE users SET avatar = NULL WHERE avatar = ?').run(f ?? null);
    db.prepare(`DELETE FROM ${{ post: 'posts', comment: 'comments', user: 'users' }[r.kind]} WHERE id = ?`).run(r.target_id);
    for (const f of files.filter(Boolean)) removePhotoFiles(photoDir, f);
  }
  db.prepare('DELETE FROM reports WHERE kind = ? AND target_id = ?').run(r.kind, r.target_id);
  return true;
}
