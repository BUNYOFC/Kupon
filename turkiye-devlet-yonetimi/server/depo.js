// Kalıcı durum deposu.
// Dünya durumu bellekte Map<tür, Map<id, nesne>> olarak tutulur; değişen kayıtlar SQLite'a yazılır
// ve aynı "kirli" listesi üzerinden istemcilere fark (patch) olarak yayınlanır.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

export class Depo {
  constructor(dosya) {
    if (dosya !== ':memory:') fs.mkdirSync(path.dirname(dosya), { recursive: true });
    this.db = new DatabaseSync(dosya);
    this.db.exec(`
      PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA foreign_keys=ON;
      CREATE TABLE IF NOT EXISTS kullanici(
        id TEXT PRIMARY KEY, ad TEXT NOT NULL, ad_norm TEXT NOT NULL UNIQUE, tuz TEXT NOT NULL, parola TEXT NOT NULL,
        yonetici INTEGER NOT NULL DEFAULT 0, yasak TEXT, susturma INTEGER NOT NULL DEFAULT 0, kayit INTEGER NOT NULL, son_giris INTEGER NOT NULL, kayit_gun REAL NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS oturum(ozet TEXT PRIMARY KEY, uid TEXT NOT NULL REFERENCES kullanici(id) ON DELETE CASCADE, bitis INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS kayit(tur TEXT NOT NULL, id TEXT NOT NULL, veri TEXT NOT NULL, PRIMARY KEY(tur,id)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS mesaj(id INTEGER PRIMARY KEY AUTOINCREMENT, kanal TEXT NOT NULL, uid TEXT NOT NULL, metin TEXT NOT NULL, zaman INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS mesaj_kanal ON mesaj(kanal, id);
      CREATE TABLE IF NOT EXISTS okundu(uid TEXT NOT NULL, kanal TEXT NOT NULL, son INTEGER NOT NULL, PRIMARY KEY(uid,kanal)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS oy(secim TEXT NOT NULL, tur INTEGER NOT NULL, uid TEXT NOT NULL, il INTEGER NOT NULL, a TEXT, b TEXT, PRIMARY KEY(secim,tur,uid)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS gunluk(id INTEGER PRIMARY KEY AUTOINCREMENT, zaman INTEGER NOT NULL, uid TEXT, eylem TEXT NOT NULL, veri TEXT);
    `);
    this.t = new Map(); this.kirli = new Map(); this.yayin = new Map(); this.stmt = new Map();
    for (const r of this.sor('SELECT tur,id,veri FROM kayit')) this.tablo(r.tur).set(r.id, JSON.parse(r.veri));
  }
  hazirla(sql) { let s = this.stmt.get(sql); if (!s) this.stmt.set(sql, s = this.db.prepare(sql)); return s; }
  sor(sql, ...p) { return this.hazirla(sql).all(...p); }
  tek(sql, ...p) { return this.hazirla(sql).get(...p); }
  calistir(sql, ...p) { return this.hazirla(sql).run(...p); }

  tablo(tur) { let m = this.t.get(tur); if (!m) this.t.set(tur, m = new Map()); return m; }
  al(tur, id) { return this.t.get(tur)?.get(String(id)); }
  hepsi(tur) { return this.tablo(tur).values(); }
  dizi(tur) { return [...this.tablo(tur).values()]; }
  koy(tur, id, nesne) { id = String(id); nesne.id = id; this.tablo(tur).set(id, nesne); this.isaretle(tur, id); return nesne; }
  // Nesne yerinde değiştirildikten sonra çağrılır
  degisti(tur, id) { this.isaretle(tur, String(id)); }
  sil(tur, id) { id = String(id); const o = this.al(tur, id); if (!o) return; this.tablo(tur).delete(id); this.isaretle(tur, id, o); }
  isaretle(tur, id, silinen) {
    for (const h of [this.kirli, this.yayin]) { let m = h.get(tur); if (!m) h.set(tur, m = new Map()); m.set(id, silinen || null); }
  }
  yayinAl() { const y = this.yayin; this.yayin = new Map(); return y; }
  yaz() {
    if (!this.kirli.size) return;
    const k = this.kirli; this.kirli = new Map();
    this.db.exec('BEGIN');
    try {
      for (const [tur, ids] of k) for (const id of ids.keys()) {
        const o = this.al(tur, id);
        if (o) this.calistir('INSERT INTO kayit(tur,id,veri) VALUES(?,?,?) ON CONFLICT(tur,id) DO UPDATE SET veri=excluded.veri', tur, id, JSON.stringify(o));
        else this.calistir('DELETE FROM kayit WHERE tur=? AND id=?', tur, id);
      }
      this.db.exec('COMMIT');
    } catch (e) { this.db.exec('ROLLBACK'); for (const [t, m] of k) for (const [id, v] of m) { let n = this.kirli.get(t); if (!n) this.kirli.set(t, n = new Map()); if (!n.has(id)) n.set(id, v); } throw e; }
  }
  kapat() { this.yaz(); this.db.close(); }
  // Eski kayıtları budar (haber, konuşma vb. sınırsız büyümesin)
  buda(tur, sinir, kosul = () => true) { const m = this.tablo(tur); if (m.size <= sinir) return; for (const [id, o] of m) { if (m.size <= sinir) break; if (kosul(o)) this.sil(tur, id); } }
}
