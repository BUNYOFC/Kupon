const view = document.getElementById('view');
const tabs = document.getElementById('tabs');
const toastEl = document.getElementById('toast');
let me = null;
let cleanup = null;   // sayfadan çıkarken çalışır (kamerayı kapatır)
let visit = 0;        // geç gelen yanıtların yeni sayfayı ezmesini önler
let justPosted = null;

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
const PATHS = {
  home: ['M4 11l8-7 8 7v9H4z', 'M10 20v-6h4v6'], search: ['M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z', 'M15.5 15.5L21 21'],
  camera: ['M4 8h4l2-3h4l2 3h4v11H4z', 'M12 10a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z'], user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21c1-5 4-6.500 8-6.500s7 1.500 8 6.500'],
  heart: ['M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z'], chat: ['M4 5h16v11h-9l-4 4v-4H4z'],
  flip: ['M4 12a8 8 0 0 1 14-5l2 2', 'M20 4v5h-5', 'M20 12a8 8 0 0 1-14 5l-2-2', 'M4 20v-5h5'],
};
const icon = (name) => h('svg', { class: 'i', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, PATHS[name].map((d) => h('path', { d })));

async function api(method, url, body) {
  let res;
  try {
    res = await fetch(`/api${url}`, { method, headers: { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
  } catch { throw new Error('Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.'); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && me) { me = null; go('/'); }
  if (!res.ok) throw new Error(data.error ?? 'Bir sorun oluştu. Tekrar dene.');
  return data;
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
const fmt = (t, tz, o) => new Intl.DateTimeFormat('tr', { timeZone: tz, ...o }).format(t);
const longDate = (t, tz) => fmt(t, tz, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function ago(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return 'şimdi';
  if (m < 60) return `${m} dk önce`;
  if (m < 1440) return `${Math.floor(m / 60)} sa önce`;
  if (m < 10080) return `${Math.floor(m / 1440)} gün önce`;
  return fmt(t, undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

// ---- Damga: her fotoğrafın üstündeki posta mührü ----
let markId = 0;
function postmark(place, takenAt, tz) {
  const id = `m${++markId}`;
  const up = (s) => s.toLocaleUpperCase('tr');
  const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);
  const top = clip(up(place.name), 24);
  const bottom = place.kind === 'area' ? '' : clip(up(place.city ?? ''), 16);
  const arc = (s) => ({ 'font-size': s.length > 18 ? 12.5 : 15, 'letter-spacing': s.length > 18 ? 0 : 1.5, 'text-anchor': 'middle' });
  return h('svg', { class: 'mark', viewBox: '0 0 200 200', 'aria-hidden': 'true' },
    h('defs', {}, h('path', { id: `${id}a`, d: 'M22 100a78 78 0 0 1 156 0' }), h('path', { id: `${id}b`, d: 'M12 100a88 88 0 0 0 176 0' })),
    h('circle', { cx: 100, cy: 100, r: 97, 'stroke-width': 3.5 }),
    h('circle', { cx: 100, cy: 100, r: 68, 'stroke-width': 1.5 }),
    h('text', arc(top), h('textPath', { href: `#${id}a`, startOffset: '50%' }, top)),
    h('text', arc(bottom), h('textPath', { href: `#${id}b`, startOffset: '50%' }, bottom)),
    h('path', { class: 'line', d: 'M38 78h124M38 122h124', 'stroke-width': 1.5 }),
    h('text', { x: 100, y: 106, 'text-anchor': 'middle', 'font-size': 18.5 }, fmt(takenAt, tz, { day: '2-digit', month: '2-digit', year: 'numeric' })),
    h('text', { x: 100, y: 146, 'text-anchor': 'middle', 'font-size': 18 }, fmt(takenAt, tz, { hour: '2-digit', minute: '2-digit' })));
}

// ---- Parçalar ----
function avatar(u, big) {
  const cls = `avatar${big ? ' big' : ''}`;
  return u.avatar ? h('img', { class: cls, src: u.avatar, alt: '' }) : h('span', { class: cls, 'aria-hidden': 'true' }, u.username[0]);
}
const userLink = (u) => h('a', { href: `/u/${u.username}` }, h('b', {}, `@${u.username}`));

function likeButton(post) {
  const btn = h('button', { onclick: act(async () => {
    Object.assign(post, await api(post.liked ? 'DELETE' : 'PUT', `/posts/${post.id}/like`));
    draw();
  }) });
  const draw = () => {
    btn.className = post.liked ? 'liked' : '';
    btn.setAttribute('aria-pressed', post.liked);
    btn.setAttribute('aria-label', `Beğen, ${post.likes} beğeni`);
    btn.replaceChildren(icon('heart'), String(post.likes));
  };
  draw();
  return btn;
}
function postCard(post, { link = true } = {}) {
  const { place } = post;
  const img = h('img', { src: post.photo, alt: `${place.name}, @${post.user.username} çekti`, loading: link ? 'lazy' : null });
  const inner = [img, postmark(place, post.takenAt, post.tz)];
  const pressed = justPosted === post.id;
  if (pressed) justPosted = null;
  return h('article', { class: 'post' },
    h('header', { class: 'row' }, avatar(post.user), h('div', { class: 'grow' }, userLink(post.user),
      h('div', { class: 'small soft' }, longDate(post.takenAt, post.tz)))),
    h(link ? 'a' : 'div', { class: `shot${pressed ? ' press' : ''}`, style: 'display:block', href: link ? `/d/${post.id}` : null }, inner),
    h('div', { class: 'body' },
      h('div', { class: 'acts' }, likeButton(post),
        h(link ? 'a' : 'span', { href: link ? `/d/${post.id}` : null, 'aria-label': `${post.comments} yorum` }, icon('chat'), String(post.comments))),
      h('h2', {}, h('a', { href: `/m/${place.id}` }, place.name)),
      place.kind !== 'area' && where(place) && h('p', { class: 'small soft' }, where(place)),
      post.note && h('p', { class: 'note' }, post.note)));
}
const gridItem = (p) => h('a', { href: `/d/${p.id}` },
  h('img', { src: p.photo, loading: 'lazy', alt: `${p.place.name}, ${longDate(p.takenAt, p.tz)}` }));

/** Sayfalanan gönderi listesi. */
async function postList(filter, render, cls, empty) {
  const box = h('div', { class: cls });
  const more = h('button', { class: 'btn alt', onclick: act(() => load()) }, 'Daha fazla göster');
  let before = '';
  async function load() {
    const r = await api('GET', `/posts?${new URLSearchParams({ ...filter, ...(before && { before }) })}`);
    box.append(...r.posts.map(render));
    before = r.posts.at(-1)?.id ?? before;
    more.hidden = !r.more;
  }
  await load();
  return box.children.length ? h('div', { class: 'stack' }, box, more) : empty;
}
const emptyBox = (msg, cta) => h('div', { class: 'empty' }, h('p', {}, msg), cta && h('a', { class: 'btn', href: '/cek' }, 'Fotoğraf çek'));

// ---- Sayfalar ----
function welcome() {
  let login = false;
  const root = h('div', { class: 'stack welcome' });
  const draw = () => root.replaceChildren(
    postmark({ name: 'Kız Kulesi', city: 'İstanbul' }, Date.now()),
    h('div', { class: 'stack', style: 'gap:8px' }, h('h1', {}, 'Gittiğin yere damganı bas'),
      h('p', { class: 'soft' }, 'Fotoğrafı çek. Mekanı, tarihi ve saati Damga eklesin.')),
    form({ class: 'stack' }, [
      h('label', { class: 'field' }, 'Kullanıcı adı', h('input', { name: 'username', required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 20 })),
      h('label', { class: 'field' }, 'Şifre', h('input', { name: 'password', type: 'password', required: true, minlength: login ? null : 8, autocomplete: login ? 'current-password' : 'new-password' }),
        !login && h('span', { class: 'small soft', style: 'font-weight:400' }, 'En az 8 karakter')),
    ], login ? 'Giriş yap' : 'Hesap aç', async (f) => {
      me = await api('POST', login ? '/login' : '/register', Object.fromEntries(f));
      route();
    }),
    h('button', { class: 'link', onclick: () => { login = !login; draw(); } }, login ? 'Hesabın yok mu? Hesap aç' : 'Hesabın var mı? Giriş yap'));
  draw();
  return root;
}

const feed = async () => h('div', { class: 'stack' }, h('h1', {}, 'Son damgalar'),
  await postList({}, (p) => postCard(p), 'stack', emptyBox('Henüz kimse damga basmadı. İlk fotoğrafı sen çek.', true)));

async function explore() {
  const results = h('ul', { class: 'list', 'aria-live': 'polite' });
  let timer; let seq = 0;
  const input = h('input', { type: 'search', placeholder: 'Kullanıcı adı', 'aria-label': 'Kullanıcı ara', autocapitalize: 'none', oninput: () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const n = ++seq; const term = input.value.trim();
      try {
        const users = term ? await api('GET', `/users?q=${encodeURIComponent(term)}`) : [];
        if (n !== seq) return;
        results.replaceChildren(...users.map((u) => h('li', {}, h('a', { class: 'row', href: `/u/${u.username}` }, avatar(u),
          h('div', { class: 'grow' }, h('b', {}, `@${u.username}`), u.bio && h('div', { class: 'small soft' }, u.bio))))));
        if (term && !users.length) results.append(h('li', { class: 'soft' }, 'Bu adla kimse bulunamadı.'));
      } catch (e) { toast(e.message); }
    }, 250);
  } });
  const places = await api('GET', '/places');
  return h('div', { class: 'stack' }, h('h1', {}, 'Keşfet'), input, results, h('h2', {}, 'En çok damga basılan yerler'),
    places.length ? h('ul', { class: 'list' }, places.map((p) => h('li', {}, h('a', { class: 'row', href: `/m/${p.id}` },
      h('img', { class: 'thumb', src: p.cover, alt: '', loading: 'lazy' }),
      h('div', { class: 'grow' }, h('b', {}, p.name), p.kind !== 'area' && h('div', { class: 'small soft' }, where(p))),
      h('span', { class: 'small soft' }, `${p.posts} damga`))))) : emptyBox('Henüz damga basılan bir yer yok.', true));
}

async function placePage(id) {
  const p = await api('GET', `/places/${id}`);
  return h('div', { class: 'stack' }, h('div', {}, h('h1', {}, p.name),
    h('p', { class: 'soft' }, [p.kind !== 'area' && where(p), `${p.visitors} kişi, ${p.posts} damga`].filter(Boolean).join(' · '))),
  await postList({ place: id }, gridItem, 'grid', emptyBox('Bu yerde damga kalmadı.', true)));
}

async function profile(name) {
  const u = await api('GET', `/users/${name}`);
  const mine = u.username === me.username;
  const bio = h('div');
  const drawBio = () => bio.replaceChildren(...[u.bio && h('p', { class: 'note' }, u.bio),
    mine && h('button', { class: 'link small', onclick: editBio }, u.bio ? 'Hakkında yazısını düzenle' : 'Hakkında yazısı ekle')].filter(Boolean));
  const editBio = () => {
    const area = h('textarea', { name: 'bio', maxlength: 160, rows: 3 }, u.bio);
    bio.replaceChildren(form({ class: 'stack' }, [h('label', { class: 'field' }, 'Hakkında', area)], 'Kaydet', async (f) => {
      u.bio = (await api('PATCH', '/me', { bio: f.get('bio') })).bio;
      drawBio();
    }));
    area.focus();
  };
  drawBio();
  return h('div', { class: 'stack', style: 'gap:20px' },
    h('div', { class: 'row' }, avatar(u, true), h('div', { class: 'grow' }, h('h1', {}, `@${u.username}`),
      h('p', { class: 'small soft' }, `${fmt(u.createdAt, undefined, { month: 'long', year: 'numeric' })} tarihinden beri burada`))),
    bio,
    h('div', { class: 'stats' }, [['damga', u.stats.posts], ['mekan', u.stats.places], ['il', u.stats.cities]]
      .map(([l, n]) => h('div', { class: 'small soft' }, h('b', { style: 'color:var(--ink)' }, String(n)), l))),
    await postList({ user: u.username }, gridItem, 'grid',
      emptyBox(mine ? 'Pasaportun boş. İlk damganı bas.' : 'Henüz damga basmadı.', mine)),
    h('h2', {}, 'Rozetler'),
    h('ul', { class: 'badges' }, u.badges.map((b) => h('li', { class: b.earned ? 'on' : null }, h('b', {}, b.name), b.hint,
      h('div', {}, b.earned ? 'Kazanıldı' : `${b.have}/${b.need}`)))),
    mine && h('button', { class: 'btn alt', onclick: act(async () => { await api('POST', '/logout'); me = null; go('/'); }) }, 'Çıkış yap'));
}

async function postPage(id) {
  const post = await api('GET', `/posts/${id}`);
  const list = h('ul', { class: 'list' });
  async function loadComments() {
    const cs = await api('GET', `/posts/${id}/comments`);
    list.replaceChildren(...cs.map((c) => h('li', {},
      h('div', { class: 'row small' }, h('div', { class: 'grow' }, userLink(c), h('span', { class: 'soft' }, ` · ${ago(c.createdAt)}`)),
        !!c.canDelete && h('button', { class: 'link', 'aria-label': `@${c.username} yorumunu sil`, onclick: act(async () => {
          if (!confirm('Bu yorum silinsin mi?')) return;
          await api('DELETE', `/comments/${c.id}`); await loadComments();
        }) }, 'Sil')),
      h('p', { class: 'note' }, c.body))));
    if (!cs.length) list.append(h('li', { class: 'soft' }, 'Henüz yorum yok.'));
  }
  await loadComments();
  const mine = post.user.username === me.username;
  return h('div', { class: 'stack' }, postCard(post, { link: false }),
    mine && h('div', { class: 'row', style: 'gap:24px' },
      h('button', { class: 'link small', onclick: act(async () => { await api('PATCH', '/me', { avatarPost: post.id }); toast('Profil fotoğrafın değişti.'); }) }, 'Profil fotoğrafı yap'),
      h('button', { class: 'link small error', onclick: act(async () => {
        if (!confirm('Bu damga ve yorumları kalıcı olarak silinsin mi?')) return;
        await api('DELETE', `/posts/${post.id}`); toast('Damga silindi.'); go(`/u/${me.username}`);
      }) }, 'Damgayı sil')),
    h('h2', {}, 'Yorumlar'), list,
    form({ class: 'stack' }, [h('label', { class: 'field' }, 'Yorum yaz', h('textarea', { name: 'body', rows: 2, maxlength: 500, required: true }))],
      'Gönder', async (f, el) => { await api('POST', `/posts/${id}/comments`, { body: f.get('body') }); el.reset(); await loadComments(); }));
}

// ---- Çekim ----
const GEO_ERRORS = { 1: 'Konum izni kapalı. Tarayıcı ayarlarından bu site için konumu aç.', 2: 'Konumun bulunamadı. Açık bir alanda tekrar dene.', 3: 'Konum bulmak uzun sürdü. Tekrar dene.' };
const locate = () => new Promise((ok, no) => {
  if (!navigator.geolocation) { no(new Error('Bu cihaz konum paylaşamıyor.')); return; }
  navigator.geolocation.getCurrentPosition(
    ({ coords: c }) => ok({ lat: c.latitude, lng: c.longitude, accuracy: c.accuracy }),
    (e) => no(new Error(GEO_ERRORS[e.code])), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
});

function capture() {
  const root = h('div', { class: 'stack' });
  let stream = null; let facing = 'environment'; let closed = false; let starting = 0;
  const stop = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
  cleanup = () => { closed = true; stop(); };

  function viewfinder() {
    const video = h('video', { playsinline: true, autoplay: true });
    video.muted = true;
    const msg = h('p', { class: 'msg', role: 'status' }, 'Kamera açılıyor…');
    const retry = h('button', { class: 'btn alt', hidden: true, onclick: () => open() }, 'Tekrar dene');
    const shutter = h('button', { class: 'shutter', 'aria-label': 'Fotoğraf çek', disabled: true, onclick: () => {
      // Önizlemede görünen 4:5 kadrajı aynen kırp.
      const [vw, vh] = [video.videoWidth, video.videoHeight];
      const box = video.getBoundingClientRect();
      const ratio = box.width / box.height;
      const w = Math.min(vw, vh * ratio); const hh = w / ratio;
      const scale = Math.min(1, 1440 / hh);
      const c = h('canvas', { width: Math.round(w * scale), height: Math.round(hh * scale) });
      c.getContext('2d').drawImage(video, (vw - w) / 2, (vh - hh) / 2, w, hh, 0, 0, c.width, c.height);
      const photo = c.toDataURL('image/jpeg', 0.85);
      const takenAt = Date.now();
      stop();
      compose(photo, takenAt);
    } });
    async function open() {
      const n = ++starting;
      stop(); shutter.disabled = true; retry.hidden = true; msg.hidden = false; msg.textContent = 'Kamera açılıyor…';
      try {
        if (!navigator.mediaDevices) throw new Error('Kamera yalnızca güvenli (https) adreste açılır.');
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } } });
        if (closed || n !== starting) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s; video.srcObject = s;
        await video.play();
        msg.hidden = true; shutter.disabled = false;
      } catch (e) {
        if (closed || n !== starting) return;
        msg.textContent = { NotAllowedError: 'Kamera izni kapalı. Tarayıcı ayarlarından bu site için kamerayı aç.',
          NotFoundError: 'Bu cihazda kamera bulunamadı.', NotReadableError: 'Kamerayı başka bir uygulama kullanıyor.' }[e.name] ?? e.message;
        retry.hidden = false;
      }
    }
    root.replaceChildren(h('h1', {}, 'Fotoğraf çek'), h('div', { class: 'camera' }, video, msg), h('div', { class: 'controls' }, h('span', {}, retry), shutter,
      h('button', { class: 'iconbtn', 'aria-label': 'Kamerayı çevir', onclick: () => { facing = facing === 'user' ? 'environment' : 'user'; open(); } }, icon('flip'))));
    open();
  }

  function compose(photo, takenAt) {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    let point = null;
    const shot = h('div', { class: 'shot', style: 'border-radius:14px;overflow:hidden' }, h('img', { src: photo, alt: 'Çektiğin fotoğraf' }));
    const box = h('div');
    const custom = h('input', { name: 'placeName', maxlength: 60, placeholder: 'Mekanın adı', 'aria-label': 'Mekanın adı', hidden: true, oninput: () => stamp() });
    let options = [];
    const chosen = () => options.find((o) => o.key === box.querySelector('input:checked')?.value);
    const stamp = () => {
      const c = chosen();
      custom.hidden = c?.key !== 'custom';
      shot.querySelector('.mark')?.remove();
      if (c) shot.append(postmark(c.key === 'custom' ? { ...c, name: custom.value.trim() || 'Mekan' } : c, takenAt, tz));
    };
    async function find() {
      box.replaceChildren(h('p', { class: 'soft', role: 'status' }, 'Mekan aranıyor…'));
      try {
        point = await locate();
        const { candidates, area } = await api('POST', '/nearby', point);
        if (closed) return;
        options = [...candidates.map((c) => ({ ...c, hint: [where(c), c.distance != null && `${c.distance} m uzakta`].filter(Boolean).join(' · ') })),
          { key: 'custom', name: 'Başka bir yer', hint: 'Adını kendin yaz', city: area?.city }];
        if (area?.city) options.push({ key: 'area', kind: 'area', name: where(area), hint: 'Mekanı gizle, yalnızca bölgeyi göster' });
        box.replaceChildren(h('fieldset', { onchange: () => { stamp(); if (!custom.hidden) custom.focus(); } }, h('legend', {}, 'Neredesin?'),
          options.map((o, i) => h('label', { class: 'choice' }, h('input', { type: 'radio', name: 'placeKey', value: o.key, checked: i === 0 }),
            h('span', { class: 'grow' }, o.name, h('small', {}, o.hint)))), h('div', { style: 'height:8px' }), custom,
          h('a', { class: 'small soft', href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener' }, '© OpenStreetMap katkıcıları')));
        stamp();
      } catch (e) {
        if (closed) return;
        point = null;
        box.replaceChildren(h('p', { class: 'error', role: 'alert' }, e.message), h('button', { type: 'button', class: 'link', onclick: find }, 'Konumu tekrar bul'));
      }
    }
    root.replaceChildren(h('h1', {}, 'Damganı bas'), shot,
      form({ class: 'stack' }, [box, h('label', { class: 'field' }, 'Not (isteğe bağlı)', h('textarea', { name: 'note', rows: 2, maxlength: 300 }))],
        'Paylaş', async (f) => {
          if (!point || !chosen()) throw new Error('Paylaşmak için önce konumun bulunmalı.');
          const p = await api('POST', '/posts', { photo, takenAt, tz, ...point, ...Object.fromEntries(f) });
          justPosted = p.id;
          go(`/d/${p.id}`, true);
        }),
      h('button', { class: 'link', onclick: viewfinder }, 'Yeniden çek'));
    scrollTo(0, 0);
    find();
  }
  viewfinder();
  return root;
}

// ---- Yönlendirme ----
const ROUTES = [
  [/^\/$/, feed, 'Damga'], [/^\/kesfet$/, explore, 'Keşfet'], [/^\/cek$/, capture, 'Fotoğraf çek'],
  [/^\/u\/([a-z0-9_.]+)$/, profile, 'Profil'], [/^\/d\/(\d+)$/, postPage, 'Damga'], [/^\/m\/(\d+)$/, placePage, 'Mekan'],
];
function go(url, replace) {
  history[replace ? 'replaceState' : 'pushState'](null, '', url);
  route();
}
async function route() {
  const n = ++visit;
  cleanup?.(); cleanup = null;
  tabs.hidden = !me;
  if (!me) { document.title = 'Damga'; view.replaceChildren(welcome()); return; }
  const here = location.pathname;
  tabs.replaceChildren(...[['/', 'home', 'Akış'], ['/kesfet', 'search', 'Keşfet'], ['/cek', 'camera', 'Çek'], [`/u/${me.username}`, 'user', 'Profil']]
    .map(([href, i, label]) => h('a', { href, class: href === '/cek' ? 'shoot' : null, 'aria-current': href === here ? 'page' : null }, icon(i), label)));
  let page; let title = 'Damga';
  try {
    const hit = ROUTES.map(([re, fn, t]) => [re.exec(here), fn, t]).find(([m]) => m);
    if (!hit) throw new Error('Bu sayfa bulunamadı.');
    title = hit[2];
    page = await hit[1](hit[0][1]);
  } catch (e) {
    page = h('div', { class: 'empty' }, h('p', {}, e.message), h('button', { class: 'btn alt', onclick: route }, 'Tekrar dene'));
  }
  if (n !== visit) return;
  document.title = title === 'Damga' ? title : `${title} · Damga`;
  view.replaceChildren(page);
  scrollTo(0, 0);
  view.focus({ preventScroll: true });
}
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href^="/"]');
  if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
  ev.preventDefault();
  go(a.getAttribute('href'));
});
addEventListener('popstate', route);

try {
  const res = await fetch('/api/me');
  if (res.ok) me = await res.json();
  route();
} catch {
  view.replaceChildren(h('p', { class: 'empty' }, 'Bağlantı kurulamadı. İnternetini kontrol edip sayfayı yenile.'));
}
