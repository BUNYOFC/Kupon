import { api as request, currentUser, locate, spotPicker, demo } from './platform.js';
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
setLook('look', stored('gorunum')); setLook('ink', stored('murekkep'));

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
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 7.7a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6z',
};
const icon = (name) => h('svg', { class: `i i-${name}`, viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: ICONS[name] }));
const iconBtn = (name, label, onclick, cls = '') => h('button', { type: 'button', class: `iconbtn ${cls}`, 'aria-label': label, onclick }, icon(name));

async function api(method, url, body) {
  try { return await request(method, url, body); } catch (e) {
    if (e.status === 401 && me) { me = null; go('/', true); }
    throw e;
  }
}
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('on'), 3500);
}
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
    try { await onsubmit(new FormData(ev.target), ev.target); } catch (e) { error.textContent = e.message; } finally { btn.disabled = false; }
  } }, fields, error, btn);
}
const where = (p) => [p.district, p.city].filter(Boolean).join(', ');
const num = (n) => new Intl.NumberFormat('tr', { notation: n >= 10000 ? 'compact' : 'standard' }).format(n);
const fmt = (t, tz, o) => new Intl.DateTimeFormat('tr', { timeZone: tz, ...o }).format(t);
const longDate = (t, tz) => fmt(t, tz, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function ago(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return 'şimdi';
  if (m < 60) return `${m} dk`;
  if (m < 1440) return `${Math.floor(m / 60)} sa`;
  if (m < 10080) return `${Math.floor(m / 1440)} g`;
  return `${Math.floor(m / 10080)} hf`;
}
/** Metindeki @kullanıcı adlarını profile bağlar. */
const rich = (s) => s.split(/(@[a-z0-9_.]*[a-z0-9_])/i).map((part, i) =>
  (i % 2 ? h('a', { class: 'mention', href: `/u/${part.slice(1).toLowerCase()}` }, part) : part));

/** Fotoğrafı ortadan kırpıp küçültür. */
function cropJpeg(source, sw, sh, ratio, maxHeight) {
  const w = Math.min(sw, sh * ratio); const hh = w / ratio;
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
function sheet(title, build, cls = '') {
  const d = h('dialog', { class: `sheet ${cls}`, 'aria-label': title, onclose: () => d.remove(),
    onclick: (e) => { if (e.target === d || e.target.closest('a[href^="/"]')) d.close(); } });
  d.append(h('div', { class: 'inner' }, h('header', {}, h('h2', {}, title), iconBtn('close', 'Kapat', () => d.close())), build(() => d.close())));
  document.body.append(d);
  d.showModal();
  return d;
}
const menu = (title, items) => sheet(title, (close) => h('div', { class: 'menu' }, items.filter(Boolean).map(([label, fn, danger]) =>
  h('button', { class: danger ? 'danger' : null, onclick: () => { close(); fn(); } }, label))));
const ask = (title, msg, yes, fn) => sheet(title, (close) => h('div', { class: 'stack' }, h('p', { class: 'soft' }, msg),
  h('button', { class: 'btn red', onclick: act(async () => { await fn(); close(); }) }, yes), h('button', { class: 'btn alt', onclick: close }, 'Vazgeç')));

const REASONS = [['spam', 'Spam ya da sahte hesap'], ['taciz', 'Taciz ya da nefret'], ['uygunsuz', 'Uygunsuz görüntü'], ['gizlilik', 'Birinin özel alanını gösteriyor'], ['diger', 'Başka bir neden']];
const report = (kind, id) => menu('Neden şikâyet ediyorsun?', REASONS.map(([reason, label]) => [label, async () => {
  try { await api('POST', '/reports', { kind, id, reason }); toast('Şikâyetin alındı. Teşekkürler.'); } catch (e) { toast(e.message); }
}]));
const block = (username) => ask(`@${username} engellensin mi?`, 'Birbirinizin paylaşımlarını, yorumlarını ve profilini göremezsiniz. İstediğinde Ayarlar’dan kaldırabilirsin.', 'Engelle', async () => {
  await api('PUT', `/users/${username}/block`);
  toast(`@${username} engellendi.`); go('/', true);
});

// ---- Damga: her fotoğrafın üstündeki posta mührü ----
let markId = 0;
function postmark(place, takenAt, tz) {
  const id = `m${++markId}`;
  const { glyph, shape, tint } = markOf(place);
  const { outer, inner, round, width, at, size: small = 16 } = SHAPES[shape];
  const clip = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trim()}…` : t);
  const name = clip(place.name.toLocaleUpperCase('tr'), round ? 24 : 30);
  const city = place.kind === 'area' ? '' : clip((place.city ?? '').toLocaleUpperCase('tr'), 16);
  const date = fmt(takenAt, tz, { day: '2-digit', month: '2-digit', year: 'numeric' });
  const time = fmt(takenAt, tz, { hour: '2-digit', minute: '2-digit' });
  const text = (t, x, y, size) => h('text', { x, y, 'text-anchor': 'middle', 'font-size': size }, t);
  const sign = (x, y, size) => h('g', { transform: `translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`, 'stroke-width': 1.7 }, h('path', { class: 'line', d: GLYPHS[glyph] }));
  const frame = [h('path', { class: 'line', d: outer, 'stroke-width': 4 }), h('path', { class: 'line', d: inner, 'stroke-width': 1.5 })];
  const svg = (...kids) => h('svg', { class: `mark tint-${tint}`, viewBox: shape === 'rota' ? '-14 -14 228 228' : '0 0 200 200', 'aria-hidden': 'true' }, frame, kids.flat());
  if (round) {
    const arc = (t) => ({ 'font-size': t.length > 18 ? 12.5 : 15.5, 'letter-spacing': t.length > 18 ? 0 : 1.2, 'text-anchor': 'middle' });
    return svg(h('defs', {}, h('path', { id: `${id}a`, d: 'M23 100a77 77 0 0 1 154 0' }), h('path', { id: `${id}b`, d: 'M13 100a87 87 0 0 0 174 0' })),
      h('text', arc(name), h('textPath', { href: `#${id}a`, startOffset: '50%' }, name)), h('text', arc(city), h('textPath', { href: `#${id}b`, startOffset: '50%' }, city)),
      sign(100, 61, 36), h('path', { class: 'line', d: 'M34 86h132M34 117h132', 'stroke-width': 1.5 }), text(date, 100, 108, 19), text(time, 100, 141, 18),
      shape === 'rota' && h('path', { class: 'line', d: 'M-8 100a108 108 0 1 0 216 0a108 108 0 1 0-216 0', 'stroke-width': 9, 'stroke-dasharray': '7.31 4' }));
  }
  const lines = twoLines(name);
  const size = Math.min(lines.length > 1 ? small : 20, width / (Math.max(...lines.map((l) => l.length)) * 0.62));
  return svg(sign(...at.glyph), lines.map((l, i) => text(l, 100, at.name - (lines.length - 1 - i) * size * 1.02, size)),
    h('path', { class: 'line', d: at.rule, 'stroke-width': 1.5 }), text(date, ...at.date, 19), text(time, ...at.time, 16), text(city, 100, at.city, Math.min(15, 110 / (city.length * 0.62 || 1))));
}

// ---- Parçalar ----
function avatar(u, cls = '') {
  if (u.avatar) return h('img', { class: `avatar ${cls}`, src: u.avatar, alt: '' });
  const hue = [...u.username].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7);
  return h('span', { class: `avatar ${cls}`, style: `background:hsl(${hue} 45% 42%)`, 'aria-hidden': 'true' }, u.username[0]);
}
const profileLink = (u, cls) => h('a', { class: cls ?? 'name', href: `/u/${u.username}` }, u.username);

function followButton(u, onchange) {
  const btn = h('button', { onclick: act(async () => {
    const next = !u.following;
    await api(next ? 'PUT' : 'DELETE', `/users/${u.username}/follow`);
    u.following = next; draw(); onchange?.(next);
  }) });
  const draw = () => {
    btn.className = `btn small ${u.following ? 'alt' : 'red'}`;
    btn.textContent = u.following ? 'Takiptesin' : u.followsMe ? 'Sen de takip et' : 'Takip et';
    btn.setAttribute('aria-label', `@${u.username}: ${btn.textContent}`);
  };
  draw();
  return btn;
}
const userRow = (u) => h('li', { class: 'row' }, h('a', { class: 'row grow', href: `/u/${u.username}` }, avatar(u),
  h('span', { class: 'grow' }, h('b', {}, u.username), u.name && h('span', { class: 'soft line' }, u.name))),
u.username !== me.username && 'following' in u && followButton(u));

/** Yorum listesi ve yazma alanı; akışta alttan açılır, damga sayfasında gömülüdür. */
function commentsBlock(post, onCount) {
  const list = h('ul', { class: 'comments' }, h('li', { class: 'soft' }, 'Yorumlar yükleniyor…'));
  const input = h('input', { name: 'body', maxlength: 500, required: true, autocomplete: 'off', placeholder: `${post.user.username} için yorum yaz`, 'aria-label': 'Yorum yaz' });
  const send = h('button', { class: 'send' }, 'Gönder');
  async function load() {
    const cs = await api('GET', `/posts/${post.id}/comments`);
    post.comments = cs.length; onCount();
    list.replaceChildren(...cs.map((c) => h('li', { class: 'row top' }, h('a', { href: `/u/${c.user.username}`, tabindex: -1, 'aria-hidden': 'true' }, avatar(c.user, 'mini')),
      h('div', { class: 'grow' }, h('div', { class: 'small' }, profileLink(c.user), h('span', { class: 'soft' }, ` ${ago(c.createdAt)}`)),
        h('p', { class: 'note' }, rich(c.body)),
        h('div', { class: 'under' },
          !c.mine && h('button', { onclick: () => { input.value = `@${c.user.username} `; input.focus(); } }, 'Yanıtla'),
          !c.mine && h('button', { onclick: () => report('comment', c.id) }, 'Şikâyet et'),
          c.canDelete && h('button', { onclick: () => ask('Yorum silinsin mi?', 'Bu işlem geri alınamaz.', 'Sil', async () => { await api('DELETE', `/comments/${c.id}`); await load(); }) }, 'Sil'))))));
    if (!cs.length) list.append(h('li', { class: 'soft' }, 'Henüz yorum yok. İlk yorumu sen yaz.'));
  }
  load().catch((e) => list.replaceChildren(h('li', { class: 'error' }, e.message)));
  return h('div', { class: 'thread' }, list, h('form', { class: 'composer', onsubmit: async (ev) => {
    ev.preventDefault();
    if (send.disabled) return;
    send.disabled = true;
    try { await api('POST', `/posts/${post.id}/comments`, { body: input.value }); input.value = ''; await load(); list.lastElementChild.scrollIntoView({ block: 'nearest' }); } catch (e) { toast(e.message); }
    send.disabled = false;
  } }, avatar(me, 'mini'), input, send));
}

function postCard(post, { detail = false } = {}) {
  const { place, user } = post;
  const mine = user.username === me.username;
  const pressed = justPosted?.id === post.id;
  if (pressed) justPosted = null;
  const like = h('button', { onclick: () => setLike(!post.liked) });
  const count = h('button', { class: 'pill all', 'aria-label': 'Yorumlar' });
  const save = h('button', { class: 'iconbtn end', onclick: act(async () => {
    await api(post.saved ? 'DELETE' : 'PUT', `/posts/${post.id}/save`);
    post.saved = !post.saved; draw(); if (post.saved) toast('Kaydedildi. Profilinde bulabilirsin.');
  }) });
  const draw = () => {
    like.className = `pill like${post.liked ? ' liked' : ''}`;
    like.setAttribute('aria-pressed', post.liked);
    like.setAttribute('aria-label', `Beğen, ${num(post.likes)} beğeni`);
    like.replaceChildren(icon('heart'), num(post.likes));
    save.classList.toggle('on', post.saved);
    save.setAttribute('aria-pressed', post.saved);
    save.setAttribute('aria-label', 'Kaydet');
    save.replaceChildren(icon('save'));
    count.setAttribute('aria-label', `Yorumlar, ${num(post.comments)}`);
    count.replaceChildren(icon('chat'), num(post.comments));
  };
  // Beğeni önce ekranda görünür, sunucu reddederse geri alınır.
  let busy = false;
  async function setLike(on) {
    if (busy || on === post.liked) return;
    busy = true;
    const old = { liked: post.liked, likes: post.likes };
    post.liked = on; post.likes += on ? 1 : -1; draw();
    try { const r = await api(on ? 'PUT' : 'DELETE', `/posts/${post.id}/like`); post.likes = r.likes; } catch (e) { Object.assign(post, old); toast(e.message); }
    busy = false; draw();
  }
  const openComments = () => (detail ? card.querySelector('.composer input').focus()
    : sheet('Yorumlar', () => commentsBlock(post, draw), 'tall'));
  count.addEventListener('click', openComments);
  let lastTap = 0;
  const shot = h('div', { class: `shot${pressed ? ' press' : ''}`, onclick: () => {
    if (Date.now() - lastTap < 320) {
      setLike(true);
      const burst = h('div', { class: 'burst', onanimationend: () => burst.remove() }, icon('heart'));
      shot.append(burst); lastTap = 0;
    } else lastTap = Date.now();
  } }, h('img', { src: post.photo, alt: `${place.name}, @${user.username} çekti`, loading: detail ? null : 'lazy' }), postmark(place, post.takenAt, post.tz));
  const share = async () => {
    if (demo) { toast('Paylaşma bağlantısı yayındaki sürümde çalışır.'); return; }
    await shareLink(`${place.name} · Damga`, `${location.origin}/d/${post.id}`);
  };
  const openMenu = () => menu('Seçenekler', mine
    ? [['Damgayı sil', () => ask('Damga silinsin mi?', 'Fotoğraf, beğeniler ve yorumlar kalıcı olarak silinir.', 'Sil', async () => {
      await api('DELETE', `/posts/${post.id}`); toast('Damga silindi.'); pages.clear(); go(`/u/${me.username}`, true);
    }), true]]
    : [['Şikâyet et', () => report('post', post.id), true], [`@${user.username} adlı kişiyi engelle`, () => block(user.username), true]]);
  draw();
  const card = h('article', { class: 'post' },
    h('header', { class: 'row' }, h('a', { href: `/u/${user.username}`, tabindex: -1, 'aria-hidden': 'true' }, avatar(user)),
      h('div', { class: 'grow' }, profileLink(user, 'name line'), h('a', { class: 'soft tiny', href: `/d/${post.id}`, title: longDate(post.takenAt, post.tz) }, detail ? longDate(post.takenAt, post.tz) : `${ago(post.takenAt)}${ago(post.takenAt) === 'şimdi' ? '' : ' önce'}`)),
      iconBtn('more', 'Seçenekler', openMenu)),
    shot,
    h('div', { class: 'body' }, h('a', { class: 'place', href: `/m/${place.id}` }, h('b', {}, place.name), place.kind !== 'area' && where(place) && h('span', { class: 'soft small' }, where(place))),
      post.note && h('p', { class: 'note' }, rich(post.note)), post.credit && h('p', { class: 'soft tiny' }, `Örnek fotoğraf: ${post.credit}`)),
    h('div', { class: 'acts' }, like, count, iconBtn('share', 'Paylaş', share), save));
  if (detail) card.append(commentsBlock(post, draw));
  return card;
}
const gridItem = (p) => h('a', { href: `/d/${p.id}` }, h('img', { src: p.photo, loading: 'lazy', alt: `${p.place.name}, ${longDate(p.takenAt, p.tz)}` }));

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
const emptyBox = (title, msg, cta) => h('div', { class: 'empty' }, icon('stamp'), h('h2', {}, title), h('p', { class: 'soft' }, msg), cta && h('a', { class: 'btn red', href: '/cek' }, 'Fotoğraf çek'));
const topbar = (title, { back = true, end } = {}) => h('header', { class: 'topbar' }, back && iconBtn('back', 'Geri', goBack), h('h1', {}, title), h('span', { class: 'grow' }), end);

function segments(items, start = 0) {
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
  const btns = items.map(([label, , ic], i) => h('button', { 'aria-label': ic ? label : null, onclick: () => pick(i) }, ic ? icon(ic) : label));
  return pick(start).then(() => [h('div', { class: 'segments' }, btns), body]);
}

// ---- Sayfalar ----
function welcome() {
  const host = demo ? null : invitedBy();
  let login = false;
  const root = h('div', { class: 'welcome' });
  const note = h('p', { class: 'invited', hidden: true });
  if (host) {
    api('GET', `/invite/${host}`).then((u) => { note.textContent = `${u.name || `@${u.username}`} seni davet etti. Hesap açınca birbirinizi takip edeceksiniz.`; note.hidden = login; }).catch(() => {});
  }
  const field = (label, props, hint) => h('label', { class: 'field' }, label, h('input', props), hint && h('span', { class: 'hint' }, hint));
  const draw = () => root.replaceChildren(
    h('div', { class: 'hero' }, h('div', { class: 'spread' }, [['Abant Gölü', 'Bolu'], ['Topkapı Sarayı', 'İstanbul'], ['Süleymaniye Camii', 'İstanbul'], ['Kız Kulesi', 'İstanbul'], ['Truva', 'Çanakkale']].map(([name, city]) => postmark({ name, city }, Date.now()))),
      h('h1', { class: 'logo' }, 'damga'), h('p', {}, 'Gittiğin yeri çek, damganı bas, arkadaşların nerede olduğunu görsün.')), note,
    form({ class: 'stack' }, [
      field('Kullanıcı adı', { name: 'username', required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 20 }),
      !demo && field('Şifre', { name: 'password', type: 'password', required: true, minlength: login ? null : 8, autocomplete: login ? 'current-password' : 'new-password' }, !login && 'En az 8 karakter'),
    ], login ? 'Giriş yap' : demo ? 'Başla' : 'Hesap aç', async (f) => {
      me = await api('POST', login ? '/login' : '/register', { ...Object.fromEntries(f), ...(!login && host && { invitedBy: host }) });
      try { sessionStorage.removeItem('davet'); } catch { /* sorun değil */ }
      if (here().startsWith('/davet/') && !login) go('/', true); else { pages.clear(); route(); }
    }),
    demo ? h('p', { class: 'soft tiny center' }, 'Deneme sürümü: şifre yok, çektiklerin yalnızca bu tarayıcıda kalır. Hazır gelen hesaplar ve paylaşımlar örnektir.')
      : h('button', { class: 'link', onclick: () => { login = !login; draw(); note.hidden = login || !note.textContent; } }, login ? 'Hesabın yok mu? Hesap aç' : 'Hesabın var mı? Giriş yap'));
  draw();
  return root;
}

/** 1'i, 2'si, 3'ü… */
function ofThem(n) {
  const last = { 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u' };
  const tens = { 1: 'u', 2: 'si', 3: 'u', 4: 'ı', 5: 'si', 6: 'ı', 7: 'i', 8: 'i' };
  return `${n}’${n === 0 ? 'ı' : n % 10 ? last[n % 10] : tens[n / 10]}`;
}
const plain = (s) => s.toLocaleLowerCase('tr').replace(/[âîû]/g, (c) => ({ â: 'a', î: 'i', û: 'u' })[c]);
/** Gidilecek yerin adı, hikâyesi ve yol tarifi. */
const spotCard = (l) => h('section', { class: 'spot' }, h('h3', {}, l.name), h('p', { class: 'soft small' }, where(l)), l.story && h('p', {}, l.story),
  h('a', { class: 'btn alt small', target: '_blank', rel: 'noopener', href: `https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}` }, 'Haritada aç'));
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
  return h('div', {}, topbar('Rota'), h('div', { class: 'pad stack' }, h('div', {}, h('h2', { class: 'big' }, t.name), h('p', { class: 'soft' }, t.blurb)),
    t.doneAt ? h('div', { class: 'told' }, tourmark(t), h('p', { class: 'center' }, 'Bu mühür artık pasaportunda.'))
      : h('p', {}, h('b', {}, `${t.done}/${t.total}`), ` durak tamam. ${t.total - t.done} yer kaldı, bitirene özel mühür var.`),
    h('ol', { class: 'stops' }, t.stops.map((s) => h('li', { class: s.at ? 'on' : null }, h('button', { onclick: () => sheet(s.name, () => spotCard(s)) },
      h('b', {}, s.name), h('span', { class: 'soft small' }, s.at ? `${where(s)}. ${fmt(s.at, s.tz, { day: 'numeric', month: 'long', year: 'numeric' })}` : where(s))))))));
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

const REGIONS = Object.entries({
  Marmara: 'Balıkesir Bilecik Bursa Çanakkale Edirne İstanbul Kırklareli Kocaeli Sakarya Tekirdağ Yalova',
  Ege: 'Afyonkarahisar Aydın Denizli İzmir Kütahya Manisa Muğla Uşak',
  Akdeniz: 'Adana Antalya Burdur Hatay Isparta Kahramanmaraş Mersin Osmaniye',
  'İç Anadolu': 'Aksaray Ankara Çankırı Eskişehir Karaman Kayseri Kırıkkale Kırşehir Konya Nevşehir Niğde Sivas Yozgat',
  Karadeniz: 'Amasya Artvin Bartın Bayburt Bolu Çorum Düzce Giresun Gümüşhane Karabük Kastamonu Ordu Rize Samsun Sinop Tokat Trabzon Zonguldak',
  'Doğu Anadolu': 'Ağrı Ardahan Bingöl Bitlis Elazığ Erzincan Erzurum Hakkâri Iğdır Kars Malatya Muş Tunceli Van',
  'Güneydoğu Anadolu': 'Adıyaman Batman Diyarbakır Gaziantep Kilis Mardin Siirt Şanlıurfa Şırnak',
}).map(([name, list]) => [name, list.split(' ')]);
const beenTo = (u) => { const seen = new Set(u.provinces.map(plain)); return new Set(provinces.map(([n]) => n).filter((n) => seen.has(plain(n)))); };
/** `onpick` verilirse illere dokunulabilir; özet ve posterde harita yalnızca resimdir. */
function turkeyMap(u, onpick) {
  const been = beenTo(u);
  // Gezilen iller sona çizilir, böylece kenarlıkları komşularının altında kalmaz.
  const shapes = [...provinces].sort((a, b) => been.has(a[0]) - been.has(b[0])).map(([name, d]) => h('path', { d, class: been.has(name) ? 'on' : null, 'data-il': name,
    ...(onpick && { role: 'button', tabindex: been.has(name) ? 0 : -1, 'aria-label': `${name}, ${been.has(name) ? 'gidildi' : 'gidilmedi'}`, onclick: () => onpick(name),
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onpick(name); } } }) }));
  return h('section', { class: 'map pad' }, h('p', {}, '81 ilin ', h('b', {}, ofThem(been.size))), h('svg', { viewBox, role: onpick ? 'group' : 'img', 'aria-label': `Türkiye haritası, ${been.size} il gezildi` }, shapes));
}
/** Haritada seçilen il parlar; damgaların ve gidilecek yerler haritanın altında listelenir. */
function liveMap(u, mine) {
  const panel = h('div', { class: 'il', 'aria-live': 'polite' }, h('p', { class: 'soft small' }, 'Bir ile dokun, oradaki yerleri gör.'));
  let turn = 0;
  const pick = async (name) => {
    const n = ++turn;
    const svg = map.querySelector('svg');
    svg.querySelector('.pick')?.remove();
    const path = svg.querySelector(`[data-il="${name}"]`);
    svg.append(h('path', { class: `pick${path.classList.contains('on') ? ' on' : ''}`, d: path.getAttribute('d'), 'aria-hidden': 'true' }));
    const own = u.places.filter((p) => p.city && plain(p.city) === plain(name));
    let found = { total: 0, places: [] };
    try { found = await api('GET', `/landmarks?city=${encodeURIComponent(name)}`); } catch (e) { toast(e.message); }
    if (n !== turn) return;
    const been = new Set(own.map((p) => plain(p.name)));
    const rest = found.places.filter((p) => !been.has(plain(p.name)));
    panel.replaceChildren(h('div', { class: 'row' }, h('h2', { class: 'grow big' }, name), h('span', { class: 'soft small' }, own.length ? `${num(own.length)} mekan gezildi` : 'Henüz damga yok')),
      own.length ? h('ul', { class: 'ilmarks' }, own.map((p) => h('li', {}, h('a', { href: `/m/${p.id}`, 'aria-label': p.name }, postmark(p, p.firstAt, p.tz))))) : '',
      rest.length ? h('h3', {}, mine ? 'Sırada ne var?' : 'Gidilecek yerler') : '',
      h('ul', { class: 'togo' }, rest.map((p) => { const { glyph, tint } = markOf(p); return h('li', {}, h('button', { onclick: () => sheet(p.name, () => spotCard(p)) },
        h('span', { class: `chipmark tint-${tint}` }, h('svg', { class: 'i', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: GLYPHS[glyph] }))), h('b', {}, p.name), p.district && h('span', { class: 'soft tiny' }, p.district))); })),
      found.total > found.places.length ? h('p', { class: 'soft small' }, `Bu ilde ${num(found.total)} bilinen yerin kendi damgası var.`) : '');
  };
  const map = turkeyMap(u, pick);
  return { map, panel, pick };
}
async function mapPage(name) {
  const u = await api('GET', `/users/${name}`);
  const been = beenTo(u);
  const { map, panel } = liveMap(u, u.username === me.username);
  const wide = h('div', { class: 'wide', tabindex: 0, 'aria-label': 'Harita, yana kaydırılabilir' }, map.querySelector('svg'));
  map.append(wide);
  return h('div', {}, topbar(u.username === me.username ? 'Haritam' : `${u.username}, harita`), h('div', { class: 'card' }, map, panel),
    h('h2', { class: 'pad' }, 'Bölgeler'), h('ul', { class: 'badges pad' }, REGIONS.map(([region, list]) => { const n = list.filter((c) => been.has(c)).length;
      return h('li', {}, h('b', {}, region), `${list.length} ilin ${ofThem(n)}`, h('span', { class: 'bar' }, h('span', { style: `width:${(n / list.length) * 100}%` }))); })));
}

const today = () => new Date().toLocaleDateString('en-CA');
async function memories() {
  const box = h('div');
  try {
    if (localStorage.getItem('ani-kapali') === `${me.username} ${today()}`) return box;
  } catch { /* depolama kapalı: kart gösterilir */ }
  const list = await api('GET', `/memories?tz=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`);
  if (list.length) {
    box.append(h('section', { class: 'memories' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, 'Bugün, geçmişte'), iconBtn('close', 'Bugünlük kapat', () => {
      box.remove(); try { localStorage.setItem('ani-kapali', `${me.username} ${today()}`); } catch { /* yalnızca bu seferlik kapanır */ }
    })), h('ul', {}, list.map(({ years, post }) => h('li', {}, h('a', { class: 'row', href: `/d/${post.id}` }, h('img', { src: post.photo, alt: '' }),
      h('span', { class: 'grow' }, h('b', {}, `${years === 1 ? 'Bir' : years} yıl önce bugün`), h('span', {}, `${post.place.name}${post.place.kind !== 'area' && post.place.city ? `, ${post.place.city}` : ''}`),
        h('span', { class: 'soft' }, longDate(post.takenAt, post.tz)))))))));
  }
  return box;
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
  if (!year || !(await api('GET', '/recap')).includes(year)) return '';
  return h('a', { class: 'recap-banner', href: `/ozet/${year}` }, h('b', {}, `${year} özetin hazır`), h('span', {}, 'Bu yıl nereleri gezdin? Aç ve gör.'));
}

async function recapPage(y) {
  const r = await api('GET', `/recap/${y}`);
  const month = (i, style = 'long') => fmt(Date.UTC(2024, i, 15), 'UTC', { month: style });
  const top = Math.max(...r.months);
  const busiest = r.months.indexOf(top);
  const active = r.months.filter(Boolean).length;
  const tie = r.months.filter((n) => n === top).length > 1; // öne çıkan tek bir ay yok
  const abroad = !r.provinces.some((c) => provinces.some(([n]) => plain(n) === plain(c)));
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
const story = (place) => h('section', { class: 'story' }, h('h2', {}, 'Mekanın hikâyesi'), h('p', {}, place.story));

async function suggestions(title) {
  const us = await api('GET', '/suggestions');
  return us.length ? h('section', {}, h('h2', { class: 'pad' }, title), h('ul', { class: 'cards' }, us.map((u) => h('li', {},
    h('a', { href: `/u/${u.username}` }, avatar(u, 'mid'), h('b', { class: 'line' }, u.username), h('span', { class: 'soft line' }, u.name || 'Damga’da')), followButton(u))))) : '';
}

// ---- Bu hafta: herkesin son damgaları, tam ekran ----
const seenIds = () => { try { return JSON.parse(stored('gorulen') || '{}'); } catch { return {}; } };
async function thisWeek() {
  const people = await api('GET', '/week');
  const list = h('ul', { class: 'week', 'aria-label': 'Bu haftanın damgaları' });
  const draw = () => {
    const seen = seenIds();
    const own = people.some((p) => p.user.username === me.username);
    list.replaceChildren(...(own ? [] : [h('li', {}, h('a', { href: '/cek' }, h('span', { class: 'halo add' }, avatar(me, 'mid')), h('span', { class: 'line' }, 'Damga bas')))]),
      ...people.map((p, i) => h('li', {}, h('button', { 'aria-label': `${p.user.username}, bu hafta ${p.posts.length} damga`, onclick: () => watch(people, i, draw) },
        h('span', { class: `halo${seen[p.user.username] >= p.posts.at(-1).id ? ' seen' : ''}` }, avatar(p.user, 'mid')), h('span', { class: 'line' }, p.user.username === me.username ? 'Sen' : p.user.username)))));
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
    d.replaceChildren(h('img', { class: 'full', src: post.photo, alt: `${post.place.name}, @${user.username} çekti` }), postmark(post.place, post.takenAt, post.tz),
      h('button', { class: 'zone', 'aria-label': 'Önceki', onclick: () => move(-1) }), h('button', { class: 'zone right', 'aria-label': 'Sonraki', onclick: () => move(1) }),
      h('header', {}, h('div', { class: 'dots', 'aria-hidden': 'true' }, posts.map((_, i) => h('i', { class: i < shot || (calm && i === shot) ? 'on' : i === shot ? 'now' : null, onanimationend: () => move(1) }))),
        h('div', { class: 'row' }, h('a', { class: 'row grow', href: `/u/${user.username}` }, avatar(user), h('span', {}, h('b', {}, user.username), ` ${ago(post.takenAt)}`)), iconBtn('close', 'Kapat', () => d.close()))),
      h('footer', {}, h('b', {}, post.place.name), post.note && h('p', { class: 'note' }, post.note), h('div', { class: 'row' }, like, h('a', { class: 'pill', href: `/d/${post.id}` }, icon('chat'), 'Yorum yaz'))));
  };
  draw();
  document.body.append(d);
  d.showModal();
}

async function feed() {
  const following = () => postList({ feed: 'following' }, (p) => postCard(p), 'feed', () => h('div', {}, emptyBox('Akışın boş', 'Birilerini takip et ya da ilk damganı bas.', true), sug));
  const sug = await suggestions('Tanıyabileceğin gezginler');
  const all = () => postList({}, (p) => postCard(p), 'feed', () => emptyBox('Henüz damga yok', 'İlk fotoğrafı sen çek.', true));
  // Anı kartı yüklenemezse akış yine de açılır.
  const [mine, week, past, banner] = await Promise.all([api('GET', '/posts?feed=following'), thisWeek().catch(() => ''), memories().catch(() => ''), recapBanner().catch(() => '')]);
  return h('div', {}, h('header', { class: 'topbar' }, h('h1', { class: 'logo' }, 'damga'), h('span', { class: 'grow' }), iconBtn('invite', 'Arkadaşını davet et', inviteSheet)), week, banner, past,
    await segments([['Takip', following], ['Herkes', all]], mine.posts.some((p) => p.user.username !== me.username) ? 0 : 1));
}

async function explore() {
  const results = h('ul', { class: 'list pad', 'aria-live': 'polite', hidden: true });
  const [places, tours, sug, grid] = await Promise.all([api('GET', '/places'), api('GET', '/routes'), suggestions('Takip edebileceklerin'),
    postList({}, gridItem, 'grid', () => emptyBox('Henüz damga yok', 'İlk fotoğrafı sen çek.', true))]);
  const main = h('div', {},
    places.length > 0 && h('section', {}, h('h2', { class: 'pad' }, 'Popüler yerler'), h('ul', { class: 'covers' }, places.map((p) => h('li', {}, h('a', { href: `/m/${p.id}` },
      h('img', { src: p.cover, alt: '', loading: 'lazy' }), h('span', {}, h('b', {}, p.name), `${num(p.posts)} damga`)))))),
    h('section', {}, h('h2', { class: 'pad' }, 'Rotalar'), tourCards(tours)), sug,
    h('div', { class: 'pad' }, h('button', { class: 'btn alt wide', onclick: inviteSheet }, 'Arkadaşını davet et')), h('h2', { class: 'pad' }, 'Yeni damgalar'), grid);
  let timer; let seq = 0;
  const input = h('input', { type: 'search', placeholder: 'Kişi ya da yer ara', 'aria-label': 'Kişi ya da yer ara', autocapitalize: 'none', oninput: () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const n = ++seq; const term = input.value.trim();
      main.hidden = !!term; results.hidden = !term;
      if (!term) return;
      try {
        const [users, found] = await Promise.all([api('GET', `/users?q=${encodeURIComponent(term)}`), term.startsWith('@') ? [] : api('GET', `/places?q=${encodeURIComponent(term)}`)]);
        if (n !== seq) return;
        results.replaceChildren(...users.map(userRow), ...found.map((p) => h('li', {}, h('a', { class: 'row', href: `/m/${p.id}` },
          h('img', { class: 'avatar square', src: p.cover, alt: '' }), h('span', { class: 'grow' }, h('b', {}, p.name), h('span', { class: 'soft line' }, p.kind === 'area' ? 'Bölge' : where(p)))))));
        if (!results.children.length) results.append(h('li', { class: 'soft' }, `“${term}” için sonuç yok.`));
      } catch (e) { toast(e.message); }
    }, 250);
  } });
  return h('div', {}, h('header', { class: 'topbar' }, h('div', { class: 'searchbox' }, icon('search'), input)), results, main);
}

async function notificationsPage() {
  const list = await api('GET', '/notifications');
  api('POST', '/notifications/seen').then(() => setDot(0)).catch(() => {});
  const say = { invite: 'davetinle katıldı. Artık takipleşiyorsunuz.', like: 'fotoğrafını beğendi.', follow: 'seni takip etmeye başladı.' };
  const age = (n) => { const days = (Date.now() - n.createdAt) / 864e5; return days < 1 ? 'Son 24 saat' : days < 7 ? 'Bu hafta' : 'Daha eski'; };
  const row = (n) => h('li', { class: `row${n.fresh ? ' fresh' : ''}` }, h('a', { href: `/u/${n.user.username}`, tabindex: -1, 'aria-hidden': 'true' }, avatar(n.user)),
    h('p', { class: 'grow' }, profileLink(n.user), ' ', say[n.kind] ?? [n.kind === 'mention' ? 'senden bahsetti: ' : 'yorum yaptı: ', h('q', {}, n.body)], h('span', { class: 'soft' }, ` ${ago(n.createdAt)}`)),
    n.kind === 'follow' || n.kind === 'invite' ? followButton({ ...n.user, followsMe: true }) : h('a', { href: `/d/${n.postId}`, 'aria-label': 'Damgayı aç' }, h('img', { class: 'avatar square', src: n.photo, alt: '' })));
  return h('div', {}, topbar('Bildirimler', { back: false }), list.length ? h('ul', { class: 'list pad notes' }, list.flatMap((n, i) => (i && age(list[i - 1]) === age(n) ? [row(n)] : [h('li', { class: 'sub' }, h('h2', {}, age(n))), row(n)])))
    : emptyBox('Henüz bildirim yok', 'Biri fotoğrafını beğendiğinde, yorum yaptığında ya da seni takip ettiğinde burada görürsün.'));
}

async function placePage(id) {
  const p = await api('GET', `/places/${id}`);
  const grid = await postList({ place: id }, gridItem, 'grid', () => emptyBox('Burada damga kalmadı', 'Yeniden ilk basan sen ol.', true));
  const cover = grid.querySelector('img')?.src;
  return h('div', {}, topbar(p.name), h('div', { class: 'cover' }, cover && h('img', { src: cover, alt: '' }), h('div', {}, h('h2', {}, p.name), p.kind !== 'area' && h('p', {}, where(p)))),
    h('p', { class: 'pad' }, h('b', {}, num(p.visitors)), ' kişi, ', h('b', {}, num(p.posts)), ' damga', p.visited ? '. Sen de buradaydın.' : ''), p.first && h('a', { class: 'pad row first', href: `/u/${p.first.user.username}` }, avatar(p.first.user), h('span', { class: 'grow' }, h('span', { class: 'soft small line' }, 'İlk basan'), h('b', {}, p.first.user.username), h('span', { class: 'soft' }, `, ${fmt(p.first.at, p.first.tz, { day: 'numeric', month: 'long', year: 'numeric' })}`))),
    p.story && h('div', { class: 'pad' }, story(p)), grid);
}

async function profile(name) {
  const u = await api('GET', `/users/${name}`);
  const mine = u.username === me.username;
  const years = mine ? await api('GET', '/recap') : [];
  const live = liveMap(u, mine);
  const followers = h('b', {}, num(u.stats.followers));
  const people = (kind, title) => async () => {
    const list = h('ul', { class: 'list' }, h('li', { class: 'loading' }));
    sheet(title, () => list, 'tall');
    try {
      const us = await api('GET', `/users/${u.username}/${kind}`);
      list.replaceChildren(...us.map(userRow));
      if (!us.length) list.append(h('li', { class: 'soft' }, 'Burada henüz kimse yok.'));
    } catch (e) { toast(e.message); }
  };
  const passport = () => h('div', {}, mine && years.length > 0 && h('div', { class: 'pad' }, h('a', { class: 'btn alt small wide', href: `/pasaport/${years[0]}` }, `${years[0]} pasaportunu bastır`)),
    u.tours.length > 0 && h('div', { class: 'passport won' }, u.tours.map((t) => h('a', { href: `/rota/${t.slug}`, 'aria-label': `${t.name} rotası tamamlandı` }, tourmark(t)))), u.places.length ? h('div', { class: 'passport' }, u.places.map((p) => h('a', { href: `/m/${p.id}`, 'aria-label': `${p.name}, ${p.posts} damga` }, postmark(p, p.firstAt, p.tz))))
    : emptyBox('Pasaport boş', mine ? 'Gittiğin her yer buraya bir mühür bırakır.' : 'Henüz hiçbir yere damga basmadı.', mine),
  h('h2', { class: 'pad' }, 'Rozetler'), h('ul', { class: 'badges pad' }, u.badges.map((b) => h('li', { class: b.earned ? 'on' : null }, h('b', {}, b.name), b.hint,
    h('span', { class: 'bar', role: 'img', 'aria-label': b.earned ? 'Kazanıldı' : `${b.need} üzerinden ${b.have}` }, h('span', { style: `width:${(b.have / b.need) * 100}%` }))))));
  return h('div', {}, topbar(u.username, { back: !mine, end: mine ? [iconBtn('invite', 'Arkadaşını davet et', inviteSheet), h('a', { class: 'iconbtn', href: '/ayarlar', 'aria-label': 'Ayarlar' }, icon('gear'))]
    : iconBtn('more', 'Seçenekler', () => menu('Seçenekler', [['Şikâyet et', () => report('user', u.username), true], ['Engelle', () => block(u.username), true]])) }),
  h('div', { class: 'card id' }, h('div', { class: 'who' }, avatar(u, 'big'), h('div', { class: 'grow' }, h('h2', {}, u.name || u.username), h('p', {}, `@${u.username}`))),
  u.bio && h('p', { class: 'note bio' }, rich(u.bio)), h('div', { class: 'stats' }, h('span', {}, h('b', {}, num(u.stats.places)), 'mekan'), h('span', {}, h('b', {}, num(u.stats.posts)), 'damga'),
    h('button', { onclick: people('followers', 'Takipçiler') }, followers, 'takipçi'), h('button', { onclick: people('following', 'Takip edilenler') }, h('b', {}, num(u.stats.following)), 'takip'))),
  h('div', { class: 'pad row' }, mine ? [h('a', { class: 'btn alt small grow', href: '/ayarlar' }, 'Profili düzenle'),
    years.length > 0 && h('a', { class: 'btn alt small grow', href: `/ozet/${years[0]}` }, `${years[0]} özeti`)]
    : Object.assign(followButton(u, (on) => { u.stats.followers += on ? 1 : -1; followers.textContent = num(u.stats.followers); }), {})),
  h('div', { class: 'card' }, live.map, live.panel, h('a', { class: 'btn alt small wide', href: `/harita/${u.username}` }, 'Haritayı büyüt')),
  await segments([
    ['Damgalar', () => postList({ user: u.username }, gridItem, 'grid', () => emptyBox('Henüz damga yok', mine ? 'İlk fotoğrafını çek, profilin dolsun.' : 'Paylaşınca burada görünecek.', mine)), 'grid'],
    ['Pasaport', passport, 'stamp'],
    ...(mine ? [['Kaydedilenler', () => postList({ saved: 1 }, gridItem, 'grid', () => emptyBox('Kaydedilen yok', 'Gitmek istediğin yerleri kaydet, burada dursun.')), 'save']] : []),
  ]));
}

async function settings() {
  const u = await api('GET', '/me');
  let photo = null;
  const pic = h('span', {}, avatar(u, 'big'));
  const blocked = await api('GET', '/me/blocked');
  const field = (label, el) => h('label', { class: 'field' }, label, el);
  const choice = (key, name, value, label, extra) => h('label', { class: `opt ${name}`, ...extra }, h('input', { type: 'radio', name, value, checked: stored(key) === value,
    onchange: () => { store(key, value); setLook(name, value); } }), h('span', {}, label));
  return h('div', {}, topbar('Ayarlar'), h('div', { class: 'pad stack' },
    h('fieldset', {}, h('legend', {}, 'Görünüm'), h('div', { class: 'opts' }, LOOKS.map(([v, l]) => choice('gorunum', 'look', v, l)))),
    h('fieldset', {}, h('legend', {}, 'Mürekkep rengi'), h('div', { class: 'opts inks' }, INKS.map(([v, l]) => choice('murekkep', 'ink', v, l, { 'data-ink': v || 'kirmizi' })))),
    h('h2', {}, 'Profil'),
    form({ class: 'stack' }, [
      h('div', { class: 'row' }, pic, h('label', { class: 'btn alt small file' }, 'Fotoğrafı değiştir', h('input', { type: 'file', accept: 'image/*', onchange: async (e) => {
        if (!e.target.files[0]) return;
        try { photo = await fileToJpeg(e.target.files[0], 1, 480); pic.replaceChildren(avatar({ avatar: photo }, 'big')); } catch (err) { toast(err.message); }
      } }))),
      field('Ad', h('input', { name: 'name', maxlength: 40, value: u.name, autocomplete: 'name' })),
      field('Hakkında', h('textarea', { name: 'bio', maxlength: 160, rows: 3 }, u.bio)),
    ], 'Kaydet', async (f) => {
      me = await api('PATCH', '/me', { ...Object.fromEntries(f), ...(photo && { avatar: photo }) });
      pages.clear(); toast('Profilin güncellendi.'); go(`/u/${me.username}`, true);
    }),
    h('h2', {}, 'Engellenenler'), blocked.length ? h('ul', { class: 'list' }, blocked.map((b) => { const li = h('li', { class: 'row' }, avatar(b), h('b', { class: 'grow' }, b.username),
      h('button', { class: 'btn alt small', onclick: act(async () => { await api('DELETE', `/users/${b.username}/block`); pages.clear(); li.remove(); toast('Engel kaldırıldı.'); }) }, 'Engeli kaldır')); return li; }))
      : h('p', { class: 'soft' }, 'Kimseyi engellemedin.'),
    h('h2', {}, 'Hesap'),
    h('button', { class: 'btn alt', onclick: act(async () => { await api('POST', '/logout'); me = null; go('/', true); }) }, 'Çıkış yap'),
    h('button', { class: 'link danger', onclick: () => sheet('Hesabın silinsin mi?', (close) => form({ class: 'stack' }, [
      h('p', { class: 'soft' }, 'Fotoğrafların, yorumların ve takipçilerin kalıcı olarak silinir. Bu işlem geri alınamaz.'),
      !demo && field('Şifren', h('input', { name: 'password', type: 'password', required: true, autocomplete: 'current-password' })),
    ], 'Hesabımı sil', async (f) => { await api('DELETE', '/me', Object.fromEntries(f)); close(); me = null; go('/', true); toast('Hesabın silindi.'); })) }, 'Hesabı sil')));
}

async function postPage(id) {
  const post = await api('GET', `/posts/${id}`);
  const n = visit;
  // Mühür basıldıktan hemen sonra yerin hikâyesi açılır.
  const fresh = justPosted?.id === post.id ? justPosted : null;
  if (fresh && (post.place.story || fresh.first || fresh.completed.length)) {
    setTimeout(() => {
      if (n !== visit) return;
      sheet(post.place.name, (close) => h('div', { class: 'stack told' }, fresh.completed.length ? fresh.completed.map(tourmark) : postmark(post.place, post.takenAt, post.tz),
        fresh.completed.map((t) => h('p', { class: 'center' }, h('b', {}, `“${t.name}” rotasını tamamladın!`), ' Özel mühür pasaportunda.')),
        fresh.first && h('p', { class: 'center' }, h('b', {}, 'Buraya ilk damgayı sen bastın.'), ' Adın mekanın sayfasında.'), post.place.story && story(post.place),
        h('button', { class: 'btn', onclick: close }, 'Devam et')));
    }, 1300);
  }
  return h('div', {}, topbar('Damga'), postCard(post, { detail: true }));
}

// ---- Çekim ----
function capture() {
  const root = h('div', { class: 'capture' });
  let stream = null; let facing = 'environment'; let closed = false; let starting = 0;
  let spot = null;          // { point, options } ya da { error }
  let onSpot = () => {};    // konum bilgisi değişince ekranı yeniler
  let finding = 0;
  const stop = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
  cleanup = () => { closed = true; stop(); };

  // Mekan, kamera açıkken aranmaya başlar; fotoğraf çekildiğinde çoğunlukla hazırdır.
  async function find() {
    const n = ++finding;
    spot = null; onSpot();
    let next;
    try {
      const point = await locate();
      const { candidates, area } = await api('POST', '/nearby', point);
      const options = [...candidates.map((c) => ({ ...c, hint: [c.hood && 'Bulunduğun mahalle', where(c), c.distance != null && `${c.distance} m uzakta`].filter(Boolean).join(', ') })),
        { key: 'custom', name: 'Başka bir yer', hint: 'Adını kendin yaz', city: area?.city }];
      // Yakında bilinen bir yer yoksa ilk seçenek bölgenin adıdır, böylece her yerde damga basılabilir.
      if (area?.city) options.splice(candidates.length ? options.length : 0, 0, { key: 'area', kind: 'area', name: where(area), hint: candidates.length ? 'Mekanı gizle, yalnızca bölgeyi göster' : 'Bulunduğun bölge' });
      next = { point, options };
    } catch (e) { next = { error: e.message }; }
    if (closed || n !== finding) return;
    spot = next; onSpot();
  }

  function viewfinder() {
    const video = h('video', { playsinline: true, autoplay: true });
    video.muted = true;
    const msg = h('p', { class: 'msg', role: 'status' });
    const chip = h('div', { class: 'chip', role: 'status' });
    onSpot = () => chip.replaceChildren(icon('pin'), !spot ? 'Mekan aranıyor…' : spot.error ? 'Konum bulunamadı' : spot.options[0].key === 'custom' ? 'Yeni bir yer' : spot.options[0].name);
    onSpot();
    const retry = h('button', { class: 'btn alt small', hidden: true, onclick: () => open() }, 'Tekrar dene');
    const pick = demo && h('label', { class: 'btn alt small file', hidden: true }, 'Fotoğraf seç', h('input', { type: 'file', accept: 'image/*', onchange: async (e) => {
      try { const p = await fileToJpeg(e.target.files[0], 0.8, 1200); starting++; stop(); compose(p, Date.now()); } catch (err) { toast(err.message); }
    } }));
    const frame = h('div', { class: 'frame' }, video, h('div', { class: 'msgbox' }, msg, retry, pick), chip);
    const shutter = h('button', { class: 'shutter', 'aria-label': 'Fotoğraf çek', disabled: true, onclick: () => {
      const photo = cropJpeg(video, video.videoWidth, video.videoHeight, 0.8, 1350);
      const takenAt = Date.now();
      stop(); compose(photo, takenAt);
    } });
    async function open() {
      const n = ++starting;
      stop(); shutter.disabled = true; retry.hidden = true; if (pick) pick.hidden = true;
      msg.textContent = 'Kamera açılıyor…';
      try {
        if (!navigator.mediaDevices) throw new Error('Kamera yalnızca güvenli (https) adreste açılır.');
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } } });
        if (closed || n !== starting) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s; video.srcObject = s;
        await video.play();
        msg.textContent = ''; shutter.disabled = false;
      } catch (e) {
        if (closed || n !== starting) return;
        msg.textContent = { NotAllowedError: demo ? 'Kamera burada açılamıyor. Bir fotoğraf seçerek devam edebilirsin.' : 'Kamera izni kapalı. Tarayıcı ayarlarından bu site için kamerayı aç.',
          NotFoundError: 'Bu cihazda kamera bulunamadı.', NotReadableError: 'Kamerayı başka bir uygulama kullanıyor.' }[e.name] ?? e.message;
        retry.hidden = false; if (pick) pick.hidden = false;
      }
    }
    root.className = 'capture live';
    root.replaceChildren(h('header', {}, iconBtn('close', 'Kapat', goBack)), frame, h('div', { class: 'controls' }, h('span'), shutter,
      iconBtn('flip', 'Kamerayı çevir', () => { facing = facing === 'user' ? 'environment' : 'user'; open(); })));
    open();
  }

  function compose(photo, takenAt) {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const shot = h('div', { class: 'shot' }, h('img', { src: photo, alt: 'Çektiğin fotoğraf' }));
    const box = h('div');
    const custom = h('input', { name: 'placeName', maxlength: 60, placeholder: 'Mekanın adı', 'aria-label': 'Mekanın adı', hidden: true, oninput: () => stamp() });
    const chosen = () => spot?.options?.find((o) => o.key === box.querySelector('input:checked')?.value);
    const stamp = () => {
      const c = chosen();
      custom.hidden = c?.key !== 'custom';
      shot.querySelector('.mark')?.remove();
      if (c) shot.append(postmark(c.key === 'custom' ? { ...c, name: custom.value.trim() || 'Mekan' } : c, takenAt, tz));
    };
    onSpot = () => {
      if (!spot) box.replaceChildren(h('p', { class: 'soft', role: 'status' }, 'Mekan aranıyor…'));
      else if (spot.error) box.replaceChildren(h('p', { class: 'error', role: 'alert' }, spot.error), h('button', { type: 'button', class: 'link', onclick: find }, 'Konumu tekrar bul'));
      else {
        box.replaceChildren(h('fieldset', { onchange: () => { stamp(); if (!custom.hidden) custom.focus(); } }, h('legend', {}, 'Neredesin?'),
          spot.options.map((o, i) => h('label', { class: 'choice' }, h('input', { type: 'radio', name: 'placeKey', value: o.key, checked: i === 0 }),
            h('span', { class: 'grow' }, o.name, h('small', {}, o.hint)))), custom,
          !demo && h('a', { class: 'soft tiny', href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener' }, 'Yer bilgisi © OpenStreetMap katkıcıları')));
      }
      stamp();
    };
    root.className = 'capture';
    root.replaceChildren(h('header', { class: 'topbar' }, iconBtn('back', 'Yeniden çek', viewfinder), h('h1', {}, 'Yeni damga')), h('div', { class: 'compose' }, shot,
      form({ class: 'stack' }, [h('textarea', { name: 'note', rows: 2, maxlength: 300, placeholder: 'Bir şeyler yaz, @arkadaşını etiketle', 'aria-label': 'Açıklama' }), spotPicker(h, find), box],
        'Paylaş', async (f) => {
          if (!spot?.point || !chosen()) throw new Error('Paylaşmak için önce konumun bulunmalı.');
          const p = await api('POST', '/posts', { photo, takenAt, tz, ...spot.point, ...Object.fromEntries(f) });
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
  [/^\/$/, feed, 'Damga'], [/^\/kesfet$/, explore, 'Keşfet'], [/^\/cek$/, capture, 'Fotoğraf çek'], [/^\/bildirimler$/, notificationsPage, 'Bildirimler'], [/^\/ayarlar$/, settings, 'Ayarlar'], [/^\/ozet\/(\d{4})$/, recapPage, 'Yıl özeti'], [/^\/rota\/([a-z0-9_.]+)$/, tourPage, 'Rota'], [/^\/pasaport\/(\d{4})$/, posterPage, 'Basılacak pasaport'], [/^\/harita\/([a-z0-9_.]+)$/, mapPage, 'Harita'],
  [/^\/davet\/([a-z0-9_.]+)$/, profile, 'Profil'],
  [/^\/u\/([a-z0-9_.]+)$/, profile, 'Profil'], [/^\/d\/(\d+)$/, postPage, 'Damga'], [/^\/m\/(\d+)$/, placePage, 'Mekan'],
];
// Deneme sürümü adres çubuğunu kullanamaz; geçmişini `trail` tutar.
const trail = ['/'];
let at = demo ? 0 : history.state?.i ?? 0;
const pages = new Map(); // geri dönünce sayfa kaldığı yerden açılsın diye
const here = () => (demo ? trail[at] : location.pathname);
let shown = null;
const stash = () => { if (shown && me && here() !== '/cek') pages.set(at, { node: shown, y: scrollY }); };

function go(url, replace = false) {
  if (!replace) { stash(); at++; }
  for (const k of pages.keys()) if (k >= at) pages.delete(k);
  if (demo) { trail.length = at; trail[at] = url; } else history[replace ? 'replaceState' : 'pushState']({ i: at }, '', url);
  route();
}
function goBack() {
  if (at === 0) go('/', true);
  else if (demo) { stash(); at--; route(true); } else history.back();
}
let dot = 0;
function setDot(n) { dot = n; tabs.querySelector('.bell')?.classList.toggle('dot', n > 0); }
async function pollDot() {
  if (!me || document.hidden) return;
  try { setDot((await request('GET', '/notifications/count')).count); } catch { /* bir sonrakinde denenir */ }
}
setInterval(pollDot, 45e3);

const fullScreen = (path) => path === '/cek' || path.startsWith('/ozet/');
function drawTabs(path) {
  tabs.hidden = !me || fullScreen(path);
  if (!me) return;
  const own = `/u/${me.username}`;
  tabs.replaceChildren(...[['/', 'home', 'Akış'], ['/kesfet', 'search', 'Keşfet'], ['/cek', 'camera', 'Fotoğraf çek'], ['/bildirimler', 'bell', 'Bildirimler'], [own, null, 'Profil']]
    .map(([href, i, label]) => h('a', { href, 'aria-label': label, class: href === '/cek' ? 'shoot' : i === 'bell' ? `bell${dot ? ' dot' : ''}` : null, 'aria-current': href === path ? 'page' : null }, i ? icon(i) : avatar(me, 'mini'), href === '/cek' && h('svg', { class: 'seal', viewBox: '0 0 200 200', 'aria-hidden': 'true' }, h('path', { d: SHAPES.tirtik.outer })))));
}
async function route(restore = false) {
  const n = ++visit;
  cleanup?.(); cleanup = null;
  document.querySelectorAll('dialog').forEach((d) => d.close());
  const path = here();
  drawTabs(path);
  document.body.classList.toggle('dark', !!me && fullScreen(path));
  if (!me) { shown = null; document.title = 'Damga'; view.replaceChildren(welcome()); return; }
  const hit = ROUTES.map(([re, fn, t]) => [re.exec(path), fn, t]).find(([m]) => m);
  document.title = !hit || hit[2] === 'Damga' ? 'Damga' : `${hit[2]} · Damga`;
  pollDot();
  const kept = restore && pages.get(at);
  if (kept) { shown = kept.node; view.replaceChildren(shown); scrollTo(0, kept.y); return; }
  const wait = setTimeout(() => { if (n === visit) { view.replaceChildren(h('div', { class: 'skeleton', role: 'status', 'aria-label': 'Yükleniyor' }, h('i'), h('i'), h('i'))); scrollTo(0, 0); } }, 120);
  let page;
  try {
    if (!hit) throw new Error('Bu sayfa bulunamadı.');
    page = await hit[1](hit[0][1]);
  } catch (e) {
    page = h('div', {}, topbar('Damga'), h('div', { class: 'empty' }, h('p', {}, e.message), h('button', { class: 'btn alt', onclick: () => route() }, 'Tekrar dene')));
  }
  clearTimeout(wait);
  if (n !== visit) return;
  shown = page;
  view.replaceChildren(page);
  scrollTo(0, 0);
  view.focus({ preventScroll: true });
}
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href^="/"]');
  if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
  ev.preventDefault();
  const url = a.getAttribute('href');
  if (url === here() && a.closest('#tabs') && scrollY > 0) scrollTo({ top: 0, behavior: 'smooth' });
  else go(url, url === here());
});
if (!demo) {
  history.scrollRestoration = 'manual';
  history.replaceState({ i: at }, '');
  addEventListener('popstate', (e) => {
    // Adres çoktan değişti; ekrandaki sayfa eski sırasına kaydedilir.
    if (shown && me && !cleanup) pages.set(at, { node: shown, y: scrollY });
    at = e.state?.i ?? 0;
    route(true);
  });
}

try { me = await currentUser(); route(); } catch (e) { view.replaceChildren(h('div', { class: 'empty' }, h('p', {}, e.message), h('button', { class: 'btn alt', onclick: () => location.reload() }, 'Tekrar dene'))); }
