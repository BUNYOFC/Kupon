// Arayüzün dış dünyayla konuştuğu yer: sunucu ve cihaz konumu.
// Deneme sürümü bu dosyanın yerine demo/platform.js dosyasını kullanır.
export const demo = false;

export async function api(method, url, body) {
  let res;
  try {
    res = await fetch(`/api${url}`, { method, headers: { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
  } catch { throw new Error('Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? 'Bir sorun oluştu. Tekrar dene.'), { status: res.status });
  return data;
}

export async function currentUser() {
  try { return await api('GET', '/me'); } catch (e) { if (e.status === 401) return null; throw e; }
}

const GEO_ERRORS = { 1: 'Konum izni kapalı. Tarayıcı ayarlarından bu site için konumu aç.', 2: 'Konumun bulunamadı. Açık bir alanda tekrar dene.', 3: 'Konum bulmak uzun sürdü. Tekrar dene.' };
export const locate = () => new Promise((ok, no) => {
  if (!navigator.geolocation) { no(new Error('Bu cihaz konum paylaşamıyor.')); return; }
  navigator.geolocation.getCurrentPosition(
    ({ coords: c }) => ok({ lat: c.latitude, lng: c.longitude, accuracy: c.accuracy }),
    (e) => no(new Error(GEO_ERRORS[e.code])), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
});

/** Yalnızca deneme sürümünde: elle konum seçici. */
export const spotPicker = () => null;
