// Arayüzün dış dünyayla konuştuğu yer: sunucu ve cihaz konumu.
// Deneme sürümü bu dosyanın yerine demo/platform.js dosyasını kullanır.
export const demo = false;

export async function api(method, url, body) {
  let res;
  try {
    res = await fetch(`/api${url}`, { method, headers: { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
  } catch { throw Object.assign(new Error('Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.'), { offline: true }); }
  if ([502, 503, 504].includes(res.status) && !res.headers.get('Content-Type')?.includes('json')) throw Object.assign(new Error('Sunucuya ulaşılamıyor. Biraz sonra tekrar dene.'), { offline: true });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? 'Bir sorun oluştu. Tekrar dene.'), { status: res.status });
  return data;
}

/** Son oturum hatırlanır: internet yokken de uygulama açılır, fotoğraf çekilir. */
const KEEP = 'ben';
export const remember = (user) => { try { if (user) localStorage.setItem(KEEP, JSON.stringify(user)); else localStorage.removeItem(KEEP); } catch { /* bir dahaki açılışta internet gerekir */ } };
export async function currentUser() {
  try { return await api('GET', '/me'); } catch (e) {
    if (e.status === 401) { remember(null); return null; }
    let kept = null;
    try { kept = e.offline && JSON.parse(localStorage.getItem(KEEP)); } catch { /* kayıt yok */ }
    if (kept) return kept;
    throw e;
  }
}
/** İnternetsiz açılış ve bildirimler için. */
export const install = () => { navigator.serviceWorker?.register('/sw.js').catch(() => {}); };

const GEO_ERRORS = { 1: 'Konum izni kapalı, yerin bulunamadı.', 2: 'Konumun bulunamadı. Açık bir alanda tekrar dene.', 3: 'Konum bulmak uzun sürdü. Tekrar dene.' };
export const locate = () => new Promise((ok, no) => {
  if (!navigator.geolocation) { no(new Error('Bu cihaz konum paylaşamıyor.')); return; }
  navigator.geolocation.getCurrentPosition(
    ({ coords: c }) => ok({ lat: c.latitude, lng: c.longitude, accuracy: c.accuracy }),
    (e) => no(Object.assign(new Error(GEO_ERRORS[e.code]), { denied: e.code === 1 })), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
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
