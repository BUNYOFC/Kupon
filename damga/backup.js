// Günlük yedek. Veritabanının son 7 günü ve fotoğrafların kopyası BACKUP_DIR içinde tutulur.
// Silinen fotoğraflar yedekte 30 gün daha bekler, sonra oradan da silinir.
import fs from 'node:fs';
import path from 'node:path';
import { backup as copyDatabase } from 'node:sqlite';

const DAY = 864e5;
/** Parça parça ilerler: yedek sürerken sunucu istekleri yanıtlamaya devam eder. */
export async function backup({ db, dataDir, backupDir, now = Date.now() }) {
  const dbDir = path.join(backupDir, 'veritabani');
  fs.mkdirSync(dbDir, { recursive: true });
  const file = path.join(dbDir, `damga-${new Date(now).toISOString().slice(0, 10)}.db`);
  if (!fs.existsSync(file)) {
    // Yarım kalan bir yedek tam sanılmasın diye önce geçici ada yazılır.
    fs.rmSync(`${file}.yarim`, { force: true });
    await copyDatabase(db, `${file}.yarim`);
    fs.renameSync(`${file}.yarim`, file);
  }
  for (const old of fs.readdirSync(dbDir).filter((f) => f.endsWith('.db')).sort().slice(0, -7)) fs.rmSync(path.join(dbDir, old));
  const key = path.join(dataDir, 'push-key.json');
  if (fs.existsSync(key)) fs.copyFileSync(key, path.join(backupDir, 'push-key.json'));

  const from = path.join(dataDir, 'photos'); const to = path.join(backupDir, 'fotograflar'); const gone = path.join(backupDir, 'silinenler');
  fs.mkdirSync(to, { recursive: true }); fs.mkdirSync(gone, { recursive: true });
  const live = new Set(await fs.promises.readdir(from)); const kept = new Set(await fs.promises.readdir(to));
  for (const f of live) if (!kept.has(f)) await fs.promises.copyFile(path.join(from, f), path.join(to, f)).catch((e) => { if (e.code !== 'ENOENT') throw e; }); // bu sırada silinmiş olabilir
  for (const f of kept) if (!live.has(f)) { await fs.promises.rename(path.join(to, f), path.join(gone, f)); await fs.promises.utimes(path.join(gone, f), now / 1000, now / 1000); }
  for (const f of await fs.promises.readdir(gone)) if ((await fs.promises.stat(path.join(gone, f))).mtimeMs < now - 30 * DAY) await fs.promises.rm(path.join(gone, f));
  return file;
}
