import { landmarks } from './landmarks.js';

const rad = (d) => (d * Math.PI) / 180;
export function distance(a, b) {
  const s = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(s));
}

export function nearbyLandmarks(point) {
  const slack = Math.min(point.accuracy || 0, 200); // GPS hata payı
  return landmarks
    .map((l) => ({ ...l, distance: Math.round(distance(point, l)) }))
    .filter((l) => l.distance <= l.radius + slack)
    .sort((a, b) => a.distance / a.radius - b.distance / b.radius)
    .slice(0, 4);
}

// OpenStreetMap Nominatim: herkese açık sunucusu saniyede en fazla 1 istek ister,
// bu yüzden istekler sıraya girer ve sonuçlar önbelleğe alınır.
const GEOCODER = process.env.GEOCODER_URL ?? 'https://nominatim.openstreetmap.org/reverse';
const cache = new Map();
let queue = Promise.resolve();
let waiting = 0;

export function parseGeocode(j) {
  const a = j?.address;
  if (!a) return null;
  const city = a.province || a.state || a.city || a.town || null;
  const district = a.town || a.city_district || a.county || a.suburb || a.village || null;
  const name = j.name || a.road || a.neighbourhood || a.suburb || a.village || null;
  return { key: `osm:${j.osm_type}:${j.osm_id}`, name, district: district === city ? null : district, city };
}

async function reverseGeocode({ lat, lng }) {
  if (!GEOCODER) return null;
  const id = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  if (cache.has(id)) return cache.get(id);
  if (waiting >= 5) return null;
  waiting++;
  const job = queue.then(async () => {
    if (cache.has(id)) return cache.get(id);
    const url = new URL(GEOCODER);
    const [la, ln] = id.split(',');
    url.search = new URLSearchParams({ lat: la, lon: ln, format: 'jsonv2', zoom: '18', 'accept-language': 'tr' });
    const res = await fetch(url, { headers: { 'User-Agent': 'damga-app/0.1' }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`geocoder ${res.status}`);
    const found = parseGeocode(await res.json());
    if (cache.size >= 5000) cache.delete(cache.keys().next().value);
    cache.set(id, found);
    return found;
  }).catch((e) => { console.warn('Adres bulunamadı:', e.message); return null; })
    .finally(() => { waiting--; });
  queue = job.then(() => new Promise((r) => { setTimeout(r, 1100).unref(); }));
  return job;
}

/** Bir noktadaki olası mekanlar ve o noktanın ilçe/il bilgisi. */
export async function recognize(point) {
  const near = nearbyLandmarks(point);
  const osm = await reverseGeocode(point);
  const candidates = near.map(({ key, name, district, city, distance: d }) =>
    ({ key, name, district, city, distance: d, landmark: true }));
  if (osm?.name && !candidates.some((c) => c.name === osm.name)) {
    candidates.push({ ...osm, distance: null, landmark: false });
  }
  const from = osm?.city ? osm : near[0];
  return { candidates, area: from ? { district: from.district, city: from.city } : null };
}
