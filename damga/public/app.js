import { api as request, currentUser, locate, spotPicker, demo, push, remember, install } from './platform.js';
import { LEGAL, UPDATED, draft } from './legal.js';
import { fold, TYPES, pinOf, land, distance } from './atlas.js';
import { outbox } from './outbox.js';
import { createMap } from './map.js';
import { photoViewer } from './viewer.js';
import { provinces, viewBox } from './provinces.js';
import { GLYPHS, SHAPES, markOf, twoLines } from './marks.js';

const $ = (id) => document.getElementById(id);
const [view, tabs, toastEl] = [$('view'), $('tabs'), $('toast')];
let me = null;
let cleanup = null;   // sayfadan çıkarken çalışır (kamerayı kapatır)
let visit = 0;        // geç gelen yanıtların yeni sayfayı ezmesini önler
let justPosted = null;

// ---- Görünüm: açık/koyu ve mürekkep rengi bu cihazda saklanır ----
const LOOKS = [['', 'Otomatik'], ['light', 'Açık'], ['dark', 'Koyu']];
const INKS = [['', 'Damga kırmızısı'], ['deniz', 'Deniz'], ['cam', 'Çam'], ['mor', 'Erguvan'], ['kiremit', 'Kiremit']];
const stored = (key) => { try { return localStorage.getItem(key) ?? ''; } catch { return ''; } };
const store = (key, value) => { try { localStorage.setItem(key, value); } catch { /* yalnızca bu oturumda geçerli olur */ } };
const setLook = (key, value) => { if (value) document.documentElement.dataset[key] = value; else delete document.documentElement.dataset[key]; };

// ---- Yardımcılar ----
const SVG = new Set(['svg', 'path', 'circle', 'text', 'textPath', 'defs', 'g']);
function h(tag, props, ...kids) {
  const el = SVG.has(tag) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}
const ICONS = {
  home: 'M3.5 10.5L12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L20.5 20.5',
  camera: 'M4 7.5h3.5L9 5h6l1.5 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1zM12 9.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z',
  bell: 'M6 16V10.5a6 6 0 0 1 12 0V16l1.5 2h-15zM10 21h4',
  heart: 'M12 20.5S3.5 15.5 3.5 9.3A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.2-8.5 11.2z',
  chat: 'M12 4a8 8 0 1 1-3.6 15.1L4 20.5l1.2-4.2A8 8 0 0 1 12 4z',
  share: 'M20.5 3.5L10 14M20.5 3.5L14 20.5 10 14 3.5 10z',
  save: 'M6 3.5h12v17l-6-4.5-6 4.5z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  back: 'M15 4.5L7.5 12l7.5 7.5',
  close: 'M5.5 5.5l13 13M18.5 5.5l-13 13',
  flip: 'M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5',
  grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  stamp: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
  invite: 'M10 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM3.5 20c.6-3.8 3.2-5.5 6.5-5.5 1.7 0 3.2.4 4.3 1.3M18 13.5v6M15 16.5h6',
  people: 'M9 5a3.3 3.3 0 1 0 0 6.6A3.3 3.3 0 0 0 9 5zM3 19c.5-3.4 2.8-5 6-5s5.5 1.6 6 5M15.5 5.3a3.3 3.3 0 0 1 0 6M17.5 14.3c2 .6 3.2 2.2 3.5 4.7',
  next: 'M9 5l7 7-7 7',
  way: 'M12 3l9 9-9 9-9-9zM9 14.5v-3h5.5M12.5 9l2.5 2.5-2.5 2.5',
  flag: 'M6 21V4M6 4.5h11.5L15 8.5l2.5 4H6',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  key: 'M8 10.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM11 12l8.5-8.5M16.5 6.5l3 3M14 9l2 2',
  at: 'M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM15.5 8.5v5c0 3 5 2.5 5-1.5A8.5 8.5 0 1 0 17 19',
  down: 'M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 19.5h15',
  look: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 3.5v17M12 8h6.5M12 12h8.5M12 16h6.5',
  mail: 'M4 5.5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM3.5 7l8.5 6.5L20.5 7',
  ban: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM6 6l12 12',
  doc: 'M6 3.5h8l4.5 4.5v12.5H6zM14 3.5V8h4.5M9 12.5h6M9 16h6',
  shield: 'M12 3.5l7.5 2.5v5.5c0 4.5-3 7.5-7.5 9-4.5-1.5-7.5-4.5-7.5-9V6zM9 12l2.2 2.2L15.2 10',
  out: 'M10 4H5v16h5M10 12h10.5M16.5 8l4 4-4 4',
  bin: 'M4.5 6.5h15M9 6.5V4h6v2.5M6.5 6.5L7.5 20h9l1-13.5M10 10.5v6M14 10.5v6',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  plus: 'M12 5v14M5 12h14',
  phone: 'M7.5 3h9a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 7.5v6M9 10.5h6M11 18h2',
  minus: 'M5 12h14',
  expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
  flash: 'M13 3L5.5 13.5H11L10 21l8-11h-5.5z',
  map: 'M3.5 6.5L9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20zM9 4v13.5M15 6.5V20',
  near: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM12 2.5V7M12 17v4.5M2.5 12H7M17 12h4.5',
  clock: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 7.5V12l3 2',
  lock: 'M5.5 10.5h13v10h-13zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.300 4.100 1 5.9-5.200-2.9-5.200 2.9 1-5.9-4.300-4.100 5.9-.8z',
  quiet: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5',
  images: 'M7 7V4h13.5v13.5H17M3.5 7H17v13.5H3.5z',
  link: 'M10 14a4 4 0 0 0 5.7 0l3.3-3.3a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0L5 13.3A4 4 0 0 0 10.7 19l1.3-1.3',
  pen: 'M4 20l1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5l3.5 3.5',
  pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 7.7a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6z',
};
const icon = (name) => h('svg', { class: `i i-${name}`, viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: ICONS[name] }));
const iconBtn = (name, label, onclick, cls = '') => h('button', { type: 'button', class: `iconbtn ${cls}`, 'aria-label': label, onclick }, icon(name));

async function api(method, url, body) {
  try { return await request(method, url, body); } catch (e) {
    if (e.status === 401 && me) { me = null; remember(null); go('/', true); }
    throw e;
  }
}
let toastTimer;
/** Mesaj, açık pencerenin üstünde ve içinde durur; yoksa düğmesine basılamaz. */
function raiseToast() {
  const open = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;
  if (toastEl.parentNode !== open) open.append(toastEl);
  if (!toastEl.showPopover) return;
  if (toastEl.matches(':popover-open')) toastEl.hidePopover();
  toastEl.showPopover();
}
if (toastEl.showPopover) toastEl.popover = 'manual';
/** `undo` verilirse mesajın yanında "Geri al" çıkar. */
function toast(msg, undo) {
  raiseToast();
  toastEl.replaceChildren(h('span', {}, msg), ...(undo ? [h('button', { type: 'button', onclick: act(async () => { toastEl.classList.remove('on'); await undo(); }) }, 'Geri al')] : []));
  toastEl.classList.toggle('act', !!undo);
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('on'), undo ? 6000 : 3500);
}
/** Kısa titreşim. iPhone tarayıcısı desteklemez, orada sessizce geçilir. */
const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch { /* sorun değil */ } };
/** Formda o an yazılı olanlar; değişip değişmediğini anlamak için */
const written = (f) => JSON.stringify([...new FormData(f)].filter(([, v]) => typeof v === 'string'));
/** Düğmeyi iş bitene kadar kilitler, hatayı ekranda gösterir. */
const act = (fn) => async (ev) => {
  const el = ev.currentTarget;
  if (el.disabled) return;
  el.disabled = true;
  try { await fn(ev); } catch (e) { toast(e.message); } finally { el.disabled = false; }
};
function form(props, fields, submitLabel, onsubmit) {
  const error = h('p', { class: 'error', role: 'alert' });
  const btn = h('button', { class: 'btn' }, submitLabel);
  return h('form', { ...props, onsubmit: async (ev) => {
    ev.preventDefault();
    if (btn.disabled) return;
    btn.disabled = true; error.textContent = '';
    try { await onsubmit(new FormData(ev.target), ev.target); } catch (e) { error.textContent = e.message; error.scrollIntoView({ block: 'nearest' }); } finally { btn.disabled = false; }
  } }, fields, h('div', { class: 'submit' }, error, btn));
}
const where = (p) => [p.district, p.city, land(p.country)].filter(Boolean).join(', ');
const num = (n) => new Intl.NumberFormat('tr', { notation: n >= 10000 ? 'compact' : 'standard' }).format(n);
const fmt = (t, tz, o) => new Intl.DateTimeFormat('tr', { timeZone: tz, ...o }).format(t);
const longDate = (t, tz, hideTime) => fmt(t, tz, { day: 'numeric', month: 'long', year: 'numeric', ...(!hideTime && { hour: '2-digit', minute: '2-digit' }) });
const soon = (t) => fmt(t, undefined, { ...(t - Date.now() > 12 * 3600e3 && { day: 'numeric', month: 'long' }), hour: '2-digit', minute: '2-digit' });
function ago(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return 'şimdi';
  if (m < 60) return `${m} dk önce`;
  if (m < 1440) return `${Math.floor(m / 60)} sa önce`;
  if (m < 10080) return `${Math.floor(m / 1440)} gün önce`;
  return `${Math.floor(m / 10080)} hafta önce`;
}
/** Metindeki @kullanıcı adlarını profile bağlar. */
const rich = (s) => s.split(/(@[a-z0-9_.]*[a-z0-9_])/i).map((part, i) =>
  (i % 2 ? h('a', { class: 'mention', href: `/u/${part.slice(1).toLowerCase()}` }, part) : part));

/** Fotoğrafı ortadan kırpıp küçültür. */
function cropJpeg(source, sw, sh, ratio, maxHeight, zoom = 1) {
  const w = Math.min(sw, sh * ratio) / zoom; const hh = w / ratio;
  const k = Math.min(1, maxHeight / hh);
  const c = h('canvas', { width: Math.round(w * k), height: Math.round(hh * k) });
  c.getContext('2d').drawImage(source, (sw - w) / 2, (sh - hh) / 2, w, hh, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.84);
}
async function fileToJpeg(file, ratio, maxHeight) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { throw new Error('Bu dosya açılamadı. Başka bir fotoğraf seç.'); }
  return cropJpeg(bmp, bmp.width, bmp.height, ratio, maxHeight);
}

// ---- Alttan açılan pencere ----
/** `unsaved` verilirse ve doğru dönerse kapanmadan önce sorulur. */
function sheet(title, build, cls = '', unsaved) {
  const shut = () => { if (unsaved?.()) unsavedAsk(() => d.close()); else d.close(); };
  const d = h('dialog', { class: `sheet ${cls}`, 'aria-label': title, oncancel: (e) => { if (unsaved?.()) { e.preventDefault(); shut(); } },
    onclose: () => { const held = d.contains(toastEl); d.remove(); if (held && toastEl.classList.contains('on')) raiseToast(); },
    onclick: (e) => { if (e.target === d) shut(); else if (e.target.closest('a[href^="/"]')) d.close(); } });
  d.append(h('div', { class: 'inner' }, h('header', {}, h('h2', {}, title), iconBtn('close', 'Kapat', shut)), build(() => d.close())));
  swipeAway(d, shut);
  document.body.append(d);
  d.showModal();
  return d;
}
const unsavedAsk = (leave) => ask('Kaydetmeden çıkılsın mı?', 'Yaptığın değişiklikler silinir.', 'Kaydetmeden çık', async () => leave());
/** Pencere parmakla aşağı çekilince kapanır. İçindeki liste en üstte değilse çekmek listeyi kaydırır. */
function swipeAway(d, shut) {
  let from = null;
  const wide = () => matchMedia('(min-width: 640px)').matches;
  const settle = (y) => { d.style.transition = 'translate .2s ease-out'; d.style.translate = y; };
  d.addEventListener('touchstart', (e) => {
    from = null;
    if (e.touches.length > 1 || wide() || e.target === d || e.target.closest('textarea, select, input:not([type=radio], [type=checkbox])')) return;
    for (let n = e.target; n !== d; n = n.parentElement) if (n.scrollTop > 0) return;
    from = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), d: 0, on: false };
  }, { passive: true });
  d.addEventListener('touchmove', (e) => {
    if (!from) return;
    const [dx, dy] = [e.touches[0].clientX - from.x, e.touches[0].clientY - from.y];
    if (!from.on) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (e.touches.length > 1 || dy <= Math.abs(dx)) { from = null; return; }
      from.on = true; d.style.transition = 'none'; d.style.animation = 'none';
    }
    if (e.cancelable) e.preventDefault();
    from.d = Math.max(0, dy); d.style.translate = `0 ${from.d}px`;
  }, { passive: false });
  const drop = (e) => {
    const f = from; from = null;
    if (!f?.on) return;
    const quick = f.d > 40 && f.d / (Date.now() - f.t) > 0.6;
    if (e.type === 'touchcancel' || (f.d < 110 && !quick)) { settle(''); return; }
    settle('0 100%'); setTimeout(() => { shut(); if (d.open) settle(''); }, 160);
  };
  d.addEventListener('touchend', drop); d.addEventListener('touchcancel', drop);
}
/** Seçenek satırları: [yazı, işlev, simge, tehlikeli mi] */
const menu = (title, items) => sheet(title, (close) => h('div', { class: 'menu' }, items.filter(Boolean).map(([label, fn, ic, danger]) =>
  h('button', { class: danger ? 'danger' : null, onclick: () => { close(); fn(); } }, ic && icon(ic), h('span', {}, label)))));
const ask = (title, msg, yes, fn) => sheet(title, (close) => h('div', { class: 'stack' }, h('p', { class: 'soft' }, msg),
  h('button', { class: 'btn red', onclick: act(async () => { await fn(); close(); }) }, yes), h('button', { class: 'btn alt', onclick: close }, 'Vazgeç')));

/** Kişi listesini yükleyip pencerede gösterir. */
function listSheet(title, get, { row = userRow, max = 500, none: nobody = 'Burada henüz kimse yok.' } = {}) {
  const list = h('ul', { class: 'list' }, h('li', { class: 'loading' }));
  const box = h('div', { class: 'stack' }, list);
  const draw = (us, none) => { list.replaceChildren(...us.map(row)); if (!us.length) list.append(h('li', { class: 'soft' }, none)); };
  sheet(title, () => box, 'tall');
  get().then((us) => {
    draw(us, nobody);
    if (us.length < 8) return;
    let wait; let n = 0;
    box.prepend(h('input', { type: 'search', placeholder: 'Ara', 'aria-label': 'Kişi ara', autocapitalize: 'none', oninput: (e) => {
      const term = e.target.value.trim(); const turn = ++n; clearTimeout(wait);
      const none = `“${term}” bulunamadı.`;
      // Sunucu en çok `max` kişi gönderir; daha uzun listede aramayı o yapar.
      if (term && us.length >= max) wait = setTimeout(() => get(term).then((found) => { if (turn === n) draw(found, none); }).catch((x) => toast(x.message)), 250);
      else draw(us.filter((u) => fold(`${u.username} ${u.name}`).includes(fold(term.replace(/^@/, '')))), none);
    } }));
  })
    .catch((e) => list.replaceChildren(h('li', { class: 'error' }, e.message)));
}
/** Damgayı uygulama içinden arkadaşına gönderir; onun Bildirimler sayfasına düşer. */
function sendSheet(post) {
  const url = `/posts/${post.id}/send`;
  const row = (u) => {
    const btn = h('button', { class: 'btn small red', 'aria-label': `@${u.username} kişisine gönder`, onclick: async () => {
      btn.disabled = true;
      try { await api('PUT', url, { to: u.username }); u.sent = true; draw(); } catch (e) { toast(e.message); btn.disabled = false; }
    } });
    const draw = () => { btn.textContent = u.sent ? 'Gönderildi' : 'Gönder'; btn.classList.toggle('alt', !!u.sent); btn.classList.toggle('red', !u.sent); btn.disabled = !!u.sent; if (u.sent) btn.setAttribute('aria-label', `@${u.username} kişisine gönderildi`); };
    draw();
    return h('li', { class: 'row' }, avatar(u), h('span', { class: 'grow' }, h('b', { class: 'line' }, u.username, tick(u)), u.name && h('span', { class: 'soft line' }, u.name)), btn);
  };
  listSheet('Arkadaşına gönder', (term) => api('GET', `${url}${term ? `?q=${encodeURIComponent(term)}` : ''}`), { row, max: 200, none: 'Gönderebileceğin kimse yok. Takipleştiğin ve bu damgayı görebilen kişiler burada çıkar.' });
}
/** Açma kapama satırı */
const switchRow = (label, hint, props) => h('label', { class: 'choice switch' }, h('span', { class: 'grow' }, label, hint && h('small', {}, hint)), h('input', { type: 'checkbox', role: 'switch', ...props }));
const ISSUES = [['ad', 'Adı yanlış'], ['konum', 'Haritadaki yeri yanlış'], ['kapali', 'Artık yok ya da kapanmış'], ['diger', 'Başka bir yanlışlık']];
const placeIssue = (p) => {
  const f = form({ class: 'stack' }, [h('fieldset', {}, h('legend', {}, 'Yanlış olan ne?'), ISSUES.map(([v, label]) => h('label', { class: 'choice' }, h('input', { type: 'radio', name: 'issue', value: v, required: true }), h('span', { class: 'grow' }, label)))),
    h('textarea', { name: 'body', rows: 3, maxlength: 300, placeholder: 'Doğrusunu biliyorsan yaz', 'aria-label': 'Açıklama' })], 'Gönder', async (data) => {
    await api('POST', '/problems', { place: p.key, issue: data.get('issue'), body: data.get('body') }); d.close(); toast('Teşekkürler, kontrol edeceğiz.');
  });
  const d = sheet(p.name, () => f, 'fixing', () => !!f.elements.body.value.trim());
};
const REASONS = [['spam', 'Spam ya da sahte hesap'], ['taciz', 'Taciz ya da nefret'], ['uygunsuz', 'Uygunsuz görüntü'], ['gizlilik', 'Birinin özel alanını gösteriyor'], ['diger', 'Başka bir neden']];
const report = (kind, id) => menu('Neden şikâyet ediyorsun?', REASONS.map(([reason, label]) => [label, async () => {
  const send = async (note) => { await api('POST', '/reports', { kind, id, reason, note }); toast('Şikâyetin alındı. Teşekkürler.'); };
  if (reason !== 'diger') { try { await send(''); } catch (e) { toast(e.message); } return; }
  const f = form({ class: 'stack' }, [h('textarea', { name: 'note', rows: 4, required: true, minlength: 3, maxlength: 300, placeholder: 'Birkaç kelimeyle anlat', 'aria-label': 'Ne oldu?' }), h('p', { class: 'soft small' }, 'Yalnızca yöneticiler görür. Şikâyet ettiğin kişiye adın söylenmez.')], 'Gönder', async (data) => { await send(data.get('note')); d.close(); });
  const d = sheet('Ne oldu?', () => f, '', () => !!f.elements.note.value.trim());
}]));
const block = (username) => ask(`@${username} engellensin mi?`, 'Birbirinizin paylaşımlarını, yorumlarını ve profilini göremezsiniz. İstediğinde Ayarlar’dan kaldırabilirsin.', 'Engelle', async () => {
  await api('PUT', `/users/${username}/block`); pages.clear();
  toast(`@${username} engellendi.`); go('/', true);
});

// ---- Damga: her fotoğrafın üstündeki posta mührü ----
let markId = 0;
function postmark(place, takenAt, tz, hideTime) {
  const id = `m${++markId}`;
  const { glyph, shape, tint } = markOf(place);
  const { outer, inner, round, width, at, size: small = 16 } = SHAPES[shape];
  const clip = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trim()}…` : t);
  const name = clip(place.name.toLocaleUpperCase('tr'), round ? 24 : 30);
  const city = place.kind === 'area' ? '' : clip((place.country ? land(place.country) : place.city ?? '').toLocaleUpperCase('tr'), 16);
  const date = fmt(takenAt, tz, { day: '2-digit', month: '2-digit', year: 'numeric' });
  // Saati gizlenen damgada saatin yerine gün yazar.
  const time = hideTime ? fmt(takenAt, tz, { weekday: 'long' }).toLocaleUpperCase('tr') : fmt(takenAt, tz, { hour: '2-digit', minute: '2-digit' });
  const text = (t, x, y, size) => h('text', { x, y, 'text-anchor': 'middle', 'font-size': size }, t);
  const sign = (x, y, size) => h('g', { transform: `translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`, 'stroke-width': 1.7 }, h('path', { class: 'line', d: GLYPHS[glyph] }));
  const frame = [h('path', { class: 'line', d: outer, 'stroke-width': 4 }), h('path', { class: 'line', d: inner, 'stroke-width': 1.5 })];
  const svg = (...kids) => h('svg', { class: `mark tint-${tint}`, viewBox: shape === 'rota' ? '-14 -14 228 228' : '0 0 200 200', 'aria-hidden': 'true' }, frame, kids.flat());
  if (round) {
    const arc = (t) => ({ 'font-size': t.length > 18 ? 12.5 : 15.5, 'letter-spacing': t.length > 18 ? 0 : 1.2, 'text-anchor': 'middle' });
    return svg(h('defs', {}, h('path', { id: `${id}a`, d: 'M23 100a77 77 0 0 1 154 0' }), h('path', { id: `${id}b`, d: 'M13 100a87 87 0 0 0 174 0' })),
      h('text', arc(name), h('textPath', { href: `#${id}a`, startOffset: '50%' }, name)), h('text', arc(city), h('textPath', { href: `#${id}b`, startOffset: '50%' }, city)),
      sign(100, 61, 36), h('path', { class: 'line', d: 'M34 86h132M34 117h132', 'stroke-width': 1.5 }), text(date, 100, 108, 19), text(time, 100, hideTime ? 139 : 141, hideTime ? 13 : 18),
      shape === 'rota' && h('path', { class: 'line', d: 'M-8 100a108 108 0 1 0 216 0a108 108 0 1 0-216 0', 'stroke-width': 9, 'stroke-dasharray': '7.31 4' }));
  }
  const lines = twoLines(name);
  const size = Math.min(lines.length > 1 ? small : 20, width / (Math.max(...lines.map((l) => l.length)) * 0.62));
  return svg(sign(...at.glyph), lines.map((l, i) => text(l, 100, at.name - (lines.length - 1 - i) * size * 1.02, size)),
    h('path', { class: 'line', d: at.rule, 'stroke-width': 1.5 }), text(date, ...at.date, 19), text(time, ...at.time, hideTime ? 12 : 16), text(city, 100, at.city, Math.min(15, 110 / (city.length * 0.62 || 1))));
}

// ---- Parçalar ----
function avatar(u, cls = '') {
  if (u.avatar) return h('img', { class: `avatar ${cls}`, src: u.avatar, alt: '' });
  const hue = [...u.username].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7);
  return h('span', { class: `avatar ${cls}`, style: `background:hsl(${hue} 45% 42%)`, 'aria-hidden': 'true' }, u.username[0]);
}
/** Resmi hesabın onay işareti */
const tick = (u) => u.official && h('svg', { class: 'tick', viewBox: '0 0 24 24', role: 'img', 'aria-label': 'Resmi hesap' }, h('path', { d: 'M12 1.5l3 2.4 3.8-.2 1 3.7 3.2 2.1L21.6 13l1.4 3.5-3.2 2.1-1 3.700-3.800-.2-3 2.400-3-2.400-3.800.2-1-3.700L1 16.5 2.4 13 1 9.5l3.2-2.1 1-3.700 3.800.2z' }), h('path', { class: 'ok', d: 'M7.5 13.2l3 3 6-6.3' }));
const profileLink = (u, cls) => h('a', { class: cls ?? 'name', href: `/u/${u.username}` }, u.username, tick(u));

/** Bu oturumda takip ve sessize alma durumu değişen kişiler; ekrandaki eski bilgiyi düzeltir. */
const ties = new Map();
const setTie = (name, tie) => ties.set(name, { ...ties.get(name), ...tie });
const tieOf = (u) => ({ following: u.following, muted: u.muted, ...ties.get(u.username) });
async function setMuted(name, on) {
  await api(on ? 'PUT' : 'DELETE', `/users/${name}/mute`);
  setTie(name, { muted: on }); pages.clear();
  if (['/', '/kesfet'].includes(here())) view.querySelectorAll('.post').forEach((c) => { if (c.dataset.user === name) c.hidden = on; });
  if (on) toast(`@${name} akışında görünmeyecek. Haberi olmaz.`, () => setMuted(name, false)); else toast(`@${name} yeniden akışında.`);
}
async function copyLink(url) {
  if (demo) { toast('Paylaşma bağlantısı yayındaki sürümde çalışır.'); return; }
  try { await navigator.clipboard.writeText(url); toast('Bağlantı kopyalandı.'); } catch { toast('Bağlantı kopyalanamadı.'); }
}

function followButton(u, onchange) {
  const btn = h('button', { onclick: act(async () => {
    const was = u.following;
    if (was && u.private) { ask(`@${u.username} takipten çıkarılsın mı?`, 'Bu hesap gizli. Yeniden takip etmek için istek göndermen gerekir.', 'Takipten çık', drop); return; }
    if (was || u.requested) { await drop(); return; }
    { const r = await api('PUT', `/users/${u.username}/follow`); u.following = !!r.following; u.requested = !!r.requested; setTie(u.username, { following: u.following }); if (r.following) pages.clear(); }
    draw(); if (u.following) onchange?.(true);
  }) });
  async function drop() {
    const was = u.following;
    await api('DELETE', `/users/${u.username}/follow`);
    u.following = u.requested = false; setTie(u.username, { following: false }); draw(); if (was) { pages.clear(); onchange?.(false); }
    // Gizli hesabı yeniden takip etmek istek gerektirir, geri alınamaz.
    if (was && !u.private) toast(`@${u.username} takipten çıkarıldı.`, async () => { await api('PUT', `/users/${u.username}/follow`); u.following = true; setTie(u.username, { following: true }); pages.clear(); draw(); onchange?.(true); });
  }
  const draw = () => {
    btn.className = `btn small ${u.following || u.requested ? 'alt' : 'red'}`;
    btn.textContent = u.following ? 'Takiptesin' : u.requested ? 'İstek gönderildi' : u.private ? 'İstek gönder' : u.followsMe ? 'Sen de takip et' : 'Takip et';
    btn.setAttribute('aria-label', `@${u.username}: ${btn.textContent}`);
  };
  draw();
  return btn;
}
const userRow = (u) => h('li', { class: 'row' }, h('a', { class: 'row grow', href: `/u/${u.username}` }, avatar(u),
  h('span', { class: 'grow' }, h('b', {}, u.username, tick(u)), u.name && h('span', { class: 'soft line' }, u.name))),
u.username !== me.username && 'following' in u && followButton(u));

/** Yorum listesi ve yazma alanı; akışta alttan açılır, damga sayfasında gömülüdür. */
const halfway = new Map(); // yarım kalan yorumlar, pencere kapanınca kaybolmasın
function commentsBlock(post, onCount) {
  const list = h('ul', { class: 'comments' }, h('li', { class: 'soft' }, 'Yorumlar yükleniyor…'));
  const input = h('input', { name: 'body', maxlength: 500, required: true, autocomplete: 'off', 'data-tag': true, placeholder: post.user.username === me.username ? 'Yorum yaz' : `${post.user.username} için yorum yaz`, 'aria-label': 'Yorum yaz', value: halfway.get(post.id) ?? '', oninput: () => { if (!replyTo && input.value.trim()) halfway.set(post.id, input.value); else halfway.delete(post.id); } });
  const send = h('button', { class: 'send' }, 'Gönder');
  const opened = new Set(); // yanıtları açılmış zincirler
  let loaded = [];
  const target = h('div', { class: 'replying', hidden: true });
  let replyTo = null;
  const reply = (c) => {
    replyTo = c;
    target.hidden = !c;
    if (!c) { input.value = ''; return; }
    target.replaceChildren(h('span', { class: 'grow' }, h('b', {}, c.user.username), ' adlı kişiye yanıt'), iconBtn('close', 'Yanıtlamaktan vazgeç', () => reply(null)));
    input.value = `@${c.user.username} `; input.focus();
  };
  const edit = (c) => {
    const f = form({ class: 'stack' }, [h('textarea', { name: 'body', rows: 4, required: true, maxlength: 500, 'data-tag': true, 'aria-label': 'Yorum' }, c.body)], 'Kaydet', async (data) => {
      await api('PATCH', `/comments/${c.id}`, { body: data.get('body') }); d.close(); await load(); toast('Yorumun güncellendi.');
    });
    const d = sheet('Yorumu düzenle', () => f, '', () => f.elements.body.value !== c.body);
  };
  function likeButton(c) {
    const btn = h('button', { class: 'clike', onclick: act(async () => {
      await api(c.liked ? 'DELETE' : 'PUT', `/comments/${c.id}/like`);
      c.liked = !c.liked; c.likes += c.liked ? 1 : -1; if (c.liked) buzz(10); draw();
    }) });
    const draw = () => {
      btn.classList.toggle('liked', c.liked);
      btn.setAttribute('aria-pressed', c.liked); btn.setAttribute('aria-label', `Yorumu beğen, ${c.likes} beğeni`);
      btn.replaceChildren(icon('heart'), h('span', {}, c.likes ? num(c.likes) : ''));
    };
    draw();
    return btn;
  }
  const row = (c, extra) => h('li', { class: 'row top' }, h('a', { href: `/u/${c.user.username}`, tabindex: -1, 'aria-hidden': 'true' }, avatar(c.user, 'mini')),
    h('div', { class: 'grow' }, h('div', { class: 'row top' }, h('div', { class: 'grow' }, h('div', { class: 'small' }, profileLink(c.user), h('span', { class: 'soft' }, ` ${ago(c.createdAt)}${c.edited ? ', düzenlendi' : ''}`)),
      h('p', { class: 'note' }, rich(c.body)),
      h('div', { class: 'under' }, h('button', { onclick: () => reply(c) }, 'Yanıtla'),
        iconBtn('more', `${c.user.username} yorumu için seçenekler`, () => menu('Yorum', [c.mine && ['Düzenle', () => edit(c), 'pen'], !c.mine && ['Şikâyet et', () => report('comment', c.id), 'flag', true],
          c.canDelete && ['Yorumu sil', () => ask('Yorum silinsin mi?', 'Altındaki yanıtlar da silinir. Bu işlem geri alınamaz.', 'Sil', async () => { await api('DELETE', `/comments/${c.id}`); await load(); }), 'bin', true]])))), likeButton(c)), extra));
  function thread(c, replies) {
    if (!replies.length) return row(c);
    const box = h('ul', { class: 'replies' }, replies.map((x) => row(x)));
    const btn = h('button', { class: 'more', onclick: () => { if (!opened.delete(c.id)) opened.add(c.id); draw(); } });
    const draw = () => { const on = opened.has(c.id); box.hidden = !on; btn.setAttribute('aria-expanded', on); btn.textContent = on ? 'Yanıtları gizle' : `${num(replies.length)} yanıtı gör`; };
    draw();
    return row(c, [btn, box]);
  }
  async function load(more = false) {
    const page = await api('GET', `/posts/${post.id}/comments${more ? `?after=${loaded.at(-1).id}` : ''}`);
    const rest = page.length >= 200; // sunucunun sayfa boyu
    loaded = more ? [...loaded, ...page] : page;
    const cs = loaded;
    post.comments = rest ? Math.max(post.comments, cs.length) : cs.length; onCount();
    const ids = new Set(cs.map((c) => c.id));
    const roots = cs.filter((c) => !ids.has(c.parentId)); // üst yorumu görünmeyen yanıt kendi başına durur
    list.replaceChildren(...roots.map((c) => thread(c, cs.filter((x) => x.parentId === c.id))));
    if (!cs.length) list.append(h('li', { class: 'soft' }, 'Henüz yorum yok. İlk yorumu sen yaz.'));
    if (rest) list.append(h('li', {}, h('button', { class: 'btn alt small wide', onclick: act(() => load(true)) }, 'Daha fazla yorum')));
  }
  load().catch((e) => list.replaceChildren(h('li', { class: 'error' }, e.message)));
  return h('div', { class: 'thread' }, list, h('form', { class: 'composer', onsubmit: async (ev) => {
    ev.preventDefault();
    if (send.disabled) return;
    send.disabled = true;
    const to = replyTo;
    try {
      await api('POST', `/posts/${post.id}/comments`, { body: input.value, replyTo: to?.id });
      if (to) opened.add(to.parentId ?? to.id);
      halfway.delete(post.id); reply(null); await load();
      if (!to) list.lastElementChild.scrollIntoView({ block: 'nearest' });
    } catch (e) { toast(e.message); }
    send.disabled = false;
  } }, target, avatar(me, 'mini'), input, send));
}

/** Birlikte gidilen kişileri seçtirir; seçim `names()` ile okunur. */
function peoplePicker(chosen = [], onchange) {
  let picked = [...chosen];
  const btn = h('button', { type: 'button', class: 'choice who-with', onclick: act(async () => {
    const [a, b] = await Promise.all(['following', 'followers'].map((k) => api('GET', `/users/${me.username}/${k}`)));
    const all = [...new Map([...picked, ...a, ...b].map((u) => [u.username, u])).values()];
    sheet('Kiminle gittin?', (close) => {
      const rows = all.map((u) => h('li', {}, h('label', { class: 'row' }, avatar(u), h('span', { class: 'grow' }, h('b', {}, u.username), u.name && h('span', { class: 'soft line' }, u.name)),
        h('input', { type: 'checkbox', checked: picked.some((p) => p.username === u.username), onchange: (e) => {
          if (e.target.checked && picked.length >= 10) { e.target.checked = false; toast('En fazla 10 kişi ekleyebilirsin.'); return; }
          picked = e.target.checked ? [...picked, u] : picked.filter((p) => p.username !== u.username); draw(); onchange?.(picked);
        } }))));
      return all.length ? h('div', { class: 'stack' }, all.length > 7 && h('input', { type: 'search', placeholder: 'Ara', 'aria-label': 'Kişi ara', oninput: (e) => {
        const term = fold(e.target.value.trim()); all.forEach((u, i) => { rows[i].hidden = !fold(`${u.username} ${u.name}`).includes(term); });
      } }), h('ul', { class: 'list' }, rows), h('button', { type: 'button', class: 'btn', onclick: close }, 'Tamam'))
        : h('p', { class: 'soft' }, 'Önce birini takip et; takipleştiğin kişiler burada görünür.');
    }, 'tall');
  }) });
  const draw = () => btn.replaceChildren(icon('people'), h('span', { class: 'grow' }, 'Kiminle gittin?', h('small', {}, picked.length ? picked.map((u) => u.username).join(', ') : 'İsteğe bağlı')));
  draw();
  return { btn, names: () => picked.map((u) => u.username) };
}

/** Akışta uzun açıklama üç satırda kesilir, dokununca açılır. */
function noteBlock(text, whole) {
  const p = h('p', { class: 'note' }, rich(text));
  if (whole || (text.length < 110 && text.split('\n').length < 4)) return p;
  p.classList.add('cut');
  const more = h('button', { class: 'soft unfold', 'aria-expanded': 'false', onclick: () => { p.classList.remove('cut'); more.remove(); } }, 'Devamını gör');
  // Geniş ekranda üç satıra sığabilir; sığıyorsa düğme gerekmez.
  const look = new ResizeObserver(() => { if (!p.clientHeight) return; look.disconnect(); if (p.scrollHeight <= p.clientHeight + 2) { p.classList.remove('cut'); more.remove(); } });
  look.observe(p);
  return h('div', {}, p, more);
}
/** Kendi damganı Instagram ya da WhatsApp hikâyesine uygun bir görsel olarak gösterir. */
function storySheet(post, turn = 0) {
  let link;
  const box = h('div', { class: 'stack storybox' }, h('p', { class: 'soft center', role: 'status' }, 'Görsel hazırlanıyor…'));
  const d = sheet('Hikâye olarak paylaş', () => box, 'tall');
  d.addEventListener('close', () => { if (link) URL.revokeObjectURL(link); });
  (async () => {
    const { storyImage } = await import('./story.js');
    const { place } = post;
    const canvas = await storyImage({ photo: post.photos[turn] ?? post.photo, mark: postmark(place, post.takenAt, post.tz, post.hideTime), title: place.name, sub: place.kind === 'area' ? '' : where(place), who: post.user.username, site: demo ? '' : location.host });
    const blob = await new Promise((ok) => { canvas.toBlob(ok, 'image/jpeg', 0.92); });
    if (!blob) throw new Error('Görsel hazırlanamadı.');
    const file = new File([blob], 'damga-hikaye.jpg', { type: 'image/jpeg' });
    const pic = h('img', { class: 'storypic', src: canvas.toDataURL('image/jpeg', 0.92), alt: `${place.name} damgan, hikâye boyutunda` });
    if (demo) { box.replaceChildren(pic, h('p', { class: 'soft small center' }, 'Yayındaki sürümde buradan doğrudan Instagram ya da WhatsApp’a gönderilir.')); return; }
    link = URL.createObjectURL(blob);
    const can = navigator.canShare?.({ files: [file] });
    box.replaceChildren(pic, h('div', { class: 'stack' }, can && h('button', { class: 'btn', onclick: async () => { try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== 'AbortError') toast('Paylaşılamadı. Kaydedip kendin paylaşabilirsin.'); } } }, 'Paylaş'),
      h('a', { class: `btn${can ? ' alt' : ''}`, href: link, download: file.name }, icon('down'), 'Kaydet')));
  })().catch(() => box.replaceChildren(h('p', { class: 'error', role: 'alert' }, 'Görsel hazırlanamadı. Pencereyi kapatıp yeniden dene.')));
}
function postCard(post, { detail = false } = {}) {
  const { place, user } = post;
  const mine = user.username === me.username;
  const pressed = justPosted?.id === post.id;
  if (pressed) { justPosted = null; setTimeout(() => buzz(35), 550); }
  const like = h('button', { onclick: () => setLike(!post.liked) });
  const count = h('button', { class: 'iconbtn all', 'aria-label': 'Yorumlar' }, icon('chat'));
  const talk = h('button', { class: 'talk soft' });
  const save = h('button', { class: 'iconbtn end', onclick: act(async () => {
    await api(post.saved ? 'DELETE' : 'PUT', `/posts/${post.id}/save`);
    post.saved = !post.saved; draw(); pages.clear();
    if (post.saved) toast('Kaydedildi. Profilinde bulabilirsin.'); else toast('Kaydedilenlerden çıkarıldı.', async () => { await api('PUT', `/posts/${post.id}/save`); post.saved = true; pages.clear(); draw(); });
  }) });
  const draw = () => {
    like.className = `iconbtn like${post.liked ? ' liked' : ''}`;
    like.setAttribute('aria-pressed', post.liked);
    like.setAttribute('aria-label', `Beğen, ${num(post.likes)} beğeni`);
    like.replaceChildren(icon('heart'));
    save.classList.toggle('on', post.saved);
    save.setAttribute('aria-pressed', post.saved);
    save.setAttribute('aria-label', 'Kaydet');
    save.replaceChildren(icon('save'));
    count.setAttribute('aria-label', `Yorumlar, ${num(post.comments)}`);
    talk.hidden = detail || !post.comments; talk.textContent = post.comments > 1 ? `${num(post.comments)} yorumu gör` : '1 yorumu gör';
    likers.hidden = !post.likes; likers.textContent = `${num(post.likes)} beğeni`;
  };
  // Beğeni önce ekranda görünür, sunucu reddederse geri alınır.
  let busy = false;
  async function setLike(on) {
    if (busy || on === post.liked) return;
    busy = true;
    const old = { liked: post.liked, likes: post.likes };
    post.liked = on; post.likes += on ? 1 : -1; if (on) buzz(10); draw();
    try { const r = await api(on ? 'PUT' : 'DELETE', `/posts/${post.id}/like`); post.likes = r.likes; } catch (e) { Object.assign(post, old); toast(e.message); }
    busy = false; draw();
  }
  const openComments = () => (detail ? card.querySelector('.composer input').focus()
    : sheet('Yorumlar', () => commentsBlock(post, draw), 'tall'));
  const likers = h('button', { class: 'likers', onclick: () => listSheet('Beğenenler', () => api('GET', `/posts/${post.id}/likes`)) });
  for (const b of [count, talk]) b.addEventListener('click', openComments);
  let lastTap = 0;
  const { photos } = post; let turn = 0;
  const strip = h('div', { class: 'strip', ...(photos.length > 1 && { tabindex: 0, role: 'group', 'aria-label': `${photos.length} fotoğraf, yana kaydır` }), onscroll: () => {
    turn = Math.round(strip.scrollLeft / (strip.clientWidth || 1));
    [...(dots.children ?? [])].forEach((d, i) => d.classList.toggle('on', i === turn));
  } }, photos.map((src, i) => h('img', { src, alt: `${place.name}, @${user.username} çekti${i ? `, ${i + 1}. fotoğraf` : ''}`, loading: detail && !i ? null : 'lazy' })));
  const dots = photos.length > 1 ? h('span', { class: 'pager', 'aria-hidden': 'true' }, photos.map((_, i) => h('i', { class: i ? null : 'on' }))) : '';
  const zoomIn = () => { if (!document.querySelector('dialog.photo')) photoViewer(h, iconBtn, photos, turn, `${place.name}, @${user.username} çekti`); };
  const shot = h('div', { class: `shot${pressed ? ' press' : ''}`, onclick: () => {
    if (Date.now() - lastTap < 320) {
      setLike(true);
      const burst = h('div', { class: 'burst', onanimationend: () => burst.remove() }, icon('heart'));
      shot.append(burst); lastTap = 0;
    } else lastTap = Date.now();
  }, ontouchstart: (e) => { if (e.touches.length === 2) zoomIn(); } }, strip, h('a', { class: 'place', href: `/m/${place.id}` }, h('b', {}, place.name), place.kind !== 'area' && where(place) && h('span', {}, where(place))), postmark(place, post.takenAt, post.tz, post.hideTime),
  detail && h('button', { class: 'iconbtn expand', 'aria-label': 'Fotoğrafı büyüt', onclick: (e) => { e.stopPropagation(); zoomIn(); } }, icon('expand')), dots);
  const share = () => {
    if (mine && (post.waitsUntil || post.held)) { toast(post.held ? 'İnceleme bitmeden paylaşılamaz.' : 'Önce yayınlanması gerek.'); return; }
    menu('Paylaş', [['Arkadaşına gönder', () => sendSheet(post), 'share'], mine && ['Hikâye olarak paylaş', () => storySheet(post, turn), 'camera'], ['Bağlantı gönder', shareUrl, 'link']]);
  };
  const shareUrl = () => {
    if (demo) { toast('Paylaşma bağlantısı yayındaki sürümde çalışır.'); return; }
    const send = (url) => shareLink(`${place.name} · Damga`, location.origin + url);
    if (!mine) { send(`/d/${post.id}`); return; }
    const open = async () => {
      const { url } = await api('POST', `/posts/${post.id}/share`);
      post.shared = true; await send(url);
    };
    if (post.shared) open().catch((e) => toast(e.message)); else ask('Herkese açık bağlantı', 'Bağlantıyı alan herkes, üye olmasa da bu damganın fotoğrafını, yerini, tarihini, açıklamasını ve adını görür. İstediğin zaman bu damganın menüsünden kapatabilirsin.', 'Bağlantıyı oluştur', open);
  };
  const swap = (next) => { pages.clear(); card.replaceWith(postCard(next, { detail })); };
  const edit = () => {
    const people = peoplePicker(post.people); const was = JSON.stringify(people.names());
    const f = form({ class: 'stack' }, [h('textarea', { name: 'note', rows: 3, maxlength: 300, 'data-tag': true, placeholder: 'Bir şeyler yaz, @arkadaşını etiketle', 'aria-label': 'Açıklama' }, post.note), people.btn, switchRow('Saati gizle', 'Damgada yalnızca tarih görünür.', { name: 'hideTime', checked: post.hideTime }),
      h('p', { class: 'soft small' }, post.fixable ? 'Fotoğraf ve tarih değiştirilemez. Yer yanlışsa menüdeki “Yeri düzelt”i kullan.' : 'Fotoğraf, mekan ve tarih değiştirilemez.')], 'Kaydet', async (data) => {
      const next = await api('PATCH', `/posts/${post.id}`, { note: data.get('note'), people: people.names(), hideTime: data.has('hideTime') });
      d.close(); swap(next); toast('Damga güncellendi.');
    });
    const start = written(f);
    const d = sheet('Damgayı düzenle', () => f, '', () => written(f) !== start || JSON.stringify(people.names()) !== was);
  };
  const openMenu = () => menu('Seçenekler', mine
    ? [['Düzenle', edit, 'pen'], post.fixable && ['Yeri düzelt', () => fixPlace(post, swap).catch((e) => toast(e.message)), 'pin'], post.shared && ['Herkese açık bağlantıyı kapat', async () => {
      try { await api('DELETE', `/posts/${post.id}/share`); post.shared = false; toast('Bağlantı kapatıldı. Eski bağlantı artık açılmaz.'); } catch (e) { toast(e.message); }
    }, 'link'], ['Damgayı sil', () => ask('Damga silinsin mi?', 'Fotoğraf, beğeniler ve yorumlar kalıcı olarak silinir.', 'Sil', async () => {
      await api('DELETE', `/posts/${post.id}`); toast('Damga silindi.'); pages.clear(); go(`/u/${me.username}`, true);
    }), 'bin', true]]
    : [['Bağlantıyı kopyala', () => copyLink(`${location.origin}/d/${post.id}`), 'link'], post.people.some((u) => u.username === me.username) && ['Etiketimi kaldır', async () => {
      try { swap(await api('DELETE', `/posts/${post.id}/with`)); toast('Bu damgadan çıkarıldın.'); } catch (e) { toast(e.message); }
    }, 'people'], [tieOf(user).following ? 'Takibi bırak' : 'Takip et', () => followButton({ ...user, ...tieOf(user), requested: false }, (on) => { if (on) toast(`@${user.username} artık takibinde.`); }).click(), tieOf(user).following ? 'out' : 'invite'],
    [tieOf(user).muted ? 'Sesini aç' : 'Sessize al', () => setMuted(user.username, !tieOf(user).muted).catch((e) => toast(e.message)), 'quiet'], ['Şikâyet et', () => report('post', post.id), 'flag', true], ['Engelle', () => block(user.username), 'ban', true]]);
  draw();
  const card = h('article', { class: 'post', 'data-user': user.username },
    h('header', { class: 'row' }, h('a', { href: `/u/${user.username}`, tabindex: -1, 'aria-hidden': 'true' }, avatar(user)),
      h('div', { class: 'grow' }, profileLink(user, 'name line'), h('a', { class: 'soft tiny', href: `/d/${post.id}`, title: longDate(post.takenAt, post.tz, post.hideTime) }, detail || post.hideTime ? longDate(post.takenAt, post.tz, post.hideTime) : ago(post.takenAt), post.edited && ', düzenlendi')),
      iconBtn('more', 'Seçenekler', openMenu)),
    post.held ? h('p', { class: 'state' }, icon('flag'), h('span', { class: 'grow' }, 'İncelemede. Sonuçlanana kadar yalnızca sen görüyorsun.'))
      : post.waitsUntil && h('div', { class: 'state' }, icon('clock'), h('span', { class: 'grow' }, `Yalnızca sen görüyorsun. Yayınlanma: ${soon(post.waitsUntil)}`),
        h('button', { class: 'btn small alt', onclick: act(async () => { swap(await api('PATCH', `/posts/${post.id}`, { now: true })); toast('Yayınlandı.'); }) }, 'Şimdi yayınla')),
    shot,
    h('div', { class: 'acts' }, like, count, iconBtn('share', 'Paylaş', share), save),
    h('div', { class: 'body' }, likers, post.note && noteBlock(post.note, detail),
      post.people.length > 0 && h('button', { class: 'with', onclick: () => sheet('Birlikte gidenler', () => h('ul', { class: 'list' }, [user, ...post.people].map((u) => userRow(u)))) },
        h('span', { class: 'faces' }, post.people.slice(0, 3).map((u) => avatar(u, 'mini'))), h('span', { class: 'grow' }, h('b', {}, post.people[0].username), post.people.length > 1 ? ` ve ${post.people.length - 1} kişi daha` : '', ' ile birlikte')),
      talk, post.credit && h('p', { class: 'soft tiny' }, `Örnek fotoğraf: ${post.credit}`)));
  if (detail) card.append(commentsBlock(post, draw));
  return card;
}
const gridItem = (p) => h('a', { href: `/d/${p.id}` }, h('img', { src: p.thumb, loading: 'lazy', alt: `${p.place.name}, ${longDate(p.takenAt, p.tz, p.hideTime)}${p.waitsUntil ? ', henüz yayınlanmadı' : ''}` }),
  (p.waitsUntil || p.photos.length > 1) && icon(p.waitsUntil ? 'clock' : 'images'));

/** Aşağı kaydıkça devamı gelen gönderi listesi. */
function postList(filter, render, cls, empty) {
  const box = h('div', { class: cls });
  const end = h('div', { class: 'sentinel', 'aria-hidden': 'true' });
  const root = h('div', {}, box, end);
  let before = ''; let busy = false; let done = false;
  async function load() {
    if (busy || done) return;
    busy = true;
    try {
      const r = await api('GET', `/posts?${new URLSearchParams({ ...filter, ...(before && { before }) })}`);
      box.append(...r.posts.map(render));
      before = r.posts.at(-1)?.id ?? before;
      done = !r.more;
      if (!box.children.length) root.replaceChildren(empty());
    } finally { busy = false; }
    if (done) { io.disconnect(); end.remove(); } else { io.unobserve(end); io.observe(end); }
  }
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) load().catch((e) => { io.disconnect(); end.replaceWith(h('button', { class: 'btn alt wide', onclick: (ev) => { ev.target.replaceWith(end); io.observe(end); } }, `${e.message} Yeniden yükle`)); });
  }, { rootMargin: '900px' });
  return load().then(() => root);
}
const inviteButton = () => h('button', { class: 'btn red', onclick: inviteSheet }, 'Arkadaşını davet et');
/** `cta`: true ise fotoğraf çekme düğmesi, yoksa verilen düğme. */
const emptyBox = (title, msg, cta, ic = 'stamp') => h('div', { class: 'empty' }, h('span', { class: 'round' }, icon(ic)), h('h2', {}, title), h('p', { class: 'soft' }, msg), cta === true ? h('a', { class: 'btn red', href: '/cek' }, 'Fotoğraf çek') : cta);
const topbar = (title, { back = true, end } = {}) => h('header', { class: 'topbar' }, back && iconBtn('back', 'Geri', goBack), h('h1', {}, title), h('span', { class: 'grow' }), end);
/** Sayfadaki büyük başlık yukarı kayınca adı üst çubuğa geçer. */
function titled(bar, el, name) {
  const h1 = bar.querySelector('h1'); const plain = h1.textContent;
  new IntersectionObserver(([e]) => {
    const text = !e.isIntersecting && e.boundingClientRect.bottom < 70 && e.boundingClientRect.width ? name : plain;
    if (h1.textContent !== text) { h1.textContent = text; h1.classList.remove('swap'); void h1.offsetWidth; h1.classList.add('swap'); }
  }, { rootMargin: '-60px 0px 0px' }).observe(el);
  return bar;
}

/** Sayfa yenilenirken açık olan sekme açık kalsın */
let keepTab = null;
function segments(items, start = 0) {
  if (items[keepTab]) start = keepTab;
  keepTab = null;
  const body = h('div', { class: 'panel' });
  let n = 0;
  const pick = async (i) => {
    const k = ++n;
    btns.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    body.replaceChildren(h('div', { class: 'loading' }));
    let node;
    try { node = await items[i][1](); } catch (e) { node = h('p', { class: 'error pad' }, e.message); }
    if (k === n) body.replaceChildren(node);
  };
  const btns = items.map(([label], i) => h('button', { onclick: () => pick(i) }, label));
  return pick(start).then(() => [h('div', { class: 'segments' }, btns), body]);
}

// ---- Yasal metinler ----
/** `open`: kayıt sırasında metnin tamamı açık gösterilir, sayfada bölümler dokununca açılır. */
const legalText = (kind, open) => h('div', { class: 'legal' },
  h('div', { class: 'brief' }, h('h2', {}, 'Kısaca'), h('ul', {}, LEGAL[kind][2].map((x) => h('li', {}, x))), h('p', { class: 'small' }, 'Bu özet kolaylık içindir, geçerli olan aşağıdaki metindir.')),
  h('div', { class: 'group' }, LEGAL[kind][1].map(([title, body]) => h('details', { open }, h('summary', {}, h('span', { class: 'grow' }, title), icon('next')),
    Array.isArray(body) ? h('ul', {}, body.map((x) => h('li', {}, x))) : h('p', {}, body)))),
  h('p', { class: 'soft small' }, `Son güncelleme: ${UPDATED}.`, draft && ' Bu metin taslaktır, köşeli parantezli yerler yayından önce doldurulacak.'));
const legalLink = (kind, label) => h('button', { type: 'button', class: 'plainlink', onclick: (e) => { e.preventDefault(); sheet(LEGAL[kind][0], () => legalText(kind, true), 'tall'); } }, label);
const legalPage = (kind) => async () => {
  const kinds = ['kosullar', 'kvkk'];
  return h('div', {}, topbar('Koşullar ve gizlilik'), await segments([['Kullanım koşulları', () => legalText('kosullar')], ['KVKK metni', () => legalText('kvkk')]], kinds.indexOf(kind)));
};

// ---- Şifre yenileme ----
function forgotPage() {
  const box = h('div', { class: 'pad stack' });
  box.append(h('p', { class: 'soft' }, 'Kullanıcı adını ya da e-postanı yaz, sana yeni şifre belirleyebileceğin bir bağlantı gönderelim.'), form({ class: 'stack' }, [
    h('label', { class: 'field' }, 'Kullanıcı adı ya da e-posta', h('input', { name: 'who', required: true, maxlength: 200, autocapitalize: 'none', autocomplete: 'username' }))], 'Bağlantı gönder', async (f) => {
    await api('POST', '/forgot', Object.fromEntries(f));
    box.replaceChildren(h('h2', {}, 'E-postanı kontrol et'), h('p', {}, 'Bu bilgilerle bir hesap ve kayıtlı bir e-posta varsa bağlantıyı gönderdik. Bağlantı bir saat geçerli. Gelmediyse istenmeyenler klasörüne de bak.'),
      ...(demo ? [h('p', { class: 'soft small' }, 'Deneme sürümünden e-posta gitmez.'), h('a', { class: 'btn', href: '/sifre/ornek' }, 'Bağlantıya basmışım gibi göster')] : [h('a', { class: 'btn alt', href: '/' }, 'Girişe dön')]));
  }));
  return h('div', {}, topbar('Şifremi unuttum'), box);
}
const resetPage = (token) => h('div', {}, topbar('Yeni şifre'), h('div', { class: 'pad' }, form({ class: 'stack' }, [
  h('label', { class: 'field' }, 'Yeni şifren', passwordInput({ name: 'password', minlength: 8, autocomplete: 'new-password' }), h('span', { class: 'hint' }, 'En az 8 karakter. Açık olan bütün oturumların kapanır.'))], 'Şifreyi değiştir', async (f) => {
  const user = await api('POST', '/reset', { token, password: f.get('password') });
  if (!demo) me = user;
  pages.clear(); go('/', true); toast(demo ? 'Deneme: şifren değişmiş gibi göründü.' : 'Şifren değişti.');
})));

// ---- Girişsiz açılan sayfalar ----
/** Paylaşılan damga; hesabı olmayan da görür. */
async function sharedPage(token) {
  const p = await api('GET', `/share/${token}`);
  if (me) { setTimeout(() => go(`/d/${p.id}`, true)); return h('div'); }
  const enter = (login) => { later = `/d/${p.id}`; loginFirst = login; go('/'); };
  return h('div', {}, h('header', { class: 'topbar' }, h('h1', { class: 'logo' }, 'damga'), h('span', { class: 'grow' }), h('button', { class: 'btn alt small', onclick: () => enter(true) }, 'Giriş yap')),
    h('article', { class: 'card post' }, h('header', { class: 'row guest' }, h('span', { class: 'grow' }, h('b', { class: 'line' }, p.user.name || p.user.username), h('span', { class: 'soft tiny' }, `@${p.user.username}, ${longDate(p.takenAt, p.tz, p.hideTime)}`))),
      h('div', { class: 'shot' }, h('div', { class: 'strip' }, p.photos.map((src) => h('img', { src, alt: `${p.place.name}, @${p.user.username} çekti` }))), postmark(p.place, p.takenAt, p.tz, p.hideTime)),
      h('div', { class: 'body' }, h('h2', { class: 'big' }, p.place.name), p.place.kind !== 'area' && h('p', { class: 'soft' }, where(p.place)), p.note && h('p', { class: 'note' }, p.note))),
    h('div', { class: 'pad stack center' }, h('p', {}, 'Damga’da gittiğin yerleri fotoğraflar, her birine o yerin damgasını basarsın.'), h('button', { class: 'btn red', onclick: () => enter(false) }, 'Hesap aç'), h('button', { class: 'btn alt', onclick: () => enter(true) }, 'Giriş yap')));
}
async function verifyPage(token) {
  await api('POST', '/verify', { token });
  if (me) { me.unverified = false; pages.clear(); }
  return h('div', {}, topbar('E-posta', { back: false }), emptyBox('E-postan doğrulandı', 'Teşekkürler, artık her şey hazır.', h('a', { class: 'btn', href: '/' }, 'Damga’ya git'), 'mail'));
}

// ---- Telefonda adım adım: ana ekrana ekleme ve izinler ----
const PHONE = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'iphone' : /Android/.test(navigator.userAgent) ? 'android' : 'pc';
const GUIDES = {
  ekle: { iphone: ['Damga’yı **Safari**’de aç.', '**Paylaş** düğmesine dokun. Görünmüyorsa önce adres çubuğundaki **Sayfa Menüsü** düğmesine dokun.', 'Listeyi kaydır, **Ana Ekrana Ekle**’yi seç.', '**Web Uygulaması Olarak Aç** seçeneği varsa açık kalsın, sonra **Ekle**’ye dokun.', 'Damga’yı artık ana ekrandaki simgesinden aç.'],
    android: ['Damga’yı **Chrome**’da aç.', 'Sağ üstteki **üç noktaya** dokun.', '**Yükle ve kısayol oluştur**’u, sonra **Yükle**’yi seç. Bazı telefonlarda adı **Ana ekrana ekle**’dir.', 'Damga’yı artık ana ekrandaki simgesinden aç.'],
    pc: ['Damga’yı **Chrome** ya da **Edge**’de aç.', 'Adres çubuğunun sağındaki **yükle** simgesine tıkla.', '**Yükle**’yi onayla.'] },
  izin: { iphone: ['Damga’yı **Safari**’de aç.', 'Adres çubuğundaki **Sayfa Menüsü** düğmesine, sonra **Web Sitesi Ayarları**’na dokun.', '**Kamera** ve **Konum** için **İzin Ver**’i seç.', 'Konum yine gelmiyorsa telefonun **Ayarlar > Gizlilik ve Güvenlik > Konum Servisleri** bölümünden açık olduğuna bak.', 'Damga’ya dön ve yeniden dene.'],
    android: ['Damga’yı **Chrome**’da aç.', 'Sağ üstteki **üç noktaya**, sonra **Site denetimleri** ve **İzinler**’e dokun.', '**Kamera** ve **Konum**’a izin ver.', 'Konum yine gelmiyorsa telefonun **konum** ayarının açık olduğuna bak.', 'Damga’ya dön ve yeniden dene.'],
    pc: ['Adres çubuğunun solundaki **site ayarları** simgesine tıkla.', '**Kamera** ve **Konum**’a izin ver.', 'Sayfayı yenile.'] },
};
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installer = null; // Android'de tarayıcının kendi yükleme penceresi
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installer = e; });
function guide(kind) {
  const steps = h('ol', { class: 'steps' });
  const names = [['iphone', 'iPhone'], ['android', 'Android'], ['pc', 'Bilgisayar']];
  const pick = (key) => { btns.forEach((b, i) => b.setAttribute('aria-pressed', String(names[i][0] === key))); steps.replaceChildren(...GUIDES[kind][key].map((t) => h('li', {}, h('span', {}, t.split('**').map((x, i) => (i % 2 ? h('b', {}, x) : x)))))); };
  const btns = names.map(([key, label]) => h('button', { type: 'button', onclick: () => pick(key) }, label));
  pick(PHONE);
  return h('div', { class: 'stack' }, h('div', { class: 'segments' }, btns), steps);
}
const installSheet = () => sheet('Ana ekrana ekle', (close) => h('div', { class: 'stack' }, h('p', { class: 'soft' }, installed() ? 'Damga’yı şu an ana ekrandan kullanıyorsun, yapman gereken bir şey yok.' : `Damga telefonunda bir uygulama gibi, tam ekran açılır.${PHONE === 'android' ? '' : ' iPhone’da bildirimler de ancak böyle gelir.'}`),
  installer && h('button', { class: 'btn red', onclick: act(async () => { const e = installer; installer = null; e.prompt(); const { outcome } = await e.userChoice; close(); if (outcome === 'accepted') { store('ana-ekran', '1'); pages.clear(); toast('Damga ana ekranına eklendi.'); } }) }, icon('plus'), 'Ana ekrana ekle'),
  guide('ekle'), demo && h('p', { class: 'soft small' }, 'Deneme sürümü ana ekrana eklenemez. Bu adımlar yayındaki sürüm içindir.')));
const permitSheet = () => sheet('Kamera ve konum izni', () => h('div', { class: 'stack' }, h('p', { class: 'soft' }, 'Kamera fotoğraf çekmek, konum bulunduğun yeri tanımak için gerekir. Reddettiysen bu adımlarla açabilirsin.'), guide('izin')));
/** Konum alınamadığında gösterilen yazı; izin kapalıysa nasıl açılacağı da anlatılır. */
const noSpot = (e) => [h('p', { class: 'error', role: 'alert' }, e.message), e.denied && h('button', { type: 'button', class: 'link', onclick: permitSheet }, 'Nasıl açarım?')].filter(Boolean);
/** İlk damgadan sonra, telefonda ve henüz eklenmemişse; kapatılırsa bir daha çıkmaz. */
function installHint() {
  if (demo || PHONE === 'pc' || installed() || stored('ana-ekran')) return '';
  const box = h('div', { class: 'state fillin' }, h('button', { class: 'row grow', onclick: installSheet }, icon('phone'), h('span', { class: 'grow' }, h('b', { class: 'line' }, 'Damga’yı ana ekranına ekle'), 'Uygulama gibi tam ekran açılsın.')),
    iconBtn('close', 'Hatırlatmayı kapat', () => { store('ana-ekran', '1'); box.remove(); }));
  return box;
}

// ---- Bildirim izni ----
/** Bildirimleri açma düğmesi ya da neden açılamadığı. */
async function pushControl(done) {
  const box = h('div', { class: 'stack' });
  const draw = async () => {
    const state = await push.state();
    const note = { denied: 'Bildirimler tarayıcı ayarlarından kapatılmış. Açmak için bu sitenin bildirim iznini değiştir.', none: 'Bu tarayıcı anlık bildirimleri desteklemiyor.',
      demo: 'Bu deneme sürümünde bildirim gönderilmez, yayındaki sürümde çalışır.', on: 'Bu cihazda bildirimler açık.', off: 'Beğeni, yorum, yanıt ve yeni takipçiler telefonuna gelsin.' }[state];
    box.replaceChildren(state === 'install' ? h('div', { class: 'stack' }, h('p', { class: 'soft' }, 'iPhone’da bildirimler yalnızca Damga ana ekrana eklenince gelir. Ekledikten sonra Damga’yı oradan açıp buraya dön.'), h('button', { type: 'button', class: 'btn red', onclick: installSheet }, 'Nasıl eklerim?')) : h('p', { class: 'soft' }, note),
      ['off', 'on', 'demo'].includes(state) ? h('button', { type: 'button', class: `btn${state === 'on' ? ' alt' : ' red'}`, onclick: act(async () => {
        if (state === 'demo') { toast('Yayındaki sürümde telefonun izin penceresi açılır.'); done?.(); return; }
        await (state === 'on' ? push.disable() : push.enable()); pages.clear(); await draw(); if (state === 'off') { toast('Bildirimler açıldı.'); done?.(); }
      }) }, state === 'on' ? 'Bildirimleri kapat' : 'Bildirimleri aç') : '');
  };
  await draw();
  return box;
}

// ---- İlk açılış ----
async function hello() {
  const [people, state] = await Promise.all([api('GET', '/suggestions'), push.state()]);
  const root = h('div', { class: 'onboard' });
  let now = 0; let photo = null;
  const finish = (url) => { const to = url === '/' && later ? later : url; later = null; pages.clear(); go(to, true); };
  const next = () => { now++; draw(); };
  const secret = typed; typed = null;
  const steps = [
    me.needsEmail && (() => [h('h1', {}, 'E-postanı bağla'), h('p', {}, 'Paylaşım ve yorum yapabilmek ve şifreni unutursan hesabına dönebilmek için gerekir. Kimse görmez.'), mailForm(secret, next), h('p', { class: 'soft small center' }, 'Geçersen daha sonra Ayarlar’dan bağlayabilirsin.')]),
    () => {
      const pic = h('label', { class: 'portrait' }, photo ? avatar({ avatar: photo }) : me.avatar ? avatar(me) : h('span', { class: 'blank' }, icon('camera')), h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Profil fotoğrafı seç', onchange: async (e) => {
        if (!e.target.files[0]) return;
        try { photo = await fileToJpeg(e.target.files[0], 1, 480); pic.firstChild.replaceWith(avatar({ avatar: photo })); } catch (err) { toast(err.message); }
      } }));
      return [h('h1', {}, `Hoş geldin, ${me.username}`), h('p', {}, 'Arkadaşların seni tanısın: bir fotoğraf ve adını ekle.'), form({ class: 'stack' }, [pic,
        h('label', { class: 'field' }, 'Adın', h('input', { name: 'name', maxlength: 40, autocomplete: 'name', value: me.name }))], 'Devam', async (f) => {
        const name = f.get('name').trim();
        if (name || photo) me = await api('PATCH', '/me', { name, ...(photo && { avatar: photo }) });
        photo = null; next();
      })];
    },
    () => [h('h1', {}, 'Kimleri takip edeceksin?'), h('p', {}, people.length ? 'Takip ettiklerinin damgaları akışına düşer.' : 'Henüz önerebileceğimiz kimse yok. Arkadaşını davet et, otomatik takipleşin.'),
      h('ul', { class: 'list' }, people.slice(0, 6).map(userRow)), h('div', { class: 'stack' }, h('button', { class: 'btn', onclick: next }, 'Devam'), h('button', { class: 'btn alt', onclick: inviteSheet }, 'Arkadaşını davet et'))],
    ['off', 'install', 'demo'].includes(state) && (async () => [h('h1', {}, 'Haberin olsun'), await pushControl(next), h('button', { class: 'btn alt', onclick: next }, 'Şimdi değil')]),
    () => [h('div', { class: 'told' }, postmark({ name: 'İlk damgan', city: me.username }, Date.now())), h('h1', {}, 'Sıra ilk damganda'), h('p', {}, 'Bulunduğun yerin fotoğrafını çek. Mekan, tarih ve saat kendiliğinden eklenir.'),
      h('div', { class: 'stack' }, h('button', { class: 'btn red', onclick: () => finish('/cek') }, 'Fotoğraf çek'), h('button', { class: 'btn alt', onclick: () => finish('/') }, 'Önce etrafa bakayım'))],
  ].filter(Boolean);
  const draw = async () => {
    const body = h('section', { class: 'stack' }, await steps[now]());
    root.replaceChildren(h('header', { class: 'row' }, now ? iconBtn('back', 'Geri', () => { now--; draw(); }) : h('span', { class: 'iconbtn' }), h('div', { class: 'dots grow', role: 'img', 'aria-label': `Adım ${now + 1}, toplam ${steps.length}` }, steps.map((_, i) => h('i', { class: i <= now ? 'on' : null }))),
      h('button', { class: 'link skip', onclick: () => finish('/') }, 'Geç')), body);
    scrollTo(0, 0);
  };
  await draw();
  return root;
}

// ---- Sayfalar ----
let later = null;      // giriş yapınca dönülecek sayfa
let loginFirst = null; // hangi form açılsın
let typed = null;      // hesap açarken yazılan şifre; e-posta bağlama adımında yeniden sorulmasın diye bir kez kullanılır
function entered(user) {
  me = user; pages.clear(); ties.clear(); remember(me); sendWaiting();
  try { sessionStorage.removeItem('davet'); localStorage.setItem('hesap-var', '1'); } catch { /* sorun değil */ }
}
function comeBack() { const to = later; later = null; if (to) go(to, true); else route(); }
/** Şifre alanı; göz düğmesi yazılanı gösterir. */
function passwordInput(props) {
  const input = h('input', { type: 'password', required: true, ...props });
  const eye = h('button', { type: 'button', class: 'eye', 'aria-label': 'Şifreyi göster', 'aria-pressed': 'false', onclick: () => {
    const on = input.type === 'password';
    input.type = on ? 'text' : 'password'; eye.setAttribute('aria-pressed', on);
  } }, icon('eye'));
  return h('span', { class: 'secret' }, input, eye);
}
function welcome() {
  const host = demo ? null : invitedBy();
  let login = loginFirst ?? (!demo && !host && stored('hesap-var') === '1');
  loginFirst = null;
  if (/^\/((d|m|u|rota|ayarlar)\/|harita|bildirimler|yonetim)/.test(here())) later = here();
  const root = h('div', { class: 'welcome' });
  const note = h('p', { class: 'invited', hidden: true });
  if (host) {
    api('GET', `/invite/${host}`).then((u) => { note.textContent = `${u.name || `@${u.username}`} seni davet etti. Hesap açınca birbirinizi takip edeceksiniz.`; note.hidden = login; }).catch(() => {});
  }
  const field = (label, props, hint) => h('label', { class: 'field' }, label, props.type === 'password' ? passwordInput(props) : h('input', props), hint && h('span', { class: 'hint' }, hint));
  const draw = () => root.replaceChildren(
    h('div', { class: 'hero' }, h('div', { class: 'spread', 'aria-hidden': 'true' }, [['Abant Gölü', 'Bolu'], ['Topkapı Sarayı', 'İstanbul'], ['Süleymaniye Camii', 'İstanbul'], ['Kız Kulesi', 'İstanbul'], ['Truva', 'Çanakkale']].map(([name, city]) => postmark({ name, city }, Date.now()))),
      h('h1', { class: 'logo' }, 'damga'), h('p', {}, 'Gittiğin yeri çek, damganı bas, arkadaşların nerede olduğunu görsün.')), note,
    demo ? '' : h('div', { class: 'segments' }, [['Hesap aç', false], ['Giriş yap', true]].map(([label, on]) => h('button', { type: 'button', 'aria-pressed': String(login === on), onclick: () => { login = on; draw(); note.hidden = login || !note.textContent; } }, label))),
    form({ class: 'stack' }, [
      field('Kullanıcı adı', { name: 'username', required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 20 }),
      !demo && field('Şifre', { name: 'password', type: 'password', required: true, minlength: login ? null : 8, autocomplete: login ? 'current-password' : 'new-password' }, !login && 'En az 8 karakter'),
      !demo && !login && h('label', { class: 'agree' }, h('input', { type: 'checkbox', name: 'terms', required: true }), h('span', {}, legalLink('kosullar', 'Kullanım koşullarını'), ' kabul ediyorum, ', legalLink('kvkk', 'aydınlatma metnini'), ' okudum.')),
    ], login ? 'Giriş yap' : demo ? 'Başla' : 'Hesap aç', async (f) => {
      entered(await api('POST', login ? '/login' : '/register', { ...Object.fromEntries(f), ...(!login && { terms: true }), ...(!login && host && { invitedBy: host }) }));
      if (demo && me.official) go('/yonetim', true); else if (!login && !me.returning) { typed = f.get('password'); go('/hosgeldin', true); } else comeBack();
    }),
    demo ? h('p', { class: 'soft tiny center' }, 'Deneme sürümü: şifre yok, çektiklerin yalnızca bu tarayıcıda kalır. Hazır gelen hesaplar ve paylaşımlar örnektir. Yönetim panelini görmek için kullanıcı adına damga yaz. ', legalLink('kosullar', 'Koşullar'), ' ', legalLink('kvkk', 'KVKK'), ' ', h('a', { class: 'plainlink', href: '/sifre' }, 'Şifremi unuttum'))
      : login ? h('a', { class: 'link', href: '/sifre' }, 'Şifremi unuttum') : h('span'));
  draw();
  return root;
}

/** 1'i, 2'si, 3'ü… */
function ofThem(n) {
  const last = { 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u' };
  const tens = { 1: 'u', 2: 'si', 3: 'u', 4: 'ı', 5: 'si', 6: 'ı', 7: 'i', 8: 'i' };
  return `${n}’${n === 0 ? 'ı' : n % 10 ? last[n % 10] : tens[n / 10]}`;
}
/** Hazır metinler Vikipedi'den kısaltılmıştır; lisansı gereği kaynağı gösterilir. */
const tellStory = ({ story: text, source }) => [h('p', {}, text), source && h('p', { class: 'soft tiny credit' }, h('a', { href: source, target: '_blank', rel: 'noopener' }, 'Vikipedi'), '’den kısaltıldı, ',
  h('a', { href: 'https://creativecommons.org/licenses/by-sa/4.0/deed.tr', target: '_blank', rel: 'noopener' }, 'CC BY-SA 4.0'))];
const chipmark = (p) => { const { glyph, tint } = markOf(p); return h('span', { class: `chipmark tint-${tint}` }, h('svg', { class: 'i', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: GLYPHS[glyph] }))); };
const target = (p) => (p.lat != null ? `${p.lat},${p.lng}` : [p.name, p.district, p.city].filter(Boolean).join(', '));
const wayButton = (p, cls = '') => h('a', { class: `btn alt small ${cls}`, target: '_blank', rel: 'noopener', href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target(p))}` }, icon('way'), 'Yol tarifi');
/** Gidilecek yerin hikâyesi, sayfası ve yol tarifi. */
const spotCard = (l) => h('section', { class: 'spot' }, h('p', { class: 'soft small' }, where(l)), l.story && tellStory(l),
  h('div', { class: 'row' }, h('a', { class: 'btn small grow', href: `/m/${l.key}` }, 'Mekan sayfası'), wayButton(l, 'grow')));
/** Türkiye haritasında numaralı noktalar. Rotanın durakları birbirine yakınsa yakın görünüm çizilir. */
function pinMap(spots, { path = false } = {}) {
  const pins = spots.filter((p) => p.lat != null && !p.country).map((p) => ({ ...p, at: pinOf(p) }));
  const span = (i) => Math.max(...pins.map((p) => p.at[i])) - Math.min(...pins.map((p) => p.at[i]));
  if (!pins.length || (path && pins.length < 2)) return null;
  if (path && Math.max(span(0), span(1)) < 60) return closeMap(pins);
  return h('div', { class: 'card pinmap' }, h('svg', { viewBox, role: 'img', 'aria-label': `Haritada ${pins.length} yer` }, provinces.map(([, d]) => h('path', { d })),
    path && h('path', { class: 'trail', d: `M${pins.map((p) => p.at.map((n) => n.toFixed(1)).join(' ')).join('L')}` }),
    pins.map((p, i) => h('g', { class: p.visited ? 'on' : null, transform: `translate(${p.at[0].toFixed(1)} ${p.at[1].toFixed(1)})` }, h('circle', { r: path ? 17 : 11 }), path && h('text', { y: 7, 'text-anchor': 'middle' }, i + 1)))));
}
/** Durakları birbirine yakın rota: yollar çizilmez, durakların birbirine göre yeri ve adı görünür. */
function closeMap(pins) {
  const [w, hh, edge, r] = [1000, 640, 90, 30];
  const [x0, x1, y0, y1] = [0, 1].flatMap((i) => [Math.min(...pins.map((p) => p.at[i])), Math.max(...pins.map((p) => p.at[i]))]);
  const k = Math.min((w - 2 * edge) / (x1 - x0 || 1e-6), (hh - 2 * edge) / (y1 - y0 || 1e-6));
  const dots = pins.map((p) => [w / 2 + (p.at[0] - (x0 + x1) / 2) * k, hh / 2 + (p.at[1] - (y0 + y1) / 2) * k]);
  // Üst üste binen duraklar hafifçe ayrılır.
  for (let turn = 0; turn < 60; turn++) for (let i = 0; i < dots.length; i++) for (let j = 0; j < i; j++) {
    const [dx, dy] = [dots[i][0] - dots[j][0] || 0.1, dots[i][1] - dots[j][1]]; const gap = Math.hypot(dx, dy);
    if (gap < 2 * r + 12) { const push = (2 * r + 12 - gap) / 2 / gap; dots[i][0] += dx * push; dots[i][1] += dy * push; dots[j][0] -= dx * push; dots[j][1] -= dy * push; }
  }
  const taken = dots.map(([x, y]) => [x - r, y - r, x + r, y + r]);
  const free = (b) => b[0] > 12 && b[2] < w - 12 && b[1] > 8 && b[3] < hh - 8 && taken.every((t) => b[2] < t[0] || b[0] > t[2] || b[3] < t[1] || b[1] > t[3]);
  const names = pins.map((p, i) => {
    const [x, y] = dots[i]; const long = p.name.length * 17; const gap = r + 12;
    const spots = [[x + gap, y - 18, 'start'], [x - gap - long, y - 18, 'end'], [x - long / 2, y + r + 6, 'middle'], [x - long / 2, y - r - 42, 'middle']];
    const spot = spots.find(([a, b]) => free([a, b, a + long, b + 36]));
    if (!spot) return null;
    const [a, b, side] = spot; taken.push([a, b, a + long, b + 36]);
    return h('text', { class: 'pinname', x: side === 'start' ? a : side === 'end' ? a + long : x, y: b + 28, 'text-anchor': side }, p.name);
  });
  return h('div', { class: 'card pinmap near' }, h('svg', { viewBox: `0 0 ${w} ${hh}`, role: 'img', 'aria-label': `Rotanın ${pins.length} durağının birbirine göre yeri` },
    h('path', { class: 'trail', d: `M${dots.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}` }), names,
    pins.map((p, i) => h('g', { class: p.visited ? 'on' : null, transform: `translate(${dots[i].map((n) => n.toFixed(1)).join(' ')})` }, h('circle', { r }), h('text', { y: 11, 'text-anchor': 'middle' }, i + 1)))));
}
function wishButton(p) {
  const btn = h('button', { class: 'btn alt small grow', onclick: act(async () => {
    await api(p.wished ? 'DELETE' : 'PUT', '/wishes', { key: p.key });
    p.wished = !p.wished; pages.clear(); draw();
    if (p.wished) toast('Gidilecekler listene eklendi. Profilindeki Kayıtlı sekmesinde.'); else toast('Gidilecekler listenden çıkarıldı.', async () => { await api('PUT', '/wishes', { key: p.key }); p.wished = true; pages.clear(); draw(); });
  }) });
  const draw = () => { btn.setAttribute('aria-pressed', p.wished); btn.classList.toggle('chosen', p.wished); btn.replaceChildren(icon('flag'), p.wished ? 'Listemde' : 'Gideceğim'); };
  draw();
  return btn;
}
const placeRow = (p) => h('li', {}, h('a', { class: 'row', href: `/m/${p.id ?? p.key}` }, p.cover ? h('img', { class: 'avatar square', src: p.cover, alt: '', loading: 'lazy' }) : chipmark(p),
  h('span', { class: 'grow' }, h('b', { class: 'line' }, p.name), h('span', { class: 'soft line' }, p.kind === 'area' ? 'Bölge' : where(p))), p.posts > 0 ? h('span', { class: 'soft small' }, `${num(p.posts)} damga`) : p.away != null && h('span', { class: 'soft small' }, far(p.away))));
const far = (m) => (m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${new Intl.NumberFormat('tr', { maximumFractionDigits: m < 9950 ? 1 : 0 }).format(m / 1000)} km`);
// ---- Rotalar ----
/** Tamamlanan rotanın çift halkalı, tırtıklı mührü. */
function tourmark(t) {
  const mark = postmark({ name: t.name, city: 'Tamamlandı', kind: 'tour' }, t.doneAt, t.tz);
  mark.classList.add('tour');
  return mark;
}
const TOUR_GLYPH = { bogaz: 'kopru', tarihi_yarimada: 'cami', karadeniz: 'dag', unesco: 'sutun', kapadokya: 'kale', guneydogu: 'saray', antik_kentler: 'sutun', goller: 'su' };
const tourCards = (list) => h('ul', { class: 'tours' }, list.map((t) => h('li', {}, h('a', { href: `/rota/${t.slug}` }, h('svg', { class: 'ghost', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: GLYPHS[TOUR_GLYPH[t.slug] ?? 'yildiz'] })), h('b', {}, t.name), h('span', {}, t.blurb),
  h('span', { class: 'count' }, t.doneAt ? 'Tamamlandı' : `${t.done}/${t.total}`), h('span', { class: 'bar' }, h('span', { style: `width:${(t.done / t.total) * 100}%` }))))));
async function tourPage(slug) {
  const t = await api('GET', `/routes/${slug}`);
  const stops = t.stops.map((s) => ({ ...s, visited: !!s.at }));
  const [end, mid] = [stops.at(-1), stops.slice(0, -1)];
  const all = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target(end))}&waypoints=${encodeURIComponent(mid.slice(-9).map(target).join('|'))}`;
  const head = h('h2', { class: 'big' }, t.name);
  return h('div', {}, titled(topbar('Rota'), head, t.name), h('div', { class: 'pad stack' }, h('div', {}, head, h('p', { class: 'soft' }, t.blurb)),
    t.doneAt ? h('div', { class: 'told' }, tourmark(t), h('p', { class: 'center' }, 'Bu mühür artık pasaportunda.'))
      : h('div', { class: 'tally' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, `${t.done}/${t.total} durak`), h('span', { class: 'soft small' }, 'Bitirene özel mühür')), h('span', { class: 'bar' }, h('span', { style: `width:${(t.done / t.total) * 100}%` })))),
  pinMap(stops, { path: true }),
  h('div', { class: 'pad stack' }, h('ol', { class: 'stops' }, stops.map((s) => h('li', { class: s.at ? 'on' : null }, h('button', { onclick: () => sheet(s.name, () => spotCard(s)) },
    h('span', { class: 'grow' }, h('b', {}, s.name), h('span', { class: 'soft small' }, s.at ? `${where(s)}. ${fmt(s.at, s.tz, { day: 'numeric', month: 'long', year: 'numeric' })}` : where(s))), chipmark(s))))),
  h('a', { class: 'btn alt', href: all, target: '_blank', rel: 'noopener' }, icon('way'), 'Rotanın yol tarifi')));
}

// ---- Davet ----
const inviteSheet = () => sheet('Arkadaşını davet et', (close) => {
  const url = `${demo ? 'https://damga.ornek' : location.origin}/davet/${me.username}`;
  return h('div', { class: 'stack' }, h('p', { class: 'soft' }, 'Bu bağlantıyla hesap açan arkadaşınla otomatik olarak takipleşirsiniz.'), h('p', { class: 'invite' }, url),
    demo ? [h('p', { class: 'small soft' }, 'Bu örnek bir bağlantı, yayındaki sürümde çalışır.'), h('button', { class: 'btn red', onclick: act(async () => { await api('POST', '/demo-invite'); close(); pages.clear(); toast('Örnek arkadaşın katıldı. Bildirimlerine bak.'); pollDot(); }) }, 'Arkadaşım katılmış gibi göster')]
      : h('button', { class: 'btn red', onclick: act(() => shareLink('Damga’ya katıl', url)) }, 'Bağlantıyı gönder'));
});
async function shareLink(title, url) {
  try {
    if (navigator.share) await navigator.share({ title, url });
    else { await navigator.clipboard.writeText(url); toast('Bağlantı kopyalandı.'); }
  } catch (e) { if (e.name !== 'AbortError') toast('Paylaşılamadı.'); }
}
/** Davet eden, kişi hesap açana kadar hatırlanır. */
function invitedBy() {
  const name = /^\/davet\/([a-z0-9_.]+)$/.exec(here())?.[1];
  try { if (name) sessionStorage.setItem('davet', name); return name ?? sessionStorage.getItem('davet'); } catch { return name; }
}

// ---- Basılacak pasaport ----
async function posterPage(y) {
  const r = await api('GET', `/recap/${y}`);
  const n = r.places.length;
  // [sütun, en çok mühür]: haritayla alt bilgi arasına sığan en büyük mühür boyu
  const [cols, max] = [[3, 3], [4, 8], [5, 15], [7, 28], [10, 60]].find(([, m], i) => n <= m || i === 4);
  const poster = h('div', { class: 'poster', style: `--cols:${cols}` },
    h('header', {}, h('b', {}, String(r.year)), h('div', {}, h('strong', {}, me.name || `@${me.username}`), h('span', {}, 'gezi pasaportu'))),
    turkeyMap(r), h('p', { class: 'facts' }, h('b', {}, num(n)), ' mekan  ', h('b', {}, num(r.provinces.length)), ' il  ', h('b', {}, num(r.posts)), ' damga'),
    h('div', { class: 'stamps' }, r.places.slice(0, max).map((p) => postmark(p, p.firstAt, p.tz))),
    h('footer', {}, h('span', {}, n > max ? `ve ${num(n - max)} mekan daha` : ''), h('span', { class: 'logo' }, 'damga')));
  poster.inert = true;
  return h('div', {}, topbar('Basılacak pasaport'), h('div', { class: 'pad stack noprint' },
    h('p', { class: 'soft' }, 'A4 boyutunda hazırlandı. PDF olarak kaydedip fotoğrafçıda ya da matbaada bastırabilirsin; çizimler bozulmadan büyür.'),
    h('button', { class: 'btn red', onclick: () => (demo ? toast('Yazdırma yayındaki sürümde çalışır.') : print()) }, 'Yazdır ya da PDF kaydet')), h('div', { class: 'sheetwrap' }, poster));
}

const beenTo = (u) => { const seen = new Set(u.provinces.map(fold)); return new Set(provinces.map(([n]) => n).filter((n) => seen.has(fold(n)))); };
/** `onpick` verilirse illere dokunulabilir. İller düğme ya da odaklanabilir öğe değildir: iOS onların
 *  çevresine dikdörtgen çerçeve çizer. Klavye ve ekran okuyucu için haritanın altındaki il listesi vardır. */
function turkeyMap(u, onpick) {
  const been = beenTo(u);
  // Gezilen iller sona çizilir, böylece kenarlıkları komşularının altında kalmaz.
  const shapes = [...provinces].sort((a, b) => been.has(a[0]) - been.has(b[0])).map(([name, d]) => h('path', { d, class: been.has(name) ? 'on' : null, 'data-il': name }));
  return h('section', { class: `map pad${onpick ? ' live' : ''}` }, h('p', {}, '81 ilin ', h('b', {}, ofThem(been.size))),
    h('svg', { viewBox, role: 'img', 'aria-label': `Türkiye haritası, ${been.size} il gezildi`, onclick: onpick && ((e) => { const { il } = e.target.dataset; if (il) onpick(il); }) }, shapes));
}
/** Haritada seçilen il parlar; damgaların ve gidilecek yerler haritanın altında listelenir. */
function liveMap(u, mine) {
  const been = beenTo(u);
  const list = h('select', { 'aria-label': 'İl seç', onchange: () => pick(list.value) }, h('option', { value: '', disabled: true, selected: true }, 'Haritada bir ile dokun ya da seç'),
    provinces.map(([n]) => n).sort((a, b) => a.localeCompare(b, 'tr')).map((n) => h('option', { value: n }, been.has(n) ? `${n} ✓` : n)));
  const info = h('div', { class: 'stack', 'aria-live': 'polite' });
  const panel = h('div', { class: 'il' }, list, info);
  let turn = 0;
  const pick = async (name) => {
    const n = ++turn;
    list.value = name;
    const svg = map.querySelector('svg');
    svg.querySelector('.pick')?.remove();
    const path = svg.querySelector(`[data-il="${name}"]`);
    svg.append(h('path', { class: `pick${path.classList.contains('on') ? ' on' : ''}`, d: path.getAttribute('d'), 'aria-hidden': 'true' }));
    let found = { total: 0, places: [] }; let own = [];
    try { [found, { places: own }] = await Promise.all([api('GET', `/landmarks?city=${encodeURIComponent(name)}`), been.has(name) ? api('GET', `/users/${u.username}/places?city=${encodeURIComponent(name)}`) : { places: [] }]); } catch (e) { toast(e.message); }
    if (n !== turn) return;
    const names = new Set(own.map((p) => fold(p.name)));
    const rest = found.places.filter((p) => !names.has(fold(p.name)));
    info.replaceChildren(h('div', { class: 'row' }, h('h2', { class: 'grow big' }, name), h('span', { class: 'soft small' }, own.length ? `${num(own.length)} mekan gezildi` : 'Henüz damga yok')),
      own.length ? h('ul', { class: 'ilmarks' }, own.map((p) => h('li', {}, h('a', { href: `/m/${p.id}`, 'aria-label': p.name }, postmark(p, p.firstAt, p.tz, p.hideTime))))) : '',
      rest.length ? h('h3', {}, mine ? 'Sırada ne var?' : 'Gidilecek yerler') : '',
      h('ul', { class: 'togo' }, rest.map((p) => h('li', {}, h('button', { onclick: () => sheet(p.name, () => spotCard(p)) }, chipmark(p), h('b', {}, p.name), p.district && h('span', { class: 'soft tiny' }, p.district))))),
      found.total > found.places.length ? h('p', { class: 'soft small' }, `Bu ilde ${num(found.total)} bilinen yerin kendi damgası var.`) : '');
  };
  const map = turkeyMap(u, pick);
  return { map, panel };
}
const today = () => new Date().toLocaleDateString('en-CA');
/** Şeritteki anı kartları; kapatılınca o gün bir daha çıkmaz. */
async function memories() {
  try { if (localStorage.getItem('ani-kapali') === `${me.username} ${today()}`) return []; } catch { /* depolama kapalı: kart gösterilir */ }
  const list = await api('GET', `/memories?tz=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`);
  const cards = list.map(({ years, post }) => tile({ class: 'memories' }, { href: `/d/${post.id}` }, post.thumb, null, `${years === 1 ? 'Bir' : years} yıl önce bugün`, post.place.name));
  cards[0]?.append(iconBtn('close', 'Bugünlük kapat', () => {
    cards.forEach((c) => c.remove()); cards.length = 0; pages.clear();
    try { localStorage.setItem('ani-kapali', `${me.username} ${today()}`); } catch { /* yalnızca bu seferlik kapanır */ }
  }));
  return cards;
}
/** 2026'da, 2027'de, 2025'te… */
function inYear(y) {
  const last = { 1: 'de', 2: 'de', 3: 'te', 4: 'te', 5: 'te', 6: 'da', 7: 'de', 8: 'de', 9: 'da' };
  const tens = { 0: 'de', 1: 'da', 2: 'de', 3: 'da', 4: 'ta', 5: 'de', 6: 'ta', 7: 'te', 8: 'de', 9: 'da' };
  return `${y}’${last[y % 10] ?? tens[Math.floor(y / 10) % 10]}`;
}
/** Aralığın ikinci yarısında bu yılın, ocağın ilk yarısında geçen yılın özeti öne çıkar. */
function recapSeason(d = new Date()) {
  if (d.getMonth() === 11 && d.getDate() >= 15) return d.getFullYear();
  if (d.getMonth() === 0 && d.getDate() <= 15) return d.getFullYear() - 1;
  return null;
}
async function recapBanner() {
  const year = recapSeason();
  if (!year || !(await api('GET', '/recap')).includes(year)) return [];
  return [h('li', { class: 'yearcard' }, h('a', { class: 'tilecard', href: `/ozet/${year}` }, h('span', { class: 'year', 'aria-hidden': 'true' }, String(year)), h('span', { class: 'cap' }, h('b', {}, `${year} özetin`), 'Aç ve gör')))];
}

async function recapPage(y) {
  const r = await api('GET', `/recap/${y}`);
  const month = (i, style = 'long') => fmt(Date.UTC(2024, i, 15), 'UTC', { month: style });
  const top = Math.max(...r.months);
  const busiest = r.months.indexOf(top);
  const active = r.months.filter(Boolean).length;
  const tie = r.months.filter((n) => n === top).length > 1; // öne çıkan tek bir ay yok
  const abroad = !r.provinces.some((c) => provinces.some(([n]) => fold(n) === fold(c)));
  const slides = [
    h('section', { class: 'c1' }, h('p', { class: 'year' }, String(r.year)), h('h2', {}, `${inYear(r.year)} ${num(r.places.length)} mekan, ${num(r.provinces.length)} il gezdin.`),
      h('p', {}, `${num(r.posts)} damga bastın${r.likes ? `, ${num(r.likes)} beğeni topladın` : ''}.`)),
    !abroad && h('section', { class: 'c2' }, h('h2', {}, r.newProvinces.length ? `${r.newProvinces.length === 1 ? 'Bir ile' : `${r.newProvinces.length} ile`} ilk kez gittin` : 'Bildiğin yerlere döndün'),
      r.newProvinces.length > 0 && h('p', {}, r.newProvinces.slice(0, 12).join(', ') + (r.newProvinces.length > 12 ? ' ve dahası' : '')), turkeyMap(r)),
    h('section', { class: 'c3' }, h('h2', {}, tie ? `12 ayın ${ofThem(active)} gezerek geçti` : `En çok ${month(busiest)} ayında gezdin`), h('p', {}, tie ? 'Aylara eşit dağıtmışsın.' : `O ay ${num(top)} damga bastın.`),
      h('ol', { class: 'months' }, r.months.map((n, i) => h('li', { class: n === top ? 'on' : null, 'aria-label': `${month(i)}: ${n} damga` },
        h('span', {}, n ? String(n) : ''), h('i', { style: `height:${(n / top) * 100}%` }), month(i, 'narrow'))))),
    h('section', { class: 'c4' }, h('img', { src: r.best.photo, alt: '' }), h('div', {}, h('h2', {}, r.best.likes ? 'En çok beğenilen karen' : 'Yılın bir karesi'),
      h('p', {}, r.best.place.name + (r.best.likes ? `, ${num(r.best.likes)} beğeni` : '')), h('a', { class: 'btn', href: `/d/${r.best.id}` }, 'Damgayı aç'))),
    h('section', { class: 'c1' }, h('h2', {}, r.favorite.posts > 1 ? `En sık ${r.favorite.name} için döndün` : 'Pasaportuna eklenenler'),
      h('div', { class: 'passport' }, r.places.slice(-9).reverse().map((p) => h('span', {}, postmark(p, p.firstAt, p.tz)))), r.places.length > 9 && h('p', {}, `ve ${num(r.places.length - 9)} mekan daha`), h('a', { class: 'btn', href: `/pasaport/${r.year}`, style: 'align-self:start' }, 'Bastırmak için aç')),
  ].filter(Boolean);
  const strip = h('div', { class: 'slides', tabindex: 0, 'aria-label': `${r.year} özeti` }, slides);
  const dots = slides.map(() => h('i'));
  let now = 0;
  const show = (i) => strip.scrollTo({ left: i * strip.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const prev = h('button', { class: 'btn', onclick: () => show(now - 1) }, 'Geri');
  const next = h('button', { class: 'btn', onclick: () => (now === slides.length - 1 ? goBack() : show(now + 1)) });
  const mark = () => {
    now = strip.clientWidth ? Math.round(strip.scrollLeft / strip.clientWidth) : 0;
    dots.forEach((d, i) => d.classList.toggle('on', i <= now));
    slides.forEach((s, i) => { s.inert = i !== now; });
    prev.style.visibility = now ? '' : 'hidden';
    next.textContent = now === slides.length - 1 ? 'Bitir' : 'Devam';
  };
  strip.addEventListener('scroll', mark, { passive: true });
  mark();
  return h('div', { class: 'recap' }, h('header', {}, h('div', { class: 'dots', 'aria-hidden': 'true' }, dots), iconBtn('close', 'Kapat', goBack)), strip, h('footer', {}, prev, next));
}
const story = (place) => h('section', { class: 'story' }, h('h2', {}, 'Mekanın hikâyesi'), tellStory(place));

async function suggestions(title, skip = []) {
  const us = (await api('GET', '/suggestions')).filter((u) => !skip.includes(u.username));
  return us.length ? h('section', {}, h('h2', { class: 'pad' }, title), h('ul', { class: 'cards' }, us.map((u) => h('li', {},
    h('a', { href: `/u/${u.username}` }, avatar(u, 'mid'), h('b', { class: 'line' }, u.username, tick(u)), h('span', { class: 'soft line' }, u.name || 'Damga’da')), followButton(u))))) : '';
}

// ---- Bu hafta: herkesin son damgaları, tam ekran ----
const seenIds = () => { try { return JSON.parse(stored('gorulen') || '{}'); } catch { return {}; } };
/** Ana sayfanın üst şeridindeki fotoğraflı kart */
const tile = (props, to, photo, face, title, sub) => h('li', props, h(to.href ? 'a' : 'button', { class: 'tilecard', ...to }, h('img', { src: photo, alt: '' }), face, h('span', { class: 'cap' }, h('b', {}, title), h('span', { class: 'line' }, sub))));
async function thisWeek(before, after) {
  const people = await api('GET', '/week').catch(() => []);
  const list = h('ul', { class: 'week', 'aria-label': 'Bu haftanın damgaları' });
  const draw = () => {
    const seen = seenIds();
    const own = people.some((p) => p.user.username === me.username);
    list.replaceChildren(...(own ? [] : [h('li', { class: 'add' }, h('a', { class: 'tilecard', href: '/cek' }, h('span', { class: 'round' }, icon('camera')), h('span', { class: 'cap' }, h('b', {}, 'Damga bas'), 'Neredesin?')))]), ...before,
      ...people.map((p, i) => { const last = p.posts.at(-1); return tile({ class: seen[p.user.username] >= last.id ? 'seen' : null }, { 'aria-label': `${p.user.username}, bu hafta ${p.posts.length} damga`, onclick: () => watch(people, i, draw) },
        last.thumb, avatar(p.user, 'mini'), last.place.name, p.user.username === me.username ? 'Sen' : p.user.username); }), ...after);
  };
  draw();
  return list;
}
function watch(people, person, onclose) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let shot = 0;
  const d = h('dialog', { class: 'viewer', 'aria-label': 'Bu haftanın damgaları', onclose: () => { d.remove(); onclose(); } });
  const move = (step) => {
    shot += step;
    if (shot < 0) { if (person) { person--; shot = people[person].posts.length - 1; } else shot = 0; }
    if (shot >= people[person].posts.length) { person++; shot = 0; if (person === people.length) { d.close(); return; } }
    draw();
  };
  const draw = () => {
    const { user, posts } = people[person];
    const post = posts[shot];
    const seen = seenIds();
    if (!(seen[user.username] >= post.id)) store('gorulen', JSON.stringify({ ...seen, [user.username]: post.id }));
    const like = h('button', { class: `pill${post.liked ? ' liked' : ''}`, 'aria-label': 'Beğen', 'aria-pressed': post.liked, onclick: act(async () => {
      const r = await api(post.liked ? 'DELETE' : 'PUT', `/posts/${post.id}/like`);
      post.liked = !post.liked; post.likes = r.likes; pages.clear();
      like.classList.toggle('liked', post.liked); like.setAttribute('aria-pressed', post.liked); like.lastChild.replaceWith(num(post.likes));
    }) }, icon('heart'), num(post.likes));
    d.replaceChildren(h('img', { class: 'full', src: post.photo, alt: `${post.place.name}, @${user.username} çekti` }), postmark(post.place, post.takenAt, post.tz, post.hideTime),
      h('button', { class: 'zone', 'aria-label': 'Önceki', onclick: () => move(-1) }), h('button', { class: 'zone right', 'aria-label': 'Sonraki', onclick: () => move(1) }),
      h('header', {}, h('div', { class: 'dots', 'aria-hidden': 'true' }, posts.map((_, i) => h('i', { class: i < shot || (calm && i === shot) ? 'on' : i === shot ? 'now' : null, onanimationend: () => move(1) }))),
        h('div', { class: 'row' }, h('a', { class: 'row grow', href: `/u/${user.username}` }, avatar(user), h('span', {}, h('b', {}, user.username), ` ${post.hideTime ? '' : ago(post.takenAt)}`)), iconBtn('close', 'Kapat', () => d.close()))),
      h('footer', {}, h('b', {}, post.place.name), post.note && h('p', { class: 'note' }, post.note), h('div', { class: 'row' }, like, h('a', { class: 'pill', href: `/d/${post.id}` }, icon('chat'), 'Yorum yaz'))));
  };
  draw();
  document.body.append(d);
  d.showModal();
}

/** Uygulamada hiç damga yokken ana sayfa: gidilecek yakın yerler ve rotalar */
function firstSteps() {
  const tours = h('div'); api('GET', '/routes').then((list) => tours.append(h('h2', { class: 'pad' }, 'Rotalar'), tourCards(list))).catch(() => {});
  return h('div', { class: 'first-steps' }, h('div', { class: 'pad' }, h('h2', { class: 'big' }, 'İlk damgayı sen bas'), h('p', { class: 'soft' }, 'Bir yere git, kamerayla fotoğrafını çek. Nereden başlayacağını seçemediysen:')), nearCard(), tours);
}
function nearCard() {
  const box = h('div', { class: 'stack' });
  const look = act(async () => {
    let point;
    try { point = await locate(); } catch (e) { box.replaceChildren(...noSpot(e), start); return; }
    const ps = nearest((await loadAtlas()).map(([key, name, district, city, country, lat, lng, mark]) => ({ key, name, district, city, country, lat, lng, mark })), point).slice(0, 5);
    box.replaceChildren(ps.length ? h('ul', { class: 'list card rows' }, ps.map(placeRow)) : h('p', { class: 'soft' }, 'Yakınında listemizde bir yer yok.'), h('a', { class: 'btn alt', href: '/harita/yakin' }, icon('map'), 'Haritada gör'));
  });
  const start = h('button', { class: 'btn alt', onclick: look }, icon('near'), 'Yakınımdaki yerleri göster');
  box.append(h('p', { class: 'soft small' }, 'Konumun yalnızca telefonunda kullanılır, bize gönderilmez.'), start);
  return h('section', { class: 'pad stack tight nearcard' }, h('h2', {}, 'Yakınındaki yerler'), box);
}

async function feed() {
  let blank = false; // uygulamada henüz hiç damga yok
  const following = () => postList({ feed: 'following' }, (p) => postCard(p), 'feed', () => h('div', {}, emptyBox('Akışın boş', 'Takip ettiklerinin damgaları burada görünür.', inviteButton(), 'people'), sug));
  const sug = await suggestions('Tanıyabileceğin gezginler');
  const all = () => postList({}, (p) => postCard(p), 'feed', () => { blank = true; return firstSteps(); });
  // Üst şerit yüklenemezse akış yine de açılır.
  const [mine, past, recapCard] = await Promise.all([api('GET', '/posts?feed=following'), memories().catch(() => []), recapBanner().catch(() => [])]);
  const [week, [tabbar, panel]] = await Promise.all([thisWeek(past.length ? past : recapCard, past.length ? recapCard : []),
    segments([['Takip', following], ['Herkes', all]], mine.posts.some((p) => p.user.username !== me.username) ? 0 : 1)]);
  tabbar.className = 'feedtabs';
  return h('div', {}, h('header', { class: 'topbar' }, h('h1', { class: 'logo' }, h('button', { title: 'En üste dön', onclick: () => { if (scrollY > 0) toTop(); else refresh(); } }, 'damga')), tabbar, h('span', { class: 'grow' }), iconBtn('invite', 'Arkadaşını davet et', inviteSheet)), !blank && week,
    me.suspendedUntil > Date.now() && h('p', { class: 'state pad' }, icon('ban'), h('span', { class: 'grow' }, `Hesabın ${fmt(me.suspendedUntil, undefined, { day: 'numeric', month: 'long' })} gününe kadar askıda. Paylaşım ve yorum yapamazsın.`)), me.needsEmail && h('a', { class: 'state', href: '/ayarlar/eposta' }, icon('mail'), h('span', { class: 'grow' }, 'E-postanı bağla. Paylaşım ve yorum için gerekli.'), icon('next')), await waitingBanner(), mine.posts.some((p) => p.user.username === me.username) && installHint(), panel);
}

// ---- Keşfet ve arama ----
const recentKey = () => `aramalar:${me.username}`;
const recentTerms = () => { try { return JSON.parse(stored(recentKey()) || '[]'); } catch { return []; } };
const typeGlyph = (marks) => h('svg', { class: 'i', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: GLYPHS[marks[0]] }));
async function explore() {
  const results = h('div', { class: 'found', 'aria-live': 'polite', hidden: true });
  const [places, tours, sug] = await Promise.all([api('GET', '/places'), api('GET', '/routes'), suggestions('Takip edebileceklerin')]);
  const kinds = h('ul', { class: 'kinds' }, TYPES.map(([k, label, marks]) => h('li', { class: `tint-${markOf({ mark: marks[0], name: '' }).tint}` }, h('button', { onclick: () => { setType(k); open(); } }, h('span', { class: 'round' }, typeGlyph(marks)), h('span', {}, label)))));
  const main = h('div', {}, kinds,
    places.length > 0 && h('section', {}, h('h2', { class: 'pad' }, 'Popüler yerler'), h('ul', { class: 'covers top' }, places.map((p, i) => h('li', {}, h('a', { href: `/m/${p.id}` },
      h('img', { src: p.cover, alt: '', loading: 'lazy' }), h('i', { class: 'rank', 'aria-hidden': 'true' }, i + 1), h('span', {}, h('b', {}, p.name), [p.city ?? land(p.country), `${num(p.posts)} damga`].filter(Boolean).join(', '))))))),
    h('a', { class: 'card maprow row', href: '/harita' }, h('span', { class: 'round' }, icon('map')), h('span', { class: 'grow' }, h('b', {}, 'Haritayı aç'), h('span', { class: 'soft small line' }, 'Gittiklerin ve yakınındakiler')), icon('next')),
    h('section', {}, h('h2', { class: 'pad' }, 'Rotalar'), tourCards(tours)), sug);
  let timer; let seq = 0; let type = '';
  const group = (title, rows, end) => h('section', {}, h('div', { class: 'row head' }, h('h2', { class: 'grow' }, title), end), h('ul', { class: 'list card rows' }, rows));
  /** Kutuya dokunulduğunda, henüz bir şey yazılmadan görünen öneriler */
  const ideas = () => {
    const terms = recentTerms();
    results.replaceChildren(...(terms.length ? [h('section', {}, h('div', { class: 'row head' }, h('h2', { class: 'grow' }, 'Son aramalar'), h('button', { class: 'plainlink', onclick: () => { store(recentKey(), '[]'); ideas(); input.focus(); } }, 'Temizle')),
      h('div', { class: 'terms' }, terms.map((t) => h('button', { class: 'pill', onclick: () => { input.value = t; run(); } }, icon('clock'), h('span', { class: 'line' }, t)))))] : []),
      ...(places.length ? [group('Popüler yerler', places.slice(0, 6).map(placeRow))] : []));
  };
  const run = async () => {
    const n = ++seq; const term = input.value.trim(); const c = city.value;
    if (!term && !c && !type) { ideas(); return; }
    try {
      const [users, found] = await Promise.all([term && !c && !type ? api('GET', `/users?q=${encodeURIComponent(term)}`) : [], term.startsWith('@') ? [] : api('GET', `/places?${new URLSearchParams({ q: term, city: c, type })}`)]);
      if (n !== seq) return;
      results.replaceChildren(...(users.length ? [group('Kişiler', users.map(userRow))] : []), ...(found.length ? [group('Yerler', found.map(placeRow))] : []));
      if (!results.children.length) {
        results.append(emptyBox('Sonuç yok', term ? `“${term}” için bir şey bulamadık.${c || type ? '' : ' Daha kısa yazmayı dene.'}` : 'Bu süzgeçlere uyan yer yok.',
          (c || type) && h('button', { class: 'btn alt', onclick: () => { city.value = ''; city.classList.remove('chosen'); setType(''); run(); } }, 'Süzgeçleri kaldır'), 'search'));
      }
    } catch (e) { toast(e.message); }
  };
  const show = (on) => { main.hidden = on; results.hidden = filters.hidden = cancel.hidden = !on; };
  const open = () => { if (results.hidden) { show(true); scrollTo(0, 0); } run(); };
  const shut = () => { seq++; clearTimeout(timer); input.value = ''; city.value = ''; city.classList.remove('chosen'); setType(''); input.blur(); show(false); scrollTo(0, 0); };
  const setType = (k) => { type = k; chips.forEach((b, i) => b.setAttribute('aria-pressed', TYPES[i][0] === type)); };
  // Yalnızca bir sonuca dokunulan aramalar hatırlanır, yarım yazılanlar değil.
  results.addEventListener('click', (e) => {
    const term = input.value.trim();
    if (term.length > 1 && e.target.closest('a')) store(recentKey(), JSON.stringify([term, ...recentTerms().filter((t) => fold(t) !== fold(term))].slice(0, 8)));
  });
  const input = h('input', { type: 'search', placeholder: 'Kişi, yer ya da şehir ara', 'aria-label': 'Kişi, yer ya da şehir ara', autocapitalize: 'none', enterkeyhint: 'search', onfocus: () => { if (results.hidden) open(); }, onkeydown: (e) => { if (e.key === 'Escape') { e.preventDefault(); shut(); } if (e.key === 'Enter') input.blur(); },
    oninput: () => { clearTimeout(timer); timer = setTimeout(open, 250); } });
  const cancel = h('button', { class: 'cancel', hidden: true, onclick: shut }, 'Vazgeç');
  const city = h('select', { 'aria-label': 'İl', onchange: () => { city.classList.toggle('chosen', !!city.value); run(); } }, h('option', { value: '' }, 'Bütün iller'), provinces.map(([p]) => p).sort((a, b) => a.localeCompare(b, 'tr')).map((p) => h('option', { value: p }, p)));
  const chips = TYPES.map(([k, label, marks]) => h('button', { 'aria-pressed': 'false', onclick: (e) => { setType(type === k ? '' : k); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' }); run(); } }, typeGlyph(marks), label));
  const filters = h('div', { class: 'filters', hidden: true }, city, chips);
  return h('div', { class: 'explore' }, h('header', { class: 'topbar' }, h('div', { class: 'searchbox' }, icon('search'), input), cancel), filters, results, main);
}

/** Bildirim türü → simge, renk, süzgeç */
const NOTE = { like: ['heart', 'kizil', 'like'], clike: ['heart', 'kizil', 'like'], comment: ['chat', 'deniz', 'talk'], reply: ['chat', 'deniz', 'talk'], mention: ['at', 'deniz', 'talk'], with: ['people', 'cam', 'talk'], send: ['share', 'mor', 'send'],
  follow: ['invite', 'mor', 'follow'], accept: ['invite', 'mor', 'follow'], invite: ['invite', 'mor', 'follow'] };
async function notificationsPage() {
  const [list, requests] = await Promise.all([api('GET', '/notifications'), api('GET', '/requests')]);
  // Az bildirim varken sayfanın altı boş kalmasın; listede zaten görünen kişi yeniden önerilmez.
  const sug = list.length < 8 && await suggestions('Takip edebileceklerin', list.map((n) => n.user?.username)).catch(() => '');
  api('POST', '/notifications/seen').then(() => setDot(0)).catch(() => {});
  const say = { reply: 'yorumuna yanıt verdi.', clike: 'yorumunu beğendi.', comment: 'yorum yaptı.', mention: 'senden bahsetti.', with: 'seni bir damgaya etiketledi.', invite: 'davetinle katıldı. Artık takipleşiyorsunuz.', like: 'fotoğrafını beğendi.', follow: 'seni takip etmeye başladı.', accept: 'takip isteğini kabul etti.', send: 'sana bir damga gönderdi:' };
  const age = (n) => { const days = (Date.now() - n.createdAt) / 864e5; return n.fresh ? 'Yeni' : days < 1 ? 'Son 24 saat' : days < 7 ? 'Bu hafta' : 'Daha eski'; };
  const when = (n) => { const t = ago(n.createdAt); return h('span', { class: 'soft small when' }, t === 'şimdi' ? 'Şimdi' : t); };
  const group = (title, rows) => h('section', {}, h('h2', { class: 'pad' }, title), h('ul', { class: 'list card notes' }, rows));
  const asks = requests.length ? group(`Takip istekleri (${requests.length})`, requests.map((u) => {
    const done = (method, msg) => act(async () => {
      await api(method, `/requests/${u.username}`); pages.clear(); li.remove(); toast(msg);
      const left = asks.querySelectorAll('li').length; if (left) asks.querySelector('h2').textContent = `Takip istekleri (${left})`; else asks.remove();
    });
    const li = h('li', { class: 'row' }, h('a', { class: 'row grow', href: `/u/${u.username}` }, avatar(u), h('span', { class: 'grow' }, h('b', { class: 'line' }, u.username, tick(u)), u.name && h('span', { class: 'soft line' }, u.name))),
      h('button', { class: 'btn small red', onclick: done('PUT', `@${u.username} artık seni takip ediyor.`) }, 'Onayla'), iconBtn('close', `@${u.username} isteğini sil`, done('DELETE', 'İstek silindi.')));
    return li;
  })) : '';
  const notice = (n) => h('li', { class: `row top${n.fresh ? ' fresh' : ''}` }, h('span', { class: 'avatar sys' }, icon('stamp')), h('div', { class: 'grow' }, h('b', {}, n.title), n.body && h('p', {}, n.body), h('p', { class: 'row' }, when(n), n.url && h('a', { class: 'plainlink', href: n.url }, 'Aç'))));
  const row = (n) => {
    if (n.kind === 'notice') return notice(n);
    const [ic, tint, kind] = NOTE[n.kind] ?? NOTE.comment;
    return h('li', { class: `row${n.fresh ? ' fresh' : ''}` }, h('a', { class: 'face', href: `/u/${n.user.username}`, tabindex: -1, 'aria-hidden': 'true' }, avatar(n.user), h('span', { class: `badge ${tint}` }, icon(ic))),
      h('div', { class: 'grow' }, h('p', {}, profileLink(n.user), n.others > 0 && ` ve ${num(n.others)} kişi daha`, ' ', n.body == null && n.kind === 'mention' ? 'bir damgada senden bahsetti.' : say[n.kind], n.place && [' ', h('b', {}, n.place)]), n.body != null && h('q', {}, n.body), when(n)),
      kind === 'follow' ? followButton(n.user) : h('a', { class: 'thumb', href: `/d/${n.postId}`, 'aria-label': 'Damgayı aç' }, h('img', { src: n.photo, alt: '' })));
  };
  const box = h('div', { 'aria-live': 'polite' });
  const draw = (only) => {
    const groups = [];
    for (const n of list) {
      if (only && NOTE[n.kind]?.[2] !== only) continue;
      const title = age(n);
      if (groups.at(-1)?.[0] !== title) groups.push([title, []]);
      groups.at(-1)[1].push(row(n));
    }
    box.replaceChildren(...groups.map(([title, rows]) => group(title, rows)));
  };
  draw();
  // Süzgeç yalnızca ayıracak kadar farklı bildirim varsa görünür.
  const has = new Set(list.map((n) => NOTE[n.kind]?.[2]).filter(Boolean));
  const opts = [['', 'Hepsi'], ['like', 'Beğeniler'], ['talk', 'Yorumlar'], ['send', 'Gönderilenler'], ['follow', 'Takip']].filter(([k]) => !k || has.has(k));
  const chips = opts.map(([k, label]) => h('button', { 'aria-pressed': String(!k), onclick: () => { chips.forEach((b, i) => b.setAttribute('aria-pressed', opts[i][0] === k)); draw(k); } }, label));
  return h('div', {}, topbar('Bildirimler', { back: false, end: iconBtn('gear', 'Bildirim ayarları', () => go('/ayarlar/bildirimler')) }), has.size > 1 && h('div', { class: 'filters' }, chips), asks,
    list.length ? box : requests.length ? '' : emptyBox('Henüz bildirim yok', 'Biri fotoğrafını beğendiğinde, yorum yaptığında ya da seni takip ettiğinde burada görürsün.', inviteButton(), 'bell'),
    sug);
}

const BEST = [['sabah', 'Sabah erken'], ['gunduz', 'Gündüz'], ['gunbatimi', 'Gün batımı'], ['aksam', 'Akşam']];
const stars = (n) => h('span', { class: 'stars', role: 'img', 'aria-label': `5 üzerinden ${n}` }, [1, 2, 3, 4, 5].map((i) => h('span', { class: i <= Math.round(n) ? 'on' : null }, icon('star'))));
/** Mekan yorumları: yalnızca oraya damga basanlar yazar. */
async function tipsBlock(p, reload) {
  const all = p.rating.count || p.visited ? await api('GET', `/places/${p.id}/tips`) : [];
  if (!all.length && !p.visited) return '';
  const mine = all.find((t) => t.mine);
  const write = () => sheet(mine ? 'Yorumunu düzenle' : 'Nasıl buldun?', (close) => form({ class: 'stack' }, [
    h('fieldset', { class: 'rate' }, h('legend', {}, 'Gitmeye değer mi?'), h('div', { class: 'row' }, [1, 2, 3, 4, 5].map((n) => h('label', {}, h('input', { type: 'radio', name: 'stars', value: n, required: true, checked: mine?.stars === n, 'aria-label': `${n} yıldız` }), icon('star'))))),
    field('En güzel ne zaman?', h('select', { name: 'best' }, h('option', { value: '' }, 'Fark etmez'), BEST.map(([v, l]) => h('option', { value: v, selected: mine?.best === v }, l)))),
    h('textarea', { name: 'body', rows: 3, maxlength: 280, placeholder: 'Gideceklere bir ipucu', 'aria-label': 'İpucu' }, mine?.body)], mine ? 'Kaydet' : 'Paylaş', async (f) => {
    await api('PUT', `/places/${p.id}/tip`, { stars: Number(f.get('stars')), best: f.get('best') || null, body: f.get('body') });
    close(); pages.clear(); toast('Yorumun kaydedildi.'); reload();
  }));
  const list = h('ul', { class: 'tips' });
  const add = (ts) => list.append(...ts.map((t) => h('li', {}, h('div', { class: 'row' }, h('a', { href: `/u/${t.user.username}`, tabindex: -1, 'aria-hidden': 'true' }, avatar(t.user, 'mini')), h('div', { class: 'grow small' }, profileLink(t.user), h('span', { class: 'soft' }, ` ${ago(t.createdAt)}`)), stars(t.stars)),
    t.body && h('p', { class: 'note' }, t.body), h('div', { class: 'under' }, t.best && h('span', {}, BEST.find(([k]) => k === t.best)[1]), t.held && h('span', {}, 'İncelemede'),
      t.mine ? [h('button', { onclick: write }, 'Düzenle'), h('button', { onclick: () => ask('Yorumun silinsin mi?', 'Puanın da silinir.', 'Sil', async () => { await api('DELETE', `/places/${p.id}/tip`); pages.clear(); reload(); }) }, 'Sil')] : iconBtn('more', `${t.user.username} yorumu için seçenekler`, () => menu('Yorum', [['Şikâyet et', () => report('tip', t.id), 'flag', true]]))))));
  add(all);
  let last = all;
  const more = h('button', { class: 'btn alt small wide', onclick: act(async () => { last = await api('GET', `/places/${p.id}/tips?before=${last.at(-1).id}`); add(last); if (last.length < 20) more.remove(); }) }, 'Daha fazla yorum');
  return h('section', { class: 'pad stack' }, h('h2', {}, 'Gidenler ne diyor?'),
    p.rating.count > 0 && h('div', { class: 'row score' }, h('b', {}, new Intl.NumberFormat('tr', { minimumFractionDigits: 1 }).format(p.rating.stars)), h('div', { class: 'grow' }, stars(p.rating.stars), h('span', { class: 'soft small' }, `${num(p.rating.count)} yorum${p.rating.best ? `. En çok önerilen zaman: ${BEST.find(([k]) => k === p.rating.best)[1].toLocaleLowerCase('tr')}` : ''}`))),
    list, all.length === 20 && more, p.visited && !mine && h('button', { class: 'btn alt', onclick: write }, icon('star'), 'Puan ver, ipucu bırak'));
}
async function placePage(id) {
  let p = await api('GET', /^\d+$/.test(id) ? `/places/${id}` : `/known/${id}`);
  if (p.id && !/^\d+$/.test(id)) p = await api('GET', `/places/${p.id}`);
  const [grid, tips] = await Promise.all([p.posts > 0 && postList({ place: p.id }, gridItem, 'grid', () => emptyBox('Burada damga kalmadı', 'Yeniden ilk basan sen ol.', true)), p.id && p.kind !== 'area' ? tipsBlock(p, () => go(here(), true)) : '']);
  const last = grid && grid.querySelector('a');
  const cover = last && (await api('GET', last.getAttribute('href').replace('/d/', '/posts/'))).photo;
  const head = h('h2', { class: cover ? null : 'big' }, p.name);
  const fact = (n, label) => h('span', {}, h('b', {}, n), label);
  return h('div', {}, titled(topbar(p.kind === 'area' ? 'Bölge' : 'Mekan'), head, p.name),
    cover ? h('a', { class: 'cover', href: last.getAttribute('href') }, h('img', { src: cover, alt: '' }), h('div', {}, head, p.kind !== 'area' && h('p', {}, where(p))))
      : h('div', { class: 'card blankplace' }, postmark(p, Date.now()), head, h('p', { class: 'soft' }, where(p))),
    p.kind !== 'area' && h('div', { class: 'pad stack tight' }, h('a', { class: 'btn red', href: '/cek' }, icon('camera'), 'Buraya damga bas'), h('div', { class: 'row' }, wishButton(p), wayButton(p, 'grow'))),
    p.posts > 0 ? h('div', { class: 'pad' }, h('div', { class: 'stats facts3' }, fact(num(p.visitors), 'kişi geldi'), fact(num(p.posts), 'damga'), p.rating?.count > 0 && fact([new Intl.NumberFormat('tr').format(p.rating.stars), icon('star')], 'puan')),
      p.visited && h('p', { class: 'soft small center washere' }, 'Sen de buradaydın.')) : h('p', { class: 'pad' }, 'Buraya henüz kimse damga basmadı. İlk basan sen ol.'),
    p.first && h('a', { class: 'pad row first', href: `/u/${p.first.user.username}` }, avatar(p.first.user), h('span', { class: 'grow' }, h('span', { class: 'soft small line' }, 'İlk basan'), h('b', {}, p.first.user.username), h('span', { class: 'soft' }, `, ${fmt(p.first.at, p.first.tz, { day: 'numeric', month: 'long', year: 'numeric' })}`))),
    p.story && h('div', { class: 'pad' }, story(p)), tips, p.posts > 1 && [h('h2', { class: 'pad' }, 'Damgalar'), grid],
    p.kind !== 'area' && h('button', { class: 'wrongplace', onclick: () => placeIssue(p) }, icon('flag'), 'Bu yerde yanlışlık var'));
}

// ---- Harita ----
let atlasPoints; // bilinen yerler oturum boyunca bir kez iner
const loadAtlas = () => (atlasPoints ??= api('GET', '/atlas').catch((e) => { atlasPoints = null; throw e; }));
const nearest = (points, from) => points.map((p) => ({ ...p, away: distance(from, p) })).filter((p) => p.away < 60e3).sort((a, b) => a.away - b.away);
async function mapPage(near) {
  const [rows, own, mine] = await Promise.all([loadAtlas(), api('GET', '/map'), api('GET', `/users/${me.username}`)]);
  const [been, wished] = [new Set(own.been), new Set(own.wished)];
  const points = [...rows, ...own.extra].map(([key, name, district, city, country, lat, lng, mark]) => ({ key, name, district, city, country, lat, lng, mark, been: been.has(key), wished: wished.has(key) }));
  const list = h('ul', { class: 'list rows group', 'aria-live': 'polite' }); const title = h('h2', {}, 'Bu alanda'); const note = h('div', { class: 'soft small', hidden: true });
  let nearby = false;
  const fill = (ps, head, empty) => { title.textContent = head; list.replaceChildren(...ps.slice(0, 15).map(placeRow)); if (!ps.length) list.append(h('li', { class: 'soft none' }, empty)); };
  const open = async (p) => { let full = p; try { full = await api('GET', `/known/${p.key}`); } catch { /* hikâyesiz gösterilir */ } sheet(p.name, () => spotCard({ ...p, ...full })); };
  const map = createMap({ points, beenCountries: mine.countries, beenProvinces: beenTo(mine), onpick: (ps) => (ps.length === 1 ? open(ps[0]) : sheet(`${ps.length} yer`, () => h('ul', { class: 'list' }, ps.slice(0, 40).map(placeRow)), 'tall')),
    onmove: (ps) => { if (!nearby) fill(ps, 'Bu alanda', 'Görünen alanda bilinen bir yer yok. Haritayı kaydır ya da uzaklaş.'); } });
  const FILTERS = [['been', 'Gittiklerim', (p) => p.been], ['wished', 'Gideceklerim', (p) => p.wished], ...TYPES.map(([k, label, marks]) => [k, label, (p) => marks.includes(p.mark)])];
  let chosen = null; let here2 = null;
  const fits = (p) => !chosen || FILTERS.find(([k]) => k === chosen)[2](p);
  const chips = FILTERS.map(([k, label]) => h('button', { 'aria-pressed': 'false', onclick: () => { chosen = chosen === k ? null : k; chips.forEach((b, i) => b.setAttribute('aria-pressed', String(FILTERS[i][0] === chosen))); map.filter(fits); if (nearby) showNear(); } }, label));
  const showNear = () => fill(nearest(points.filter(fits), here2), 'Yakınındaki yerler', 'Yakınında listemizde bir yer yok.');
  const locateMe = act(async () => {
    note.hidden = false; note.textContent = 'Konumun bulunuyor…';
    try { here2 = await locate(); } catch (e) { note.replaceChildren(...noSpot(e)); return; }
    note.textContent = 'Konumun yalnızca telefonunda kullanıldı, bize gönderilmedi.'; nearby = true; map.me(here2); map.goTo(here2, 3); showNear();
  });
  const nearBtn = h('button', { class: 'mapbtn', 'aria-label': 'Yakınımda', onclick: locateMe }, icon('near'));
  const stop = () => { nearby = false; };
  map.node.addEventListener('pointerdown', stop); map.node.addEventListener('wheel', stop);
  if (near) setTimeout(() => nearBtn.click(), 300);
  return h('div', { class: 'mappage' }, topbar('Harita'), h('div', { class: 'filters' }, chips),
    h('div', { class: 'bigmap' }, map.node, map.scale),
    h('div', { class: 'mapbar' }, h('button', { onclick: () => { stop(); map.turkey(); } }, 'Türkiye'), h('button', { onclick: () => { stop(); map.world(); } }, 'Dünya'), h('span', { class: 'grow' }), nearBtn,
      h('button', { class: 'mapbtn', 'aria-label': 'Uzaklaştır', onclick: () => { stop(); map.zoom(1 / 1.8); } }, icon('minus')), h('button', { class: 'mapbtn', 'aria-label': 'Yakınlaştır', onclick: () => { stop(); map.zoom(1.8); } }, icon('plus'))),
    h('section', { class: 'pad stack tight' }, title, note, list));
}

// ---- Telefonda bekleyen damgalar ----
let sending = false;
/** İnternet gelince bekleyenleri sırayla gönderir. */
async function sendWaiting() {
  if (sending || !me || navigator.onLine === false) return;
  sending = true;
  let sent = 0;
  try {
    for (const { id, user, error, ...item } of await outbox.list(me.username)) {
      if (error || user !== me?.username) continue;
      try { await request('POST', '/posts', payload(item)); await outbox.remove(id); sent++; } catch (e) {
        if (e.offline || [401, 429].includes(e.status) || e.status >= 500) break; // sonra yeniden denenir
        await outbox.update({ ...item, id, user, error: e.message });
      }
    }
  } finally { sending = false; }
  if (!sent) return;
  pages.clear(); toast(sent === 1 ? 'Bekleyen damgan paylaşıldı.' : `Bekleyen ${sent} damgan paylaşıldı.`);
  if (['/', '/bekleyen'].includes(here())) go(here(), true);
}
const payload = ({ shots, point, people, ...d }) => ({ ...point, ...d, photo: shots[0].photo, thumb: shots[0].thumb, more: shots.slice(1), people: people.map((u) => u.username) });
async function waitingBanner() {
  const list = await outbox.list(me.username);
  if (!list.length) return '';
  const bad = list.some((x) => x.error);
  return h('a', { class: 'state', href: '/bekleyen' }, icon('clock'), h('span', { class: 'grow' }, bad ? 'Gönderilemeyen damgan var. Bakmak için dokun.' : `${list.length} damga internet bekliyor.`), icon('next'));
}
async function waitingPage() {
  const list = await outbox.list(me.username);
  const box = h('ul', { class: 'stack' }, list.map((x) => {
    const li = h('li', { class: 'card case' }, h('div', { class: 'row top' }, h('img', { src: x.shots[0].thumb ?? x.shots[0].photo, alt: 'Bekleyen fotoğraf' }), h('div', { class: 'grow' }, h('b', {}, longDate(x.takenAt, x.tz)), h('p', { class: 'note' }, x.note || 'Açıklama yok'), h('p', { class: x.error ? 'error small' : 'soft small' }, x.error ?? 'İnternet gelince kendiliğinden gönderilir.'))),
      h('div', { class: 'row' }, h('button', { class: 'btn alt small grow', onclick: () => ask('Bu damga silinsin mi?', 'Fotoğraf yalnızca bu telefonda duruyor, geri getirilemez.', 'Sil', async () => { await outbox.remove(x.id); pages.clear(); go('/bekleyen', true); }) }, 'Sil'),
        h('button', { class: 'btn small grow', onclick: act(async () => { await outbox.update({ ...x, error: null }); await sendWaiting(); if ((await outbox.list(me.username)).some((y) => y.id === x.id)) { toast('Henüz gönderilemedi.'); go('/bekleyen', true); } }) }, 'Şimdi gönder')));
    return li;
  }));
  return h('div', {}, topbar('Bekleyenler'), h('div', { class: 'pad' }, list.length ? box : emptyBox('Bekleyen damga yok', 'İnternet yokken bastığın damgalar burada bekler, sonra kendiliğinden gönderilir.', true, 'clock')));
}

const badgeGlyph = (b) => h('span', { class: 'medal' }, h('svg', { class: 'i', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: GLYPHS[b.glyph] })));
const badgeItem = (b) => h('li', { class: b.earned ? 'on' : null }, badgeGlyph(b), h('b', {}, b.name), h('span', { class: 'why' }, b.hint),
  b.earned ? h('span', { class: 'got' }, 'Kazanıldı') : h('span', { class: 'bar', role: 'img', 'aria-label': `${b.need} üzerinden ${b.have}` }, h('span', { style: `width:${(b.have / b.need) * 100}%` })));
/** Kazanılanlar ve en yakın olunanlar önce; ilk altıdan sonrası istenince açılır. */
function badgeList(all) {
  const items = [...all].sort((a, b) => b.earned - a.earned || b.have / b.need - a.have / a.need).map(badgeItem);
  const btn = h('button', { class: 'btn alt small wide', onclick: () => fold2(btn.getAttribute('aria-expanded') === 'true') });
  const fold2 = (on) => { items.forEach((li, i) => { li.hidden = on && i >= 6; }); btn.setAttribute('aria-expanded', String(!on)); btn.textContent = on ? `Hepsini gör (${items.length})` : 'Daha az göster'; };
  fold2(true);
  return h('div', { class: 'stack' }, h('ul', { class: 'badges' }, items), items.length > 6 && btn);
}
const profileUrl = (u) => `${demo ? 'https://damga.ornek' : location.origin}/u/${u.username}`;

/** Fotoğrafı ya da adı olmayan kişiye hatırlatma; kapatılırsa bir daha çıkmaz. */
function fillIn(u) {
  const key = `profil-tamam:${u.username}`;
  const missing = [!u.avatar && 'fotoğrafını', !u.name && 'adını'].filter(Boolean);
  if (!missing.length || stored(key)) return '';
  const box = h('div', { class: 'state fillin' }, h('a', { class: 'row grow', href: '/ayarlar/profil' }, icon('camera'), h('span', { class: 'grow' }, h('b', { class: 'line' }, 'Profilini tamamla'), `${missing.join(' ve ')} ekle, arkadaşların seni tanısın.`.replace(/^./, (c) => c.toLocaleUpperCase('tr')))),
    iconBtn('close', 'Hatırlatmayı kapat', () => { store(key, '1'); box.remove(); }));
  return box;
}

/** Profildeki damgalar; birden çok yıl varsa yıla göre süzülür. */
async function stampGrid(u, mine) {
  const load = (year) => postList({ user: u.username, ...(year && { year }) }, gridItem, 'grid', () => emptyBox('Henüz damga yok', mine ? 'İlk fotoğrafını çek, profilin dolsun.' : 'Paylaşınca burada görünecek.', mine, 'camera'));
  if (u.years.length < 2) return load();
  const box = h('div', {}, await load()); let turn = 0;
  const chips = ['', ...u.years].map((y, i) => h('button', { 'aria-pressed': String(!y), onclick: async () => {
    const n = ++turn; chips.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    try { const grid = await load(y); if (n === turn) box.replaceChildren(grid); } catch (e) { toast(e.message); }
  } }, y ? String(y) : 'Tümü'));
  return h('div', {}, h('div', { class: 'filters', role: 'group', 'aria-label': 'Yıl' }, chips), box);
}

async function profile(name) {
  const u = await api('GET', `/users/${name}`);
  if (u.username !== name && here() === `/u/${name}`) { if (demo) trail[at] = `/u/${u.username}`; else history.replaceState({ i: at }, '', `/u/${u.username}`); } // adı değişmiş
  const mine = u.username === me.username;
  const years = mine ? await api('GET', '/recap') : [];
  const live = liveMap(u, mine);
  const followers = h('b', {}, num(u.stats.followers));
  const share = () => (demo ? toast('Paylaşma bağlantısı yayındaki sürümde çalışır.') : shareLink(`${u.name || `@${u.username}`} · Damga`, profileUrl(u)));
  const mute = async () => { try { await setMuted(u.username, !u.muted); u.muted = !u.muted; } catch (e) { toast(e.message); } };
  const people = (kind, title) => () => (u.locked ? toast('Bu hesap gizli.') : listSheet(title, (term) => api('GET', `/users/${u.username}/${kind}${term ? `?q=${encodeURIComponent(term)}` : ''}`)));
  const saved = async () => {
    const [wishes, posts] = await Promise.all([api('GET', '/wishes'), postList({ saved: 1 }, gridItem, 'grid', () => emptyBox('Kaydettiğin damga yok', 'Beğendiğin bir damganın altındaki yer işaretine dokun, burada dursun.', null, 'save'))]);
    return h('div', { class: 'stack sections' }, h('section', {}, h('h2', {}, `Gidilecekler${wishes.length ? ` (${wishes.length})` : ''}`),
      wishes.length ? [pinMap(wishes), h('ul', { class: 'list card rows' }, wishes.map(placeRow))] : emptyBox('Listen boş', 'Bir mekan sayfasında “Gideceğim” düğmesine bas, listen haritada görünsün.', null, 'flag')),
    h('section', {}, h('h2', {}, 'Kaydedilen damgalar'), posts));
  };
  const stamps = () => {
    const seal = (p) => h('a', { href: `/m/${p.id}`, 'aria-label': `${p.name}, ${p.posts} damga` }, postmark(p, p.firstAt, p.tz, p.hideTime));
    const box = h('div', { class: 'passport' }, u.places.map(seal)); let from = u.places.length;
    const more = h('button', { class: 'btn alt small wide', onclick: act(async () => {
      const page = await api('GET', `/users/${u.username}/places?from=${from}`);
      box.append(...page.places.map(seal)); from += page.places.length; if (!page.more) more.remove();
    }) }, 'Daha eski mühürler');
    return [box, u.more && more];
  };
  const passport = () => h('div', { class: 'stack sections' },
    u.places.length ? h('section', {}, h('h2', {}, `Mühürler (${num(u.stats.places)})`), stamps())
      : emptyBox('Pasaport boş', mine ? 'Gittiğin her yer buraya bir mühür bırakır.' : 'Henüz hiçbir yere damga basmadı.', mine),
    u.countries.length > 0 && h('section', {}, h('h2', {}, `Gezilen ülkeler (${u.countries.length})`), h('ul', { class: 'lands' }, u.countries.map((c) => h('li', {}, land(c))))),
    u.tours.length > 0 && h('section', {}, h('h2', {}, 'Tamamlanan rotalar'), h('div', { class: 'passport won' }, u.tours.map((t) => h('a', { href: `/rota/${t.slug}`, 'aria-label': `${t.name} rotası tamamlandı` }, tourmark(t))))),
    h('section', {}, h('h2', {}, `Rozetler (${u.badges.filter((b) => b.earned).length}/${u.badges.length})`), badgeList(u.badges)),
    years.length > 0 && settingGroup('Yıl özeti', setting('stamp', `${years[0]} özeti`, `/ozet/${years[0]}`), setting('doc', `${years[0]} pasaportunu bastır`, `/pasaport/${years[0]}`)));
  const face = u.avatar ? h('button', { class: 'facebtn', 'aria-label': 'Profil fotoğrafını büyüt', onclick: () => photoViewer(h, iconBtn, [u.avatar], 0, `@${u.username} profil fotoğrafı`) }, avatar(u, 'big'))
    : mine ? h('a', { class: 'facebtn', href: '/ayarlar/profil', 'aria-label': 'Profil fotoğrafı ekle' }, avatar(u, 'big')) : avatar(u, 'big');
  const head = h('h2', {}, u.name || u.username, tick(u), u.private && [' ', icon('lock')]);
  return h('div', {}, titled(topbar(mine ? 'Profilim' : 'Profil', { back: !mine, end: mine ? h('a', { class: 'iconbtn', href: '/ayarlar', 'aria-label': 'Ayarlar' }, icon('gear'))
    : iconBtn('more', 'Seçenekler', () => menu('Seçenekler', [['Bağlantıyı kopyala', () => copyLink(profileUrl(u)), 'link'], [(u.muted = !!tieOf(u).muted) ? 'Sesini aç' : 'Sessize al', mute, 'quiet'],
      u.followsMe && ['Takipçilerimden çıkar', () => ask(`@${u.username} çıkarılsın mı?`, 'Artık seni takip etmez, haber de almaz.', 'Çıkar', async () => { await api('DELETE', `/users/${u.username}/follower`); pages.clear(); toast('Takipçilerinden çıkarıldı.'); route(); }), 'people'],
      ['Şikâyet et', () => report('user', u.username), 'flag', true], ['Engelle', () => block(u.username), 'ban', true]])) }), head, u.name || u.username),
  h('div', { class: 'who' }, h('div', { class: 'row' }, face, h('div', { class: 'stats grow' }, h('span', {}, h('b', {}, num(u.stats.posts)), 'damga'),
    h('button', { onclick: people('followers', 'Takipçiler') }, followers, 'takipçi'), h('button', { onclick: people('following', 'Takip edilenler') }, h('b', {}, num(u.stats.following)), 'takip'))),
  head, h('p', { class: 'soft' }, u.name && `@${u.username}`, u.stats.places > 0 && h('span', { class: 'been' }, icon('pin'), [`${num(u.stats.places)} mekan`, u.stats.cities && `${num(u.stats.cities)} il`, u.stats.countries && `${num(u.stats.countries)} ülke`].filter(Boolean).join(', '))), u.bio && h('p', { class: 'bio' }, rich(u.bio))),
  mine && fillIn(u), h('div', { class: 'pad row' }, mine ? [h('a', { class: 'btn alt small grow', href: '/ayarlar/profil' }, 'Profili düzenle'),
    h('button', { class: 'btn alt small grow', onclick: inviteSheet }, 'Davet et'), iconBtn('share', 'Profilimi paylaş', share, 'pill')]
    : [followButton(u, (on) => { u.stats.followers += on ? 1 : -1; followers.textContent = num(u.stats.followers); if (u.private) route(); }), iconBtn('share', 'Profili paylaş', share, 'pill')]),
  ...(u.locked ? [emptyBox('Bu hesap gizli', u.requested ? 'İsteğin gönderildi. Onaylanınca damgalarını görebilirsin.' : 'Damgalarını yalnızca onayladığı takipçiler görür.', null, 'lock')] : await segments([
    ['Damgalar', () => stampGrid(u, mine)],
    ['Harita', () => h('div', { class: 'card' }, live.map, live.panel)],
    ['Pasaport', passport],
    ...(mine ? [['Kayıtlı', saved]] : []),
  ])));
}

// ---- Ayarlar ----
const field = (label, el, hint) => h('label', { class: 'field' }, label, el, hint && h('span', { class: 'hint' }, hint));
const settingsPage = (title, ...kids) => h('div', {}, topbar(title), h('div', { class: 'pad stack settings' }, ...kids));
/** Ayar satırı: `to` bir adres ya da işlev olabilir. */
const setting = (name, label, to, value, danger) => h('li', {}, h(typeof to === 'string' ? 'a' : 'button', { class: danger ? 'danger' : null, ...(typeof to === 'string' ? { href: to } : { onclick: to }) },
  icon(name), h('span', { class: 'grow' }, label), value && h('span', { class: 'value' }, value), !danger && icon('next')));
const settingGroup = (title, ...rows) => h('section', {}, title && h('h2', {}, title), h('ul', { class: 'group' }, ...rows));

async function settings() {
  const [u, blocked, muted, state] = await Promise.all([api('GET', '/me'), api('GET', '/me/blocked'), api('GET', '/me/muted'), push.state()]);
  me = u;
  const waiting = u.admin && !u.setup.length && (await api('GET', '/admin')).reports;
  const look = LOOKS.find(([v]) => v === stored('gorunum')) ?? LOOKS[0];
  return settingsPage('Ayarlar',
    h('a', { class: 'group me', href: '/ayarlar/profil' }, avatar(u, 'big'), h('span', { class: 'grow' }, h('b', {}, u.name || u.username), h('span', { class: 'soft line' }, `@${u.username}`), h('span', { class: 'line edit' }, 'Profili düzenle')), icon('next')),
    settingGroup('Uygulama', setting('look', 'Görünüm', '/ayarlar/gorunum', look[1]),
      setting('bell', 'Bildirimler', '/ayarlar/bildirimler', { on: 'Açık', off: 'Kapalı', denied: 'Kapalı' }[state])),
    settingGroup('Hesap', !demo && !u.official && setting('at', 'Kullanıcı adı', '/ayarlar/kullanici-adi', `@${u.username}`), setting('mail', 'E-posta', '/ayarlar/eposta', u.unverified ? 'Doğrulanmadı' : u.email || 'Bağla'),
      !demo && setting('key', 'Şifre', '/ayarlar/sifre')),
    settingGroup('Gizlilik', setting('lock', 'Hesap gizliliği', '/ayarlar/gizlilik', u.private ? 'Gizli' : 'Herkese açık'), !demo && setting('down', 'Verilerimi indir', '/ayarlar/verilerim'), setting('ban', 'Engellenenler', '/ayarlar/engellenenler', blocked.length ? num(blocked.length) : 'Yok'), setting('quiet', 'Sessize alınanlar', '/ayarlar/sessiz', muted.length ? num(muted.length) : 'Yok')),
    u.admin && settingGroup('Yönetim', setting('shield', 'Yönetim paneli', '/yonetim', waiting > 0 && `${num(waiting)} şikâyet`)),
    settingGroup('Yardım', setting('phone', 'Ana ekrana ekle', installSheet), setting('camera', 'Kamera ve konum izni', permitSheet), setting('chat', 'Sorun bildir', '/ayarlar/sorun'), setting('shield', 'Koşullar ve gizlilik', '/kosullar')),
    settingGroup(null, setting('out', 'Çıkış yap', act(logout), null, true),
      setting('bin', 'Hesabı sil', () => sheet('Hesabın silinsin mi?', (close) => form({ class: 'stack' }, [
        h('p', { class: 'soft' }, 'Fotoğrafların, yorumların ve takipçilerin kalıcı olarak silinir. Bu işlem geri alınamaz.'),
        !demo && field('Şifren', passwordInput({ name: 'password', autocomplete: 'current-password' })),
      ], 'Hesabımı sil', async (f) => { await api('DELETE', '/me', Object.fromEntries(f)); await outbox.clear(me.username); remember(null); store(recentKey(), '[]'); close(); me = null; go('/', true); toast('Hesabın silindi.'); })), null, true)));
}

async function profileSettings() {
  const u = await api('GET', '/me');
  let photo = null;
  const pic = h('label', { class: 'portrait' }, avatar(u), h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Profil fotoğrafını değiştir', onchange: async (e) => {
    if (!e.target.files[0]) return;
    try { photo = await fileToJpeg(e.target.files[0], 1, 480); pic.firstChild.replaceWith(avatar({ avatar: photo })); } catch (err) { toast(err.message); }
  } }), h('span', { class: 'pen' }, icon('camera')));
  const f = form({ class: 'stack' }, [pic,
    field('Ad', h('input', { name: 'name', maxlength: 40, value: u.name, autocomplete: 'name' })),
    field('Hakkında', h('textarea', { name: 'bio', maxlength: 160, rows: 3 }, u.bio)),
  ], 'Kaydet', async (data) => {
    me = await api('PATCH', '/me', { ...Object.fromEntries(data), ...(photo && { avatar: photo }) });
    unsaved = null; pages.clear(); toast('Profilin güncellendi.'); go(`/u/${me.username}`, true);
  });
  const start = written(f); const n = visit;
  setTimeout(() => { if (n === visit) unsaved = () => !!photo || written(f) !== start; });
  return settingsPage('Profili düzenle', f);
}

function lookSettings() {
  const choice = (key, name, value, label, extra) => h('label', { class: `opt ${name}`, ...extra }, h('input', { type: 'radio', name, value, checked: stored(key) === value,
    onchange: () => { store(key, value); setLook(name, value); pages.clear(); } }), h('span', {}, label));
  return settingsPage('Görünüm',
    h('div', { class: 'sample', 'aria-hidden': 'true' }, postmark({ name: 'Kız Kulesi', city: 'İstanbul' }, Date.now())),
    h('fieldset', {}, h('legend', {}, 'Tema'), h('div', { class: 'opts' }, LOOKS.map(([v, l]) => choice('gorunum', 'look', v, l)))),
    h('fieldset', {}, h('legend', {}, 'Mürekkep rengi'), h('div', { class: 'opts inks' }, INKS.map(([v, l]) => choice('murekkep', 'ink', v, l, { 'data-ink': v || 'kirmizi' })))));
}

const QUIET = [['begeni', 'Beğeniler', 'Damgan ya da yorumun beğenilince'], ['yorum', 'Yorumlar ve yanıtlar', 'Damgana yorum ya da yorumuna yanıt gelince'], ['etiket', 'Etiketler', 'Senden bahsedilince ya da bir damgaya eklenince'], ['takip', 'Takipler', 'Yeni takipçi, istek ve davet'], ['gonderi', 'Gönderilen damgalar', 'Bir arkadaşın sana damga gönderince']];
async function pushSettings() {
  const [u, control] = await Promise.all([api('GET', '/me'), pushControl()]);
  const quiet = new Set(u.quiet);
  return settingsPage('Bildirim ayarları', control, h('section', { class: 'stack tight' }, h('h2', {}, 'Telefonuma gelsin'), h('div', { class: 'group' }, QUIET.map(([k, label, hint]) => switchRow(label, hint, { checked: !quiet.has(k), onchange: async (e) => {
    const box = e.target; const flip = () => { if (!quiet.delete(k)) quiet.add(k); };
    flip(); try { await api('PATCH', '/me', { quiet: [...quiet] }); } catch (err) { flip(); box.checked = !quiet.has(k); toast(err.message); }
  } }))), h('p', { class: 'soft small' }, 'Kapattıkların telefonunu çaldırmaz, Bildirimler sayfasında yine görünür. Hesabınla ilgili duyurular kapatılamaz.')));
}
function problemPage() {
  const device = () => `${navigator.userAgent}, ${innerWidth} × ${innerHeight}`.slice(0, 300);
  const f = form({ class: 'stack' }, [h('p', { class: 'soft' }, 'Çalışmayan ya da kafanı karıştıran ne varsa yaz. Yöneticiler okur, yanıt gelirse Bildirimler sayfanda görürsün.'),
    field('Ne oldu?', h('textarea', { name: 'body', rows: 6, required: true, minlength: 5, maxlength: 600, placeholder: 'Örnek: Fotoğraf çekerken ekran dondu.' }), 'Kullandığın tarayıcının ve ekranının bilgisi de eklenir.')], 'Gönder', async (data) => {
    await api('POST', '/problems', { body: data.get('body'), device: device() });
    unsaved = null; go('/ayarlar', true); toast('Teşekkürler, bize ulaştı.');
  });
  const n = visit; setTimeout(() => { if (n === visit) unsaved = () => !!f.elements.body.value.trim(); });
  return settingsPage('Sorun bildir', f);
}
async function logout() {
  const leave = async () => { await push.disable().catch(() => {}); await api('POST', '/logout'); await outbox.clear(me.username); remember(null); store(recentKey(), '[]'); me = null; go('/', true); };
  const waiting = (await outbox.list(me.username)).length + ((await outbox.draft(me.username)) ? 1 : 0);
  if (waiting) ask('Çıkış yapılsın mı?', `Telefonunda paylaşılmamış ${waiting} damga var. Çıkış yaparsan silinir.`, 'Sil ve çık', leave); else await leave();
}
async function privacySettings() {
  const u = await api('GET', '/me');
  return settingsPage('Hesap gizliliği', switchRow('Gizli hesap', 'Damgalarını, pasaportunu ve listelerini yalnızca onayladığın takipçiler görür.', { checked: u.private, onchange: async (e) => {
    const box = e.target; box.disabled = true;
    try { me = await api('PATCH', '/me', { private: box.checked }); remember(me); pages.clear(); toast(me.private ? 'Hesabın artık gizli.' : 'Hesabın artık herkese açık. Bekleyen istekler kabul edildi.'); } catch (err) { box.checked = !box.checked; toast(err.message); }
    box.disabled = false;
  } }), h('ul', { class: 'bullets soft' }, ['Şu anki takipçilerin kalır. İstemediğini, profilindeki menüden “Takipçilerimden çıkar” ile çıkarabilirsin.', 'Adın, profil fotoğrafın ve hakkında yazın herkese görünür.', 'Etiketlediğin kişiler o damgayı, takipçin olmasa da görür.', 'Bağlantısını kendin oluşturduğun damgaları, bağlantıyı alan herkes görür.'].map((x) => h('li', {}, x))),
  h('div', { class: 'brief' }, h('h2', {}, 'Nerede olduğun belli olmasın'), h('p', {}, 'Paylaşırken “Ne zaman görünsün?” seçeneğiyle damganı birkaç saat geciktirebilir, saatini de gizleyebilirsin.')));
}

/** E-posta bağlama formu; şifre biliniyorsa yeniden sorulmaz. */
const mailForm = (secret, done, label = 'Bağla') => form({ class: 'stack' }, [field('E-posta', h('input', { name: 'email', type: 'email', required: true, maxlength: 200, autocomplete: 'email' }), demo && 'Deneme sürümünde e-posta gönderilmez, uydurma bir adres de yazabilirsin.'),
  !demo && !secret && field('Şifren', passwordInput({ name: 'password', autocomplete: 'current-password' }))], label, async (f) => {
  me = await api('PATCH', '/me', { password: secret, ...Object.fromEntries(f) }); remember(me); pages.clear();
  toast(me.unverified ? 'E-postan bağlandı. Doğrulamak için gelen kutundaki bağlantıya dokun.' : 'E-postan bağlandı.'); done();
});
/** E-postası olmayan hesaba paylaşımdan önce gösterilir. */
const mailFirst = () => h('div', {}, topbar('E-postanı bağla'), h('div', { class: 'pad stack' }, h('p', { class: 'soft' }, 'Fotoğraf paylaşmak ve yorum yapmak için hesabına bir e-posta bağla. Şifreni unutursan bağlantı buraya gelir, adresini kimse görmez.'), mailForm(null, () => go('/cek', true))));

async function mailSettings() {
  const u = await api('GET', '/me');
  return settingsPage('E-posta', h('p', { class: 'soft' }, u.email ? ['Kayıtlı adresin ', h('b', {}, u.email), '. Şifreni unutursan bağlantı buraya gelir.'] : 'Hesabına bağlı e-posta yok. Paylaşım ve yorum yapabilmek, şifreni unutursan hesabına dönebilmek için bağla.'),
    u.unverified && h('div', { class: 'brief' }, h('p', {}, 'Bu adres henüz doğrulanmadı. Gelen kutundaki bağlantıya dokun. Bir gün içinde doğrulanmazsa paylaşım ve yorum kapanır.'), h('button', { class: 'btn alt small', onclick: act(async () => { await api('POST', '/me/verify'); toast('Yeni bağlantı gönderildi.'); }) }, 'Bağlantıyı yeniden gönder')),
    mailForm(null, goBack, u.email ? 'Değiştir' : 'Bağla'));
}

async function nameSettings() {
  return settingsPage('Kullanıcı adı', h('p', { class: 'soft' }, 'Profil bağlantın da değişir. Adını 30 günde bir değiştirebilirsin; eski adın 30 gün başkasına verilmez, eski bağlantıların yeni adına yönlenir.'),
    form({ class: 'stack' }, [field('Yeni kullanıcı adı', h('input', { name: 'username', required: true, maxlength: 20, value: me.username, autocapitalize: 'none', spellcheck: 'false', autocomplete: 'username' }))], 'Kaydet', async (f) => {
      me = await api('POST', '/me/username', Object.fromEntries(f)); remember(me); pages.clear(); toast('Kullanıcı adın değişti.'); goBack();
    }));
}
const passwordSettings = () => settingsPage('Şifre', form({ class: 'stack' }, [field('Şu anki şifren', passwordInput({ name: 'password', autocomplete: 'current-password' })),
  field('Yeni şifren', passwordInput({ name: 'next', minlength: 8, autocomplete: 'new-password' })), h('p', { class: 'soft small' }, 'En az 8 karakter. Diğer cihazlardaki oturumların kapanır.')], 'Şifreyi değiştir', async (f) => {
  await api('POST', '/me/password', Object.fromEntries(f)); toast('Şifren değişti.'); goBack();
}));
const dataSettings = () => settingsPage('Verilerimi indir', h('p', { class: 'soft' }, 'Profilin, damgaların, fotoğrafların, yorumların ve listelerin tek bir ZIP dosyası olarak iner.'), h('a', { class: 'btn', href: '/api/me/export', download: 'damga-verilerim.zip' }, icon('down'), 'İndir'));

// ---- Yönetim paneli. Yalnızca yöneticiler görür; sunucu da ayrıca denetler. ----
/** Panel açılmadan önce geçici şifre değiştirilir, e-posta bağlanır. */
const SETUP = { sifre: ['key', 'Geçici şifreni değiştir', '/ayarlar/sifre'], eposta: ['mail', 'E-postanı bağla', '/ayarlar/eposta'], onay: ['mail', 'E-postanı doğrula', '/ayarlar/eposta'] };
async function adminPage(tab) {
  me = await api('GET', '/me'); drawTabs(here());
  if (!me.admin) throw Object.assign(new Error('Bu sayfa bulunamadı.'), { status: 404 });
  if (me.setup.length) return h('div', {}, topbar('Yönetim'), h('div', { class: 'pad stack settings' }, h('p', { class: 'soft' }, 'Yönetim panelini kullanmadan önce hesabını güvene al.'), settingGroup(null, me.setup.map((k) => setting(...SETUP[k])))));
  const TABS = [['', 'Özet', adminHome], ['sikayetler', 'Şikâyetler', reportList], ['sorunlar', 'Sorunlar', problemList], ['uyeler', 'Üyeler', memberList], ['damgalar', 'Damgalar', adminPosts], me.official && ['duyuru', 'Duyuru', announceForm], ['kayit', 'Kayıt', adminLog]].filter(Boolean);
  const [, , build] = TABS.find(([k]) => k === (tab ?? '')) ?? TABS[0];
  const nav = h('nav', { class: 'filters', 'aria-label': 'Yönetim bölümleri' }, TABS.map(([k, label]) => h('a', { href: `/yonetim${k && `/${k}`}`, 'aria-current': k === (tab ?? '') ? 'page' : null }, label)));
  requestAnimationFrame(() => setTimeout(() => { const on = nav.querySelector('[aria-current]'); nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2; })); // seçili bölüm görünür kalsın
  return h('div', {}, topbar('Yönetim'), nav, h('div', { class: 'pad stack admin' }, await build()));
}
const fullDate = (t) => fmt(t, undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
async function adminHome() {
  const s = await api('GET', '/admin');
  const tile = (n, label, sub, href) => h(href ? 'a' : 'div', { class: 'tile', href: href ?? null }, h('span', { class: 'soft small' }, label), h('b', {}, num(n)), sub && h('span', { class: 'soft tiny' }, sub));
  const chart = (label, list, none) => { const top = Math.max(1, ...list);
    if (!list.some(Boolean)) return h('section', { class: 'card trend' }, h('h2', {}, label), h('p', { class: 'soft small' }, none));
    const day = (i) => fmt(s.days.from + i * 864e5 + 432e5, 'Europe/Istanbul', { day: 'numeric', month: 'short' });
    return h('section', { class: 'card trend' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, label), h('span', { class: 'soft small' }, `Son 14 günde ${num(list.reduce((a, b) => a + b, 0))}`)),
      h('div', { class: 'columns', role: 'img', 'aria-label': `${label}: ${list.map((n, i) => `${day(i)} ${n}`).join(', ')}` }, list.map((n, i) => h('span', { title: `${day(i)}: ${n}` }, n > 0 && h('small', {}, num(n)), h('i', { style: `height:${(n / top) * 72}px` })))),
      h('div', { class: 'row soft tiny' }, h('span', { class: 'grow' }, day(0)), h('span', {}, 'Bugün'))); };
  return [s.reports > 0 && h('a', { class: 'state', href: '/yonetim/sikayetler' }, icon('flag'), h('span', { class: 'grow' }, `${num(s.reports)} şikâyet karar bekliyor.`), icon('next')),
    s.problems > 0 && h('a', { class: 'state', href: '/yonetim/sorunlar' }, icon('chat'), h('span', { class: 'grow' }, `${num(s.problems)} sorun bildirimi var.`), icon('next')),
    h('div', { class: 'tiles' }, tile(s.users.total, 'Üye', `Bugün ${num(s.users.today)}`, '/yonetim/uyeler'), tile(s.active, 'Etkin üye', 'Son 7 gün'), tile(s.posts.total, 'Damga', `Bugün ${num(s.posts.today)}`, '/yonetim/damgalar'),
      tile(s.comments.total, 'Yorum', `Bugün ${num(s.comments.today)}`), tile(s.suspended, 'Askıda', 'Hesap', '/yonetim/uyeler/askida'), tile(s.noEmail, 'E-postasız', 'Hesap', '/yonetim/uyeler/postasiz')),
    chart('Yeni üyeler', s.days.users, 'Son 14 günde yeni üye olmadı.'), chart('Yeni damgalar', s.days.posts, 'Son 14 günde damga basılmadı.')];
}
const MEMBERS = [['hepsi', 'Hepsi'], ['askida', 'Askıda'], ['uyarili', 'Uyarılı'], ['postasiz', 'E-postasız'], ['yonetici', 'Yönetici']];
async function memberList() {
  let filter = MEMBERS.find(([k]) => k === here().split('/')[3])?.[0] ?? 'hepsi'; let term = ''; let last; let n = 0;
  const list = h('ul', { class: 'list card rows' }); const more = h('button', { class: 'btn alt small wide', hidden: true, onclick: act(() => load(true)) }, 'Daha fazla');
  const row = (u) => h('li', {}, h('a', { class: 'row', href: `/yonetim/uye/${u.username}` }, avatar(u), h('span', { class: 'grow' }, h('b', { class: 'line' }, u.username, tick(u)), h('span', { class: 'soft line small' }, `${num(u.posts)} damga, ${fmt(u.createdAt, undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`)),
    u.suspendedUntil ? h('span', { class: 'tag bad' }, 'Askıda') : u.admin ? h('span', { class: 'tag' }, u.official ? 'Resmi' : 'Yönetici') : u.warned > 0 && h('span', { class: 'tag' }, `${u.warned} uyarı`), icon('next')));
  async function load(on = false) {
    const mine = ++n;
    const r = await api('GET', `/admin/users?filter=${filter}&q=${encodeURIComponent(term)}${on ? `&before=${last}` : ''}`);
    if (mine !== n) return;
    if (!on) list.replaceChildren();
    list.append(...r.users.map(row)); last = r.users.at(-1)?.id; more.hidden = !r.more;
    if (!list.children.length) list.append(h('li', { class: 'soft none' }, 'Kimse bulunamadı.'));
  }
  let wait;
  const chips = MEMBERS.map(([k, label]) => h('button', { 'aria-pressed': String(k === filter), onclick: act(async () => { filter = k; chips.forEach((b, i) => b.setAttribute('aria-pressed', String(MEMBERS[i][0] === k))); await load(); }) }, label));
  await load();
  return [h('input', { type: 'search', placeholder: 'Ad ya da tam e-posta', 'aria-label': 'Üye ara', oninput: (e) => { term = e.target.value.trim(); clearTimeout(wait); wait = setTimeout(() => load().catch((x) => toast(x.message)), 250); } }), h('div', { class: 'filters inside' }, chips), list, more];
}
async function memberPage(name) {
  const u = await api('GET', `/admin/users/${name}`);
  const say = (title, fields, label, body, done) => sheet(title, (close) => form({ class: 'stack' }, fields, label, async (f) => {
    await api('POST', `/admin/users/${u.username}`, body(f)); close(); pages.clear(); toast(done); if (body(f).action === 'sil') go('/yonetim/uyeler', true); else go(here(), true);
  }));
  const reason = (hint = 'Kişiye gösterilir') => field('Neden', h('input', { name: 'reason', maxlength: 200, placeholder: hint }));
  const secret = () => !demo && field('Senin şifren', passwordInput({ name: 'password', autocomplete: 'current-password' }));
  const warn = () => say(`@${u.username} uyarılsın mı?`, [reason()], 'Uyar', (f) => ({ action: 'uyar', reason: f.get('reason') }), 'Uyarı gönderildi.');
  const hold = () => say(`@${u.username} askıya alınsın mı?`, [h('p', { class: 'soft' }, 'Askıdayken paylaşım ve yorum yapamaz.'), field('Süre', h('select', { name: 'days' }, [[1, '1 gün'], [7, '7 gün'], [30, '30 gün']].map(([v, l]) => h('option', { value: v, selected: v === 7 }, l)))), reason()], 'Askıya al', (f) => ({ action: 'aski', days: Number(f.get('days')), reason: f.get('reason') }), 'Hesap askıya alındı.');
  const erase = () => say(`@${u.username} silinsin mi?`, [h('p', { class: 'soft' }, 'Bütün damgaları ve yorumlarıyla kalıcı olarak silinir. Aynı e-postayla bir yıl yeniden hesap açılamaz.'), reason('Kayda yazılır'), secret()], 'Hesabı sil', (f) => ({ action: 'sil', reason: f.get('reason'), password: f.get('password') }), 'Hesap silindi.');
  const role = () => say(u.admin ? 'Yöneticilik kaldırılsın mı?' : `@${u.username} yönetici olsun mu?`, [h('p', { class: 'soft' }, u.admin ? 'Artık yönetim paneline giremez.' : 'Şikâyetleri sonuçlandırabilir, üyeleri askıya alabilir ve silebilir. Yalnızca güvendiğin birini seç.'), secret()], u.admin ? 'Kaldır' : 'Yönetici yap', (f) => ({ action: u.admin ? 'yonetici-kaldir' : 'yonetici', password: f.get('password') }), 'Kaydedildi.');
  const fact = (k, v) => h('div', { class: 'row' }, h('dt', { class: 'soft grow' }, k), h('dd', {}, v));
  const self = u.username === me.username;
  return h('div', {}, topbar('Üye'), h('div', { class: 'pad stack settings admin' }, h('a', { class: 'group me', href: `/u/${u.username}` }, avatar(u, 'big'), h('span', { class: 'grow' }, h('b', {}, u.name || u.username, tick(u)), h('span', { class: 'soft line' }, `@${u.username}`), h('span', { class: 'line edit' }, 'Profili aç')), icon('next')),
    u.suspendedUntil && h('p', { class: 'state' }, icon('ban'), h('span', { class: 'grow' }, `Askıda. Bitiş: ${fullDate(u.suspendedUntil)}`)),
    h('div', { class: 'tiles' }, [[u.posts, 'Damga'], [u.comments, 'Yorum'], [u.followers, 'Takipçi'], [u.following, 'Takip'], [u.reports, 'Şikâyet'], [u.warned, 'Uyarı']].map(([n, label]) => h('div', { class: 'tile' }, h('span', { class: 'soft small' }, label), h('b', {}, num(n))))),
    h('dl', { class: 'card facts' }, fact('E-posta', u.email ? `${u.email}${u.verified ? '' : ', doğrulanmadı'}` : 'Bağlı değil'), fact('Hesap', u.private ? 'Gizli' : 'Herkese açık'), fact('Katıldı', fullDate(u.createdAt)), fact('Son giriş günü', u.seenAt ? fmt(u.seenAt, undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : 'Oturumu yok')),
    !self && !u.admin && settingGroup('İşlemler', setting('flag', 'Uyar', warn), u.suspendedUntil ? setting('ban', 'Askıyı kaldır', act(async () => { await api('POST', `/admin/users/${u.username}`, { action: 'aski-kaldir' }); pages.clear(); toast('Askı kaldırıldı.'); go(here(), true); })) : setting('ban', 'Askıya al', hold), me.official && setting('shield', 'Yönetici yap', role), setting('bin', 'Hesabı sil', erase, null, true)),
    !self && u.admin && !u.official && me.official && settingGroup('İşlemler', setting('shield', 'Yöneticiliği kaldır', role, null, true)),
    u.log.length > 0 && h('section', {}, h('h2', {}, 'Bu hesaba yapılanlar'), h('ul', { class: 'list card pad' }, u.log.map(logRow)))));
}
const logRow = (r) => h('li', { class: 'log' }, h('b', {}, r.action), r.target && [' ', h('span', {}, r.target)], r.detail && h('span', { class: 'line2 small' }, r.detail), h('span', { class: 'soft tiny line2' }, `${r.admin}, ${fullDate(r.createdAt)}`));
async function adminLog() {
  const list = h('ul', { class: 'list card pad' }); let last;
  const more = h('button', { class: 'btn alt small wide', onclick: act(() => load()) }, 'Daha eski');
  async function load() { const r = await api('GET', `/admin/log${last ? `?before=${last}` : ''}`); list.append(...r.rows.map(logRow)); last = r.rows.at(-1)?.id; more.hidden = !r.more; }
  await load();
  return list.children.length ? [h('p', { class: 'soft small' }, 'Yöneticilerin yaptığı işlemler. Kayıtlar bir yıl saklanır.'), list, more] : emptyBox('Kayıt yok', 'Yöneticilerin yaptığı her işlem burada görünür.', null, 'doc');
}
async function adminPosts() {
  const grid = h('ul', { class: 'stack' }); let last;
  const more = h('button', { class: 'btn alt small wide', onclick: act(() => load()) }, 'Daha fazla');
  const row = (p) => { const li = h('li', { class: 'card case row' }, h('button', { 'aria-label': 'Fotoğrafı büyüt', onclick: () => photoViewer(h, iconBtn, p.photos, 0, p.place.name) }, h('img', { src: p.thumb, alt: `${p.place.name}, @${p.user.username}`, loading: 'lazy' })),
    h('div', { class: 'grow' }, h('a', { class: 'name', href: `/yonetim/uye/${p.user.username}` }, `@${p.user.username}`), h('p', { class: 'small' }, h('a', { class: 'plainlink', href: `/d/${p.id}` }, p.place.name)), p.note && h('p', { class: 'note small' }, p.note), h('p', { class: 'soft tiny' }, longDate(p.takenAt, p.tz, p.hideTime))),
    iconBtn('bin', 'Damgayı sil', () => sheet('Damga silinsin mi?', (close) => form({ class: 'stack' }, [h('p', { class: 'soft' }, 'Kalıcı olarak silinir, sahibine bildirilir.'), field('Neden', h('input', { name: 'reason', maxlength: 200, placeholder: 'Kişiye gösterilir' }))], 'Sil', async (f) => { await api('DELETE', `/admin/posts/${p.id}`, { reason: f.get('reason') }); close(); li.remove(); pages.clear(); toast('Silindi.'); })))); return li; };
  async function load() { const r = await api('GET', `/admin/posts${last ? `?before=${last}` : ''}`); grid.append(...r.posts.map(row)); last = r.posts.at(-1)?.id; more.hidden = !r.more; }
  await load();
  return grid.children.length ? [h('p', { class: 'soft small' }, 'En yeniler önce. Gizli hesapların paylaşımları burada görünmez.'), grid, more] : emptyBox('Henüz damga yok', 'Paylaşılan damgalar burada sıralanır.', null, 'camera');
}
const announceForm = () => form({ class: 'stack' }, [h('p', { class: 'soft' }, 'Duyuru bütün üyelerin Bildirimler sayfasında görünür. Geri alınamaz.'),
  field('Başlık', h('input', { name: 'title', required: true, minlength: 3, maxlength: 60 })), field('Duyuru', h('textarea', { name: 'body', rows: 5, required: true, minlength: 3, maxlength: 400 })),
  switchRow('Telefonlara da gönder', 'Bildirime izin verenlerin telefonu çalar', { name: 'push' }), !demo && field('Senin şifren', passwordInput({ name: 'password', autocomplete: 'current-password' }))], 'Gönder', async (f, el) => {
  const { sent } = await api('POST', '/admin/announce', { ...Object.fromEntries(f), push: f.has('push') }); el.reset(); toast(`Duyuru ${num(sent)} üyeye gönderildi.`);
});
async function problemList() {
  const list = await api('GET', '/admin/problems');
  const box = h('ul', { class: 'stack' });
  const none = () => { if (!box.children.length) box.replaceWith(emptyBox('Bekleyen sorun yok', 'Üyelerin Ayarlar’dan bildirdiği sorunlar burada görünür.', null, 'chat')); };
  box.append(...list.map((p) => {
    const finish = async (reply) => { await api('POST', `/admin/problems/${p.id}`, { reply }); li.remove(); pages.clear(); toast(reply ? 'Yanıtın gönderildi.' : 'Kapatıldı.'); none(); };
    const answer = () => { const f = form({ class: 'stack' }, [h('p', { class: 'soft' }, `@${p.user.username} yanıtını Bildirimler sayfasında görür.`), h('textarea', { name: 'reply', rows: 4, required: true, minlength: 3, maxlength: 400, 'aria-label': 'Yanıt' })], 'Gönder ve kapat', async (data) => { await finish(data.get('reply')); d.close(); });
      const d = sheet('Yanıtla', () => f, '', () => d.isConnected && li.isConnected && !!f.elements.reply.value.trim()); };
    const li = h('li', { class: 'card case' }, h('div', { class: 'row' }, h('a', { class: 'name grow', href: `/yonetim/uye/${p.user.username}` }, `@${p.user.username}`), h('span', { class: 'soft small' }, ago(p.createdAt))),
      p.place && h('a', { class: 'plainlink', href: `/m/${p.place.id}` }, p.place.name), h('p', { class: 'note' }, p.body), p.device && h('p', { class: 'soft tiny' }, p.device),
      h('div', { class: 'row' }, h('button', { class: 'btn alt small grow', onclick: () => ask('Bildirim kapatılsın mı?', 'Yanıt gönderilmez ve bildirim silinir.', 'Kapat', () => finish('')) }, 'Kapat'), h('button', { class: 'btn small grow', onclick: answer }, 'Yanıtla')));
    return li;
  }));
  const page = h('div', {}, box); none();
  return page;
}
async function reportList() {
  const list = await api('GET', '/reports');
  const KIND = { post: 'Damga', comment: 'Yorum', tip: 'Mekan yorumu', user: 'Hesap' };
  const why = Object.fromEntries(REASONS);
  const box = h('ul', { class: 'stack' });
  const none = () => { if (!box.children.length) box.replaceWith(emptyBox('Bekleyen şikâyet yok', 'Yeni bir şikâyet gelince burada görünür.', null, 'flag')); };
  box.append(...list.map((r) => {
    const account = r.kind === 'user';
    const finish = (action, msg) => async () => { await api('POST', `/reports/${r.id}`, { action }); li.remove(); pages.clear(); toast(msg); none(); };
    const choose = () => menu('Ne yapılsın?', [
      ['Uyar', () => ask(`@${r.username} uyarılsın mı?`, account ? 'Kişiye uyarı bildirimi gider.' : 'İçerik yerinde kalır, kişiye uyarı bildirimi gider.', 'Uyar', finish('uyar', 'Uyarı gönderildi.'))],
      !account && ['İçeriği sil', () => ask('İçerik silinsin mi?', 'Kalıcı olarak silinir ve sahibine bildirilir.', 'Sil', finish('sil', 'Silindi.')), true],
      !r.admin && ['7 gün askıya al', () => ask(`@${r.username} askıya alınsın mı?`, `${account ? '' : 'İçerik silinir. '}Kişi 7 gün paylaşım ve yorum yapamaz.`, 'Askıya al', finish('aski', 'Hesap askıya alındı.')), true],
      account && !r.admin && ['Hesabı sil', () => ask('Hesap silinsin mi?', `@${r.username} hesabı bütün paylaşımlarıyla kalıcı olarak silinir. Aynı e-postayla bir yıl yeniden hesap açılamaz.`, 'Sil', finish('sil', 'Silindi.')), true]]);
    const photos = [r.photo, ...r.extra].filter(Boolean);
    const open = (list2, alt) => () => photoViewer(h, iconBtn, list2, 0, alt);
    const li = h('li', { class: 'card case' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, KIND[r.kind]), h('span', { class: 'soft small' }, `${num(r.count)} kişi, ${ago(r.createdAt)}`)),
      r.hidden && h('p', { class: 'state' }, icon('eye'), h('span', { class: 'grow' }, 'Çok şikâyet aldığı için gizlendi. Karar verince açılır ya da silinir.')),
      h('div', { class: 'row top' }, h('div', { class: 'grow' }, h('a', { class: 'name', href: `/u/${r.username}` }, `@${r.username}`), h('p', { class: 'note' }, r.text || 'Yazı yok'),
        r.postId && h('a', { class: 'plainlink small', href: `/d/${r.postId}` }, 'Damgayı aç'), r.placeId && h('a', { class: 'plainlink small', href: `/m/${r.placeId}` }, 'Mekanı aç'))),
      // Küçük hâli ayrı dosyadır; özel bir istemci başka bir görsel yüklemiş olabilir, ikisi de incelenir.
      photos.length > 0 && h('div', { class: 'evidence' }, photos.map((src, i) => h('button', { onclick: open(photos.slice(i), 'Şikâyet edilen fotoğraf') }, h('img', { src, alt: `Fotoğraf ${i + 1}` }), i ? `${i + 1}. fotoğraf` : 'Fotoğraf')), h('button', { onclick: open([r.thumb], 'Listelerdeki küçük hâli') }, h('img', { src: r.thumb, alt: 'Listelerdeki küçük hâli' }), 'Küçük hâli')),
      h('p', { class: 'small' }, h('b', {}, 'Neden: '), r.reasons.map((x) => why[x] ?? x).join(', ')),
      r.notes.map((t) => h('p', { class: 'small note' }, h('b', {}, 'Açıklama: '), t)), r.before && h('p', { class: 'small note' }, h('b', {}, 'Düzenlenmeden önce: '), r.before),
      (r.warned > 0 || r.suspended) && h('p', { class: 'small' }, h('b', {}, 'Geçmişi: '), [r.warned > 0 && `${r.warned} uyarı`, r.suspended && 'şu an askıda'].filter(Boolean).join(', ')),
      h('div', { class: 'row' }, h('button', { class: 'btn alt small grow', onclick: act(finish('kapat', 'Şikâyet kapatıldı.')) }, 'Sorun yok'), h('button', { class: 'btn red small grow', onclick: choose }, 'İşlem yap')));
    return li;
  }));
  const page = h('div', {}, box);
  none();
  return page;
}

/** Engellenen ve sessize alınan kişiler aynı düzende listelenir. */
async function peopleSettings(title, path, off, [label, done], hint, empty) {
  const people = await api('GET', path);
  const none = () => page.lastChild.replaceChildren(empty);
  const list = h('ul', { class: 'list card rows' }, people.map((b) => { const li = h('li', { class: 'row' }, avatar(b), h('span', { class: 'grow' }, h('b', { class: 'line' }, b.username), b.name && h('span', { class: 'soft line' }, b.name)),
    h('button', { class: 'btn alt small', onclick: act(async () => { await api('DELETE', `/users/${b.username}/${off}`); setTie(b.username, { muted: false }); pages.clear(); li.remove(); toast(done); if (!list.children.length) none(); }) }, label)); return li; }));
  const page = settingsPage(title, h('p', { class: 'soft' }, hint), list);
  if (!people.length) none();
  return page;
}
const mutedSettings = () => peopleSettings('Sessize alınanlar', '/me/muted', 'mute', ['Sesini aç', 'Yeniden akışında görünecek.'], 'Bu kişilerin damgaları akışında ve “bu hafta” bölümünde görünmez. Onların haberi olmaz.',
  emptyBox('Sessize aldığın kimse yok', 'Takipten çıkmadan birinin damgalarını akışında gizleyebilirsin. Profilindeki ya da damgasındaki üç noktaya dokun.', null, 'quiet'));
const blockedSettings = () => peopleSettings('Engellenenler', '/me/blocked', 'block', ['Engeli kaldır', 'Engel kaldırıldı.'], 'Bu kişilerle birbirinizin profilini, paylaşımlarını ve yorumlarını göremezsiniz.',
  emptyBox('Engellediğin kimse yok', 'Rahatsız eden birini profilindeki üç noktadan engelleyebilirsin. Seni göremez, ona haber de gitmez.', null, 'ban'));

async function postPage(id) {
  const post = await api('GET', `/posts/${id}`);
  const n = visit;
  // Mühür basıldıktan hemen sonra yerin hikâyesi açılır.
  const fresh = justPosted?.id === post.id ? justPosted : null;
  if (fresh && (post.place.story || fresh.first || fresh.completed.length || fresh.earned.length || fresh.waitsUntil)) {
    setTimeout(() => {
      if (n !== visit) return;
      sheet(post.place.name, (close) => h('div', { class: 'stack told' }, fresh.completed.length ? fresh.completed.map(tourmark) : postmark(post.place, post.takenAt, post.tz, post.hideTime),
        fresh.completed.map((t) => h('p', { class: 'center' }, h('b', {}, `“${t.name}” rotasını tamamladın!`), ' Özel mühür pasaportunda.')),
        fresh.earned.map((b, i) => h('div', { class: 'earned', style: `--i:${i}` }, badgeGlyph(b), h('span', {}, h('b', {}, b.name), h('small', {}, `Yeni rozet: ${b.hint}`)))),
        fresh.waitsUntil && h('p', { class: 'center' }, `Damgan basıldı, şimdilik yalnızca sen görüyorsun. Yayınlanma: ${soon(fresh.waitsUntil)}`),
        fresh.first && h('p', { class: 'center' }, h('b', {}, 'Buraya ilk damgayı sen bastın.'), ' Adın mekanın sayfasında.'), post.place.story && story(post.place),
        h('button', { class: 'btn', onclick: close }, 'Devam et'), !fresh.waitsUntil && h('button', { class: 'btn alt', onclick: () => { close(); storySheet(post); } }, 'Hikâye olarak paylaş')));
    }, 1300);
  }
  return h('div', {}, topbar('Damga'), postCard(post, { detail: true }));
}

// ---- Çekim ----
const WHEN = [[0, 'Hemen', 'Damga hemen görünür'], [60, '1 saat sonra'], [180, '3 saat sonra'], [1440, 'Yarın bu saatte']];
const MAX_PHOTOS = 4;
/** Bulunan yerlerden seçim listesi. Yakında bilinen bir yer yoksa ilk seçenek bölgenin adıdır, böylece her yerde damga basılabilir. */
function placeOptions(candidates, area) {
  const options = [...candidates.map((c) => ({ ...c, hint: [c.hood && 'Bulunduğun mahalle', where(c), c.distance != null && `${c.distance} m uzakta`].filter(Boolean).join(', ') })),
    { key: 'custom', name: 'Başka bir yer', hint: 'Adını kendin yaz', city: area?.city, country: area?.country }];
  if (area?.city) options.splice(candidates.length ? options.length : 0, 0, { key: 'area', kind: 'area', name: where(area), hint: candidates.length ? 'Mekanı gizle, yalnızca bölgeyi göster' : 'Bulunduğun bölge' });
  return options;
}
const placeChoice = (o, checked) => h('label', { class: 'choice' }, h('input', { type: 'radio', name: 'placeKey', value: o.key, checked }), h('span', { class: 'grow' }, o.name, h('small', {}, o.hint)));
/** Yanlış seçilen yeri düzeltme: basıldıktan sonraki 24 saat, o an yakında bulunan yerler arasından. */
async function fixPlace(post, done) {
  const { candidates, area, current } = await api('GET', `/posts/${post.id}/place`);
  const custom = h('input', { name: 'placeName', maxlength: 60, placeholder: 'Mekanın adı', 'aria-label': 'Mekanın adı', hidden: true });
  const f = form({ class: 'stack' }, [h('p', { class: 'soft small' }, 'Fotoğrafı çektiğinde yakınında bulunan yerler. Beğeniler ve yorumlar kalır.'),
    h('fieldset', { onchange: () => { custom.hidden = f.elements.placeKey.value !== 'custom'; if (!custom.hidden) custom.focus(); } }, h('legend', {}, 'Doğrusu hangisi?'), placeOptions(candidates, area).map((o) => placeChoice(o, o.key === current || (o.key === 'area' && current.startsWith('area:')))), custom)], 'Yeri değiştir', async (data) => {
    if (!data.get('placeKey')) throw new Error('Bir yer seç.');
    const next = await api('PUT', `/posts/${post.id}/place`, { placeKey: data.get('placeKey'), placeName: data.get('placeName') });
    d.close(); done(next); toast('Yer düzeltildi.');
  });
  const start = f.elements.placeKey.value;
  const d = sheet('Yeri düzelt', () => f, 'fixing', () => f.elements.placeKey.value !== start);
}
async function capture() {
  if (me.needsEmail) return mailFirst();
  const root = h('div', { class: 'capture' }); const turn = visit;
  let stream = null; let facing = 'environment'; let closed = false; let starting = 0;
  let draft = null;         // çekilen fotoğraflar ve yazılanlar; telefonda da saklanır
  let kept = await outbox.draft(me.username);
  if (turn !== visit) return root; // bu sırada başka sayfaya geçilmiş
  let spot = null;          // { point, options } ya da { error }
  let onSpot = () => {};    // konum bilgisi değişince ekranı yeniler
  let finding = 0; let writing;
  const stop = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
  const keep = () => { clearTimeout(writing); writing = setTimeout(() => { if (draft) outbox.saveDraft(me.username, draft); }, 300); };
  const forget = async () => { clearTimeout(writing); draft = null; await outbox.dropDraft(me.username); };
  cleanup = () => { closed = true; stop(); clearTimeout(writing); if (draft) outbox.saveDraft(me.username, draft); };
  const dark = (on) => document.body.classList.toggle('dark', on);

  // Mekan, kamera açıkken aranmaya başlar; fotoğraf çekildiğinde çoğunlukla hazırdır.
  async function find(point) {
    const n = ++finding;
    spot = null; onSpot();
    let next;
    try {
      point ??= await locate();
      try {
        const { candidates, area } = await api('POST', '/nearby', point);
        const options = placeOptions(candidates, area);
        next = { point, options };
      } catch (e) {
        if (!e.offline) throw e;
        next = { point, offline: true, options: [{ key: 'auto', name: 'Mekanı sonra bul', hint: 'İnternet gelince, çektiğin yere göre seçilir' }, { key: 'custom', name: 'Başka bir yer', hint: 'Adını kendin yaz' }] };
      }
    } catch (e) { next = { error: e.message, denied: e.denied }; }
    if (closed || n !== finding) return;
    spot = next; if (draft && spot.point) { draft.point = spot.point; keep(); }
    onSpot();
  }

  /** Vizör. `adding`: var olan damgaya bir fotoğraf daha. */
  function viewfinder() {
    dark(true);
    const adding = !!draft;
    const video = h('video', { playsinline: true, autoplay: true });
    video.muted = true;
    const msg = h('p', { class: 'msg', role: 'status' });
    const chip = h('div', { class: 'chip', role: 'status' });
    onSpot = () => chip.replaceChildren(icon('pin'), !spot ? 'Mekan aranıyor…' : spot.error ? 'Konum bulunamadı' : spot.offline ? 'İnternet yok, damgan bekleyecek' : spot.options[0].key === 'custom' ? 'Yeni bir yer' : spot.options[0].name);
    onSpot();
    const taken = (photo, thumb, takenAt) => {
      starting++; stop();
      draft ??= { shots: [], takenAt, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, note: '', people: [], placeKey: null, placeName: '', delay: 0, hideTime: false, point: spot?.point ?? null, client: crypto.randomUUID?.() ?? `${takenAt}-${Math.random().toString(36).slice(2)}` };
      draft.shots.push({ photo, thumb }); kept = null; keep(); compose();
    };
    const retry = h('button', { class: 'btn alt small', hidden: true, onclick: () => open() }, 'Tekrar dene');
    const help = h('button', { class: 'btn alt small', hidden: true, onclick: permitSheet }, 'Nasıl açarım?');
    const pick = demo && h('label', { class: 'btn alt small file', hidden: true }, 'Fotoğraf seç', h('input', { type: 'file', accept: 'image/*', onchange: async (e) => {
      try { const [p, t] = await Promise.all([1200, 450].map((n) => fileToJpeg(e.target.files[0], 0.8, n))); taken(p, t, Date.now()); } catch (err) { toast(err.message); }
    } }));
    // Yakınlaştırma: kamera destekliyorsa mercekle, yoksa görüntü kırpılarak.
    let zoom = 1; let lens = null; let light = false;
    const steps = [1, 2, 3].map((z) => h('button', { type: 'button', 'aria-label': `${z} kat yakınlaştır`, onclick: () => setZoom(z) }, `${z}x`));
    const zooms = h('div', { class: 'zooms', hidden: true }, steps);
    let busy = false;
    function setZoom(z) {
      zoom = Math.min(lens ? Math.min(8, lens.max / Math.max(1, lens.min)) : 4, Math.max(1, z));
      steps.forEach((b, i) => b.setAttribute('aria-pressed', String(Math.round(zoom) === i + 1)));
      if (!lens) { video.style.transform = `scale(${zoom})`; return; }
      if (busy) return;
      busy = true;
      stream?.getVideoTracks()[0].applyConstraints({ advanced: [{ zoom: Math.max(1, lens.min) * zoom }] }).catch(() => { lens = null; setZoom(zoom); }).finally(() => { busy = false; });
    }
    const flash = iconBtn('flash', 'Flaş', async () => {
      light = !light;
      try { await stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: light }] }); } catch { light = false; toast('Flaş açılamadı.'); }
      flash.setAttribute('aria-pressed', String(light)); flash.classList.toggle('on', light);
    });
    flash.hidden = true;
    let pinch = 0; const gap = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const waiting = !adding && kept && h('div', { class: 'kept' }, h('img', { src: kept.shots[0].thumb ?? kept.shots[0].photo, alt: '' }), h('span', { class: 'grow' }, 'Yarım kalan damgan var'),
      h('button', { class: 'btn small red', onclick: () => { draft = { ...kept }; delete draft.id; delete draft.user; kept = null; starting++; stop(); if (draft.point) find(draft.point); compose(); } }, 'Devam et'),
      iconBtn('bin', 'Taslağı sil', () => ask('Taslak silinsin mi?', 'Fotoğraf ve yazdıkların silinir.', 'Sil', async () => { kept = null; await outbox.dropDraft(me.username); waiting.remove(); })));
    const frame = h('div', { class: 'frame', ontouchstart: (e) => { if (e.touches.length === 2) pinch = gap(e.touches) / zoom; }, ontouchmove: (e) => { if (e.touches.length === 2 && pinch) { e.preventDefault(); setZoom(gap(e.touches) / pinch); } } },
      video, h('div', { class: 'msgbox' }, msg, help, retry, pick), chip, zooms, waiting);
    const shutter = h('button', { class: 'shutter', 'aria-label': 'Fotoğraf çek', disabled: true, onclick: () => {
      const z = lens ? 1 : zoom; const [w, hh] = [video.videoWidth, video.videoHeight];
      const [photo, thumb] = [1350, 450].map((n) => cropJpeg(video, w, hh, 0.8, n, z));
      taken(photo, thumb, Date.now());
    } });
    async function open() {
      const n = ++starting;
      stop(); shutter.disabled = true; retry.hidden = true; help.hidden = true; if (pick) pick.hidden = true; zooms.hidden = true; flash.hidden = true;
      msg.textContent = 'Kamera açılıyor…';
      try {
        if (!navigator.mediaDevices) throw new Error('Kamera yalnızca güvenli (https) adreste açılır.');
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } } });
        if (closed || n !== starting) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s; video.srcObject = s;
        await video.play();
        const can = s.getVideoTracks()[0].getCapabilities?.() ?? {};
        lens = can.zoom?.max > 1 ? can.zoom : null; light = false; flash.hidden = !can.torch; flash.classList.remove('on');
        zooms.hidden = false; setZoom(1);
        msg.textContent = ''; shutter.disabled = false;
      } catch (e) {
        if (closed || n !== starting) return;
        msg.textContent = { NotAllowedError: demo ? 'Kamera burada açılamıyor. Bir fotoğraf seçerek devam edebilirsin.' : 'Kamera izni kapalı.',
          NotFoundError: 'Bu cihazda kamera bulunamadı.', NotReadableError: 'Kamerayı başka bir uygulama kullanıyor.' }[e.name] ?? e.message;
        retry.hidden = false; if (pick) pick.hidden = false; else help.hidden = e.name !== 'NotAllowedError';
      }
    }
    root.className = 'capture live';
    root.replaceChildren(h('header', { class: 'row' }, iconBtn('close', adding ? 'Damgaya dön' : 'Kapat', () => { if (adding) { starting++; stop(); compose(); } else goBack(); }), h('span', { class: 'grow' }), flash), frame, h('div', { class: 'controls' }, h('span'), shutter,
      iconBtn('flip', 'Kamerayı çevir', () => { facing = facing === 'user' ? 'environment' : 'user'; open(); })));
    open();
  }

  const leave = () => menu('Damgan yarım kaldı', [['Taslak olarak sakla ve çık', () => goBack()], ['Fotoğrafı sil, yeniden çek', async () => { await forget(); find(); viewfinder(); }], ['Sil ve çık', async () => { await forget(); goBack(); }, true]]);
  function compose() {
    dark(false);
    const { takenAt, tz } = draft;
    const shot = h('div', { class: 'shot' }, h('div', { class: 'strip' }, draft.shots.map((s, i) => h('img', { src: s.photo, alt: `Çektiğin fotoğraf ${i + 1}` }))));
    const strip = h('div', { class: 'row shots' }, draft.shots.map((s, i) => h('div', {}, h('img', { src: s.thumb ?? s.photo, alt: '' }), draft.shots.length > 1 && iconBtn('close', `${i + 1}. fotoğrafı çıkar`, () => { draft.shots.splice(i, 1); keep(); compose(); }))),
      draft.shots.length < MAX_PHOTOS && h('button', { type: 'button', class: 'add', onclick: viewfinder }, icon('plus'), 'Fotoğraf ekle'));
    const box = h('div');
    const custom = h('input', { name: 'placeName', maxlength: 60, placeholder: 'Mekanın adı', 'aria-label': 'Mekanın adı', hidden: true, value: draft.placeName, oninput: () => { draft.placeName = custom.value; keep(); stamp(); } });
    const chosen = () => spot?.options?.find((o) => o.key === box.querySelector('input:checked')?.value);
    const stamp = () => {
      const c = chosen();
      custom.hidden = c?.key !== 'custom';
      shot.querySelector('.mark')?.remove();
      if (c) shot.append(postmark(c.key === 'custom' ? { ...c, name: custom.value.trim() || 'Mekan' } : c.key === 'auto' ? { name: 'Yeni damga' } : c, takenAt, tz, draft.hideTime));
    };
    onSpot = () => {
      if (!spot) box.replaceChildren(h('p', { class: 'soft', role: 'status' }, 'Mekan aranıyor…'));
      else if (spot.error) box.replaceChildren(...noSpot({ message: spot.error, denied: spot.denied }), h('button', { type: 'button', class: 'link', onclick: () => find() }, 'Konumu tekrar bul'));
      else {
        const more = h('button', { type: 'button', class: 'link other', 'aria-expanded': 'false', onclick: () => fold2(false) }, 'Başka yer seç');
        const fold2 = (on) => { set.classList.toggle('folded', on); more.hidden = !on; };
        const start = Math.max(0, spot.options.findIndex((o) => o.key === draft.placeKey));
        // Seçilen yer tek satırda durur, diğerleri istenince açılır.
        const set = h('fieldset', { onchange: () => { draft.placeKey = chosen()?.key; keep(); stamp(); fold2(true); if (!custom.hidden) custom.focus(); } }, h('legend', {}, 'Neredesin?'),
          spot.options.map((o, i) => placeChoice(o, i === start)), custom);
        fold2(true);
        box.replaceChildren(set, more,
          demo ? '' : h('a', { class: 'soft tiny', href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener' }, 'Yer bilgisi © OpenStreetMap katkıcıları'));
      }
      stamp();
    };
    const people = peoplePicker(draft.people, (list) => { draft.people = list; keep(); });
    const when = h('select', { 'aria-label': 'Ne zaman görünsün?', onchange: () => { draft.delay = Number(when.value); keep(); } }, WHEN.map(([v, l]) => h('option', { value: v, selected: draft.delay === v }, l)));
    root.className = 'capture';
    root.replaceChildren(h('header', { class: 'topbar' }, iconBtn('back', 'Geri', leave), h('h1', {}, 'Yeni damga')), h('div', { class: 'compose' }, h('div', { class: 'stack' }, shot, strip),
      form({ class: 'stack' }, [box, spotPicker(h, () => { draft.placeKey = null; find(); }), h('textarea', { name: 'note', rows: 2, maxlength: 300, 'data-tag': true, placeholder: 'Bir şeyler yaz, @arkadaşını etiketle', 'aria-label': 'Açıklama', oninput: (e) => { draft.note = e.target.value; keep(); } }, draft.note), people.btn,
        h('label', { class: 'choice pickwhen' }, icon('clock'), h('span', { class: 'grow' }, 'Ne zaman görünsün?', h('small', {}, 'Orada olduğun belli olmasın istersen geciktir')), when),
        switchRow('Saati gizle', 'Damgada saat yerine gün yazar', { checked: draft.hideTime, onchange: (e) => { draft.hideTime = e.target.checked; keep(); stamp(); } })],
      'Paylaş', async () => {
        if (!spot?.point || !chosen()) throw new Error('Paylaşmak için önce konumun bulunmalı.');
        const item = { ...draft, point: spot.point, placeKey: chosen().key, placeName: custom.value };
        let p;
        try { p = await api('POST', '/posts', payload(item)); } catch (e) {
          if (!e.offline) throw e;
          await outbox.add(me.username, item); await forget(); pages.clear();
          toast('İnternet yok. Damgan telefonunda bekliyor, bağlantı gelince gönderilecek.'); go('/bekleyen', true); return;
        }
        await forget();
        justPosted = p; pages.clear(); go(`/d/${p.id}`, true);
      })));
    scrollTo(0, 0);
    onSpot();
  }
  find();
  viewfinder();
  return root;
}

// ---- Yönlendirme ----
const ROUTES = [
  [/^\/harita(?:\/(yakin))?$/, mapPage, 'Harita'], [/^\/bekleyen$/, waitingPage, 'Bekleyenler'], [/^\/ayarlar\/gizlilik$/, privacySettings, 'Hesap gizliliği'], [/^\/ayarlar\/sessiz$/, mutedSettings, 'Sessize alınanlar'],
  [/^\/$/, feed, 'Damga'], [/^\/kesfet$/, explore, 'Keşfet'], [/^\/cek$/, capture, 'Fotoğraf çek'], [/^\/bildirimler$/, notificationsPage, 'Bildirimler'], [/^\/ayarlar$/, settings, 'Ayarlar'], [/^\/ayarlar\/profil$/, profileSettings, 'Profili düzenle'], [/^\/ayarlar\/gorunum$/, lookSettings, 'Görünüm'],
  [/^\/ayarlar\/bildirimler$/, pushSettings, 'Bildirim ayarları'], [/^\/ayarlar\/sorun$/, problemPage, 'Sorun bildir'], [/^\/ayarlar\/eposta$/, mailSettings, 'E-posta'], [/^\/ayarlar\/engellenenler$/, blockedSettings, 'Engellenenler'],
  [/^\/ozet\/(\d{4})$/, recapPage, 'Yıl özeti'], [/^\/rota\/([a-z0-9_.]+)$/, tourPage, 'Rota'], [/^\/pasaport\/(\d{4})$/, posterPage, 'Basılacak pasaport'],
  [/^\/davet\/([a-z0-9_.]+)$/, profile, 'Profil'], [/^\/hosgeldin$/, hello, 'Hoş geldin'], [/^\/kvkk$/, legalPage('kvkk'), 'KVKK'], [/^\/kosullar$/, legalPage('kosullar'), 'Kullanım koşulları'],
  [/^\/sifre$/, forgotPage, 'Şifremi unuttum'], [/^\/sifre\/([\w-]+)$/, resetPage, 'Yeni şifre'],
  [/^\/u\/([a-z0-9_.]+)$/, profile, 'Profil'], [/^\/d\/(\d+)$/, postPage, 'Damga'], [/^\/m\/(\d+|[a-z]+:[a-z0-9-]+)$/, placePage, 'Mekan'],
  [/^\/p\/([\w-]+)$/, sharedPage, 'Damga'], [/^\/onay\/([\w-]+)$/, verifyPage, 'E-posta'], [/^\/yonetim\/uye\/([a-z0-9_.]+)$/, memberPage, 'Üye'], [/^\/yonetim(?:\/(sikayetler|sorunlar|uyeler|damgalar|duyuru|kayit)(?:\/(?:askida|postasiz))?)?$/, adminPage, 'Yönetim'],
  [/^\/ayarlar\/kullanici-adi$/, nameSettings, 'Kullanıcı adı'], [/^\/ayarlar\/sifre$/, passwordSettings, 'Şifre'], [/^\/ayarlar\/verilerim$/, dataSettings, 'Verilerimi indir'],
];
// Deneme sürümü adres çubuğunu kullanamaz; geçmişini `trail` tutar.
const trail = ['/'];
let at = demo ? 0 : history.state?.i ?? 0;
const pages = new Map(); // geri dönünce sayfa kaldığı yerden açılsın diye
const here = () => (demo ? trail[at] : location.pathname);
let shown = null;
const stash = () => { if (shown && me && here() !== '/cek') pages.set(at, { node: shown, y: scrollY }); };

/** Kaydedilmemiş yazı varsa doğru döner; sayfa değişince sıfırlanır. */
let unsaved = null;
const leaving = (then) => { if (!me || !unsaved?.()) return false; unsavedAsk(() => { unsaved = null; shown = null; then(); }); return true; };
addEventListener('beforeunload', (e) => { if (unsaved?.()) e.preventDefault(); });
function go(url, replace = false) {
  if (leaving(() => go(url, replace))) return;
  if (!replace) { stash(); at++; }
  for (const k of pages.keys()) if (k >= at) pages.delete(k);
  if (demo) { trail.length = at; trail[at] = url; } else history[replace ? 'replaceState' : 'pushState']({ i: at }, '', url);
  route();
}
function goBack() {
  if (leaving(goBack)) return;
  if (at === 0) go('/', true);
  else if (demo) { stash(); at--; route(true); } else history.back();
}
let dot = 0;
function setDot(n) { dot = n; tabs.querySelector('.bell')?.classList.toggle('dot', n > 0); }
async function pollDot() {
  if (!me || document.hidden) return;
  try { setDot((await request('GET', '/notifications/count')).count); } catch { /* bir sonrakinde denenir */ }
}
setInterval(() => { pollDot(); sendWaiting(); }, 45e3);
addEventListener('online', () => sendWaiting());

const fullScreen = (path) => (path === '/cek' && !me.needsEmail) || path.startsWith('/ozet/');
const OPEN = /^\/(kvkk|kosullar|sifre|p|onay)(\/|$)/; // giriş yapmadan açılan sayfalar
const toTop = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
/** Geniş ekranda logo yan menünün üstündedir (style.css, #tabs::before). */
tabs.addEventListener('click', (e) => { if (e.target === tabs && e.offsetY < 76) { if (here() !== '/') go('/'); else if (scrollY > 0) toTop(); else refresh(); } });
function drawTabs(path) {
  tabs.hidden = !me || fullScreen(path) || path === '/hosgeldin';
  if (!me) return;
  const own = `/u/${me.username}`;
  tabs.replaceChildren(...[['/', 'home', 'Akış'], ['/kesfet', 'search', 'Keşfet'], ['/cek', 'camera', 'Fotoğraf çek'], ['/bildirimler', 'bell', 'Bildirimler'], [own, null, 'Profil']]
    .map(([href, i, label]) => h('a', { href, 'aria-label': label, class: href === '/cek' ? 'shoot' : i === 'bell' ? `bell${dot ? ' dot' : ''}` : null, 'aria-current': href === path ? 'page' : null }, i ? icon(i) : avatar(me, 'mini'), h('span', { class: 'tabname' }, label), href === '/cek' && h('svg', { class: 'seal', viewBox: '0 0 200 200', 'aria-hidden': 'true' }, h('path', { d: SHAPES.tirtik.outer })))));
}
// ---- Geniş ekranda sağdaki öneriler ----
const side = h('aside', { id: 'side', 'aria-label': 'Öneriler', hidden: true });
document.body.append(side);
const wide = matchMedia('(min-width: 1260px)');
let sideFor = null; // önerileri yüklenen kullanıcı ve zamanı
async function drawSide(path) {
  side.hidden = !me || !wide.matches || fullScreen(path) || /^\/(hosgeldin|kesfet|yonetim|pasaport)/.test(path);
  side.classList.toggle('noface', path === '/bildirimler'); // o sayfada kişi önerileri zaten var
  if (!me) { sideFor = null; side.replaceChildren(); }
  if (side.hidden || (sideFor?.name === me.username && Date.now() - sideFor.at < 5 * 60e3)) return;
  const mine = sideFor = { name: me.username, at: Date.now() };
  try {
    const [places, people] = await Promise.all([api('GET', '/places'), api('GET', '/suggestions')]);
    if (sideFor !== mine) return;
    side.replaceChildren(...[places.length && h('section', {}, h('h2', {}, 'Popüler yerler'), h('ul', { class: 'list card rows' }, places.slice(0, 5).map(placeRow))),
      people.length && h('section', { class: 'faces5' }, h('h2', {}, 'Takip edebileceklerin'), h('ul', { class: 'list card rows' }, people.slice(0, 4).map(userRow)))].filter(Boolean));
  } catch { sideFor = null; /* öneriler olmadan da sayfa çalışır */ }
}
wide.addEventListener('change', () => drawSide(here()));
async function route(restore = false, quiet = false) {
  const n = ++visit; unsaved = null;
  cleanup?.(); cleanup = null;
  document.querySelectorAll('dialog').forEach((d) => d.close());
  const path = here();
  drawTabs(path); drawSide(path);
  document.body.classList.toggle('dark', !!me && path.startsWith('/ozet/'));
  if (!me && !OPEN.test(path)) { shown = null; document.title = 'Damga'; view.replaceChildren(welcome()); return; }
  const hit = ROUTES.map(([re, fn, t]) => [re.exec(path), fn, t]).find(([m]) => m);
  document.title = !hit || hit[2] === 'Damga' ? 'Damga' : `${hit[2]} · Damga`;
  pollDot();
  const kept = restore && pages.get(at);
  if (kept) { shown = kept.node; view.replaceChildren(shown); scrollTo(0, kept.y); return; }
  const wait = setTimeout(() => { if (n === visit && !quiet) { view.replaceChildren(h('div', { class: 'skeleton', role: 'status', 'aria-label': 'Yükleniyor' }, h('i'), h('i'), h('i'))); scrollTo(0, 0); } }, 120);
  let page;
  try {
    if (!hit) throw Object.assign(new Error('Bu sayfa bulunamadı.'), { status: 404 });
    page = await hit[1](hit[0][1]);
  } catch (e) {
    if (quiet && ![401, 404, 410].includes(e.status)) { clearTimeout(wait); if (n === visit) toast(e.message); return; } // eldeki sayfa ekranda kalır
    // Olmayan bir şeyi yeniden denemek işe yaramaz; yalnızca geçici sorunlarda "Tekrar dene" çıkar.
    const lost = [404, 410].includes(e.status);
    if (lost) document.title = 'Bulunamadı · Damga';
    page = h('div', {}, topbar(lost ? 'Bulunamadı' : 'Bağlantı sorunu'), lost ? emptyBox(e.message, 'Silinmiş, adı değişmiş ya da bağlantı hatalı olabilir.', h('a', { class: 'btn', href: '/' }, me ? 'Akışa dön' : 'Damga’ya git'), 'search')
      : emptyBox(e.offline ? 'İnternet yok' : 'Sayfa açılamadı', e.offline ? 'Bağlantı gelince yeniden dene. Bu arada fotoğraf çekebilirsin; damgan telefonunda bekler, internet gelince kendiliğinden gönderilir.' : e.message,
        h('div', { class: 'stack' }, h('button', { class: `btn${e.offline ? ' alt' : ''}`, onclick: () => route() }, 'Tekrar dene'), e.offline && me && h('a', { class: 'btn red', href: '/cek' }, 'Fotoğraf çek')), 'flip'));
  }
  clearTimeout(wait);
  if (n !== visit) return;
  shown = page;
  view.replaceChildren(page);
  scrollTo(0, 0);
  view.focus({ preventScroll: true });
}
// ---- Aşağı çekince yenileme ----
const pull = h('div', { id: 'pull', role: 'status' }, h('span', { class: 'spin', 'aria-hidden': 'true' }, h('svg', { class: 'arc', viewBox: '0 0 40 40' }, h('circle', { cx: 20, cy: 20, r: 18, pathLength: 100 })), icon('pin')), h('span', {}));
document.body.prepend(pull);
const PULL = 64; // yenilemenin başladığı mesafe
let refreshing = false; let hand = null;
const drag = (d, ease = false) => {
  view.classList.toggle('settle', ease); view.style.translate = d ? `0 ${d}px` : '';
  pull.style.opacity = Math.min(1, d / PULL); pull.style.setProperty('--full', Math.min(100, (d / PULL) * 100));
};
async function refresh() {
  if (refreshing || !me) return;
  refreshing = true;
  pull.classList.add('busy'); pull.lastChild.textContent = 'Yenileniyor'; drag(PULL, true);
  const open = [...view.querySelectorAll('.feedtabs button, .segments button')].findIndex((b) => b.getAttribute('aria-pressed') === 'true');
  keepTab = open < 0 ? null : open;
  try { pages.clear(); ties.clear(); sideFor = null; await Promise.all([route(false, true), new Promise((ok) => setTimeout(ok, 600))]); } finally { // çok hızlı bitince yazı okunmadan kaybolmasın
    keepTab = null; refreshing = false; pull.classList.remove('busy'); drag(0, true); setTimeout(() => { if (!refreshing) pull.lastChild.textContent = ''; }, 250);
  }
}
/** Yazı yazılan, harita ya da kamera olan sayfalarda ve arama açıkken çekmek yenilemez. */
const canPull = () => !!me && !refreshing && scrollY <= 0 && (/^\/(kesfet|bildirimler)?$/.test(here()) || /^\/(u|m)\/[^/]+$/.test(here())) && !document.querySelector('dialog[open], .found:not([hidden])') && !document.activeElement?.matches('input, textarea, select');
document.addEventListener('touchstart', (e) => { hand = e.touches.length === 1 && canPull() ? { x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0, on: false } : null; }, { passive: true });
document.addEventListener('touchmove', (e) => {
  if (!hand) return;
  const dx = e.touches[0].clientX - hand.x; const dy = e.touches[0].clientY - hand.y;
  if (!hand.on) {
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
    if (e.touches.length > 1 || dy <= Math.abs(dx) || scrollY > 0) { hand = null; return; } // yana kaydırma ya da normal gezinme
    hand.on = true;
  }
  if (e.cancelable) e.preventDefault();
  hand.d = Math.max(0, Math.min(PULL * 1.5, dy * .5));
  drag(hand.d); pull.lastChild.textContent = hand.d >= PULL ? 'Bırak, yenilensin' : 'Yenilemek için çek';
}, { passive: false });
const letGo = () => { const done = hand; hand = null; if (!done?.on) return; if (done.d >= PULL) refresh(); else drag(0, true); };
document.addEventListener('touchend', letGo);
document.addEventListener('touchcancel', () => { if (hand?.on) drag(0, true); hand = null; });

document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href^="/"]');
  if (!a || a.hasAttribute('download') || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
  ev.preventDefault();
  const url = a.getAttribute('href');
  if (url === here() && a.closest('#tabs') && scrollY > 0) toTop();
  else go(url, url === here());
});
if (!demo) {
  history.scrollRestoration = 'manual';
  history.replaceState({ i: at }, '');
  let undoing = false;
  addEventListener('popstate', (e) => {
    if (undoing) { undoing = false; return; }
    // Telefonun geri hareketi: adres değişmiş olur, sormak için önce geri konur.
    const step = (e.state?.i ?? 0) - at;
    if (step && leaving(() => history.go(step))) { undoing = true; history.go(-step); return; }
    // Adres çoktan değişti; ekrandaki sayfa eski sırasına kaydedilir.
    if (shown && me && !cleanup) pages.set(at, { node: shown, y: scrollY });
    at = e.state?.i ?? 0;
    route(true);
  });
}

/** Açılış ekranı ilk sayfa hazır olunca kalkar; logo göz kırpmasın diye en az kısa bir süre durur. */
async function dropSplash() {
  const splash = $('splash');
  await new Promise((r) => { setTimeout(r, Math.max(0, 1100 - performance.now())); });
  splash.classList.add('gone');
  setTimeout(() => splash.remove(), 350);
}
/** Yazarken @ işaretinden sonra kişi önerir. Yalnız @ yazılınca takip ettiklerin gelir. */
let tagTurn = 0;
const tagBox = h('div', { class: 'tagbox', role: 'group', 'aria-label': 'Etiketlenecek kişiler' });
const tagWord = (el) => /(?:^|[\s(])@([\p{L}\d_.]{0,30})$/u.exec(el.value.slice(0, el.selectionStart))?.[1];
function closeTags() { tagTurn++; tagBox.remove(); }
async function suggestTags(el) {
  const word = tagWord(el); const n = ++tagTurn;
  if (word === undefined) { tagBox.remove(); return; }
  await new Promise((ok) => { setTimeout(ok, 150); });
  if (n !== tagTurn) return;
  let people = [];
  try { people = await api('GET', word ? `/users?q=${encodeURIComponent(word)}` : `/users/${me.username}/following`); } catch { /* öneri gelmezse ad elle yazılır */ }
  if (n !== tagTurn || !el.isConnected || document.activeElement !== el) return;
  people = people.filter((u) => u.username !== me.username).slice(0, 4);
  if (!people.length || (people.length === 1 && people[0].username === word.toLowerCase())) { tagBox.remove(); return; }
  tagBox.replaceChildren(...people.map((u) => h('button', { type: 'button', onclick: () => {
    const end = el.selectionStart; const start = end - word.length - 1; const name = `@${u.username} `;
    if (el.value.length - (end - start) + name.length > el.maxLength) { toast('Yazı sınırına geldin.'); return; }
    el.setRangeText(name, start, end, 'end'); el.focus(); el.dispatchEvent(new Event('input', { bubbles: true }));
  } }, avatar(u, 'mini'), h('b', {}, u.username, tick(u)), u.name && h('span', { class: 'soft line' }, u.name))));
  if (tagBox.parentElement !== el.parentElement) el.after(tagBox);
}
tagBox.addEventListener('pointerdown', (e) => e.preventDefault()); // dokununca klavye kapanmasın
document.addEventListener('input', ({ target: el }) => { if (el.matches?.('[data-tag]')) suggestTags(el); });
document.addEventListener('focusout', (e) => { if (e.target.matches?.('[data-tag], .tagbox button') && !tagBox.contains(e.relatedTarget) && !e.relatedTarget?.matches?.('[data-tag]')) closeTags(); });
document.addEventListener('keydown', (e) => {
  if (!tagBox.isConnected || !e.target.matches?.('[data-tag], .tagbox button')) return;
  const all = [...tagBox.children]; const i = all.indexOf(document.activeElement); const el = tagBox.parentElement.querySelector('[data-tag]');
  if (e.key === 'Escape') { e.preventDefault(); el.focus(); closeTags(); } // pencere değil yalnızca öneriler kapanır
  if (e.key === 'ArrowDown') { e.preventDefault(); all[Math.min(i + 1, all.length - 1)].focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); (all[i - 1] ?? el).focus(); }
});
/** Sınıra yaklaşınca kalan harf sayısı alanın yanında görünür. */
document.addEventListener('input', ({ target: el }) => {
  if (!el.matches?.('input[maxlength], textarea[maxlength]') || el.maxLength < 100) return;
  const left = el.maxLength - el.value.length;
  const next = el.nextElementSibling === tagBox ? tagBox.nextElementSibling : el.nextElementSibling;
  let note = next?.classList.contains('left') ? next : null;
  if (left > 40) { note?.remove(); return; }
  if (!note) { note = h('span', { class: 'left', 'aria-hidden': 'true' }); el.after(note); }
  note.textContent = el.matches('textarea') ? `${left} harf kaldı` : String(left); note.classList.toggle('full', !left);
});
if (!demo) install();
try { me = await currentUser(); remember(me); await route(); sendWaiting(); } catch (e) { view.replaceChildren(h('div', { class: 'empty' }, h('p', {}, e.message), h('button', { class: 'btn alt', onclick: () => location.reload() }, 'Tekrar dene'))); }
dropSplash();
