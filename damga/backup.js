// Günlük yedek. Veritabanının son 7 günü ve fotoğrafların kopyası BACKUP_DIR içinde tutulur.
// Silinen fotoğraflar yedekte 30 gün daha bekler, sonra oradan da silinir.
import fs from 'node:fs';
import path from 'node:path';

const DAY = 864e5;
export function backup({ db, dataDir, backupDir, now = Date.now() }) {
  const dbDir = path.join(backupDir, 'veritabani');
  fs.mkdirSync(dbDir, { recursive: true });
  const file = path.join(dbDir, `damga-${new Date(now).toISOString().slice(0, 10)}.db`);
  if (!fs.existsSync(file)) {
    // Yarım kalan bir yedek tam sanılmasın diye önce geçici ada yazılır.
    fs.rmSync(`${file}.yarim`, { force: true });
    db.prepare('VACUUM INTO ?').run(`${file}.yarim`);
    fs.renameSync(`${file}.yarim`, file);
  }
  for (const old of fs.readdirSync(dbDir).filter((f) => f.endsWith('.db')).sort().slice(0, -7)) fs.rmSync(path.join(dbDir, old));
  const key = path.join(dataDir, 'push-key.json');
  if (fs.existsSync(key)) fs.copyFileSync(key, path.join(backupDir, 'push-key.json'));

  const from = path.join(dataDir, 'photos'); const to = path.join(backupDir, 'fotograflar'); const gone = path.join(backupDir, 'silinenler');
  fs.mkdirSync(to, { recursive: true }); fs.mkdirSync(gone, { recursive: true });
  const live = new Set(fs.readdirSync(from)); const kept = new Set(fs.readdirSync(to));
  for (const f of live) if (!kept.has(f)) fs.copyFileSync(path.join(from, f), path.join(to, f));
  for (const f of kept) if (!live.has(f)) { fs.renameSync(path.join(to, f), path.join(gone, f)); fs.utimesSync(path.join(gone, f), now / 1000, now / 1000); }
  for (const f of fs.readdirSync(gone)) if (fs.statSync(path.join(gone, f)).mtimeMs < now - 30 * DAY) fs.rmSync(path.join(gone, f));
  return file;
}
