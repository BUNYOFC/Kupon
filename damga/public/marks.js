// Damga çizimi: yerin adından türü bulunur; her türün kendi simgesi, şekli ve mürekkebi vardır.
export const GLYPHS = {
  cami: 'M5 20v-6a7 7 0 0 1 14 0v6zM12 7V3.5M2.5 20V8M21.5 20V8M10 20v-2.5a2 2 0 0 1 4 0V20',
  kilise: 'M12 2v6M9.5 4.5h5M5 21v-9l7-4 7 4v9zM10 21v-4a2 2 0 0 1 4 0v4',
  kale: 'M4 21V6h3v3h3V6h4v3h3V6h3v15zM10 21v-4a2 2 0 0 1 4 0v4',
  kule: 'M8 21V10h8v11M6.5 10h11L12 3zM5 21h14M12 14v2.5',
  saray: 'M3 21v-9h5M21 21v-9h-5M8 21V9h8v12M9 9a3 3 0 0 1 6 0M12 6V3M2 21h20M12 21v-4',
  sutun: 'M3 21h18M3 9.5L12 4l9 5.5zM6 18v-6M10 18v-6M14 18v-6M18 18v-6M4 18h16',
  kopru: 'M2 8h20v3H2zM4 19v-2a3.2 3.2 0 0 1 6.4 0v2M13.6 19v-2a3.2 3.2 0 0 1 6.4 0v2M2 19h20',
  su: 'M2 8c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0 4-2 6-.5M2 13c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0 4-2 6-.5M2 18c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0 4-2 6-.5',
  dag: 'M2 20L9 6l4.5 8 2.5-4 6 10zM7 10l2 1.5L11 10',
  magara: 'M2 20C2 11 6 5 12 5s10 6 10 15zM8 20c0-5 1.5-8 4-8s4 3 4 8',
  agac: 'M12 21v-5M12 3l5.5 7H15l4 6H5l4-6H6.5z',
  carsi: 'M4.5 10v10h15V10M3 10l2-6h14l2 6zM9.5 20v-5h5v5',
  vapur: 'M3 15h18l-2.5 5h-13zM6 15v-4h12v4M10 11V6h3.5v5',
  ev: 'M4 21V11l8-7 8 7v10zM10 21v-5h4v5',
  kahve: 'M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10.5h1.5a2.2 2.2 0 0 1 0 4.5H17M9 3v3M13 3v3',
  yildiz: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1-5.4-3-5.4 3 1.1-6.1-4.5-4.2 6.1-.8z',
  pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 7.7a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6z',
};
// Sıra önemli: "Pamukkale" kale, "Gökgöl Mağarası" göl sayılmamalı.
const KINDS = [
  [/mağara/, 'magara', 'tirtik', 'toprak'],
  [/traverten|göl|göze|şelale|sarnı|deniz|plaj|sahil|koyu|(^| )ada( |$|sı)/, 'su', 'tirtik', 'deniz'],
  [/cami|ayasofya|mescit|türbe|medrese|mevlana/, 'cami', 'kemer', 'cam'],
  [/kilise|manastır|katedral/, 'kilise', 'kemer', 'gece'],
  [/abide|anıt|kabir|antik|müze|harabe|höyük|höyüğü|mezar|kapısı|truva|aspendos|afrodisias|hattuşa|aizanoi|sardes|göbeklitepe|karatepe|hasankeyf/, 'sutun', 'cerceve', 'toprak'],
  [/köprü/, 'kopru', 'altigen', 'gece'],
  [/vapur|iskele|liman|marina/, 'vapur', 'altigen', 'deniz'],
  [/kule/, 'kule', 'halka', 'ana'],
  [/kale|hisar|cezaevi/, 'kale', 'sekizgen', 'gece'],
  [/saray|köşk|konak/, 'saray', 'bilet', 'mor'],
  [/evleri|sokağı|mahalle/, 'ev', 'cerceve', 'ana'],
  [/çarşı|(^| )pazar|avm|market/, 'carsi', 'bilet', 'ana'],
  [/dağ|vadi|kanyon|tepe|sofrası|yayla/, 'dag', 'tirtik', 'cam'],
  [/park|orman|çamlı|bahçe/, 'agac', 'tirtik', 'cam'],
  [/kafe|cafe|kahve|coffee|restoran|lokanta|pastane|fırın/, 'kahve', 'halka', 'toprak'],
];
/** @returns {{ glyph: string, shape: string, tint: string }} */
export function markOf(place) {
  if (place.kind === 'tour') return { glyph: 'yildiz', shape: 'rota', tint: 'ana' };
  const name = place.name.toLocaleLowerCase('tr');
  const [, glyph, shape, tint] = (place.kind !== 'area' && KINDS.find(([re]) => re.test(name))) || [null, 'pin', 'halka', 'ana'];
  return { glyph, shape, tint };
}
const ring = (r) => `M${100 - r} 100a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const scallop = Array.from({ length: 44 }, (_, i) => {
  const a = (i * Math.PI) / 22;
  return `${i ? 'A7.2 7.2 0 0 1 ' : 'M'}${(100 + 93 * Math.cos(a)).toFixed(1)} ${(100 + 93 * Math.sin(a)).toFixed(1)}`;
}).join('') + 'A7.2 7.2 0 0 1 193 100';
/** Yuvarlak damgalarda yazı yay çizer; diğerlerinde düz satırdır (`at` satırların yerleri). */
export const SHAPES = {
  halka: { outer: ring(97), inner: ring(68), round: true },
  tirtik: { outer: scallop, inner: ring(68), round: true },
  sekizgen: { outer: 'M60 3h80l57 57v80l-57 57H60L3 140V60z', inner: ring(68), round: true },
  rota: { outer: ring(97), inner: ring(68), round: true },
  kemer: { outer: 'M24 196V80a76 76 0 0 1 152 0v116z', inner: 'M32 188V80a68 68 0 0 1 136 0v108z', width: 122, at: { glyph: [100, 43, 36], name: 95, rule: 'M42 106h116M42 158h116', date: [100, 129], time: [100, 149], city: 176 } },
  cerceve: { outer: 'M4 26h192v148H4z', inner: 'M12 34h176v132H12z', width: 160, at: { glyph: [42, 109, 38], name: 71, rule: 'M22 84h156M22 136h156', date: [124, 108], time: [124, 128], city: 155 } },
  bilet: { outer: 'M20 26h160a16 16 0 0 0 16 16v116a16 16 0 0 0-16 16H20a16 16 0 0 0-16-16V42a16 16 0 0 0 16-16z', inner: 'M26 34h148a22 22 0 0 0 14 14v104a22 22 0 0 0-14 14H26a22 22 0 0 0-14-14V48a22 22 0 0 0 14-14z', width: 150, at: { glyph: [42, 109, 38], name: 71, rule: 'M22 84h156M22 136h156', date: [124, 108], time: [124, 128], city: 155 } },
  altigen: { size: 14, outer: 'M50 14h100l47 86-47 86H50L3 100z', inner: 'M55 22h90l43 78-43 78H55L12 100z', width: 124, at: { glyph: [100, 37, 23], name: 79, rule: 'M30 86h140M30 137h140', date: [100, 109], time: [100, 129], city: 158 } },
};
/** Uzun adı iki dengeli satıra böler. */
export function twoLines(s) {
  if (s.length <= 13 || !s.includes(' ')) return [s];
  const cuts = [...s.matchAll(/ /g)].map((m) => m.index);
  const cut = cuts.reduce((a, b) => (Math.abs(b - s.length / 2) < Math.abs(a - s.length / 2) ? b : a));
  return [s.slice(0, cut), s.slice(cut + 1)];
}
