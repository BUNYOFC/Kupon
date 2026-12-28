// Şikâyetlerin listesi ve sonuçlandırılması. Yönetim sayfası ve moderate.js ortak kullanır.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const DAY = 864e5;
export const ACTIONS = ['kapat', 'uyar', 'sil', 'aski'];
const TABLE = { post: 'posts', comment: 'comments', tip: 'tips', user: 'users' };
const WHAT = { post: 'Damgan', comment: 'Yorumun', tip: 'Mekan yorumun', user: 'Hesabın' };

/** Aynı kutuya giden adresler bir sayılır: "ad+x@", gmail'de noktalar. Yalnızca özeti saklanır. */
export function mailHash(email) {
  let [name, host] = String(email).toLowerCase().split('@');
  name = name.replace(/\+.*$/, '');
  if (host === 'gmail.com' || host === 'googlemail.com') { name = name.replaceAll('.', ''); host = 'gmail.com'; }
  return createHash('sha256').update(`${name}@${host}`).digest('hex');
}

export function listReports(db) {
  return db.prepare(`SELECT MIN(r.id) AS id, r.kind, r.target_id AS target, COUNT(*) AS count, GROUP_CONCAT(DISTINCT r.reason) AS reasons, json_group_array(r.note) FILTER (WHERE r.note <> '') AS notes, c.reported_body AS before, MIN(r.created_at) AS createdAt,
      COALESCE(p.note, c.body, t.body, u.bio) AS text, p.photo, (SELECT json_group_array(photo) FROM post_photos WHERE post_id = p.id) AS extra, COALESCE(p.id, c.post_id) AS postId, t.place_id AS placeId,
      w.username, w.admin, w.warned, w.suspended_until AS suspendedUntil, COALESCE(p.hidden_at, c.hidden_at, t.hidden_at) AS hiddenAt
    FROM reports r LEFT JOIN posts p ON r.kind = 'post' AND p.id = r.target_id
    LEFT JOIN comments c ON r.kind = 'comment' AND c.id = r.target_id
    LEFT JOIN tips t ON r.kind = 'tip' AND t.id = r.target_id
    LEFT JOIN users u ON r.kind = 'user' AND u.id = r.target_id
    JOIN users w ON w.id = COALESCE(p.user_id, c.user_id, t.user_id, u.id)
    GROUP BY r.kind, r.target_id ORDER BY count DESC, id LIMIT 100`).all()
    .map(({ hiddenAt, extra, notes, ...r }) => ({ ...r, extra: JSON.parse(extra), notes: JSON.parse(notes).slice(0, 10), reasons: r.reasons.split(','), admin: !!r.admin, hidden: !!hiddenAt, suspended: r.suspendedUntil > Date.now() }));
}

export function removePhotoFiles(photoDir, name) {
  for (const f of [name, name.replace('.jpg', '-k.jpg')]) fs.rmSync(path.join(photoDir, f), { force: true });
}
/** Bir damganın ya da bir kişinin bütün fotoğraf dosyaları. */
export const photosOf = (db, col, id) => db.prepare(`SELECT photo FROM posts WHERE ${col} = ?1 UNION SELECT x.photo FROM post_photos x JOIN posts p ON p.id = x.post_id WHERE p.${col} = ?1`).all(id).map((r) => r.photo);

export function addNotice(db, userId, title, body = '', url = null) {
  db.prepare('INSERT INTO notices (user_id, title, body, url, created_at) VALUES (?, ?, ?, ?, ?)').run(userId, title, body, url, Date.now());
  return { userId, title, body, url };
}

/** kapat: dokunmadan kapatır. uyar: sahibini uyarır. sil: içeriği kalıcı olarak siler. aski: 7 gün askıya alır, içerik damga ya da yorumsa onu da siler.
 *  @returns {false | object[]} false: geçersiz istek; yoksa oluşan duyurular */
export function resolveReport(db, photoDir, id, action) {
  const r = db.prepare('SELECT * FROM reports WHERE id = ?').get(id);
  if (!r || !ACTIONS.includes(action)) return false;
  const table = TABLE[r.kind];
  const owner = db.prepare(`SELECT * FROM users WHERE id = ${r.kind === 'user' ? '?' : `(SELECT user_id FROM ${table} WHERE id = ?)`}`).get(r.target_id);
  const reporters = db.prepare('SELECT DISTINCT reporter_id AS id FROM reports WHERE kind = ? AND target_id = ? AND reporter_id IS NOT NULL').all(r.kind, r.target_id).map((x) => x.id);
  const erase = action === 'sil' || (action === 'aski' && r.kind !== 'user');
  const files = !erase || !owner ? [] : r.kind === 'post' ? photosOf(db, 'id', r.target_id) : r.kind === 'user' ? [...photosOf(db, 'user_id', owner.id), owner.avatar].filter(Boolean) : [];
  const told = [];
  const rules = 'Kullanım koşullarını Ayarlar’dan okuyabilirsin.';
  db.exec('BEGIN');
  try {
    if (erase) {
      if (r.kind === 'user' && owner?.email) db.prepare('INSERT INTO banned VALUES (?, ?) ON CONFLICT (email) DO UPDATE SET until = excluded.until').run(mailHash(owner.email), Date.now() + 365 * DAY);
      for (const f of files) db.prepare('UPDATE users SET avatar = NULL WHERE avatar = ?').run(f);
      db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(r.target_id);
    } else if (r.kind !== 'user') db.prepare(`UPDATE ${table} SET hidden_at = NULL, cleared_at = ? WHERE id = ?`).run(Date.now(), r.target_id); // yeniden görünür, bir daha kendiliğinden gizlenmez
    if (owner && !(erase && r.kind === 'user')) {
      if (action === 'aski') {
        const until = Date.now() + 7 * DAY;
        db.prepare('UPDATE users SET suspended_until = ?, warned = warned + 1 WHERE id = ?').run(until, owner.id);
        told.push(addNotice(db, owner.id, 'Hesabın 7 gün askıya alındı', `${erase ? `${WHAT[r.kind]} da kurallara aykırı olduğu için kaldırıldı. ` : ''}Bu sürede paylaşım ve yorum yapamazsın. ${rules}`, '/kosullar'));
      } else if (action === 'uyar') {
        db.prepare('UPDATE users SET warned = warned + 1 WHERE id = ?').run(owner.id);
        told.push(addNotice(db, owner.id, 'Uyarı aldın', `${WHAT[r.kind]} şikâyet edildi ve kurallara uygun bulunmadı. Tekrarında hesabın askıya alınabilir. ${rules}`, '/kosullar'));
      } else if (action === 'sil') told.push(addNotice(db, owner.id, `${WHAT[r.kind]} kaldırıldı`, `Şikâyet üzerine incelendi ve kurallara aykırı bulundu. ${rules}`, '/kosullar'));
    }
    for (const u of reporters) if (u !== owner?.id) told.push(addNotice(db, u, 'Şikâyetin sonuçlandı', action === 'kapat' ? 'İnceledik, kurallara aykırı bir şey bulmadık. Rahatsız oluyorsan kişiyi engelleyebilirsin.' : 'İnceledik ve gereken işlemi yaptık. Haber verdiğin için teşekkürler.'));
    db.prepare('DELETE FROM reports WHERE kind = ? AND target_id = ?').run(r.kind, r.target_id);
    if (r.kind === 'comment') db.prepare('UPDATE comments SET reported_body = NULL WHERE id = ?').run(r.target_id);
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  for (const f of files) removePhotoFiles(photoDir, f);
  return told;
}

const ban = (db, email) => email && db.prepare('INSERT INTO banned VALUES (?, ?) ON CONFLICT (email) DO UPDATE SET until = excluded.until').run(mailHash(email), Date.now() + 365 * DAY);
const RULES = 'Kullanım koşullarını Ayarlar’dan okuyabilirsin.';
/** Yönetim panelinden bir hesaba yapılan işlem. @returns oluşan duyurular */
export function accountAction(db, photoDir, id, action, { days = 7, reason = '' } = {}) {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const why = reason && `Neden: ${reason}. `;
  if (action === 'uyar') {
    db.prepare('UPDATE users SET warned = warned + 1 WHERE id = ?').run(id);
    return [addNotice(db, id, 'Uyarı aldın', `${why}Tekrarında hesabın askıya alınabilir. ${RULES}`, '/kosullar')];
  }
  if (action === 'aski') {
    db.prepare('UPDATE users SET suspended_until = ?, warned = warned + 1 WHERE id = ?').run(Date.now() + days * DAY, id);
    return [addNotice(db, id, `Hesabın ${days} gün askıya alındı`, `${why}Bu sürede paylaşım ve yorum yapamazsın. ${RULES}`, '/kosullar')];
  }
  if (action === 'aski-kaldir') {
    db.prepare('UPDATE users SET suspended_until = NULL WHERE id = ?').run(id);
    return [addNotice(db, id, 'Hesabının askısı kaldırıldı', 'Yeniden paylaşım ve yorum yapabilirsin.')];
  }
  if (action === 'yonetici' || action === 'yonetici-kaldir') {
    db.prepare('UPDATE users SET admin = ? WHERE id = ?').run(action === 'yonetici' ? 1 : 0, id);
    return action === 'yonetici' ? [addNotice(db, id, 'Yönetici oldun', 'Yönetim paneli Ayarlar sayfana eklendi.', '/yonetim')] : [];
  }
  const files = [...photosOf(db, 'user_id', id), u.avatar].filter(Boolean);
  ban(db, u.email);
  dropReports(db, 'user', [id]);
  for (const [kind, table] of [['post', 'posts'], ['comment', 'comments'], ['tip', 'tips']]) dropReports(db, kind, db.prepare(`SELECT id FROM ${table} WHERE user_id = ?`).all(id).map((r) => r.id));
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  for (const f of files) removePhotoFiles(photoDir, f);
  return [];
}
const dropReports = (db, kind, ids) => { const del = db.prepare('DELETE FROM reports WHERE kind = ? AND target_id = ?'); for (const id of ids) del.run(kind, id); };
/** Şikâyet beklemeden silinen damga. */
export function erasePost(db, photoDir, post, reason) {
  const files = photosOf(db, 'id', post.id);
  for (const f of files) db.prepare('UPDATE users SET avatar = NULL WHERE avatar = ?').run(f);
  dropReports(db, 'post', [post.id]);
  db.prepare('DELETE FROM posts WHERE id = ?').run(post.id);
  for (const f of files) removePhotoFiles(photoDir, f);
  return [addNotice(db, post.user_id, 'Damgan kaldırıldı', `${reason ? `Neden: ${reason}. ` : 'Kurallara aykırı bulundu. '}${RULES}`, '/kosullar')];
}
