import { api as request, currentUser, locate, spotPicker, demo, push } from './platform.js';
import { LEGAL, UPDATED, draft } from './legal.js';
import { fold, TYPES, pinOf } from './atlas.js';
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
  const opened = new Set(); // yanıtları açılmış zincirler
  const target = h('div', { class: 'replying', hidden: true });
  let replyTo = null;
  const reply = (c) => {
    replyTo = c;
    target.hidden = !c;
    if (!c) { input.value = ''; return; }
    target.replaceChildren(h('span', { class: 'grow' }, h('b', {}, c.user.username), ' adlı kişiye yanıt'), iconBtn('close', 'Yanıtlamaktan vazgeç', () => reply(null)));
    input.value = `@${c.user.username} `; input.focus();
  };
  function likeButton(c) {
    const btn = h('button', { class: 'clike', onclick: act(async () => {
      await api(c.liked ? 'DELETE' : 'PUT', `/comments/${c.id}/like`);
      c.liked = !c.liked; c.likes += c.liked ? 1 : -1; draw();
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
    h('div', { class: 'grow' }, h('div', { class: 'row top' }, h('div', { class: 'grow' }, h('div', { class: 'small' }, profileLink(c.user), h('span', { class: 'soft' }, ` ${ago(c.createdAt)}`)),
      h('p', { class: 'note' }, rich(c.body)),
      h('div', { class: 'under' }, h('button', { onclick: () => reply(c) }, 'Yanıtla'),
        !c.mine && h('button', { onclick: () => report('comment', c.id) }, 'Şikâyet et'),
        c.canDelete && h('button', { onclick: () => ask('Yorum silinsin mi?', 'Altındaki yanıtlar da silinir. Bu işlem geri alınamaz.', 'Sil', async () => { await api('DELETE', `/comments/${c.id}`); await load(); }) }, 'Sil'))), likeButton(c)), extra));
  function thread(c, replies) {
    if (!replies.length) return row(c);
    const box = h('ul', { class: 'replies' }, replies.map((x) => row(x)));
    const btn = h('button', { class: 'more', onclick: () => { if (!opened.delete(c.id)) opened.add(c.id); draw(); } });
    const draw = () => { const on = opened.has(c.id); box.hidden = !on; btn.setAttribute('aria-expanded', on); btn.textContent = on ? 'Yanıtları gizle' : `${num(replies.length)} yanıtı gör`; };
    draw();
    return row(c, [btn, box]);
  }
  async function load() {
    const cs = await api('GET', `/posts/${post.id}/comments`);
    post.comments = cs.length; onCount();
    const ids = new Set(cs.map((c) => c.id));
    const roots = cs.filter((c) => !ids.has(c.parentId)); // üst yorumu görünmeyen yanıt kendi başına durur
    list.replaceChildren(...roots.map((c) => thread(c, cs.filter((x) => x.parentId === c.id))));
    if (!cs.length) list.append(h('li', { class: 'soft' }, 'Henüz yorum yok. İlk yorumu sen yaz.'));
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
      reply(null); await load();
      if (!to) list.lastElementChild.scrollIntoView({ block: 'nearest' });
    } catch (e) { toast(e.message); }
    send.disabled = false;
  } }, target, avatar(me, 'mini'), input, send));
}

/** Birlikte gidilen kişileri seçtirir; seçim `names()` ile okunur. */
function peoplePicker(chosen = []) {
  let picked = [...chosen];
  const btn = h('button', { type: 'button', class: 'choice who-with', onclick: act(async () => {
    const [a, b] = await Promise.all(['following', 'followers'].map((k) => api('GET', `/users/${me.username}/${k}`)));
    const all = [...new Map([...picked, ...a, ...b].map((u) => [u.username, u])).values()];
    sheet('Kiminle gittin?', (close) => {
      const rows = all.map((u) => h('li', {}, h('label', { class: 'row' }, avatar(u), h('span', { class: 'grow' }, h('b', {}, u.username), u.name && h('span', { class: 'soft line' }, u.name)),
        h('input', { type: 'checkbox', checked: picked.some((p) => p.username === u.username), onchange: (e) => {
          if (e.target.checked && picked.length >= 10) { e.target.checked = false; toast('En fazla 10 kişi ekleyebilirsin.'); return; }
          picked = e.target.checked ? [...picked, u] : picked.filter((p) => p.username !== u.username); draw();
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
  const share = () => {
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
  const edit = () => sheet('Damgayı düzenle', (close) => {
    const people = peoplePicker(post.people);
    return form({ class: 'stack' }, [h('textarea', { name: 'note', rows: 3, maxlength: 300, placeholder: 'Bir şeyler yaz, @arkadaşını etiketle', 'aria-label': 'Açıklama' }, post.note), people.btn,
      h('p', { class: 'soft small' }, 'Fotoğraf, mekan ve tarih değiştirilemez.')], 'Kaydet', async (f) => {
      const next = await api('PATCH', `/posts/${post.id}`, { note: f.get('note'), people: people.names() });
      close(); swap(next); toast('Damga güncellendi.');
    });
  });
  const openMenu = () => menu('Seçenekler', mine
    ? [['Düzenle', edit], post.shared && ['Herkese açık bağlantıyı kapat', async () => {
      try { await api('DELETE', `/posts/${post.id}/share`); post.shared = false; toast('Bağlantı kapatıldı. Eski bağlantı artık açılmaz.'); } catch (e) { toast(e.message); }
    }], ['Damgayı sil', () => ask('Damga silinsin mi?', 'Fotoğraf, beğeniler ve yorumlar kalıcı olarak silinir.', 'Sil', async () => {
      await api('DELETE', `/posts/${post.id}`); toast('Damga silindi.'); pages.clear(); go(`/u/${me.username}`, true);
    }), true]]
    : [post.people.some((u) => u.username === me.username) && ['Etiketimi kaldır', async () => {
      try { swap(await api('DELETE', `/posts/${post.id}/with`)); toast('Bu damgadan çıkarıldın.'); } catch (e) { toast(e.message); }
    }], ['Şikâyet et', () => report('post', post.id), true], [`@${user.username} adlı kişiyi engelle`, () => block(user.username), true]]);
  draw();
  const card = h('article', { class: 'post' },
    h('header', { class: 'row' }, h('a', { href: `/u/${user.username}`, tabindex: -1, 'aria-hidden': 'true' }, avatar(user)),
      h('div', { class: 'grow' }, profileLink(user, 'name line'), h('a', { class: 'soft tiny', href: `/d/${post.id}`, title: longDate(post.takenAt, post.tz) }, detail ? longDate(post.takenAt, post.tz) : `${ago(post.takenAt)}${ago(post.takenAt) === 'şimdi' ? '' : ' önce'}`, post.edited && ', düzenlendi')),
      iconBtn('more', 'Seçenekler', openMenu)),
    shot,
    h('div', { class: 'body' }, h('a', { class: 'place', href: `/m/${place.id}` }, h('b', {}, place.name), place.kind !== 'area' && where(place) && h('span', { class: 'soft small' }, where(place))),
      post.people.length > 0 && h('button', { class: 'with', onclick: () => sheet('Birlikte gidenler', () => h('ul', { class: 'list' }, [user, ...post.people].map((u) => userRow(u)))) },
        h('span', { class: 'faces' }, post.people.slice(0, 3).map((u) => avatar(u, 'mini'))), h('span', { class: 'grow' }, h('b', {}, post.people[0].username), post.people.length > 1 ? ` ve ${post.people.length - 1} kişi daha` : '', ' ile birlikte')),
      post.note && h('p', { class: 'note' }, rich(post.note)), post.credit && h('p', { class: 'soft tiny' }, `Örnek fotoğraf: ${post.credit}`)),
    h('div', { class: 'acts' }, like, count, iconBtn('share', 'Paylaş', share), save));
  if (detail) card.append(commentsBlock(post, draw));
  return card;
}
const gridItem = (p) => h('a', { href: `/d/${p.id}` }, h('img', { src: p.thumb, loading: 'lazy', alt: `${p.place.name}, ${longDate(p.takenAt, p.tz)}` }));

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
    h('article', { class: 'card post' }, h('header', { class: 'row guest' }, h('span', { class: 'grow' }, h('b', { class: 'line' }, p.user.name || p.user.username), h('span', { class: 'soft tiny' }, `@${p.user.username}, ${longDate(p.takenAt, p.tz)}`))),
      h('div', { class: 'shot' }, h('img', { src: p.photo, alt: `${p.place.name}, @${p.user.username} çekti` }), postmark(p.place, p.takenAt, p.tz)),
      h('div', { class: 'body' }, h('h2', { class: 'big' }, p.place.name), p.place.kind !== 'area' && h('p', { class: 'soft' }, where(p.place)), p.note && h('p', { class: 'note' }, p.note))),
    h('div', { class: 'pad stack center' }, h('p', {}, 'Damga’da gittiğin yerleri fotoğraflar, her birine o yerin damgasını basarsın.'), h('button', { class: 'btn red', onclick: () => enter(false) }, 'Hesap aç'), h('button', { class: 'btn alt', onclick: () => enter(true) }, 'Giriş yap')));
}
async function verifyPage(token) {
  await api('POST', '/verify', { token });
  if (me) { me.unverified = false; pages.clear(); }
  return h('div', {}, topbar('E-posta', { back: false }), emptyBox('E-postan doğrulandı', 'Teşekkürler, artık her şey hazır.', h('a', { class: 'btn', href: '/' }, 'Damga’ya git'), 'mail'));
}

// ---- Bildirim izni ----
/** Bildirimleri açma düğmesi ya da neden açılamadığı. */
async function pushControl(done) {
  const box = h('div', { class: 'stack' });
  const draw = async () => {
    const state = await push.state();
    const note = { denied: 'Bildirimler tarayıcı ayarlarından kapatılmış. Açmak için bu sitenin bildirim iznini değiştir.', none: 'Bu tarayıcı anlık bildirimleri desteklemiyor.',
      demo: 'Bu deneme sürümünde bildirim gönderilmez, yayındaki sürümde çalışır.', on: 'Bu cihazda bildirimler açık.', off: 'Beğeni, yorum, yanıt ve yeni takipçiler telefonuna gelsin.' }[state];
    box.replaceChildren(state === 'install' ? h('p', { class: 'soft' }, 'iPhone’da bildirim almak için Damga’yı ana ekrana ekle: Safari’de Paylaş düğmesine, sonra ', h('b', {}, 'Ana Ekrana Ekle'), ' seçeneğine dokun. Ardından Damga’yı ana ekrandan açıp buraya dön.') : h('p', { class: 'soft' }, note),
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
  const steps = [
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
function entered(user) {
  me = user; pages.clear();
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
  if (/^\/(d|m|u|rota)\//.test(here())) later = here();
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
      !demo && !login && field('E-posta', { name: 'email', type: 'email', required: true, autocomplete: 'email', maxlength: 200 }, 'Doğrulama ve şifre yenileme için kullanılır, kimse görmez.'),
      !demo && field('Şifre', { name: 'password', type: 'password', required: true, minlength: login ? null : 8, autocomplete: login ? 'current-password' : 'new-password' }, !login && 'En az 8 karakter'),
      !demo && !login && h('label', { class: 'agree' }, h('input', { type: 'checkbox', name: 'terms', required: true }), h('span', {}, legalLink('kosullar', 'Kullanım koşullarını'), ' kabul ediyorum, ', legalLink('kvkk', 'aydınlatma metnini'), ' okudum.')),
    ], login ? 'Giriş yap' : demo ? 'Başla' : 'Hesap aç', async (f) => {
      entered(await api('POST', login ? '/login' : '/register', { ...Object.fromEntries(f), ...(!login && { terms: true }), ...(!login && host && { invitedBy: host }) }));
      if (!login && !me.returning) go('/hosgeldin', true); else comeBack();
    }),
    demo ? h('p', { class: 'soft tiny center' }, 'Deneme sürümü: şifre yok, çektiklerin yalnızca bu tarayıcıda kalır. Hazır gelen hesaplar ve paylaşımlar örnektir. ', legalLink('kosullar', 'Koşullar'), ' ', legalLink('kvkk', 'KVKK'), ' ', h('a', { class: 'plainlink', href: '/sifre' }, 'Şifremi unuttum'))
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
/** Türkiye haritasında numaralı noktalar. Noktalar birbirine çok yakınsa çizilmez. */
function pinMap(spots, { path = false } = {}) {
  const pins = spots.filter((p) => p.lat != null).map((p) => ({ ...p, at: pinOf(p) }));
  const span = (i) => Math.max(...pins.map((p) => p.at[i])) - Math.min(...pins.map((p) => p.at[i]));
  if (!pins.length || (path && Math.max(span(0), span(1)) < 60)) return null;
  return h('div', { class: 'card pinmap' }, h('svg', { viewBox, role: 'img', 'aria-label': `Haritada ${pins.length} yer` }, provinces.map(([, d]) => h('path', { d })),
    path && h('path', { class: 'trail', d: `M${pins.map((p) => p.at.map((n) => n.toFixed(1)).join(' ')).join('L')}` }),
    pins.map((p, i) => h('g', { class: p.visited ? 'on' : null, transform: `translate(${p.at[0].toFixed(1)} ${p.at[1].toFixed(1)})` }, h('circle', { r: path ? 17 : 11 }), path && h('text', { y: 7, 'text-anchor': 'middle' }, i + 1)))));
}
function wishButton(p) {
  const btn = h('button', { class: 'btn alt small grow', onclick: act(async () => {
    await api(p.wished ? 'DELETE' : 'PUT', '/wishes', { key: p.key });
    p.wished = !p.wished; pages.clear(); draw(); toast(p.wished ? 'Gidilecekler listene eklendi. Profilindeki Kayıtlı sekmesinde.' : 'Gidilecekler listenden çıkarıldı.');
  }) });
  const draw = () => { btn.setAttribute('aria-pressed', p.wished); btn.classList.toggle('chosen', p.wished); btn.replaceChildren(icon('flag'), p.wished ? 'Listemde' : 'Gideceğim'); };
  draw();
  return btn;
}
const placeRow = (p) => h('li', {}, h('a', { class: 'row', href: `/m/${p.id ?? p.key}` }, p.cover ? h('img', { class: 'avatar square', src: p.cover, alt: '', loading: 'lazy' }) : chipmark(p),
  h('span', { class: 'grow' }, h('b', { class: 'line' }, p.name), h('span', { class: 'soft line' }, p.kind === 'area' ? 'Bölge' : where(p))), p.posts > 0 && h('span', { class: 'soft small' }, `${num(p.posts)} damga`)));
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
  return h('div', {}, topbar('Rota'), h('div', { class: 'pad stack' }, h('div', {}, h('h2', { class: 'big' }, t.name), h('p', { class: 'soft' }, t.blurb)),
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
    const own = u.places.filter((p) => p.city && fold(p.city) === fold(name));
    let found = { total: 0, places: [] };
    try { found = await api('GET', `/landmarks?city=${encodeURIComponent(name)}`); } catch (e) { toast(e.message); }
    if (n !== turn) return;
    const names = new Set(own.map((p) => fold(p.name)));
    const rest = found.places.filter((p) => !names.has(fold(p.name)));
    info.replaceChildren(h('div', { class: 'row' }, h('h2', { class: 'grow big' }, name), h('span', { class: 'soft small' }, own.length ? `${num(own.length)} mekan gezildi` : 'Henüz damga yok')),
      own.length ? h('ul', { class: 'ilmarks' }, own.map((p) => h('li', {}, h('a', { href: `/m/${p.id}`, 'aria-label': p.name }, postmark(p, p.firstAt, p.tz))))) : '',
      rest.length ? h('h3', {}, mine ? 'Sırada ne var?' : 'Gidilecek yerler') : '',
      h('ul', { class: 'togo' }, rest.map((p) => h('li', {}, h('button', { onclick: () => sheet(p.name, () => spotCard(p)) }, chipmark(p), h('b', {}, p.name), p.district && h('span', { class: 'soft tiny' }, p.district))))),
      found.total > found.places.length ? h('p', { class: 'soft small' }, `Bu ilde ${num(found.total)} bilinen yerin kendi damgası var.`) : '');
  };
  const map = turkeyMap(u, pick);
  return { map, panel };
}
const today = () => new Date().toLocaleDateString('en-CA');
async function memories() {
  const box = h('div');
  try {
    if (localStorage.getItem('ani-kapali') === `${me.username} ${today()}`) return box;
  } catch { /* depolama kapalı: kart gösterilir */ }
  const list = await api('GET', `/memories?tz=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`);
  if (list.length) {
    const close = iconBtn('close', 'Bugünlük kapat', () => {
      box.remove(); try { localStorage.setItem('ani-kapali', `${me.username} ${today()}`); } catch { /* yalnızca bu seferlik kapanır */ }
    });
    box.className = 'memories';
    box.append(...list.map(({ years, post }, i) => h('div', { class: 'row' }, h('a', { class: 'row grow', href: `/d/${post.id}` }, h('img', { src: post.thumb, alt: '' }),
      h('span', { class: 'grow' }, h('b', {}, `${years === 1 ? 'Bir' : years} yıl önce bugün`), h('span', { class: 'line' }, post.place.name))), i === 0 && close)));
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
  return h('a', { class: 'recap-banner', href: `/ozet/${year}` }, h('b', {}, `${year} özetin hazır`), h('span', {}, 'Aç ve gör'));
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
  const following = () => postList({ feed: 'following' }, (p) => postCard(p), 'feed', () => h('div', {}, emptyBox('Akışın boş', 'Birilerini takip et ya da ilk damganı bas.', true, 'people'), sug));
  const sug = await suggestions('Tanıyabileceğin gezginler');
  const all = () => postList({}, (p) => postCard(p), 'feed', () => emptyBox('Henüz damga yok', 'İlk fotoğrafı sen çek.', true, 'camera'));
  // Anı kartı yüklenemezse akış yine de açılır.
  const [mine, week, past, banner] = await Promise.all([api('GET', '/posts?feed=following'), thisWeek().catch(() => ''), memories().catch(() => ''), recapBanner().catch(() => '')]);
  return h('div', {}, h('header', { class: 'topbar' }, h('h1', { class: 'logo' }, 'damga'), h('span', { class: 'grow' }), iconBtn('invite', 'Arkadaşını davet et', inviteSheet)), week, h('div', { class: 'today' }, banner, past),
    await segments([['Takip', following], ['Herkes', all]], mine.posts.some((p) => p.user.username !== me.username) ? 0 : 1));
}

async function explore() {
  const results = h('ul', { class: 'list pad', 'aria-live': 'polite', hidden: true });
  const [places, tours, sug, grid] = await Promise.all([api('GET', '/places'), api('GET', '/routes'), suggestions('Takip edebileceklerin'),
    postList({}, gridItem, 'grid', () => emptyBox('Henüz damga yok', 'İlk fotoğrafı sen çek.', true, 'camera'))]);
  const main = h('div', {},
    places.length > 0 && h('section', {}, h('h2', { class: 'pad' }, 'Popüler yerler'), h('ul', { class: 'covers' }, places.map((p) => h('li', {}, h('a', { href: `/m/${p.id}` },
      h('img', { src: p.cover, alt: '', loading: 'lazy' }), h('span', {}, h('b', {}, p.name), `${num(p.posts)} damga`)))))),
    h('section', {}, h('h2', { class: 'pad' }, 'Rotalar'), tourCards(tours)), sug, h('h2', { class: 'pad' }, 'Yeni damgalar'), grid);
  let timer; let seq = 0;
  let type = '';
  const run = async () => {
    const n = ++seq; const term = input.value.trim(); const c = city.value;
    const on = !!(term || c || type);
    main.hidden = on; results.hidden = !on;
    if (!on) return;
    try {
      const [users, found] = await Promise.all([term && !c && !type ? api('GET', `/users?q=${encodeURIComponent(term)}`) : [], term.startsWith('@') ? [] : api('GET', `/places?${new URLSearchParams({ q: term, city: c, type })}`)]);
      if (n !== seq) return;
      results.replaceChildren(...users.map(userRow), ...found.map(placeRow));
      if (!results.children.length) results.append(h('li', {}, emptyBox('Sonuç yok', term ? `“${term}” için bir şey bulamadık. Daha kısa yazmayı ya da süzgeçleri kaldırmayı dene.` : 'Bu süzgeçlere uyan yer yok.', null, 'search')));
    } catch (e) { toast(e.message); }
  };
  const input = h('input', { type: 'search', placeholder: 'Kişi ya da yer ara', 'aria-label': 'Kişi ya da yer ara', autocapitalize: 'none', oninput: () => { clearTimeout(timer); timer = setTimeout(run, 250); } });
  const city = h('select', { 'aria-label': 'İl', onchange: () => { city.classList.toggle('chosen', !!city.value); run(); } }, h('option', { value: '' }, 'Bütün iller'), provinces.map(([p]) => p).sort((a, b) => a.localeCompare(b, 'tr')).map((p) => h('option', { value: p }, p)));
  const chips = TYPES.map(([k, label]) => h('button', { 'aria-pressed': 'false', onclick: () => { type = type === k ? '' : k; chips.forEach((b, i) => b.setAttribute('aria-pressed', TYPES[i][0] === type)); run(); } }, label));
  return h('div', {}, h('header', { class: 'topbar' }, h('div', { class: 'searchbox' }, icon('search'), input)), h('div', { class: 'filters' }, city, chips), results, main);
}

async function notificationsPage() {
  const list = await api('GET', '/notifications');
  api('POST', '/notifications/seen').then(() => setDot(0)).catch(() => {});
  const say = { reply: ['yorumuna yanıt verdi: '], clike: ['yorumunu beğendi: '], with: 'seni bir damgaya etiketledi.', invite: 'davetinle katıldı. Artık takipleşiyorsunuz.', like: 'fotoğrafını beğendi.', follow: 'seni takip etmeye başladı.' };
  const age = (n) => { const days = (Date.now() - n.createdAt) / 864e5; return days < 1 ? 'Son 24 saat' : days < 7 ? 'Bu hafta' : 'Daha eski'; };
  const row = (n) => h('li', { class: `row${n.fresh ? ' fresh' : ''}` }, h('a', { href: `/u/${n.user.username}`, tabindex: -1, 'aria-hidden': 'true' }, avatar(n.user)),
    h('p', { class: 'grow' }, profileLink(n.user), n.others > 0 && ` ve ${num(n.others)} kişi daha`, ' ', typeof say[n.kind] === 'string' ? say[n.kind] : n.body == null ? 'bir damgada senden bahsetti.' : [say[n.kind]?.[0] ?? (n.kind === 'mention' ? 'senden bahsetti: ' : 'yorum yaptı: '), h('q', {}, n.body)], h('span', { class: 'soft' }, ` ${ago(n.createdAt)}`)),
    n.kind === 'follow' || n.kind === 'invite' ? followButton(n.user) : h('a', { href: `/d/${n.postId}`, 'aria-label': 'Damgayı aç' }, h('img', { class: 'avatar square', src: n.photo, alt: '' })));
  return h('div', {}, topbar('Bildirimler', { back: false }), list.length ? h('ul', { class: 'list pad notes' }, list.flatMap((n, i) => (i && age(list[i - 1]) === age(n) ? [row(n)] : [h('li', { class: 'sub' }, h('h2', {}, age(n))), row(n)])))
    : emptyBox('Henüz bildirim yok', 'Biri fotoğrafını beğendiğinde, yorum yaptığında ya da seni takip ettiğinde burada görürsün.', inviteButton(), 'bell'));
}

async function placePage(id) {
  let p = await api('GET', /^\d+$/.test(id) ? `/places/${id}` : `/known/${id}`);
  if (p.id && !/^\d+$/.test(id)) p = await api('GET', `/places/${p.id}`);
  const grid = p.posts > 0 && await postList({ place: p.id }, gridItem, 'grid', () => emptyBox('Burada damga kalmadı', 'Yeniden ilk basan sen ol.', true));
  const last = grid && grid.querySelector('a');
  const cover = last && (await api('GET', last.getAttribute('href').replace('/d/', '/posts/'))).photo;
  return h('div', {}, topbar(p.kind === 'area' ? 'Bölge' : 'Mekan'),
    cover ? h('a', { class: 'cover', href: last.getAttribute('href') }, h('img', { src: cover, alt: '' }), h('div', {}, h('h2', {}, p.name), p.kind !== 'area' && h('p', {}, where(p))))
      : h('div', { class: 'card blankplace' }, postmark(p, Date.now()), h('h2', { class: 'big' }, p.name), h('p', { class: 'soft' }, where(p))),
    h('p', { class: 'pad' }, p.posts > 0 ? [h('b', {}, num(p.visitors)), ' kişi, ', h('b', {}, num(p.posts)), ' damga', p.visited ? '. Sen de buradaydın.' : ''] : 'Buraya henüz kimse damga basmadı. İlk basan sen ol.'),
    p.kind !== 'area' && h('div', { class: 'pad stack tight' }, h('a', { class: 'btn red', href: '/cek' }, icon('camera'), 'Buraya damga bas'), h('div', { class: 'row' }, wishButton(p), wayButton(p, 'grow'))),
    p.first && h('a', { class: 'pad row first', href: `/u/${p.first.user.username}` }, avatar(p.first.user), h('span', { class: 'grow' }, h('span', { class: 'soft small line' }, 'İlk basan'), h('b', {}, p.first.user.username), h('span', { class: 'soft' }, `, ${fmt(p.first.at, p.first.tz, { day: 'numeric', month: 'long', year: 'numeric' })}`))),
    p.story && h('div', { class: 'pad' }, story(p)), p.posts > 1 && [h('h2', { class: 'pad' }, 'Damgalar'), grid]);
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
  const saved = async () => {
    const [wishes, posts] = await Promise.all([api('GET', '/wishes'), postList({ saved: 1 }, gridItem, 'grid', () => h('p', { class: 'soft' }, 'Beğendiğin bir damganın altındaki yer işaretine dokun, burada dursun.'))]);
    return h('div', { class: 'stack sections' }, h('section', {}, h('h2', {}, `Gidilecekler${wishes.length ? ` (${wishes.length})` : ''}`),
      wishes.length ? [pinMap(wishes), h('ul', { class: 'list card pad' }, wishes.map(placeRow))] : h('p', { class: 'soft' }, 'Bir mekan sayfasında “Gideceğim” düğmesine bas, listen haritada görünsün.')),
    h('section', {}, h('h2', {}, 'Kaydedilen damgalar'), posts));
  };
  const passport = () => h('div', { class: 'stack sections' },
    u.places.length ? h('section', {}, h('h2', {}, 'Mühürler'), h('div', { class: 'passport' }, u.places.map((p) => h('a', { href: `/m/${p.id}`, 'aria-label': `${p.name}, ${p.posts} damga` }, postmark(p, p.firstAt, p.tz)))))
      : emptyBox('Pasaport boş', mine ? 'Gittiğin her yer buraya bir mühür bırakır.' : 'Henüz hiçbir yere damga basmadı.', mine),
    u.tours.length > 0 && h('section', {}, h('h2', {}, 'Tamamlanan rotalar'), h('div', { class: 'passport won' }, u.tours.map((t) => h('a', { href: `/rota/${t.slug}`, 'aria-label': `${t.name} rotası tamamlandı` }, tourmark(t))))),
    h('section', {}, h('h2', {}, `Rozetler (${u.badges.filter((b) => b.earned).length}/${u.badges.length})`), h('ul', { class: 'badges' }, u.badges.map((b) => h('li', { class: b.earned ? 'on' : null }, h('b', {}, b.name), b.hint,
      h('span', { class: 'bar', role: 'img', 'aria-label': b.earned ? 'Kazanıldı' : `${b.need} üzerinden ${b.have}` }, h('span', { style: `width:${(b.have / b.need) * 100}%` })))))),
    years.length > 0 && settingGroup('Yıl özeti', setting('stamp', `${years[0]} özeti`, `/ozet/${years[0]}`), setting('doc', `${years[0]} pasaportunu bastır`, `/pasaport/${years[0]}`)));
  return h('div', {}, topbar(mine ? 'Profilim' : 'Profil', { back: !mine, end: mine ? h('a', { class: 'iconbtn', href: '/ayarlar', 'aria-label': 'Ayarlar' }, icon('gear'))
    : iconBtn('more', 'Seçenekler', () => menu('Seçenekler', [['Şikâyet et', () => report('user', u.username), true], ['Engelle', () => block(u.username), true]])) }),
  h('div', { class: 'who' }, h('div', { class: 'row' }, avatar(u, 'big'), h('div', { class: 'stats grow' }, h('span', {}, h('b', {}, num(u.stats.posts)), 'damga'),
    h('button', { onclick: people('followers', 'Takipçiler') }, followers, 'takipçi'), h('button', { onclick: people('following', 'Takip edilenler') }, h('b', {}, num(u.stats.following)), 'takip'))),
  h('h2', {}, u.name || u.username), h('p', { class: 'soft' }, u.name && `@${u.username}`, u.stats.places > 0 && h('span', { class: 'been' }, icon('pin'), `${num(u.stats.places)} mekan, ${num(u.stats.cities)} il`)), u.bio && h('p', { class: 'bio' }, rich(u.bio))),
  h('div', { class: 'pad row' }, mine ? [h('a', { class: 'btn alt small grow', href: '/ayarlar/profil' }, 'Profili düzenle'),
    h('button', { class: 'btn alt small grow', onclick: inviteSheet }, 'Arkadaşını davet et')]
    : Object.assign(followButton(u, (on) => { u.stats.followers += on ? 1 : -1; followers.textContent = num(u.stats.followers); }), {})),
  await segments([
    ['Damgalar', () => postList({ user: u.username }, gridItem, 'grid', () => emptyBox('Henüz damga yok', mine ? 'İlk fotoğrafını çek, profilin dolsun.' : 'Paylaşınca burada görünecek.', mine, 'camera'))],
    ['Harita', () => h('div', { class: 'card' }, live.map, live.panel)],
    ['Pasaport', passport],
    ...(mine ? [['Kayıtlı', saved]] : []),
  ]));
}

// ---- Ayarlar ----
const field = (label, el) => h('label', { class: 'field' }, label, el);
const settingsPage = (title, ...kids) => h('div', {}, topbar(title), h('div', { class: 'pad stack settings' }, ...kids));
/** Ayar satırı: `to` bir adres ya da işlev olabilir. */
const setting = (name, label, to, value, danger) => h('li', {}, h(typeof to === 'string' ? 'a' : 'button', { class: danger ? 'danger' : null, ...(typeof to === 'string' ? { href: to } : { onclick: to }) },
  icon(name), h('span', { class: 'grow' }, label), value && h('span', { class: 'value' }, value), !danger && icon('next')));
const settingGroup = (title, ...rows) => h('section', {}, title && h('h2', {}, title), h('ul', { class: 'group' }, ...rows));

async function settings() {
  const [u, blocked, state] = await Promise.all([api('GET', '/me'), api('GET', '/me/blocked'), push.state()]);
  const reports = u.admin && await api('GET', '/reports');
  const look = LOOKS.find(([v]) => v === stored('gorunum')) ?? LOOKS[0];
  return settingsPage('Ayarlar',
    h('a', { class: 'group me', href: '/ayarlar/profil' }, avatar(u, 'big'), h('span', { class: 'grow' }, h('b', {}, u.name || u.username), h('span', { class: 'soft line' }, `@${u.username}`), h('span', { class: 'line edit' }, 'Profili düzenle')), icon('next')),
    settingGroup('Uygulama', setting('look', 'Görünüm', '/ayarlar/gorunum', look[1]),
      setting('bell', 'Bildirimler', '/ayarlar/bildirimler', { on: 'Açık', off: 'Kapalı', denied: 'Kapalı' }[state])),
    settingGroup('Hesap', !demo && setting('at', 'Kullanıcı adı', '/ayarlar/kullanici-adi', `@${u.username}`), !demo && setting('mail', 'E-posta', '/ayarlar/eposta', u.unverified ? 'Doğrulanmadı' : u.email || 'Ekle'),
      !demo && setting('key', 'Şifre', '/ayarlar/sifre')),
    settingGroup('Gizlilik', !demo && setting('down', 'Verilerimi indir', '/ayarlar/verilerim'), setting('ban', 'Engellenenler', '/ayarlar/engellenenler', blocked.length ? num(blocked.length) : 'Yok')),
    reports && settingGroup('Yönetim', setting('flag', 'Şikâyetler', '/yonetim', reports.length ? num(reports.length) : 'Yok')),
    settingGroup('Hakkında', setting('shield', 'Koşullar ve gizlilik', '/kosullar')),
    settingGroup(null, setting('out', 'Çıkış yap', act(async () => { await push.disable().catch(() => {}); await api('POST', '/logout'); me = null; go('/', true); }), null, true),
      setting('bin', 'Hesabı sil', () => sheet('Hesabın silinsin mi?', (close) => form({ class: 'stack' }, [
        h('p', { class: 'soft' }, 'Fotoğrafların, yorumların ve takipçilerin kalıcı olarak silinir. Bu işlem geri alınamaz.'),
        !demo && field('Şifren', passwordInput({ name: 'password', autocomplete: 'current-password' })),
      ], 'Hesabımı sil', async (f) => { await api('DELETE', '/me', Object.fromEntries(f)); close(); me = null; go('/', true); toast('Hesabın silindi.'); })), null, true)));
}

async function profileSettings() {
  const u = await api('GET', '/me');
  let photo = null;
  const pic = h('label', { class: 'portrait' }, avatar(u), h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Profil fotoğrafını değiştir', onchange: async (e) => {
    if (!e.target.files[0]) return;
    try { photo = await fileToJpeg(e.target.files[0], 1, 480); pic.firstChild.replaceWith(avatar({ avatar: photo })); } catch (err) { toast(err.message); }
  } }), h('span', { class: 'pen' }, icon('camera')));
  return settingsPage('Profili düzenle', form({ class: 'stack' }, [pic,
    field('Ad', h('input', { name: 'name', maxlength: 40, value: u.name, autocomplete: 'name' })),
    field('Hakkında', h('textarea', { name: 'bio', maxlength: 160, rows: 3 }, u.bio)),
  ], 'Kaydet', async (f) => {
    me = await api('PATCH', '/me', { ...Object.fromEntries(f), ...(photo && { avatar: photo }) });
    pages.clear(); toast('Profilin güncellendi.'); go(`/u/${me.username}`, true);
  }));
}

function lookSettings() {
  const choice = (key, name, value, label, extra) => h('label', { class: `opt ${name}`, ...extra }, h('input', { type: 'radio', name, value, checked: stored(key) === value,
    onchange: () => { store(key, value); setLook(name, value); pages.clear(); } }), h('span', {}, label));
  return settingsPage('Görünüm',
    h('div', { class: 'sample', 'aria-hidden': 'true' }, postmark({ name: 'Kız Kulesi', city: 'İstanbul' }, Date.now())),
    h('fieldset', {}, h('legend', {}, 'Tema'), h('div', { class: 'opts' }, LOOKS.map(([v, l]) => choice('gorunum', 'look', v, l)))),
    h('fieldset', {}, h('legend', {}, 'Mürekkep rengi'), h('div', { class: 'opts inks' }, INKS.map(([v, l]) => choice('murekkep', 'ink', v, l, { 'data-ink': v || 'kirmizi' })))));
}

const pushSettings = async () => settingsPage('Bildirimler', await pushControl());

async function mailSettings() {
  const u = await api('GET', '/me');
  return settingsPage('E-posta', h('p', { class: 'soft' }, u.email ? ['Kayıtlı adresin ', h('b', {}, u.email), '. Şifreni unutursan bağlantı buraya gelir.'] : 'Kayıtlı e-postan yok. Şifreni unutursan hesabına dönebilmek için ekle.'),
    u.unverified && h('div', { class: 'brief' }, h('p', {}, 'Bu adres henüz doğrulanmadı. Gelen kutundaki bağlantıya dokun. Bir gün içinde doğrulanmazsa paylaşım ve yorum kapanır.'), h('button', { class: 'btn alt small', onclick: act(async () => { await api('POST', '/me/verify'); toast('Yeni bağlantı gönderildi.'); }) }, 'Bağlantıyı yeniden gönder')),
    form({ class: 'stack' }, [field('Yeni e-posta', h('input', { name: 'email', type: 'email', required: true, maxlength: 200, autocomplete: 'email' })),
      field('Şifren', passwordInput({ name: 'password', autocomplete: 'current-password' }))], 'Kaydet', async (f) => {
      me = await api('PATCH', '/me', Object.fromEntries(f)); pages.clear(); toast('E-postan güncellendi.'); goBack();
    }));
}

async function nameSettings() {
  return settingsPage('Kullanıcı adı', h('p', { class: 'soft' }, 'Profil bağlantın da değişir. Adını 30 günde bir değiştirebilirsin; eski adın 30 gün başkasına verilmez.'),
    form({ class: 'stack' }, [field('Yeni kullanıcı adı', h('input', { name: 'username', required: true, maxlength: 20, value: me.username, autocapitalize: 'none', spellcheck: 'false', autocomplete: 'username' }))], 'Kaydet', async (f) => {
      me = await api('POST', '/me/username', Object.fromEntries(f)); pages.clear(); toast('Kullanıcı adın değişti.'); goBack();
    }));
}
const passwordSettings = () => settingsPage('Şifre', form({ class: 'stack' }, [field('Şu anki şifren', passwordInput({ name: 'password', autocomplete: 'current-password' })),
  field('Yeni şifren', passwordInput({ name: 'next', minlength: 8, autocomplete: 'new-password' })), h('p', { class: 'soft small' }, 'En az 8 karakter. Diğer cihazlardaki oturumların kapanır.')], 'Şifreyi değiştir', async (f) => {
  await api('POST', '/me/password', Object.fromEntries(f)); toast('Şifren değişti.'); goBack();
}));
const dataSettings = () => settingsPage('Verilerimi indir', h('p', { class: 'soft' }, 'Profilin, damgaların, fotoğrafların, yorumların ve listelerin tek bir ZIP dosyası olarak iner.'), h('a', { class: 'btn', href: '/api/me/export', download: 'damga-verilerim.zip' }, icon('down'), 'İndir'));

/** Yalnızca yöneticiler görür; sunucu da ayrıca denetler. */
async function adminPage() {
  const list = await api('GET', '/reports');
  const KIND = { post: 'Damga', comment: 'Yorum', user: 'Hesap' };
  const why = Object.fromEntries(REASONS);
  const box = h('ul', { class: 'stack' });
  const none = () => { if (!box.children.length) box.replaceWith(emptyBox('Bekleyen şikâyet yok', 'Yeni bir şikâyet gelince burada görünür.', null, 'flag')); };
  box.append(...list.map((r) => {
    const act2 = (action, msg) => async () => { await api('POST', `/reports/${r.id}`, { action }); li.remove(); pages.clear(); toast(msg); none(); };
    const li = h('li', { class: 'card case' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, KIND[r.kind]), h('span', { class: 'soft small' }, `${num(r.count)} kişi, ${ago(r.createdAt)}`)),
      h('div', { class: 'row top' }, r.photo && h('img', { src: r.photo, alt: 'Şikâyet edilen fotoğraf' }), h('div', { class: 'grow' }, h('a', { class: 'name', href: `/u/${r.username}` }, `@${r.username}`), h('p', { class: 'note' }, r.text || 'Yazı yok'), r.postId && h('a', { class: 'plainlink small', href: `/d/${r.postId}` }, 'Damgayı aç'))),
      h('p', { class: 'small' }, h('b', {}, 'Neden: '), r.reasons.map((x) => why[x] ?? x).join(', ')),
      h('div', { class: 'row' }, h('button', { class: 'btn alt small grow', onclick: act(act2('kapat', 'Şikâyet kapatıldı.')) }, 'Sorun yok'),
        !(r.kind === 'user' && r.admin) && h('button', { class: 'btn red small grow', onclick: () => ask(r.kind === 'user' ? 'Hesap silinsin mi?' : 'İçerik silinsin mi?', r.kind === 'user' ? `@${r.username} hesabı bütün paylaşımlarıyla kalıcı olarak silinir.` : 'Bu işlem geri alınamaz.', 'Sil', act2('sil', 'Silindi.')) }, r.kind === 'user' ? 'Hesabı sil' : 'Sil')));
    return li;
  }));
  const page = h('div', {}, topbar('Şikâyetler'), h('div', { class: 'pad' }, box));
  none();
  return page;
}

async function blockedSettings() {
  const blocked = await api('GET', '/me/blocked');
  return settingsPage('Engellenenler', h('p', { class: 'soft' }, blocked.length ? 'Bu kişilerle birbirinizin profilini, paylaşımlarını ve yorumlarını göremezsiniz.' : 'Kimseyi engellemedin.'),
    h('ul', { class: 'list' }, blocked.map((b) => { const li = h('li', { class: 'row' }, avatar(b), h('b', { class: 'grow' }, b.username),
      h('button', { class: 'btn alt small', onclick: act(async () => { await api('DELETE', `/users/${b.username}/block`); pages.clear(); li.remove(); toast('Engel kaldırıldı.'); }) }, 'Engeli kaldır')); return li; })));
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
      const [photo, thumb] = [1350, 450].map((n) => cropJpeg(video, video.videoWidth, video.videoHeight, 0.8, n));
      const takenAt = Date.now();
      stop(); compose(photo, takenAt, thumb);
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

  function compose(photo, takenAt, thumb) {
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
        const more = h('button', { type: 'button', class: 'link other', 'aria-expanded': 'false', onclick: () => fold2(false) }, 'Başka yer seç');
        const fold2 = (on) => { set.classList.toggle('folded', on); more.hidden = !on; };
        // Seçilen yer tek satırda durur, diğerleri istenince açılır.
        const set = h('fieldset', { onchange: () => { stamp(); fold2(true); if (!custom.hidden) custom.focus(); } }, h('legend', {}, 'Neredesin?'),
          spot.options.map((o, i) => h('label', { class: 'choice' }, h('input', { type: 'radio', name: 'placeKey', value: o.key, checked: i === 0 }),
            h('span', { class: 'grow' }, o.name, h('small', {}, o.hint)))), custom);
        fold2(true);
        box.replaceChildren(set, more,
          demo ? '' : h('a', { class: 'soft tiny', href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener' }, 'Yer bilgisi © OpenStreetMap katkıcıları'));
      }
      stamp();
    };
    const people = peoplePicker();
    root.className = 'capture';
    root.replaceChildren(h('header', { class: 'topbar' }, iconBtn('back', 'Yeniden çek', viewfinder), h('h1', {}, 'Yeni damga')), h('div', { class: 'compose' }, shot,
      form({ class: 'stack' }, [box, spotPicker(h, find), h('textarea', { name: 'note', rows: 2, maxlength: 300, placeholder: 'Bir şeyler yaz, @arkadaşını etiketle', 'aria-label': 'Açıklama' }), people.btn],
        'Paylaş', async (f) => {
          if (!spot?.point || !chosen()) throw new Error('Paylaşmak için önce konumun bulunmalı.');
          const p = await api('POST', '/posts', { photo, thumb, takenAt, tz, ...spot.point, ...Object.fromEntries(f), people: people.names() });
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
  [/^\/$/, feed, 'Damga'], [/^\/kesfet$/, explore, 'Keşfet'], [/^\/cek$/, capture, 'Fotoğraf çek'], [/^\/bildirimler$/, notificationsPage, 'Bildirimler'], [/^\/ayarlar$/, settings, 'Ayarlar'], [/^\/ayarlar\/profil$/, profileSettings, 'Profili düzenle'], [/^\/ayarlar\/gorunum$/, lookSettings, 'Görünüm'],
  [/^\/ayarlar\/bildirimler$/, pushSettings, 'Bildirimler'], [/^\/ayarlar\/eposta$/, mailSettings, 'E-posta'], [/^\/ayarlar\/engellenenler$/, blockedSettings, 'Engellenenler'],
  [/^\/ozet\/(\d{4})$/, recapPage, 'Yıl özeti'], [/^\/rota\/([a-z0-9_.]+)$/, tourPage, 'Rota'], [/^\/pasaport\/(\d{4})$/, posterPage, 'Basılacak pasaport'],
  [/^\/davet\/([a-z0-9_.]+)$/, profile, 'Profil'], [/^\/hosgeldin$/, hello, 'Hoş geldin'], [/^\/kvkk$/, legalPage('kvkk'), 'KVKK'], [/^\/kosullar$/, legalPage('kosullar'), 'Kullanım koşulları'],
  [/^\/sifre$/, forgotPage, 'Şifremi unuttum'], [/^\/sifre\/([\w-]+)$/, resetPage, 'Yeni şifre'],
  [/^\/u\/([a-z0-9_.]+)$/, profile, 'Profil'], [/^\/d\/(\d+)$/, postPage, 'Damga'], [/^\/m\/(\d+|[a-z]+:[a-z0-9-]+)$/, placePage, 'Mekan'],
  [/^\/p\/([\w-]+)$/, sharedPage, 'Damga'], [/^\/onay\/([\w-]+)$/, verifyPage, 'E-posta'], [/^\/yonetim$/, adminPage, 'Şikâyetler'],
  [/^\/ayarlar\/kullanici-adi$/, nameSettings, 'Kullanıcı adı'], [/^\/ayarlar\/sifre$/, passwordSettings, 'Şifre'], [/^\/ayarlar\/verilerim$/, dataSettings, 'Verilerimi indir'],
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
const OPEN = /^\/(kvkk|kosullar|sifre|p|onay)(\/|$)/; // giriş yapmadan açılan sayfalar
function drawTabs(path) {
  tabs.hidden = !me || fullScreen(path) || path === '/hosgeldin';
  if (!me) return;
  const own = `/u/${me.username}`;
  tabs.replaceChildren(...[['/', 'home', 'Akış'], ['/kesfet', 'search', 'Keşfet'], ['/cek', 'camera', 'Fotoğraf çek'], ['/bildirimler', 'bell', 'Bildirimler'], [own, null, 'Profil']]
    .map(([href, i, label]) => h('a', { href, 'aria-label': label, class: href === '/cek' ? 'shoot' : i === 'bell' ? `bell${dot ? ' dot' : ''}` : null, 'aria-current': href === path ? 'page' : null }, i ? icon(i) : avatar(me, 'mini'), h('span', { class: 'tabname' }, label), href === '/cek' && h('svg', { class: 'seal', viewBox: '0 0 200 200', 'aria-hidden': 'true' }, h('path', { d: SHAPES.tirtik.outer })))));
}
async function route(restore = false) {
  const n = ++visit;
  cleanup?.(); cleanup = null;
  document.querySelectorAll('dialog').forEach((d) => d.close());
  const path = here();
  drawTabs(path);
  document.body.classList.toggle('dark', !!me && fullScreen(path));
  if (!me && !OPEN.test(path)) { shown = null; document.title = 'Damga'; view.replaceChildren(welcome()); return; }
  const hit = ROUTES.map(([re, fn, t]) => [re.exec(path), fn, t]).find(([m]) => m);
  document.title = !hit || hit[2] === 'Damga' ? 'Damga' : `${hit[2]} · Damga`;
  pollDot();
  const kept = restore && pages.get(at);
  if (kept) { shown = kept.node; view.replaceChildren(shown); scrollTo(0, kept.y); return; }
  const wait = setTimeout(() => { if (n === visit) { view.replaceChildren(h('div', { class: 'skeleton', role: 'status', 'aria-label': 'Yükleniyor' }, h('i'), h('i'), h('i'))); scrollTo(0, 0); } }, 120);
  let page;
  try {
    if (!hit) throw Object.assign(new Error('Bu sayfa bulunamadı.'), { status: 404 });
    page = await hit[1](hit[0][1]);
  } catch (e) {
    // Olmayan bir şeyi yeniden denemek işe yaramaz; yalnızca geçici sorunlarda "Tekrar dene" çıkar.
    const lost = [404, 410].includes(e.status);
    if (lost) document.title = 'Bulunamadı · Damga';
    page = h('div', {}, topbar(lost ? 'Bulunamadı' : 'Bağlantı sorunu'), lost ? emptyBox(e.message, 'Silinmiş, adı değişmiş ya da bağlantı hatalı olabilir.', h('a', { class: 'btn', href: '/' }, me ? 'Akışa dön' : 'Damga’ya git'), 'search')
      : emptyBox('Sayfa açılamadı', e.message, h('button', { class: 'btn', onclick: () => route() }, 'Tekrar dene'), 'flip'));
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
  if (!a || a.hasAttribute('download') || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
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

/** Açılış ekranı ilk sayfa hazır olunca kalkar; logo göz kırpmasın diye en az kısa bir süre durur. */
async function dropSplash() {
  const splash = $('splash');
  await new Promise((r) => { setTimeout(r, Math.max(0, 1100 - performance.now())); });
  splash.classList.add('gone');
  setTimeout(() => splash.remove(), 350);
}
try { me = await currentUser(); await route(); } catch (e) { view.replaceChildren(h('div', { class: 'empty' }, h('p', {}, e.message), h('button', { class: 'btn alt', onclick: () => location.reload() }, 'Tekrar dene'))); }
dropSplash();
