import { landmarks } from './landmarks.js';
import { known } from './known.js';
import { world } from './world.js';
import { distance } from './public/atlas.js';

export function nearbyLandmarks(point) {
  const slack = Math.min(point.accuracy || 0, 200); // GPS hata payı
  // Uzak enlemdekiler baştan elenir; elle yazılmış yerler listede öne geçer.
  return [...landmarks, ...[...known, ...world].filter((l) => Math.abs(l.lat - point.lat) < 0.03)]
    .map((l) => ({ ...l, distance: Math.round(distance(point, l)) }))
    .filter((l) => l.distance <= l.radius + slack)
    .sort((a, b) => a.distance / a.radius - b.distance / b.radius)
    .slice(0, 6);
}

// OpenStreetMap türünden damga simgesi. Kapsanmayan türde simge adından bulunur.
const OSM_MARKS = {
  cafe: 'kahve', restaurant: 'yemek', fast_food: 'yemek', bar: 'yemek', pub: 'yemek', hotel: 'otel', guest_house: 'otel', hostel: 'otel',
  museum: 'muze', gallery: 'muze', castle: 'kale', fort: 'kale', archaeological_site: 'sutun', ruins: 'sutun', monument: 'anit', memorial: 'anit', statue: 'anit',
  lighthouse: 'fener', bridge: 'kopru', fountain: 'cesme', beach: 'plaj', peak: 'dag', volcano: 'dag', cave_entrance: 'magara', waterfall: 'selale', water: 'su', island: 'ada',
  park: 'agac', garden: 'agac', nature_reserve: 'agac', zoo: 'agac', stadium: 'stadyum', aerodrome: 'ucak', terminal: 'ucak', station: 'tren', stop: 'tren', tram_stop: 'tren', subway_entrance: 'tren', ferry_terminal: 'vapur', marina: 'vapur',
  mall: 'avm', department_store: 'avm', marketplace: 'carsi', theatre: 'sahne', cinema: 'sahne', arts_centre: 'sahne', university: 'okul', school: 'okul', college: 'okul', library: 'okul', square: 'meydan',
};
// Ev, apartman ve cadde adı mekan sayılmaz: kişinin adresi kendiliğinden yayınlanmasın.
const isAddress = (j) => ['highway', 'place', 'boundary', 'landuse'].includes(j.category) ? !['square', 'island', 'islet'].includes(j.type)
  : j.category === 'building' && ['yes', 'house', 'residential', 'apartments', 'detached', 'terrace'].includes(j.type);

// OpenStreetMap Nominatim: herkese açık sunucusu saniyede en fazla 1 istek ister,
// bu yüzden istekler sıraya girer ve sonuçlar önbelleğe alınır. Nominatim ile uyumlu ücretli bir servis
// kullanılacaksa anahtar GEOCODER_URL içine, izin verilen hız GEOCODER_GAP_MS ile yazılır.
const GEOCODER = process.env.GEOCODER_URL ?? 'https://nominatim.openstreetmap.org/reverse';
const GAP = Math.max(20, Number(process.env.GEOCODER_GAP_MS) || 1100);
const QUEUE = Math.max(5, Math.floor(5000 / GAP));
const cache = new Map();
/** Kalıcı önbellek: { get(id), set(id, sonuç) }. Sunucu açılırken bağlanır. */
let store = null;
export const keepGeocodes = (s) => { store = s; cache.clear(); };
let queue = Promise.resolve();
let waiting = 0;

export function parseGeocode(j) {
  const a = j?.address;
  if (!a) return null;
  const city = a.province || a.state || a.city || a.town || null;
  // İstanbul gibi yerlerde ilçe `city`, Sivas gibi yerlerde `county` ("Sivas Merkez") alanında gelir.
  const district = (a.town || a.county || a.city_district || a.city || a.village || '').replace(/ Belediyesi$/, '').replace(`${city} Merkez`, 'Merkez') || null;
  const category = j.category ?? j.class; // servise göre değişir
  const name = (!isAddress({ type: j.type, category }) && j.name) || null;
  const hood = a.suburb || a.neighbourhood || a.quarter || a.village || a.hamlet || null;
  const country = a.country_code && a.country_code !== 'tr' ? a.country_code.toUpperCase() : null;
  return { key: `osm:${j.osm_type}:${j.osm_id}`, name, mark: OSM_MARKS[j.type] ?? null, hood, district: district === city ? null : district, city,
    ...(country && { country }), ...(name && j.lat && { lat: +j.lat, lng: +j.lon }) }; // mekanın kendi yeri, kişinin değil
}

async function reverseGeocode({ lat, lng }) {
  if (!GEOCODER) return null;
  const id = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  if (cache.has(id)) return cache.get(id);
  const kept = store?.get(id);
  if (kept) { cache.set(id, kept); return kept; }
  if (waiting >= QUEUE) return null;
  waiting++;
  const job = queue.then(async () => {
    if (cache.has(id)) return cache.get(id);
    const url = new URL(GEOCODER);
    const [la, ln] = id.split(',');
    for (const [k, v] of Object.entries({ lat: la, lon: ln, format: 'jsonv2', zoom: '18', 'accept-language': 'tr' })) url.searchParams.set(k, v);
    const res = await fetch(url, { headers: { 'User-Agent': 'damga-app/0.1' }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`geocoder ${res.status}`);
    const found = parseGeocode(await res.json());
    if (cache.size >= 5000) cache.delete(cache.keys().next().value);
    cache.set(id, found);
    if (found) store?.set(id, found);
    return found;
  }).catch((e) => { console.warn('Adres bulunamadı:', e.message); return null; })
    .finally(() => { waiting--; });
  queue = job.then(() => new Promise((r) => { setTimeout(r, GAP).unref(); }));
  return job;
}

/** Bir noktadaki olası mekanlar ve o noktanın ilçe/il bilgisi. */
export async function recognize(point) {
  const near = nearbyLandmarks(point);
  const osm = await reverseGeocode(point);
  const known = near.map(({ key, name, district, city, country, mark, distance: d, radius }) => ({ key, name, mark: mark ?? null, city, ...(country && { country }), distance: d, landmark: true,
    district: district ?? (osm?.city === city ? osm.district : null), close: key.startsWith('landmark:') || d <= radius / 2 }));
  const { hood, ...spot } = osm ?? {};
  // İçinde bulunulan mekan (kafe, otel…), uzaktaki bilinen yerden önce gelir.
  const here = spot.name && !known.some((c) => c.name === spot.name) ? [{ ...spot, distance: null, landmark: false, close: true }] : [];
  const candidates = [...known.filter((c) => c.close), ...here, ...known.filter((c) => !c.close)].map(({ close, ...c }) => c);
  // Bilinmeyen yer: mahallenin adını taşıyan sade damga.
  if (hood && hood !== osm.district) {
    candidates.push({ key: `mahalle:${[hood, osm.district, osm.city].join(':')}`, name: hood, mark: 'pin', district: osm.district, city: osm.city, ...(osm.country && { country: osm.country }), distance: null, landmark: false, hood: true });
  }
  const from = osm?.city ? osm : near[0];
  return { candidates, area: from ? { district: from.district ?? null, city: from.city, ...(from.country && { country: from.country }) } : null };
}
