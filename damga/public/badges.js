// Rozetler: sunucu ve deneme sürümü aynı hesabı kullanır.
import { markOf } from './marks.js';

const MARKS = { muze: ['muze'], antik: ['sutun'], su: ['su', 'plaj', 'selale', 'ada'], dag: ['dag', 'magara', 'agac', 'kayak'], ibadet: ['cami', 'kilise', 'sinagog'], kale: ['kale', 'kule', 'saray'] };
/** [kimlik, ad, açıklama, simge, gereken, sayaç] */
const LIST = [
  ['ilk', 'İlk damga', 'İlk fotoğrafını paylaş', 'pin', 1, (s) => s.posts],
  ['kasif', 'Kâşif', '5 farklı mekan', 'dag', 5, (s) => s.places],
  ['gezgin', 'Gezgin', '25 farklı mekan', 'yildiz', 25, (s) => s.places],
  ['simge', 'Simge avcısı', '10 bilinen yer', 'anit', 10, (s) => s.landmarks],
  ['sehir', 'Şehirlerarası', '3 farklı il', 'tren', 3, (s) => s.cities],
  ['yirmi', 'Yirmi il', '20 farklı il', 'kopru', 20, (s) => s.cities],
  ['pasaport', 'Sınır ötesi', 'Türkiye dışında bir damga', 'ucak', 1, (s) => s.countries],
  ['gece', 'Gece kuşu', '22.00–04.00 arası bir damga', 'fener', 1, (s) => s.night],
  ['gun', 'Gün doğumu', '04.00–07.00 arası bir damga', 'plaj', 1, (s) => s.dawn],
  ['muze', 'Müze kurdu', '5 müze', 'muze', 5, (s) => s.muze],
  ['antik', 'Antik izler', '5 ören yeri', 'sutun', 5, (s) => s.antik],
  ['su', 'Su kenarı', '5 göl, plaj, ada ya da şelale', 'su', 5, (s) => s.su],
  ['doga', 'Doğa yürüyüşü', '5 dağ, mağara ya da park', 'agac', 5, (s) => s.dag],
  ['kale', 'Kale kapısı', '5 kale, kule ya da saray', 'kale', 5, (s) => s.kale],
  ['mevsim', 'Dört mevsim', 'Her mevsim bir damga', 'cesme', 4, (s) => s.seasons],
  ['rota', 'Rota ustası', 'Bir rotayı tamamla', 'vapur', 1, (s) => s.tours],
];
/** @param rows damgalar: { hour, month (1–12), place: { id, name, kind, mark, city, country } } */
export function badgesOf(rows, tours = 0) {
  const places = new Map(rows.map((r) => [r.place.id, r.place]));
  const all = [...places.values()];
  const count = (kinds) => all.filter((p) => p.kind !== 'area' && kinds.includes(markOf(p).glyph)).length;
  const s = { posts: rows.length, places: places.size, landmarks: all.filter((p) => p.kind === 'landmark').length, tours,
    cities: new Set(all.filter((p) => p.city && !p.country).map((p) => p.city)).size, countries: new Set(all.map((p) => p.country).filter(Boolean)).size,
    night: rows.filter((r) => r.hour >= 22 || r.hour < 4).length, dawn: rows.filter((r) => r.hour >= 4 && r.hour < 7).length,
    seasons: new Set(rows.map((r) => Math.floor((r.month % 12) / 3))).size, ...Object.fromEntries(Object.entries(MARKS).map(([k, v]) => [k, count(v)])) };
  return { stats: { posts: s.posts, places: s.places, cities: s.cities, countries: s.countries },
    badges: LIST.map(([id, name, hint, glyph, need, of]) => ({ id, name, hint, glyph, need, have: Math.min(of(s), need), earned: of(s) >= need })) };
}
