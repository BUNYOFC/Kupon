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
  sinagog: 'M12 3l7.8 13.5H4.2zM12 21L4.2 7.5h15.6z',
  fener: 'M9 21l1.2-12h3.6L15 21zM9 9h6V5.5l-3-2.5-3 2.5zM7 21h10M2.5 5.5L6 6.5M21.5 5.5L18 6.5M9.7 14.5h4.6',
  muze: 'M3 21h18M4.5 21V9.5h15V21M3 9.5L12 4l9 5.5M8 13h3.5v4H8zM14.5 21v-7.5h2V21',
  anit: 'M10 17V6l2-3.5L14 6v11M7.5 17h9v2h-9zM5 21h14v-2H5z',
  cesme: 'M5 21V8a7 7 0 0 1 14 0v13M3 21h18M12 9v3M9.5 9h5M8 17h8l-1 3H9zM12 14.2v.6',
  hamam: 'M3 20v-5a9 9 0 0 1 18 0v5zM12 6V4M8 12h.01M12 10h.01M16 12h.01M10 20v-3a2 2 0 0 1 4 0v3',
  sarnic: 'M3 5h18M6 5v10M12 5v10M18 5v10M4.5 7.5h3M10.5 7.5h3M16.5 7.5h3M2 18c2.5-2 4.5-2 7 0s4.5 2 7 0 4-1.5 6-.5',
  selale: 'M3 4h5c2 0 2 2 2 4v7M21 4h-3c-3 0-4 2-4 5v6M12 7v8M3 18.5c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0M6 9v3',
  baraj: 'M3 6h4l5 14H3zM7 6h2l4.5 14H21M12 11c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0M13.5 15.5c1.2-1.2 2.5-1.2 3.7 0s2.5 1.2 3.8 0',
  ada: 'M12 18c0-5-.5-8-2-11M10 7c-2.5-2-5-1.5-6.5.5M10 7c-2 0-4 1.5-4 4M10 7c1-2.5 3.5-3.5 6-2.5M10 7c2.5-.5 5 .5 6 3M4 18a8 4.5 0 0 1 16 0M2 20.5h20',
  plaj: 'M4 12a8 8 0 0 1 14.5-4.5zM11 9.5L15.5 20M2 20h20M8.5 10.5c0-3 1.5-5 3-6.5',
  kayak: 'M4 20.5L20 15M12 3v9M8 5.3l8 4.5M16 5.3l-8 4.5M5 16l2.5 3.3',
  avm: 'M5 8h14l1 13H4zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5',
  stadyum: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 8.5l3.5 2.5-1.3 4H9.8l-1.3-4zM12 8.5v-5M15.5 11l4.6-1.5M14.2 15l2.9 3.9M9.8 15l-2.9 3.9M8.5 11L3.9 9.5',
  ucak: 'M12 2.5c1.2 0 1.7 1.5 1.7 3v3.7l7.3 4.3v2l-7.3-2.2v4.2l2.3 1.7v1.5L12 19.7l-4 1v-1.5l2.3-1.7v-4.2L3 15.5v-2l7.3-4.3V5.5c0-1.5.5-3 1.7-3z',
  tren: 'M7 3.5h10a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2zM5 10.5h14M12 3.5v7M8.5 14h.01M15.5 14h.01M8 17l-2.5 4M16 17l2.5 4',
  sahne: 'M4 4.5c5 2 11 2 16 0V12c0 5-4 8-8 9-4-1-8-4-8-9zM8 10.5c.7-.8 1.8-.8 2.5 0M13.5 10.5c.7-.8 1.8-.8 2.5 0M8.5 14.5c2 2 5 2 7 0',
  meydan: 'M12 15V6M12 6l5 1.8L12 9.6M8 15h8v2.5H8zM12 21c-5 0-9-1.5-9-3.5 0-1.2 1.5-2.3 4-2.9M12 21c5 0 9-1.5 9-3.5 0-1.2-1.5-2.3-4-2.9',
  sokak: 'M8 21V8M4.5 21h7M8 8c0-3 2-4.5 4.5-4.5S17 5 17 7M14.5 7h5l-1 4h-3zM14 21h7M17 11v2',
  yemek: 'M7 3v7a2.5 2.5 0 0 1-5 0V3M4.5 3v18M17 21v-7h-3.5c0-6 1-9.5 3.5-11z',
  otel: 'M3 20V6M3 16h18v4M21 16v-3a3 3 0 0 0-3-3h-7v6M7 9.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z',
  okul: 'M2 9l10-4.5L22 9l-10 4.5zM6 11v5c3.5 2.5 8.5 2.5 12 0v-5M22 9v6',
  pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 7.7a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6z',
};
// Sıra önemli: "Pamukkale" kale, "Gökgöl Mağarası" göl sayılmamalı.
const KINDS = [
  [/mağara/, 'magara'], [/şelale|çağlayan/, 'selale'], [/sarnı/, 'sarnic'], [/baraj/, 'baraj'], [/çeşme|sebil/, 'cesme'], [/hamam|kaplıca/, 'hamam'],
  [/traverten|göl|göze/, 'su'], [/plaj|sahil|koyu/, 'plaj'], [/(^| )ada( |$|sı)/, 'ada'], [/sinagog/, 'sinagog'],
  [/cami|ayasofya|mescit|türbe|medrese|mevlana/, 'cami'], [/kilise|manastır|katedral/, 'kilise'],
  [/abide|anıt(?!kabir)|heykel/, 'anit'], [/müze/, 'muze'],
  [/anıtkabir|antik|harabe|höyük|höyüğü|mezar|kapısı|truva|aspendos|afrodisias|hattuşa|aizanoi|sardes|göbeklitepe|karatepe|hasankeyf/, 'sutun'],
  [/köprü/, 'kopru'], [/vapur|iskele|liman[ıi]?( |$)|marina/, 'vapur'], [/hava ?liman|havaalan/, 'ucak'], [/ gar[ıi]?$|istasyon/, 'tren'],
  [/deniz fener/, 'fener'], [/kule/, 'kule'], [/kale|hisar|cezaevi/, 'kale'], [/saray|köşk|konak|konağı/, 'saray'],
  [/evleri/, 'ev'], [/avm|alışveriş|market/, 'avm'], [/çarşı|(^| )pazar/, 'carsi'], [/stadyum|stadı|arena/, 'stadyum'],
  [/dağ|vadi|kanyon|tepe|sofrası|yayla/, 'dag'], [/park|orman|çamlı|bahçe/, 'agac'], [/meydan/, 'meydan'],
  [/kafe|cafe|kahve|coffee|pastane|fırın/, 'kahve'], [/restoran|lokanta|kebap|köfte|balıkçı/, 'yemek'], [/tiyatro|sahne|sinema/, 'sahne'],
  [/otel|hotel|pansiyon/, 'otel'], [/üniversite|okulu|lisesi|kütüphane/, 'okul'],
];
/** Simge → damganın şekli ve mürekkebi. Listede olmayan simge sade yuvarlak damgadır. */
const LOOKS = {
  yildiz: ['rota', 'ana'], magara: ['tirtik', 'toprak'], su: ['tirtik', 'deniz'], selale: ['tirtik', 'deniz'], plaj: ['tirtik', 'toprak'], ada: ['tirtik', 'cam'],
  dag: ['tirtik', 'cam'], agac: ['tirtik', 'cam'], kayak: ['tirtik', 'gece'], cami: ['kemer', 'cam'], kilise: ['kemer', 'gece'], sinagog: ['kemer', 'deniz'], cesme: ['kemer', 'deniz'], hamam: ['kemer', 'toprak'],
  sutun: ['cerceve', 'toprak'], muze: ['cerceve', 'mor'], sarnic: ['cerceve', 'deniz'], ev: ['cerceve', 'ana'], okul: ['cerceve', 'gece'], kopru: ['altigen', 'gece'], baraj: ['altigen', 'deniz'], sokak: ['altigen', 'ana'], meydan: ['altigen', 'mor'],
  kule: ['halka', 'ana'], fener: ['halka', 'deniz'], anit: ['halka', 'toprak'], kahve: ['halka', 'toprak'], yemek: ['halka', 'cam'], kale: ['sekizgen', 'gece'],
  saray: ['bilet', 'mor'], carsi: ['bilet', 'ana'], avm: ['bilet', 'deniz'], sahne: ['bilet', 'ana'], otel: ['bilet', 'gece'],
  stadyum: ['kalkan', 'cam'], ucak: ['elips', 'gece'], tren: ['elips', 'toprak'], vapur: ['elips', 'deniz'],
};
/** Bilinen yerin simgesi veriden (`mark`) gelir; yoksa adından bulunur. */
export function markOf(place) {
  const glyph = place.kind === 'tour' ? 'yildiz' : place.kind === 'area' ? 'pin'
    : GLYPHS[place.mark] ? place.mark : KINDS.find(([re]) => re.test(place.name.toLocaleLowerCase('tr')))?.[1] ?? 'pin';
  const [shape, tint] = LOOKS[glyph] ?? ['halka', 'ana'];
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
  elips: { size: 13, outer: 'M3 100a97 76 0 1 0 194 0a97 76 0 1 0-194 0z', inner: 'M11 100a89 68 0 1 0 178 0a89 68 0 1 0-178 0z', width: 118, at: { glyph: [100, 43, 21], name: 83, rule: 'M16 89h168M20 134h160', date: [100, 109], time: [100, 128], city: 151 } },
  kalkan: { size: 15, outer: 'M18 14h164v96c0 44-38 72-82 86C56 182 18 154 18 110z', inner: 'M26 22h148v88c0 38-32 63-74 77C58 173 26 148 26 110z', width: 130, at: { glyph: [100, 43, 30], name: 90, rule: 'M32 97h136M40 139h120', date: [100, 117], time: [100, 135], city: 156 } },
  altigen: { size: 14, outer: 'M50 14h100l47 86-47 86H50L3 100z', inner: 'M55 22h90l43 78-43 78H55L12 100z', width: 124, at: { glyph: [100, 37, 23], name: 79, rule: 'M30 86h140M30 137h140', date: [100, 109], time: [100, 129], city: 158 } },
};
/** Uzun adı iki dengeli satıra böler. */
export function twoLines(s) {
  if (s.length <= 13 || !s.includes(' ')) return [s];
  const cuts = [...s.matchAll(/ /g)].map((m) => m.index);
  const cut = cuts.reduce((a, b) => (Math.abs(b - s.length / 2) < Math.abs(a - s.length / 2) ? b : a));
  return [s.slice(0, cut), s.slice(cut + 1)];
}
