import crypto from 'node:crypto';
export class Hata extends Error {}
export const hata = m => { throw new Hata(m); };
export const kos = (k, m) => { if (!k) hata(m); };
let sayac = 0;
export const yeniId = () => Date.now().toString(36) + (sayac = (sayac + 1) % 1296).toString(36).padStart(2, '0') + crypto.randomBytes(3).toString('hex');
export const kis = (x, a, b) => Math.max(a, Math.min(b, x));
export const yuv = (x, n = 2) => { const k = 10 ** n; return Math.round(x * k) / k; };
export const rast = (a = 0, b = 1) => a + Math.random() * (b - a);
export const sec = d => d[Math.floor(Math.random() * d.length)];
export const agirlikli = (d, f) => { let t = d.reduce((s, x) => s + f(x), 0) * Math.random(); for (const x of d) if ((t -= f(x)) <= 0) return x; return d[d.length - 1]; };

// Girdi doğrulayıcılar — istemciden gelen her değer bunlardan geçer
export const metin = (v, min, max, ad = 'Metin') => {
  if (typeof v !== 'string') hata(`${ad} geçersiz.`);
  v = v.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g, '').replace(/\n{3,}/g, '\n\n').trim();
  if (v.length < min) hata(min === 1 ? `${ad} boş olamaz.` : `${ad} en az ${min} karakter olmalı.`);
  if (v.length > max) hata(`${ad} en fazla ${max} karakter olabilir.`);
  return v;
};
export const sayi = (v, min, max, ad = 'Değer') => { if (typeof v !== 'number' || !Number.isFinite(v)) hata(`${ad} sayı olmalı.`); if (v < min || v > max) hata(`${ad} ${min} ile ${max} arasında olmalı.`); return v; };
export const tam = (v, min, max, ad) => Math.round(sayi(v, min, max, ad));
export const biri = (v, liste, ad = 'Seçim') => { if (!liste.includes(v)) hata(`${ad} geçersiz.`); return v; };
export const anahtar = (v, nesne, ad) => { if (typeof v !== 'string' && typeof v !== 'number' || !Object.hasOwn(nesne, v)) hata(`${ad || 'Seçim'} geçersiz.`); return v; };

const KABA = /(\borospu|\bsikt|\bsike|\bam[ıi]na\b|\bpi[çc]\b|\bibne|\byarra[kğ]|\bgavat|\bkahpe)/gi;
export const temizle = m => m.replace(KABA, x => '*'.repeat(x.length));
export const kabaMi = m => { KABA.lastIndex = 0; return KABA.test(m); };
export const norm = s => s.toLocaleLowerCase('tr').normalize('NFC').replace(/\s+/g, ' ').trim();
export const para = m => m >= 1000 ? `${(m / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} trilyon ₺` : m >= 1 ? `${m.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} milyar ₺` : `${Math.round(m * 1000)} milyon ₺`;

// Jeton kovası hız sınırlayıcı
export class Kova { constructor(kapasite, saniyede) { this.k = kapasite; this.h = saniyede; this.d = kapasite; this.z = Date.now(); }
  al(n = 1) { const s = Date.now(); this.d = Math.min(this.k, this.d + (s - this.z) / 1000 * this.h); this.z = s; if (this.d < n) return false; this.d -= n; return true; } }
