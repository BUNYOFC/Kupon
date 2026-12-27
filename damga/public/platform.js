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

// ---- Anlık bildirim ----
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const subscription = async () => (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription();
export const push = {
  /** on | off | denied | install (iPhone'da önce ana ekrana eklenmeli) | none */
  async state() {
    if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return ios && !navigator.standalone ? 'install' : 'none';
    if (Notification.permission === 'denied') return 'denied';
    return Notification.permission === 'granted' && await subscription() ? 'on' : 'off';
  },
  async enable() {
    if (await Notification.requestPermission() !== 'granted') throw new Error('Bildirim izni verilmedi.');
    await navigator.serviceWorker.register('/sw.js');
    const reg = await navigator.serviceWorker.ready;
    const { key } = await api('GET', '/push');
    let sub = await reg.pushManager.getSubscription();
    try { sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); } catch { throw new Error('Bu tarayıcı bildirimlere izin vermedi.'); }
    await api('PUT', '/push', sub.toJSON());
  },
  async disable() {
    const sub = 'serviceWorker' in navigator && 'PushManager' in window && await subscription();
    if (!sub) return;
    await api('DELETE', '/push', { endpoint: sub.endpoint });
    await sub.unsubscribe();
  },
};
