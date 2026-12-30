// Oyunun çekirdeği: saat, eylem yönlendirici, haberler ve modüllerin birleştirilmesi.
import { tarih } from '../shared/sabitler.js';
import { Hata, hata, yeniId, Kova, yuv } from './yardim.js';
import * as Y from '../shared/yetki.js';
import ekonomi from './ekonomi.js';
import devlet from './devlet.js';
import meclis from './meclis.js';
import partiler from './partiler.js';
import secim from './secim.js';
import olaylar from './olaylar.js';
import diplomasi from './diplomasi.js';
import sosyal from './sosyal.js';
import yonetim from './yonetim.js';

export class Oyun {
  constructor(depo, kimlik, { gunMs = 120000, olayHizi = 1, bosDk = 10 } = {}) {
    Object.assign(this, { d: depo, S: depo, kimlik, gunMs, olayHizi, bosDk, Y });
    this.eylemler = new Map(); this.kovalar = new Map(); this.bekleme = new Map();
    this.ag = { yayinla() {}, kisiye() {}, cevrimiciMi: () => false, sayi: () => 0, at() {}, tasi() {}, alandakiler: () => [], alanaYayin() {} };
    const m = depo.al('dunya', 'ana') || depo.koy('dunya', 'ana', { gun: 0, donem: 0, kanunNo: 7600, kararnameNo: 200, sonrakiSecim: null, duyuru: '' });
    this.ana = m; this.gun = m.gun; this.sonGun = Math.floor(this.gun); this.sonDongu = Date.now(); this.sonDolu = Date.now(); this.duraklat = false;
    for (const k of [ekonomi, devlet, partiler, meclis, secim, olaylar, diplomasi, sosyal, yonetim]) k(this);
  }
  // yetki: (uid, v) => bool ; bekle: saniye cinsinden kişi başı bekleme
  eylem(ad, { yetki, neden, bekle = 0 } = {}, fn) { this.eylemler.set(ad, { yetki, neden, bekle, fn }); }
  async calistir(uid, ad, v) {
    const e = this.eylemler.get(ad); if (!e) hata('Bilinmeyen işlem.');
    let k = this.kovalar.get(uid); if (!k) this.kovalar.set(uid, k = new Kova(30, 5));
    if (!k.al()) hata('Çok hızlı işlem yapıyorsunuz, biraz bekleyin.');
    if (v === null || typeof v !== 'object' || Array.isArray(v)) v = {};
    if (e.yetki && !e.yetki(uid, v)) hata(e.neden || 'Bu işlem için yetkiniz yok.');
    const bk = ad + uid, s = Date.now();
    if (e.bekle) { const son = this.bekleme.get(bk) || 0; if (s < son) hata(`Bu işlem için ${Math.ceil((son - s) / 1000)} sn bekleyin.`); }
    const r = await e.fn(uid, v);
    if (e.bekle) this.bekleme.set(bk, s + e.bekle * 1000);
    if (!ad.includes('getir') && !ad.startsWith('sohbet')) this.d.calistir('INSERT INTO gunluk(zaman,uid,eylem,veri) VALUES(?,?,?,?)', s, uid, ad, ad.startsWith('hesap.') ? null : JSON.stringify(v).slice(0, 300));
    this.d.yaz();
    return r;
  }
  ad(uid) { return this.S.al('oyuncu', uid)?.ad || 'Bilinmeyen'; }
  oyuncu(uid) { return this.S.al('oyuncu', uid) || hata('Oyuncu bulunamadı.'); }
  itibar(uid, n) { const o = this.S.al('oyuncu', uid); if (o) { o.itibar = Math.max(0, yuv(o.itibar + n, 1)); this.S.degisti('oyuncu', uid); } }
  // Aynı şeyi defalarca yaparak itibar/kamuoyu kasmayı önleyen oyun-günü beklemesi
  gunBekle(k, gun, m) { const b = this.S.al('bekle', k)?.g ?? -1; if (this.gun < b) hata(`${m} (${Math.ceil(b - this.gun)} gün sonra)`); this.S.koy('bekle', k, { g: this.gun + gun }); }
  haber(kat, baslik, metin = '', ek = {}) {
    const h = this.S.koy('haber', yeniId(), { kat, baslik, metin, gun: yuv(this.gun, 2), ...ek });
    this.S.buda('haber', 220); return h;
  }
  bildir(uid, metin, hedef) { this.ag.kisiye(uid, { t: 'bildirim', metin, hedef }); }
  tarihYil() { return tarih(this.gun).getUTCFullYear(); }
  tarihAy() { return tarih(this.gun).getUTCMonth(); }
  dongu() {
    const s = Date.now(), dt = Math.min(5000, s - this.sonDongu); this.sonDongu = s;
    if (this.ag.sayi() > 0) this.sonDolu = s;
    // Kimse yokken dünya bekler: boş sunucuda ülke kendi kendine çökmesin
    this.uyku = this.bosDk > 0 && s - this.sonDolu > this.bosDk * 60000;
    if (!this.duraklat && !this.uyku) {
      this.gun += dt / this.gunMs;
      let g = 0; while (this.sonGun < Math.floor(this.gun) && g++ < 60) { this.sonGun++; this.gunluk(this.sonGun); }
    }
    if (!this.duraklat && !this.uyku) for (const f of [this.secimDongu, this.meclisDongu, this.olayDongu, this.sosyalDongu]) this.guvenli(f);
    this.d.yaz();
  }
  guvenli(f, ...a) { try { f.apply(this, a); } catch (e) { console.error('[döngü hatası]', e); } }
  gunluk(g) {
    const t = tarih(g), ayBasi = t.getUTCDate() === 1;
    this.ana.gun = g; this.S.degisti('dunya', 'ana');
    this.guvenli(this.ekonomiGun, g);
    this.guvenli(this.devletGun, g);
    this.guvenli(this.partiGun, g);
    this.guvenli(this.olayGun, g);
    this.guvenli(this.diplomasiGun, g);
    if (ayBasi) { this.guvenli(this.ekonomiAy, g, t); this.guvenli(this.partiAy, g); }
    if (ayBasi && t.getUTCMonth() === 0 && g > 0) this.guvenli(this.ekonomiYil, g, t);
    if (g % 30 === 0) this.d.calistir('DELETE FROM gunluk WHERE zaman<?', Date.now() - 30 * 864e5);
  }
  kapat() { this.ana.gun = this.gun; this.S.degisti('dunya', 'ana'); this.d.kapat(); }
}
export { Hata };
