// 3D mekânların planı: sınırlar, koltuklar, kapılar, etkileşim noktaları (metre).
// Sunucu konum/koltuk doğrulaması, istemci çizim için kullanır. y ekseni yukarı, -z kuzey.
import { BAKANLIKLAR, BAK } from './sabitler.js';
import { IL } from './yetki.js';

// Ankara bulvarı: 20 bina (17 bakanlık + basın merkezi + Ankara Valiliği + ulaşım garı)
const ZLER = [-116, -94, -72, -50, -28, 28, 50, 72, 94, 116];
export const BULVAR = [];
{
  const dizi = [...BAKANLIKLAR.map(b => ({ id: 'bakanlik:' + b.k, ad: b.ad, kisa: b.kisa, renk: b.renk })),
    { id: 'basin', ad: 'Basın Merkezi', kisa: 'Basın Merkezi', renk: '#7d2b2b' }, { id: 'valilik:6', ad: 'Ankara Valiliği', kisa: 'Ankara Valiliği', renk: '#6b5b45' }, { id: 'gar', ad: 'Ulaşım Garı', kisa: 'Ulaşım Garı', renk: '#3d5566' }];
  dizi.forEach((d, i) => { const sol = i % 2 === 0; BULVAR.push({ ...d, x: sol ? -40 : 40, z: ZLER[i >> 1], sol }); });
}
// Parti genel merkezleri: meydanın doğusu ve batısındaki cadde, 16 parsel
export const PARTI_PARSEL = [];
for (const yon of [1, -1]) for (const x of [78, 104, 130, 156]) for (const z of [-24, 24]) PARTI_PARSEL.push({ x: x * yon, z });

const kapi = (x, z, ad, hedef) => ({ tip: 'kapi', x, z, r: 3.2, ad, hedef });
const panel = (x, z, ad, p, r = 2.6) => ({ tip: 'panel', x, z, r, ad, panel: p });
const kursu = (x, z, ad) => ({ tip: 'kursu', x, z, r: 1.8, ad });

// TBMM Genel Kurul: 600 sandalye, yarım daire
export const GENEL_KURUL = [];
{
  const sayi = []; let top = 0;
  for (let i = 0; i < 12; i++) { const r = 9 + i * 1.55; const n = Math.round(r); sayi.push([r, n]); top += n; }
  let v = 0; sayi.forEach((s, i) => { s[1] = i === 11 ? 600 - v : Math.round(s[1] / top * 600); v += s[1]; });
  sayi.forEach(([r, n], i) => { for (let j = 0; j < n; j++) { const a = Math.PI * (0.06 + 0.88 * (j + 0.5) / n); GENEL_KURUL.push({ x: +(Math.cos(a) * r).toFixed(2), z: +(Math.sin(a) * r).toFixed(2), y: +(i * 0.22).toFixed(2), r: +(Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI).toFixed(3), aci: a, rol: 'vekil' }); } });
}
// Salondaki parti bloklarının soldan sağa dizilmesi için açıya göre sıra
export const KURUL_SIRA = GENEL_KURUL.map((_, i) => i).sort((a, b) => GENEL_KURUL[b].aci - GENEL_KURUL[a].aci || a - b);

function oval(cx, cz, rx, rz, n, rol) {
  const k = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * Math.PI * 2; const x = cx + Math.cos(a) * rx, z = cz + Math.sin(a) * rz; k.push({ x: +x.toFixed(2), z: +z.toFixed(2), y: 0, r: +Math.atan2(cx - x, cz - z).toFixed(3), rol }); } return k;
}
function siralar(x0, z0, sut, sat, dx, dz, r = Math.PI) {
  const k = []; for (let i = 0; i < sat; i++) for (let j = 0; j < sut; j++) k.push({ x: +(x0 + (j - (sut - 1) / 2) * dx).toFixed(2), z: +(z0 + i * dz).toFixed(2), y: 0, r }); return k;
}

const bellek = new Map();
export function mekan(id) {
  if (bellek.has(id)) return bellek.get(id);
  const m = olustur(String(id)); if (m) { m.id = id; bellek.set(id, m); if (bellek.size > 400) bellek.delete(bellek.keys().next().value); }
  return m;
}
function olustur(id) {
  const [tip, p] = id.split(':');
  if (tip === 'ankara' && !p) return {
    tip, ad: 'Ankara — Devlet Mahallesi', acik: true, sinir: [-185, 185, -178, 178], dogus: [0, 9, Math.PI],
    koltuklar: [[-9, -9], [9, -9], [-9, 9], [9, 9]].flatMap(([x, z]) => [-0.7, 0.7].map(d => ({ x: x + d, z, y: 0.05, r: z < 0 ? 0 : Math.PI }))),
    noktalar: [
      kapi(0, -137, 'Cumhurbaşkanlığı Külliyesi', 'kulliye'), kapi(0, 137, 'Türkiye Büyük Millet Meclisi', 'tbmm'),
      ...BULVAR.map(b => b.id === 'gar' ? panel(b.x + (b.sol ? 10.5 : -10.5), b.z, 'Ulaşım Garı — 81 ile seyahat', 'seyahat', 3.2) : kapi(b.x + (b.sol ? 10.5 : -10.5), b.z, b.ad, b.id)),
      ...PARTI_PARSEL.map((s, i) => ({ ...kapi(s.x, s.z + (s.z < 0 ? 10.5 : -10.5), 'Parti Genel Merkezi', 'parsel:' + i), parsel: i })),
      panel(0, 0, 'Meydan — mitingler ve etkinlikler', 'secim', 3.5),
    ],
  };
  if (tip === 'kulliye' && !p) return {
    tip, ad: 'Cumhurbaşkanlığı Külliyesi', sinir: [-34, 34, -26, 18], dogus: [0, 14, Math.PI],
    // Sol kanat: Kabine salonu. Sağ kanat: makam ve çalışma odası. Kuzey: basın/toplantı salonu.
    koltuklar: [
      ...oval(-22, -4, 5.2, 8.4, 22, 'kabine'),
      { x: 27, z: -10.2, y: 0, r: 0, rol: 'cb' }, { x: 24.6, z: -5.2, y: 0, r: Math.PI / 2 }, { x: 29.4, z: -5.2, y: 0, r: -Math.PI / 2 },
      { x: 17, z: 5, y: 0, r: Math.PI / 2 }, { x: 17, z: 7, y: 0, r: Math.PI / 2 }, { x: 21.5, z: 5, y: 0, r: -Math.PI / 2 }, { x: 21.5, z: 7, y: 0, r: -Math.PI / 2 },
      ...siralar(0, -14, 10, 3, 1.3, 1.6),
    ],
    noktalar: [kapi(0, 16.5, 'Dışarı çık — Ankara', 'ankara'), panel(27, -7.2, 'Cumhurbaşkanlığı masası', 'devlet'), panel(-22, 6.5, 'Kabine toplantısı', 'toplanti'), panel(20, -12, 'Gelen evrak', 'rapor'), kursu(0, -21.5, 'Cumhurbaşkanlığı kürsüsü')],
  };
  if (tip === 'tbmm' && !p) return {
    tip, ad: 'TBMM Genel Kurul Salonu', sinir: [-31, 31, -14, 36], dogus: [0, 32.5, Math.PI],
    koltuklar: [...GENEL_KURUL, { x: 0, z: -7.4, y: 1.6, r: 0, rol: 'mb' }, ...siralar(-9, -5.5, 8, 1, 0.95, 1, 0).map(k => ({ ...k, rol: 'kabine', y: 0.3 }))],
    noktalar: [kapi(0, 34.5, 'Dışarı çık — Ankara', 'ankara'), kursu(0, -2.6, 'Kürsü'), panel(9, -4.5, 'Meclis gündemi', 'meclis', 3), panel(-14, 32, 'Meclis gündemi', 'meclis')],
  };
  if (tip === 'basin' && !p) return {
    tip, ad: 'Basın Merkezi', sinir: [-14, 14, -12, 14], dogus: [0, 11, Math.PI], koltuklar: siralar(0, -2, 10, 5, 1.4, 1.7),
    noktalar: [kapi(0, 12.8, 'Dışarı çık — Ankara', 'ankara'), kursu(0, -8, 'Basın kürsüsü'), panel(11, 8, 'Haber merkezi', 'haber')],
  };
  if ((tip === 'bakanlik' && BAK[p]) || (tip === 'valilik' && IL[p])) {
    const vali = tip === 'valilik', makam = vali ? 'vali:' + p : 'bak:' + p, pn = vali ? 'il:' + p : 'bakanlik:' + p;
    const ad = vali ? IL[p].ad + ' Valiliği' : BAK[p].ad;
    return { tip: 'makam', p, vali, ad, renk: vali ? '#6b5b45' : BAK[p].renk, sinir: [-16, 16, -12, 14], dogus: [0, 11, Math.PI],
      koltuklar: [{ x: 9, z: -9, y: 0, r: 0, rol: makam }, { x: 6.8, z: -4.6, y: 0, r: Math.PI / 2 }, { x: 11.2, z: -4.6, y: 0, r: -Math.PI / 2 }, ...oval(-8.5, -3.5, 2.9, 4.6, 12)],
      noktalar: [kapi(0, 12.8, vali && p !== '6' ? `Dışarı çık — ${IL[p].ad}` : 'Dışarı çık — Ankara', vali && p !== '6' ? 'il:' + p : 'ankara'), panel(9, -6.4, 'Makam masası', pn), panel(-8.5, 3, 'Toplantı masası', 'toplanti')] };
  }
  if (tip === 'parti' && p) return {
    tip, p, ad: 'Parti Genel Merkezi', sinir: [-16, 16, -12, 16], dogus: [0, 13, Math.PI],
    koltuklar: [...siralar(0, -1, 9, 4, 1.4, 1.7), { x: 11.5, z: 7, y: 0, r: Math.PI, rol: 'baskan' }],
    noktalar: [kapi(0, 14.8, 'Dışarı çık — Ankara', 'ankara'), kursu(0, -7.5, 'Parti kürsüsü'), panel(11.5, 4.6, 'Parti yönetimi', 'parti:' + p), panel(-11.5, 6, 'Parti toplantıları', 'toplanti')],
  };
  if (tip === 'il' && IL[p] && p !== '6') return {
    tip, p, ad: IL[p].ad + ' İl Merkezi', acik: true, sinir: [-62, 62, -60, 60], dogus: [0, 26, Math.PI],
    koltuklar: [[-14, 8], [14, 8], [-14, -8], [14, -8]].flatMap(([x, z]) => [-0.7, 0.7].map(d => ({ x: x + d, z, y: 0.05, r: z < 0 ? 0 : Math.PI }))),
    noktalar: [kapi(0, -31.5, IL[p].ad + ' Valiliği', 'valilik:' + p), kursu(0, -14, 'Miting kürsüsü'), panel(24, 24, 'Otogar — seyahat', 'seyahat', 3.2), panel(-24, 24, IL[p].ad + ' il bilgileri', 'il:' + p, 3)],
  };
  return null;
}
