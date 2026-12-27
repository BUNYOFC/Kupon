// Yer araması, yer türleri ve harita üzerindeki konum hesabı. Sunucu, arayüz ve deneme sürümü ortak kullanır.
import { markOf } from './marks.js';

const ASCII = { ı: 'i', ş: 's', ğ: 'g', ü: 'u', ö: 'o', ç: 'c', â: 'a', î: 'i', û: 'u' };
/** "Kız Kulesi" ile "kiz kulesi" aynı yazıya dönüşür. */
export const fold = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[ışğüöçâîû]/g, (c) => ASCII[c]);

/** [anahtar, ad, damga simgeleri] */
export const TYPES = [
  ['cami', 'Camiler', ['cami']], ['kale', 'Kale ve kuleler', ['kale', 'kule', 'fener']], ['muze', 'Müzeler', ['muze']], ['antik', 'Antik yerler', ['sutun']],
  ['saray', 'Saray ve konaklar', ['saray', 'ev']], ['doga', 'Doğa', ['dag', 'su', 'agac', 'selale', 'ada', 'magara', 'plaj', 'kayak']],
  ['kilise', 'Kilise ve sinagoglar', ['kilise', 'sinagog']], ['kopru', 'Köprüler', ['kopru']], ['carsi', 'Çarşı ve hanlar', ['carsi', 'hamam', 'cesme', 'sarnic', 'meydan', 'sokak']],
];
const regions = new Intl.DisplayNames('tr', { type: 'region' });
/** Ülke kodunun Türkçe adı; Türkiye'deki yerlerde kod yoktur. */
export const land = (code) => { try { return code ? regions.of(code) : ''; } catch { return ''; } };
const words = new WeakMap();
const text = (p) => { if (!words.has(p)) words.set(p, fold(`${p.name} ${p.district ?? ''} ${p.city ?? ''} ${land(p.country)}`)); return words.get(p); };
/** Yer; aranan bütün sözcükleri içeriyor, seçilen ilde (Türkiye) ve seçilen türde mi? */
export function placeFilter({ q = '', city = '', type = '' }) {
  const terms = fold(q).split(/\s+/).filter(Boolean);
  const kinds = TYPES.find(([k]) => k === type)?.[2];
  return (p) => (!city || (p.city === city && !p.country)) && terms.every((t) => text(p).includes(t)) && (!kinds || kinds.includes(markOf(p).glyph));
}
/** Adı aranan sözcükle başlayanlar öne gelir, gerisi verilen sırada kalır. */
export const byName = (q) => { const t = fold(q).trim(); return (a, b) => (t ? fold(b.name).startsWith(t) - fold(a.name).startsWith(t) : 0); };

/** Enlem ve boylamın provinces.js çizimindeki yeri (81 ilin konumundan hesaplandı, birkaç kilometre yanılabilir). */
export const pinOf = ({ lat, lng }) => [-1326.209 + 51.774 * lng, 2424.8 - 51.782 * ((Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI)];

/** pinOf'un tersi: çizimdeki noktanın enlem ve boylamı. */
export const spotOf = ([x, y]) => ({ lng: (x + 1326.209) / 51.774, lat: (Math.atan(Math.exp((((2424.8 - y) / 51.782) * Math.PI) / 180)) * 360) / Math.PI - 90 });
const rad = (d) => (d * Math.PI) / 180;
/** İki nokta arası, metre. */
export function distance(a, b) {
  const s = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(s));
}
