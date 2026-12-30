// Gerçek zamanlı ağ: WebSocket bağlantıları, durum farkı yayını, 3D konum eşlemesi.
import { WebSocketServer } from 'ws';
import { mekan } from '../shared/mekanlar.js';
import { HIZ, DUYGULAR } from '../shared/sabitler.js';
import { Hata, Kova, yuv, kis } from './yardim.js';
import * as Y from '../shared/yetki.js';

// Yalnızca bu listedeki türler herkese gider; listede olmayan her tür varsayılan olarak gizlidir
const ACIK = ['dunya', 'ekonomi', 'gecmis', 'bakanlik', 'il', 'makam', 'parti', 'vekil', 'meclis', 'teklif', 'kanun', 'kararname', 'onerge', 'secim', 'miting', 'proje', 'olay', 'haber', 'ulke', 'antlasma', 'oyuncu'];
const KISILIK = 60; // bir alan kanalındaki en fazla oyuncu; dolunca yeni kanal açılır

export class Ag {
  constructor(sunucu, oyun, { ipAl, kokenUygun }) {
    this.o = oyun; this.S = oyun.S; this.b = new Map(); this.odalar = new Map(); this.sayac = 0; this.kovalar = new Map();
    const S = this.S;
    this.gizli = {
      rapor: (u, r) => r.uid === u || r.alici.some(a => Y.makamda(S, u, a)),
      basvuru: (u, b) => b.uid === u || Y.atayabilir(S, u, b.makam),
      partibasvuru: (u, b) => b.uid === u || Y.partiYonetimi(S, u, b.parti),
      arkadas: (u, a) => a.id === u,
      toplanti: (u, t) => t.icinde.includes(u) || oyun.toplantiGirebilir(u, t),
    };
    this.wss = new WebSocketServer({ noServer: true, maxPayload: 65536, perMessageDeflate: { threshold: 2048, zlibDeflateOptions: { level: 4 }, concurrencyLimit: 4 } });
    sunucu.on('upgrade', (req, sok, bas) => {
      const ip = ipAl(req); let k = this.kovalar.get(ip); if (!k) this.kovalar.set(ip, k = new Kova(300, 5));
      if (new URL(req.url, 'http://x').pathname !== '/ws' || !kokenUygun(req) || !k.al()) { sok.write('HTTP/1.1 403 Forbidden\r\n\r\n'); return sok.destroy(); }
      this.wss.handleUpgrade(req, sok, bas, ws => this.baglandi(ws));
    });
    oyun.ag = this;
    this.z = [setInterval(() => this.konumTik(), 100), setInterval(() => this.farkYay(), 200), setInterval(() => this.nabiz(), 25000), setInterval(() => this.kovalar.clear(), 36e5)];
  }
  yolla(b, m) { if (b.ws.readyState === 1) b.ws.send(typeof m === 'string' ? m : JSON.stringify(m)); }
  baglandi(ws) {
    const b = { ws, uid: null, kova: new Kova(80, 40), canli: true }; ws.b = b;
    const zaman = setTimeout(() => { if (!b.uid) ws.close(4001, 'Kimlik doğrulanmadı'); }, 8000);
    ws.on('pong', () => { b.canli = true; }); ws.on('error', () => {});
    ws.on('message', async (d, ikili) => {
      if (ikili || !b.kova.al()) return; let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object') return;
      try {
        if (!b.uid) { if (m.t === 'giris') { clearTimeout(zaman); this.giris(b, m.token); } return; }
        if (m.t === 'k') this.konum(b, m); else if (m.t === 'e') await this.eylem(b, m); else if (m.t === 'alan') this.alanaGit(b, m); else if (m.t === 'otur') this.otur(b, m); else if (m.t === 'kalk') this.kalk(b);
        else if (m.t === 'duygu' && Object.hasOwn(DUYGULAR, m.d)) { this.odaya(b, { t: 'duygu', n: b.n, d: m.d }); if (m.d === 'alkis') for (const x of this.S.hepsi('miting')) if (x.alan === b.alan && x.uid !== b.uid && Date.now() - (b.sonAlkis || 0) > 5000) { b.sonAlkis = Date.now(); x.alkis++; this.S.degisti('miting', x.id); } }
      } catch (e) { console.error('[mesaj hatası]', e); }
    });
    ws.on('close', () => { clearTimeout(zaman); this.ayrildi(b); });
  }
  giris(b, token) {
    const k = this.o.kimlik.dogrula(token); if (!k || k.yasak || !this.S.al('oyuncu', k.id)) { this.yolla(b, { t: 'red' }); return b.ws.close(4001); }
    const eski = this.b.get(k.id); if (eski) { this.yolla(eski, { t: 'atildi', neden: 'Hesabınız başka bir cihazda açıldı.' }); this.ayrildi(eski); eski.ws.close(4002); }
    b.uid = k.id; b.n = ++this.sayac; this.b.set(k.id, b); this.S.calistir('UPDATE kullanici SET son_giris=? WHERE id=?', Date.now(), k.id);
    const x = this.S.al('oyuncu', k.id); x.cevrimici = true; this.S.degisti('oyuncu', k.id);
    this.farkYay(); // yeni gelen, tam görüntüden önceki farkları almasın
    const durum = {}; for (const t of ACIK) durum[t] = t === 'oyuncu' ? this.ilgiliOyuncular() : this.S.dizi(t);
    b.imza = this.imza(k.id);
    this.yolla(b, { t: 'hos', uid: k.id, n: b.n, gun: this.o.gun, gunMs: this.o.gunMs, durum, ozel: this.ozel(k.id), oylar: this.o.oyKullandi(k.id) });
    b.hazir = true;
  }
  // Herkesi değil, çevrimiçi olanları ve bir görevi/üyeliği görünenleri gönderir; diğer adlar istek üzerine gelir
  ilgiliOyuncular() { const S = this.S, g = new Set([...S.hepsi('makam')].map(m => m.uid)); for (const p of S.hepsi('parti')) { g.add(p.baskan); p.yardimcilar.forEach(y => g.add(y)); } for (const v of S.hepsi('vekil')) g.add(v.id); return S.dizi('oyuncu').filter(x => x.cevrimici || g.has(x.id)); }
  ozel(u) { const r = {}; for (const t in this.gizli) r[t] = this.S.dizi(t).filter(x => this.gizli[t](u, x)); return r; }
  imza(u) { return Y.makamGorevi(this.S, u) + '|' + this.S.al('oyuncu', u)?.parti + '|' + Y.partiYonetimi(this.S, u) + '|' + Y.vekilMi(this.S, u); }
  async eylem(b, m) {
    let r; try { const v = await this.o.calistir(b.uid, String(m.ad), m.v); r = { t: 'r', id: m.id, ok: true, v }; }
    catch (e) { if (!(e instanceof Hata)) console.error('[eylem hatası]', m.ad, e); r = { t: 'r', id: m.id, ok: false, hata: e instanceof Hata ? e.message : 'Beklenmeyen bir sunucu hatası oluştu.' }; }
    this.farkYay(); if (r.ok && m.ad === 'secim.oy') r.oylar = this.o.oyKullandi(b.uid); this.yolla(b, r);
  }
  farkYay() {
    const y = this.S.yayinAl(); if (!y.size) return; const k = {}, s = {}; let var_ = false;
    for (const t of ACIK) { const m = y.get(t); if (!m) continue; for (const id of m.keys()) { const o = this.S.al(t, id); if (o) (k[t] ||= []).push(o); else (s[t] ||= []).push(id); var_ = true; } }
    if (var_) { const p = JSON.stringify({ t: 'p', g: yuv(this.o.gun, 4), k, s }); for (const b of this.b.values()) if (b.hazir) this.yolla(b, p); }
    const rol = y.has('makam') || y.has('parti') || y.has('vekil');
    for (const b of this.b.values()) {
      if (!b.hazir) continue; if (rol) { const i = this.imza(b.uid); if (i !== b.imza) { b.imza = i; this.yolla(b, { t: 'ozel', ozel: this.ozel(b.uid) }); continue; } }
      const gk = {}, gs = {}; let v = false; for (const t in this.gizli) { const m = y.get(t); if (!m) continue; for (const [id, silinen] of m) { const o = this.S.al(t, id); if (o && this.gizli[t](b.uid, o)) { (gk[t] ||= []).push(o); v = true; } else if (o || silinen && this.gizli[t](b.uid, silinen)) { (gs[t] ||= []).push(id); v = true; } } }
      if (v) this.yolla(b, { t: 'p', g: yuv(this.o.gun, 4), k: gk, s: gs });
    }
  }
  yayinla(m) { const s = JSON.stringify(m); for (const b of this.b.values()) if (b.hazir) this.yolla(b, s); }
  kisiye(uid, m) { const b = this.b.get(uid); if (b) this.yolla(b, m); }
  cevrimiciMi(uid) { return this.b.has(uid); }
  sayi() { return this.b.size; }
  at(uid, neden) { const b = this.b.get(uid); if (b) { this.yolla(b, { t: 'atildi', neden }); this.ayrildi(b); b.ws.close(4003); } }
  ayrildi(b) {
    if (!b.uid || this.b.get(b.uid) !== b) return; this.odadanCik(b); this.b.delete(b.uid); this.S.calistir('UPDATE kullanici SET son_giris=? WHERE id=?', Date.now(), b.uid);
    this.o.kovalar.delete(b.uid); const x = this.S.al('oyuncu', b.uid); if (x) { x.cevrimici = false; x.yer = null; this.S.degisti('oyuncu', b.uid); }
  }
  nabiz() { for (const ws of this.wss.clients) { if (!ws.b?.canli) { ws.terminate(); continue; } ws.b.canli = false; ws.ping(); } this.yayinla({ t: 'g', g: yuv(this.o.gun, 4), ms: this.o.gunMs, d: this.o.duraklat }); }

  // ---- 3D alanlar ----
  odaya(b, m, haric) { const o = this.odalar.get(b.oda); if (!o) return; const s = JSON.stringify(m); for (const x of o.uye.values()) if (x !== haric) this.yolla(x, s); }
  yakinda(uid, m) { const b = this.b.get(uid); if (b?.oda) this.odaya(b, m); }
  alandakiler(alan) { const r = []; for (const o of this.odalar.values()) if (o.alan === alan) for (const x of o.uye.values()) r.push(x.uid); return r; }
  alanaYayin(alan, m) { const s = JSON.stringify(m); for (const o of this.odalar.values()) if (o.alan === alan) for (const x of o.uye.values()) this.yolla(x, s); }
  alanOzeti() { const r = {}; for (const [k, o] of this.odalar) r[k] = o.uye.size; return r; }
  gorunum(b) { return { n: b.n, uid: b.uid, x: b.x, z: b.z, r: b.r, h: b.h, otur: b.koltuk ?? null }; }
  odadanCik(b) { const o = this.odalar.get(b.oda); if (!o) return; o.uye.delete(b.n); if (b.koltuk != null) o.koltuk.delete(b.koltuk); b.koltuk = null; this.odaya(b, { t: 'cik', n: b.n }); if (!o.uye.size) this.odalar.delete(b.oda); b.oda = b.alan = null; }
  alanaGit(b, m) {
    const id = m.id === null ? null : String(m.id); if (id === null) { this.odadanCik(b); this.yer(b, null); return; }
    const t = mekan(id); if (!t || t.tip === 'parti' && !this.S.al('parti', t.p)) return this.yolla(b, { t: 'uyari', metin: 'Bu mekâna gidilemiyor.' });
    if (Date.now() - (b.sonAlan || 0) < 400) return this.yolla(b, { t: 'uyari', metin: 'Biraz bekleyin.' }); b.sonAlan = Date.now(); this.odadanCik(b);
    const hedef = m.uid && this.b.get(m.uid); let oda = hedef?.alan === id && this.odalar.get(hedef.oda)?.uye.size < KISILIK + 10 ? hedef.oda : null;
    for (let i = 1; !oda; i++) { const k = id + '#' + i, o = this.odalar.get(k); if (!o || o.uye.size < KISILIK) oda = k; }
    let o = this.odalar.get(oda); if (!o) this.odalar.set(oda, o = { alan: id, uye: new Map(), koltuk: new Map(), degisen: new Set() });
    const [dx, dz, dr] = t.dogus; Object.assign(b, { oda, alan: id, x: yuv(dx + (Math.random() - 0.5) * 3), z: yuv(dz + (Math.random() - 0.5) * 1.5), r: dr, h: 0, koltuk: null, yol: new Kova(9, HIZ.kos * 1.3) });
    this.odaya(b, { t: 'gir', k: this.gorunum(b) }); o.uye.set(b.n, b); this.yolla(b, { t: 'alan', id, oda, kisiler: [...o.uye.values()].map(x => this.gorunum(x)) }); this.yer(b, id);
  }
  yer(b, id) { const x = this.S.al('oyuncu', b.uid); if (x) { x.yer = id; this.S.degisti('oyuncu', b.uid); } }
  konum(b, m) {
    if (!b.oda || b.koltuk != null) return; const { x, z, r, h } = m; if (![x, z, r].every(Number.isFinite)) return;
    const s = mekan(b.alan).sinir, nx = kis(x, s[0], s[1]), nz = kis(z, s[2], s[3]), d = Math.hypot(nx - b.x, nz - b.z);
    // Hız denetimi: izin verilen mesafe kovasını aşan hareket geri alınır
    if (d > 0.001 && !b.yol.al(d)) { b.ihlal = (b.ihlal || 0) + 1; return this.yolla(b, { t: 'geri', x: b.x, z: b.z }); }
    b.x = yuv(nx); b.z = yuv(nz); b.r = yuv(r % (Math.PI * 2)); b.h = h === 2 ? 2 : h === 1 ? 1 : 0; this.odalar.get(b.oda).degisen.add(b.n);
  }
  otur(b, m) {
    if (!b.oda || b.koltuk != null) return; const o = this.odalar.get(b.oda), t = mekan(b.alan), k = Number.isInteger(m.i) && t.koltuklar[m.i]; if (!k) return; const S = this.S, u = b.uid;
    if (Math.hypot(k.x - b.x, k.z - b.z) > 4.5) return; if (o.koltuk.has(m.i)) return this.yolla(b, { t: 'uyari', metin: 'Bu koltuk dolu.' });
    const uygun = !k.rol || k.rol === 'vekil' && Y.vekilMi(S, u) || k.rol === 'kabine' && Y.kabineMi(S, u) || k.rol === 'baskan' && Y.baskanMi(S, u, t.p) || Y.makamda(S, u, k.rol);
    if (!uygun) return this.yolla(b, { t: 'uyari', metin: k.rol === 'vekil' ? 'Genel Kurul sıralarına yalnızca milletvekilleri oturabilir.' : k.rol === 'kabine' ? 'Bu koltuk kabine üyelerine ayrılmış.' : k.rol === 'baskan' ? 'Bu koltuk genel başkana ayrılmış.' : `Bu koltuk ${Y.makamAdi(k.rol)} makamına ayrılmış.` });
    b.koltuk = m.i; o.koltuk.set(m.i, b.n); b.x = k.x; b.z = k.z; b.r = k.r; b.h = 0; this.odaya(b, { t: 'otur', n: b.n, i: m.i });
  }
  kalk(b) { if (!b.oda || b.koltuk == null) return; this.odalar.get(b.oda).koltuk.delete(b.koltuk); b.koltuk = null; b.x = yuv(b.x + Math.sin(b.r) * 0.7); b.z = yuv(b.z + Math.cos(b.r) * 0.7); b.yol = new Kova(9, HIZ.kos * 1.3); this.odaya(b, { t: 'kalk', n: b.n, x: b.x, z: b.z }); }
  konumTik() {
    for (const o of this.odalar.values()) { if (!o.degisen.size) continue; const l = []; for (const n of o.degisen) { const x = o.uye.get(n); if (x) l.push([n, x.x, x.z, x.r, x.h]); } o.degisen.clear(); const s = JSON.stringify({ t: 'k', l }); for (const x of o.uye.values()) { if (x.ws.bufferedAmount > 8e6) x.ws.terminate(); else if (x.ws.bufferedAmount < 262144) this.yolla(x, s); } }
  }
  kapat() { this.z.forEach(clearInterval); for (const b of [...this.b.values()]) this.ayrildi(b); for (const ws of this.wss.clients) ws.close(1012, 'Sunucu yeniden başlıyor'); this.wss.close(); }
}
