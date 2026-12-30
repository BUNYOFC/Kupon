// Kayıt, giriş ve oturum. Parolalar scrypt ile, oturum anahtarları SHA-256 özetiyle saklanır.
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { hata, kos, metin, norm, yeniId, Kova, kabaMi } from './yardim.js';
const scrypt = promisify(crypto.scrypt);
const ozet = t => crypto.createHash('sha256').update(t).digest('hex');
const AD = /^[A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû][A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû0-9 ._-]*$/;
const REZERVE = new Set(['yönetici', 'admin', 'sistem', 'sunucu', 'moderatör', 'cumhurbaşkanı', 'devlet', 'bürokrasi']);
const GUN30 = 30 * 864e5;

export class Kimlik {
  constructor(depo, { kayitSiniri = 10 } = {}) { this.d = depo; this.kayitSiniri = kayitSiniri; this.kovalar = new Map(); this.calisan = 0;
    this.temizlik = setInterval(() => { this.kovalar.clear(); depo.calistir('DELETE FROM oturum WHERE bitis<?', Date.now()); }, 36e5); this.temizlik.unref(); }
  sinirla(k, kap, hiz, m) { let v = this.kovalar.get(k); if (!v) this.kovalar.set(k, v = new Kova(kap, hiz)); if (!v.al()) hata(m); }
  async hash(p, tuz) { if (this.calisan > 40) hata('Sunucu yoğun, birazdan yeniden deneyin.'); this.calisan++; try { return (await scrypt(p, tuz, 64)).toString('hex'); } finally { this.calisan--; } }
  async kayit({ ad, parola }, ip, gun) {
    ad = metin(ad, 3, 24, 'Oyuncu adı').replace(/\s+/g, ' ').normalize('NFC');
    kos(AD.test(ad), 'Oyuncu adı harfle başlamalı; harf, rakam, boşluk, nokta ve tire içerebilir.');
    kos(!REZERVE.has(norm(ad)) && !kabaMi(ad), 'Bu oyuncu adı kullanılamaz.');
    kos(typeof parola === 'string' && parola.length >= 8 && parola.length <= 100, 'Parola 8–100 karakter olmalı.');
    kos(norm(parola) !== norm(ad), 'Parola, oyuncu adıyla aynı olamaz.');
    kos(!this.d.tek('SELECT 1 x FROM kullanici WHERE ad_norm=?', norm(ad)), 'Bu oyuncu adı alınmış.');
    this.sinirla('k' + ip, this.kayitSiniri, this.kayitSiniri / 3600, 'Bu ağdan çok fazla kayıt yapıldı. Daha sonra deneyin.');
    const tuz = crypto.randomBytes(16).toString('hex'), h = await this.hash(parola, tuz), id = yeniId(), s = Date.now();
    try { this.d.calistir('INSERT INTO kullanici(id,ad,ad_norm,tuz,parola,kayit,son_giris,kayit_gun) VALUES(?,?,?,?,?,?,?,?)', id, ad, norm(ad), tuz, h, s, s, gun); }
    catch { hata('Bu oyuncu adı alınmış.'); }
    return { id, ad, token: this.oturumAc(id) };
  }
  async giris({ ad, parola }, ip) {
    kos(typeof ad === 'string' && typeof parola === 'string' && parola.length <= 100 && ad.length <= 60, 'Oyuncu adı veya parola hatalı.');
    this.sinirla('g' + ip, 20, 0.1, 'Çok fazla deneme yapıldı. Birkaç dakika bekleyin.');
    this.sinirla('h' + norm(ad), 8, 0.03, 'Bu hesap için çok fazla deneme yapıldı. Birkaç dakika bekleyin.');
    const k = this.d.tek('SELECT * FROM kullanici WHERE ad_norm=?', norm(ad));
    const h = await this.hash(parola, k?.tuz || '00');
    if (!k || !crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(k.parola, 'hex'))) hata('Oyuncu adı veya parola hatalı.');
    if (k.yasak) hata('Hesabınız yasaklandı: ' + k.yasak);
    this.d.calistir('UPDATE kullanici SET son_giris=? WHERE id=?', Date.now(), k.id);
    return { id: k.id, ad: k.ad, token: this.oturumAc(k.id) };
  }
  oturumAc(uid) { const t = crypto.randomBytes(32).toString('base64url'); this.d.calistir('INSERT INTO oturum(ozet,uid,bitis) VALUES(?,?,?)', ozet(t), uid, Date.now() + GUN30); return t; }
  dogrula(t) { if (typeof t !== 'string' || t.length > 100) return null; const o = this.d.tek('SELECT uid FROM oturum WHERE ozet=? AND bitis>?', ozet(t), Date.now()); return o ? this.kullanici(o.uid) : null; }
  kapat(t) { if (typeof t === 'string') this.d.calistir('DELETE FROM oturum WHERE ozet=?', ozet(t)); }
  hepsiniKapat(uid) { this.d.calistir('DELETE FROM oturum WHERE uid=?', uid); }
  kullanici(uid) { return this.d.tek('SELECT id,ad,yonetici,yasak,susturma,kayit,son_giris,kayit_gun FROM kullanici WHERE id=?', uid) || null; }
  async parolaDegis(uid, eski, yeni) {
    kos(typeof yeni === 'string' && yeni.length >= 8 && yeni.length <= 100, 'Yeni parola 8–100 karakter olmalı.');
    this.sinirla('p' + uid, 5, 0.02, 'Çok fazla deneme yapıldı.');
    if (eski !== null) { const k = this.d.tek('SELECT tuz,parola FROM kullanici WHERE id=?', uid); kos(typeof eski === 'string' && eski.length <= 100 && (await this.hash(eski, k.tuz)) === k.parola, 'Mevcut parola hatalı.'); }
    const tuz = crypto.randomBytes(16).toString('hex'); this.d.calistir('UPDATE kullanici SET tuz=?,parola=? WHERE id=?', tuz, await this.hash(yeni, tuz), uid);
  }
}
