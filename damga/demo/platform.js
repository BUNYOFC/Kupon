// Deneme sürümü: sunucunun yerini tarayıcı belleği tutar, konum elle seçilir.
// server.js ile aynı adresleri ve aynı yanıt biçimlerini sunar.
import { landmarks } from './landmarks.js';
import { known } from './known.js';
import { world } from './world.js';
import { badgesOf } from './badges.js';
import { markOf } from './marks.js';
import { routes, progress, completed } from './routes.js';
import { recap, recapYears } from './recap.js';
import { tale, addStories } from './stories.js';
import { seed } from './seed.js';
import { fold, placeFilter, byName, distance, land } from './atlas.js';

export const demo = true;
const KEY = 'damga-deneme-10';
let D;
try { D = JSON.parse(localStorage.getItem(KEY)); } catch { /* kayıt okunamadı */ }
if (!D?.posts) D = seed(landmarks);
const troubles = () => (D.problems ??= [{ id: 1, user: 'mert34', body: 'Haritada yakınlaştırınca bazen adlar geç geliyor.', device: 'Örnek telefon, 390 × 844', createdAt: Date.now() - 9 * 36e5 }]);
/** Arkadaştan gelen örnek damga: bir kez, hazır paylaşımlardan biri */
function gift() {
  if (D.gift) return;
  const p = D.posts.find((x) => x.place === 'landmark:kiz-kulesi' && x.user !== D.me); D.gift = true;
  if (p && D.users.zeynepyolda) { D.notes.unshift({ id: ++D.next, kind: 'send', user: 'zeynepyolda', createdAt: Date.now(), postId: p.id, photo: p.photo, place: D.places[p.place].name }); save(); }
}
const DAY = 864e5;
const fixable = (p) => p.user === D.me && p.fix?.until > Date.now();
const ISSUES = { ad: 'Adı yanlış', konum: 'Haritadaki yeri yanlış', kapali: 'Artık yok ya da kapanmış', diger: 'Başka bir yanlışlık' };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* yer doldu: bellekte sürer */ } };

const all = [...landmarks, ...known, ...world];
const byId = new Map(all.map((l) => [l.key, l]));
const UNKNOWN = { key: 'mahalle:ornek', name: 'Caferağa Mahallesi', mark: 'pin', district: 'Kadıköy', city: 'İstanbul', lat: 0, lng: 0, distance: null, hood: true };
const near = (point) => (point.lat < 1 ? [UNKNOWN] : all).map((l) => ({ ...l, landmark: !l.hood, distance: l.hood ? null : Math.round(distance(point, l)) }))
  .filter((l) => l.hood || l.distance <= l.radius).sort((a, b) => a.distance / a.radius - b.distance / b.radius).slice(0, 6);

const fail = (m) => { throw Object.assign(new Error(m), { status: /bulunamadı|yok\.$/.test(m) ? 404 : 400 }); };
const tr = (s) => (s ?? '').toLocaleLowerCase('tr');
const where = (p) => [p.district, p.city, land(p.country)].filter(Boolean).join(', ');
const user = (n) => ({ username: n, name: D.users[n].name, avatar: D.users[n].avatar ?? null, ...(D.users[n].official && { official: true }) });
const follows = (a, b) => D.follows.some(([x, y]) => x === a && y === b);
const blocked = (n) => D.blocks.includes(n);
const listed = (n) => ({ ...user(n), bio: D.users[n].bio, following: follows(D.me, n), private: !!D.users[n].private, requested: D.asked.includes(n) });
const mine = () => ({ ...user(D.me), bio: D.users[D.me].bio, private: !!D.users[D.me].private, quiet: D.quiet, suspendedUntil: until(D.me), email: D.users[D.me].email ?? null, needsEmail: !D.users[D.me].email, admin: !!D.users[D.me].admin, setup: [] });
const until = (n) => (D.users[n].suspendedUntil > Date.now() ? D.users[n].suspendedUntil : null);
const mayWrite = () => { if (!D.users[D.me].email) fail('Devam etmek için önce hesabına e-posta bağla: Ayarlar > E-posta.'); if (until(D.me)) fail('Hesabın askıda. Bu sürede paylaşım ve yorum yapamazsın.'); };
/** Bildirimler hesaba göre ayrılmaz; yalnızca yönetim duyurularının sahibi vardır (`to`). */
const myNotes = () => D.notes.filter((n) => (n.kind === 'notice' ? !n.to || n.to === D.me : D.users[n.user] && n.user !== D.me && !blocked(n.user)));
/** Gizli hesabı yalnızca takipçileri görür; etiketlenen kişi o damgayı görür. */
const open = (n) => n === D.me || !D.users[n].private || follows(D.me, n);
const dayOnly = (p) => { const d = new Date(p.takenAt); d.setHours(12, 0, 0, 0); return +d; };
const findUser = (n) => (D.users[n] && !blocked(n) ? n : fail('Böyle bir kullanıcı yok.'));
const visible = () => {
  for (const p of D.posts) if (p.waitsUntil <= Date.now()) p.waitsUntil = null;
  return D.posts.filter((p) => !blocked(p.user) && (open(p.user) || p.people?.includes(D.me)));
};
const findPost = (id) => visible().find((p) => p.id === id) ?? fail('Bu damga bulunamadı.');
const commentsOf = (id) => D.comments.filter((c) => c.post === id && !blocked(c.user));
const shape = (p) => ({ id: p.id, photo: p.photo, thumb: p.thumb ?? p.photo, photos: [p.photo, ...(p.more ?? [])], note: p.note, takenAt: p.hideTime ? dayOnly(p) : p.takenAt, tz: p.tz, hideTime: !!p.hideTime, waitsUntil: p.waitsUntil ?? null, held: false, credit: p.credit, user: { ...user(p.user), following: follows(D.me, p.user), muted: D.muted.includes(p.user), private: !!D.users[p.user].private }, place: { ...D.places[p.place], ...tale(p.place) }, ...(fixable(p) && { fixable: true }), edited: !!p.edited, people: (p.people ?? []).filter((n) => D.users[n] && !blocked(n)).map(user),
  likes: p.likes, liked: !!p.liked, saved: !!p.saved, comments: commentsOf(p.id).length });

function placeFor(b) {
  const spot = near(b)[0]; const w = where(spot);
  const { district, city, country = null } = spot;
  if (b.placeKey === 'area') { D.places[`area:${w}`] ??= { id: ++D.next, name: w, district, city, country, kind: 'area' }; return `area:${w}`; }
  if (b.placeKey !== 'custom') {
    const p = near(b).find((x) => x.key === b.placeKey);
    D.places[p.key] ??= { id: ++D.next, name: p.name, district: p.district, city: p.city, country: p.country ?? null, mark: p.mark, kind: p.hood ? 'osm' : 'landmark' };
    return p.key;
  }
  const name = b.placeName.trim();
  if (name.length < 2) fail('Mekanın adını yaz.');
  const key = `custom:${w}:${tr(name)}`;
  D.places[key] ??= { id: ++D.next, name, district, city, country, kind: 'custom' };
  return key;
}
function byKey(key) {
  const l = byId.get(key); const p = placeStats({}).find((x) => x.key === key);
  return p ?? (l && { id: null, key, name: l.name, district: l.district, city: l.city, country: l.country ?? null, mark: l.mark, kind: 'landmark', lat: l.lat, lng: l.lng });
}
function placeStats(q) {
  return Object.entries(D.places).map(([key, p]) => {
    const ps = visible().filter((x) => x.place === key); const l = byId.get(key);
    return { ...p, ...tale(key), key, lat: l?.lat ?? null, lng: l?.lng ?? null, wished: D.wishes.includes(key), posts: ps.length, cover: ps[0]?.photo, rating: rate(p.id), visitors: new Set(ps.map((x) => x.user)).size, visited: ps.some((x) => x.user === D.me) };
  }).filter((p) => p.posts && placeFilter(q)(p)).sort((a, b) => b.posts - a.posts);
}
const tipsOf = (id) => D.tips.filter((t) => t.place === id && !blocked(t.user)).sort((a, b) => b.id - a.id);
function rate(id) {
  const ts = tipsOf(id); const best = Map.groupBy ? [...Map.groupBy(ts.filter((t) => t.best), (t) => t.best)].sort((a, b) => b[1].length - a[1].length)[0]?.[0] : null;
  return { count: ts.length, stars: ts.length ? Math.round((ts.reduce((n, t) => n + t.stars, 0) / ts.length) * 10) / 10 : null, best: best ?? null };
}
const PAGE = 60;
const placesOf = (n) => {
  const ps = visible().filter((p) => p.user === n);
  return [...new Set(ps.map((p) => p.place))].map((k) => {
    const here = ps.filter((p) => p.place === k); const first = here.at(-1);
    return { ...D.places[k], posts: here.length, firstAt: first.hideTime ? dayOnly(first) : first.takenAt, tz: first.tz, hideTime: !!first.hideTime };
  });
};
const part = (t, tz, o) => Number(new Intl.DateTimeFormat('en', { timeZone: tz, ...o }).format(t));
const earnedBy = (n) => badgesOf(D.posts.filter((p) => p.user === n).map((p) => ({ hour: part(p.takenAt, p.tz, { hour: 'numeric', hourCycle: 'h23' }), month: part(p.takenAt, p.tz, { month: 'numeric' }), place: D.places[p.place] })), completed(visitsOf(n)).length);
function profile(n) {
  const locked = !open(n); const places = placesOf(n); const { stats, badges } = earnedBy(n);
  const shown = locked ? [] : places;
  return { ...listed(n), createdAt: D.users[n].createdAt, locked, years: locked ? [] : [...new Set(visible().filter((p) => p.user === n).map((p) => part(p.takenAt, p.tz, { year: 'numeric' })))].sort((a, b) => b - a), muted: D.muted.includes(n), followsMe: follows(n, D.me), places: shown.slice(0, PAGE), more: shown.length > PAGE,
    tours: locked ? [] : completed(visitsOf(n)), provinces: [...new Set(shown.filter((p) => !p.country).map((p) => p.city))], countries: [...new Set(shown.map((p) => p.country).filter(Boolean))], badges: locked ? [] : badges,
    stats: { ...stats, ...(locked && { places: 0, cities: 0, countries: 0 }), followers: D.follows.filter(([, b]) => b === n).length, following: D.follows.filter(([a]) => a === n).length } };
}
const visitsOf = (n) => {
  const v = new Map();
  for (const p of D.posts) if (p.user === n && !(v.get(p.place)?.at < p.takenAt)) v.set(p.place, { at: p.takenAt, tz: p.tz });
  return v;
};
const recapRows = () => D.posts.filter((p) => p.user === D.me).map((p) => ({ ...p, place: D.places[p.place] }));
function accept(n) {
  if (!D.asked.includes(n)) return;
  D.asked = D.asked.filter((x) => x !== n); D.follows.unshift([D.me, n]);
  D.notes.unshift({ id: ++D.next, kind: 'accept', user: n, createdAt: Date.now() }); save();
}
const setFlag = (id, flag, on) => {
  const p = findPost(id);
  if (!!p[flag] !== on) { p[flag] = on; if (flag === 'liked') p.likes += on ? 1 : -1; }
  return shape(p);
};

// ---- Yönetim paneli ----
const boss = () => D.users[D.me].admin || fail('Bulunamadı.');
const log = (action, target = '', detail = '') => D.log.unshift({ id: ++D.next, admin: D.me, action, target, detail, createdAt: Date.now() });
const inform = (to, title, body, link = null) => D.notes.unshift({ id: ++D.next, kind: 'notice', to, title, body, url: link, createdAt: Date.now() });
const RULES = 'Kullanım koşullarını Ayarlar’dan okuyabilirsin.';
const member = (n) => { const u = D.users[n]; return { ...user(n), id: n, email: u.email?.replace(/^(.)[^@]*/, '$1***') ?? null, verified: !!u.email, createdAt: u.createdAt, seenAt: u.sample && !u.official ? Date.now() - 864e5 : Date.now(), posts: D.posts.filter((p) => p.user === n).length,
  warned: u.warned ?? 0, suspendedUntil: until(n), admin: !!u.admin, official: !!u.official, private: !!u.private }; };
function dropPost(id) { D.posts = D.posts.filter((p) => p.id !== id); D.comments = D.comments.filter((c) => c.post !== id); D.reports = D.reports.filter((r) => r.kind !== 'post' || r.target !== id); }
function dropUser(n) {
  for (const p of D.posts.filter((x) => x.user === n)) dropPost(p.id);
  D.comments = D.comments.filter((c) => c.user !== n); D.tips = D.tips.filter((t) => t.user !== n); D.notes = D.notes.filter((x) => x.user !== n && x.to !== n); D.follows = D.follows.filter((f) => !f.includes(n));
  for (const p of D.posts) p.people = p.people?.filter((x) => x !== n);
  D.reports = D.reports.filter((r) => r.kind !== 'user' || r.target !== n);
  for (const k of ['blocks', 'muted', 'requests', 'asked']) D[k] = D[k].filter((x) => x !== n);
  delete D.users[n];
}
const punish = (n, days, why = '') => { const u = D.users[n]; u.suspendedUntil = Date.now() + days * 864e5; u.warned = (u.warned ?? 0) + 1; inform(n, `Hesabın ${days} gün askıya alındı`, `${why}Bu sürede paylaşım ve yorum yapamazsın. ${RULES}`, '/kosullar'); };
const warn = (n, why = '') => { D.users[n].warned = (D.users[n].warned ?? 0) + 1; inform(n, 'Uyarı aldın', `${why}Tekrarında hesabın askıya alınabilir. ${RULES}`, '/kosullar'); };
const DONE = { uyar: 'Uyardı', aski: 'Askıya aldı', 'aski-kaldir': 'Askıyı kaldırdı', sil: 'Hesabı sildi', yonetici: 'Yönetici yaptı', 'yonetici-kaldir': 'Yöneticiliği kaldırdı' };
function openReports() {
  const list = D.reports.map((r) => {
    const p = r.kind === 'post' && D.posts.find((x) => x.id === r.target); const c = r.kind === 'comment' && (D.comments.find((x) => x.id === r.target));
    const n = r.kind === 'user' ? r.target : (p || c)?.user; const u = D.users[n];
    return u && { ...r, notes: r.notes ?? (r.kind === 'comment' && r.reasons.includes('diger') ? ['Sürekli aynı soruyu yazıyor.'] : []), before: c?.before ?? null, text: p ? p.note : c ? c.body : u.bio, photo: p ? p.photo : null, thumb: p ? p.thumb ?? p.photo : null, extra: p ? (p.more ?? []) : [], postId: p ? p.id : c ? c.post : null, placeId: null, username: n, admin: !!u.admin, warned: u.warned ?? 0, suspended: !!until(n), hidden: false };
  });
  return list.filter(Boolean).sort((a, b) => b.count - a.count);
}

const ROUTES = {
  'GET /reports': () => { boss(); return openReports(); },
  'POST /reports/:': (id, { action }) => {
    boss();
    const r = openReports().find((x) => x.id === +id) ?? fail('Bu şikâyet zaten sonuçlandırılmış; bulunamadı.');
    D.reports = D.reports.filter((x) => x.id !== r.id);
    if (action === 'uyar') warn(r.username);
    if (action === 'aski') punish(r.username, 7);
    if (action === 'sil' || action === 'aski') {
      if (r.kind === 'post') dropPost(r.target); else if (r.kind === 'comment') D.comments = D.comments.filter((c) => c.id !== r.target && c.parentId !== r.target); else if (action === 'sil') dropUser(r.username);
      if (r.kind !== 'user' && action === 'sil') inform(r.username, 'İçeriğin kaldırıldı', `Kurallara aykırı bulundu. ${RULES}`, '/kosullar');
    }
    log({ kapat: 'Şikâyeti kapattı', uyar: 'Şikâyet üzerine uyardı', sil: 'Şikâyet edileni sildi', aski: 'Şikâyet üzerine askıya aldı' }[action], `@${r.username}`, { post: 'Damga', comment: 'Yorum', user: 'Hesap' }[r.kind]);
    return {};
  },
  'GET /admin': () => {
    boss();
    const now = Date.now(); const today = Math.floor((now + 3 * 36e5) / 864e5) * 864e5 - 3 * 36e5; const us = Object.values(D.users);
    const count = (list, f) => ({ total: list.length, today: list.filter((x) => x[f] >= today).length });
    const perDay = (list, f) => Array.from({ length: 14 }, (_, i) => list.filter((x) => x[f] >= today - (13 - i) * 864e5 && x[f] < today - (12 - i) * 864e5).length);
    return { users: count(us, 'createdAt'), posts: count(D.posts, 'takenAt'), comments: count(D.comments, 'createdAt'), active: us.length, reports: openReports().length, problems: troubles().length, suspended: Object.keys(D.users).filter(until).length,
      noEmail: us.filter((u) => !u.email).length, days: { from: today - 13 * 864e5, users: perDay(us, 'createdAt'), posts: perDay(D.posts, 'takenAt') } };
  },
  'GET /admin/users': (_, __, q) => {
    boss();
    const term = fold(q.get('q') ?? '').trim().replace(/^@/, ''); const f = q.get('filter');
    const ok = { hepsi: () => true, askida: (u) => u.suspendedUntil, uyarili: (u) => u.warned > 0, postasiz: (u) => !u.email, yonetici: (u) => u.admin }[f];
    return { users: Object.keys(D.users).filter((n) => (term.includes('@') ? D.users[n].email?.toLowerCase() === term : fold(`${n} ${D.users[n].name}`).includes(term))).map(member).filter(ok).sort((a, b) => b.createdAt - a.createdAt), more: false };
  },
  'GET /admin/users/:': (n) => {
    boss(); if (!D.users[n]) fail('Böyle bir kullanıcı yok.');
    return { ...member(n), comments: D.comments.filter((c) => c.user === n).length, followers: D.follows.filter(([, b]) => b === n).length, following: D.follows.filter(([a]) => a === n).length, reports: openReports().filter((r) => r.username === n).length, log: D.log.filter((l) => l.target === `@${n}`).slice(0, 10) };
  },
  'POST /admin/users/:': (n, { action, days, reason = '' }) => {
    boss(); const u = D.users[n] ?? fail('Böyle bir kullanıcı yok.'); const why = reason.trim() && `Neden: ${reason.trim()}. `;
    if (action === 'uyar') warn(n, why);
    if (action === 'aski') punish(n, days, why);
    if (action === 'aski-kaldir') { u.suspendedUntil = null; inform(n, 'Hesabının askısı kaldırıldı', 'Yeniden paylaşım ve yorum yapabilirsin.'); }
    if (action.startsWith('yonetici')) { u.admin = action === 'yonetici'; if (u.admin) inform(n, 'Yönetici oldun', 'Yönetim paneli Ayarlar sayfana eklendi.', '/yonetim'); }
    if (action === 'sil') dropUser(n);
    log(DONE[action], `@${n}`, [action === 'aski' && `${days} gün`, reason.trim()].filter(Boolean).join(', ')); return {};
  },
  'GET /admin/posts': () => { boss(); return { posts: D.posts.filter((p) => !D.users[p.user].private).slice(0, 48).map(shape), more: false }; },
  'DELETE /admin/posts/:': (id, { reason = '' }) => {
    boss(); const p = D.posts.find((x) => x.id === +id) ?? fail('Bu damga bulunamadı.');
    dropPost(p.id); inform(p.user, 'Damgan kaldırıldı', `${reason.trim() ? `Neden: ${reason.trim()}. ` : 'Kurallara aykırı bulundu. '}${RULES}`, '/kosullar'); log('Damga sildi', `@${p.user}`, reason.trim()); return {};
  },
  'POST /admin/announce': (_, b) => { boss(); inform(null, b.title.trim(), b.body.trim()); log('Duyuru gönderdi', '', b.title.trim()); return { sent: Object.keys(D.users).length - 1 }; },
  'GET /admin/problems': () => { boss(); return troubles().filter((p) => D.users[p.user]).map((p) => ({ ...p, user: user(p.user) })); },
  'POST /admin/problems/:': (id, { reply = '' }) => {
    boss();
    const p = troubles().find((x) => x.id === +id) ?? fail('Bu bildirim zaten kapatılmış; bulunamadı.');
    D.problems = D.problems.filter((x) => x !== p);
    if (reply.trim()) inform(p.user, 'Bildirdiğin sorun hakkında', reply.trim());
    log(reply.trim() ? 'Sorun bildirimini yanıtladı' : 'Sorun bildirimini kapattı', `@${p.user}`, p.body.slice(0, 80)); return {};
  },
  'GET /admin/log': () => { boss(); return { rows: D.log.slice(0, 100), more: false }; },
  'POST /register': (_, b) => {
    const n = b.username.trim().toLowerCase().split('@')[0];
    if (!/^[a-z0-9_.]{3,20}$/.test(n)) fail('Kullanıcı adı 3–20 karakter olmalı; harf (a–z), rakam, nokta ve alt çizgi kullanılabilir.');
    if (D.users[n]?.sample && !D.users[n].official) fail('Bu kullanıcı adı alınmış.');
    if (!D.users[n]) {
      D.users[n] = { name: '', bio: '', createdAt: Date.now() };
      const lastYear = new Date(); lastYear.setFullYear(lastYear.getFullYear() - 1); // hatırlatma denenebilsin
      D.posts.push({ id: ++D.next, user: n, place: 'landmark:galata-kulesi', photo: 'img/galata.jpg', note: 'Örnek anı: geçen yıl bugün buradaydın.',
        takenAt: +lastYear, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, likes: 6, credit: 'Unsplash' });
      // Harita ve yıl özeti boş başlamasın
      for (const [days, place, photo, likes] of [[38, 'landmark:suleymaniye-camii', 'suleymaniye', 9], [131, 'vapur', 'vapur', 14], [226, 'landmark:goreme', 'goreme-vadi', 21]]) {
        D.posts.push({ id: ++D.next, user: n, place, photo: `img/${photo}.jpg`, note: 'Örnek damga. İstersen silebilirsin.', takenAt: Date.now() - days * 864e5, tz: 'Europe/Istanbul', likes, credit: 'Unsplash' });
      }
      D.posts.sort((a, b) => b.takenAt - a.takenAt);
      for (const [i, who] of ['zeynepyolda', 'elif_geziyor'].entries()) { // bildirimler denenebilsin
        D.follows.push([who, n]);
        D.notes.unshift({ id: ++D.next, kind: 'follow', user: who, createdAt: Date.now() + i });
      }
      const mineAt = (place) => { const p = D.posts.find((x) => x.user === n && x.place === place); return { postId: p.id, photo: p.photo }; };
      for (const [hours, kind, user, place, more] of [[2, 'comment', 'mert34', 'landmark:suleymaniye-camii', { body: 'Bu ışığı saat kaçta yakaladın?' }], [5, 'like', 'elif_geziyor', 'landmark:suleymaniye-camii', { others: 8 }], [70, 'like', 'zeynepyolda', 'vapur', { others: 13 }], [290, 'comment', 'can.deniz', 'landmark:goreme', { body: 'Bir dahaki uçuşta haber ver, beraber gidelim.' }]]) {
        D.notes.push({ id: ++D.next, kind, user, createdAt: Date.now() - hours * 36e5, ...mineAt(place), ...more });
      }
      D.seen = Date.now() - 36e5;
    }
    const returning = !!D.users[n].welcomed; D.users[n].welcomed = true;
    D.me = n; gift(); return { ...mine(), returning };
  },
  'GET /memories': () => {
    const day = (t) => new Date(t).toLocaleDateString('en-CA');
    const today = day(Date.now());
    return D.posts.filter((p) => p.user === D.me && day(p.takenAt) < today && day(p.takenAt).slice(5) === today.slice(5))
      .map((p) => ({ years: today.slice(0, 4) - day(p.takenAt).slice(0, 4), post: shape(p) }));
  },
  'POST /logout': () => { D.me = null; return {}; },
  'GET /me': () => mine(),
  'PATCH /me': (_, b) => { 
    if ('email' in b && !/^\S+@\S+\.\S+$/.test(b.email.trim())) fail('Geçerli bir e-posta yaz.');
    for (const k of ['name', 'bio', 'avatar', 'email']) if (k in b) D.users[D.me][k] = b[k].trim();
    if (b.quiet) D.quiet = b.quiet;
    if ('private' in b) {
      D.users[D.me].private = b.private;
      // Onaylama denenebilsin diye gizli hesaba geçince örnek bir istek gelir; geri açılınca bekleyenler kabul edilir.
      if (b.private) { if (!follows('can.deniz', D.me) && !D.requests.includes('can.deniz')) D.requests.push('can.deniz'); } else for (const n of D.requests.splice(0)) D.follows.unshift([n, D.me]);
    }
    return mine(); },
  'DELETE /me': () => { D = seed(landmarks); return {}; },
  'GET /me/blocked': () => D.blocks.map(user),
  'GET /me/muted': () => D.muted.map(user),
  'PUT /users/:/mute': (n) => { if (!D.muted.includes(n)) D.muted.push(n); return {}; },
  'DELETE /users/:/mute': (n) => { D.muted = D.muted.filter((x) => x !== n); return {}; },
  'DELETE /users/:/follower': (n) => { D.follows = D.follows.filter(([a, b]) => a !== n || b !== D.me); return {}; },
  'GET /requests': () => D.requests.filter((n) => !blocked(n)).map(listed),
  'PUT /requests/:': (n) => { D.requests = D.requests.filter((x) => x !== n); if (!follows(n, D.me)) D.follows.unshift([n, D.me]); return {}; },
  'DELETE /requests/:': (n) => { D.requests = D.requests.filter((x) => x !== n); return {}; },
  'GET /notifications': () => myNotes().map((n) => ({ ...n, fresh: n.createdAt > D.seen, user: n.user && listed(n.user) })),
  'GET /notifications/count': () => ({ count: D.requests.length + myNotes().filter((n) => n.createdAt > D.seen).length }),
  'POST /notifications/seen': () => { D.seen = Date.now(); return {}; },
  'POST /nearby': (_, b) => { const c = near(b); return { candidates: c, area: c[0] }; },
  'GET /posts': (_, __, q) => {
    let ps = visible();
    if (q.has('user')) ps = ps.filter((p) => p.user === q.get('user'));
    if (q.has('year')) ps = ps.filter((p) => part(p.takenAt, p.tz, { year: 'numeric' }) === Number(q.get('year')));
    if (q.has('place')) ps = ps.filter((p) => D.places[p.place].id === Number(q.get('place')));
    if (q.has('feed')) ps = ps.filter((p) => p.user === D.me || (follows(D.me, p.user) && !D.muted.includes(p.user)));
    if (!q.has('user') && !q.has('place') && !q.has('saved')) ps = ps.filter((p) => !D.muted.includes(p.user));
    if (q.has('saved')) ps = ps.filter((p) => p.saved);
    return { posts: ps.map(shape), more: false };
  },
  'POST /posts': (_, b) => {
    mayWrite();
    if (D.posts.filter((x) => x.user === D.me && x.takenAt > Date.now() - 864e5).length >= 60) fail('Bugünlük damga sınırına ulaştın. Yarın devam edebilirsin.');
    const p = { id: ++D.next, user: D.me, place: placeFor(b), photo: b.photo, thumb: b.thumb, more: (b.more ?? []).map((x) => x.photo), note: b.note.trim(), takenAt: b.takenAt, tz: b.tz, likes: 0, people: b.people, hideTime: !!b.hideTime, fix: { until: Date.now() + DAY, point: { lat: b.lat, lng: b.lng } }, waitsUntil: b.delay ? Date.now() + b.delay * 6e4 : null };
    if (D.posts.filter((x) => x.user === D.me && x.place === p.place && x.takenAt > Date.now() - 864e5).length >= 5) fail('Aynı yere bir günde en fazla 5 damga basabilirsin.');
    const before = new Set(earnedBy(D.me).badges.filter((x) => x.earned).map((x) => x.id));
    const first = !p.place.startsWith('area:') && !D.posts.some((x) => x.place === p.place);
    const had = new Set(completed(visitsOf(D.me)).map((t) => t.slug));
    D.posts.unshift(p);
    D.wishes = D.wishes.filter((k) => k !== p.place);
    return { ...shape(p), first, completed: completed(visitsOf(D.me)).filter((t) => !had.has(t.slug)), earned: earnedBy(D.me).badges.filter((x) => x.earned && !before.has(x.id)) };
  },
  'GET /recap': () => recapYears(recapRows()),
  'GET /recap/:': (y) => {
    const { bestId, ...r } = recap(recapRows(), +y) ?? fail('Bu yıl hiç damga basmamışsın.');
    return { ...r, best: shape(findPost(bestId)) };
  },
  'GET /posts/:': (id) => shape(findPost(+id)),
  'PATCH /posts/:': (id, b) => {
    const p = findPost(+id);
    if (b.now) p.waitsUntil = null;
    if ('hideTime' in b) p.hideTime = b.hideTime;
    if ('note' in b && b.note.trim() !== p.note) { p.note = b.note.trim(); p.edited = true; }
    if (b.people) p.people = b.people;
    return shape(p);
  },
  'GET /posts/:/place': (id) => {
    const p = findPost(+id); if (!fixable(p)) fail('Yer yalnızca ilk 24 saat içinde düzeltilebilir.');
    const candidates = near(p.fix.point).map((c) => ({ ...c, distance: null })); return { candidates, area: candidates[0], current: p.place };
  },
  'PUT /posts/:/place': (id, b) => {
    const p = findPost(+id); if (!fixable(p)) fail('Yer yalnızca ilk 24 saat içinde düzeltilebilir.');
    const next = placeFor({ ...b, ...p.fix.point });
    if (next !== p.place) { p.place = next; p.edited = true; D.wishes = D.wishes.filter((k) => k !== next); }
    return shape(p);
  },
  'GET /posts/:/send': (id) => {
    const p = findPost(+id); const sent = D.sent ?? [];
    return Object.keys(D.users).filter((n) => n !== D.me && n !== p.user && !blocked(n) && (follows(D.me, n) || follows(n, D.me)) && (!D.users[p.user].private || follows(n, p.user) || p.people?.includes(n)))
      .map((n) => ({ ...listed(n), sent: sent.includes(`${D.me} ${n} ${p.id}`) })).sort((a, b) => b.following - a.following);
  },
  'PUT /posts/:/send': (id, b) => { mayWrite(); const k = `${D.me} ${b.to} ${id}`; if (!(D.sent ??= []).includes(k)) D.sent.push(k); return {}; },
  'DELETE /posts/:/with': (id) => { const p = findPost(+id); p.people = p.people.filter((n) => n !== D.me); return shape(p); },
  'DELETE /posts/:': (id) => { D.posts = D.posts.filter((p) => p.id !== +id); D.comments = D.comments.filter((c) => c.post !== +id); return {}; },
  'GET /posts/:/likes': (id) => { // örnek beğenilerin tek tek sahibi yoktur
    const p = findPost(+id); return [...(p.liked ? [D.me] : []), ...Object.keys(D.users).filter((n) => n !== D.me && n !== p.user && !blocked(n))].slice(0, p.likes).map(listed);
  },
  'PUT /posts/:/like': (id) => setFlag(+id, 'liked', true),
  'DELETE /posts/:/like': (id) => setFlag(+id, 'liked', false),
  'PUT /posts/:/save': (id) => setFlag(+id, 'saved', true),
  'DELETE /posts/:/save': (id) => setFlag(+id, 'saved', false),
  'GET /posts/:/comments': (id) => commentsOf(+id).map((c) => ({ id: c.id, body: c.body, createdAt: c.createdAt, edited: !!c.edited, parentId: c.parentId ?? null, likes: c.likes ?? 0, liked: !!c.liked, user: user(c.user), mine: c.user === D.me, canDelete: c.user === D.me || findPost(+id).user === D.me })),
  'POST /posts/:/comments': (id, b) => {
    mayWrite();
    if (!b.body.trim()) fail('Boş yorum gönderilemez.');
    const to = D.comments.find((c) => c.id === b.replyTo);
    D.comments.push({ id: ++D.next, post: +id, user: D.me, body: b.body.trim(), createdAt: Date.now(), parentId: to && (to.parentId ?? to.id) }); return {};
  },
  'PATCH /comments/:': (id, b) => {
    mayWrite();
    const c = D.comments.find((x) => x.id === +id && x.user === D.me) ?? fail('Yorum bulunamadı.');
    if (!b.body.trim()) fail('Yorum boş olamaz.');
    if (b.body.trim() !== c.body) { if (D.reports.some((r) => r.kind === 'comment' && r.target === c.id)) c.before ??= c.body; c.body = b.body.trim(); c.edited = true; } return {};
  },
  'DELETE /comments/:': (id) => { D.comments = D.comments.filter((c) => c.id !== +id && c.parentId !== +id); return {}; },
  'PUT /comments/:/like': (id) => { const c = D.comments.find((x) => x.id === +id); if (!c.liked) { c.liked = true; c.likes = (c.likes ?? 0) + 1; } return {}; },
  'DELETE /comments/:/like': (id) => { const c = D.comments.find((x) => x.id === +id); if (c.liked) { c.liked = false; c.likes--; } return {}; },
  'POST /forgot': () => ({}),
  'POST /reset': () => ({}),
  'GET /users': (_, __, q) => {
    const s = fold(q.get('q').replace(/^@/, ''));
    return Object.keys(D.users).filter((n) => !blocked(n) && (n.includes(s) || fold(D.users[n].name).includes(s))).map(listed);
  },
  'GET /week': () => {
    const rank = (n) => (n === D.me ? 0 : follows(D.me, n) ? 1 : 2);
    const recent = visible().filter((p) => p.takenAt > Date.now() - 7 * 864e5 && !D.muted.includes(p.user));
    return [...new Set(recent.map((p) => p.user))].sort((a, b) => rank(a) - rank(b))
      .map((n) => ({ user: user(n), posts: recent.filter((p) => p.user === n).reverse().map(shape) }));
  },
  'GET /suggestions': () => Object.keys(D.users).filter((n) => n !== D.me && !blocked(n) && !follows(D.me, n) && (D.users[n].official || D.posts.some((p) => p.user === n))).map(listed),
  'GET /users/:': (n) => profile(findUser(n)),
  'GET /users/:/followers': (n) => D.follows.filter(([a, b]) => b === n && !blocked(a)).map(([a]) => listed(a)),
  'GET /users/:/following': (n) => D.follows.filter(([a, b]) => a === n && !blocked(b)).map(([, b]) => listed(b)),
  'GET /users/:/places': (n, __, q) => {
    const from = Number(q.get('from') ?? 0); const list = open(n) ? placesOf(n).filter((p) => !q.has('city') || (!p.country && p.city === q.get('city'))) : [];
    return { places: list.slice(from, from + PAGE), more: list.length > from + PAGE };
  },
  'PUT /users/:/follow': (n) => {
    if (follows(D.me, n)) return { following: true };
    if (!D.users[n].private) { D.follows.unshift([D.me, n]); return { following: true }; }
    if (!D.asked.includes(n)) { // örnek gizli hesap isteği birkaç saniye sonra kabul eder
      D.asked.push(n); setTimeout(() => accept(n), 6000);
    }
    return { requested: true };
  },
  'DELETE /users/:/follow': (n) => {
    D.asked = D.asked.filter((x) => x !== n); D.follows = D.follows.filter(([a, b]) => a !== D.me || b !== n); return {}; },
  'PUT /users/:/block': (n) => { D.blocks.push(n); D.follows = D.follows.filter(([a, b]) => !(a === D.me && b === n) && !(a === n && b === D.me)); return {}; },
  'DELETE /users/:/block': (n) => { D.blocks = D.blocks.filter((x) => x !== n); return {}; },
  'POST /reports': (_, { kind, id, reason, note = '' }) => {
    const old = D.reports.find((r) => r.kind === kind && r.target === id);
    if (old?.byMe || kind === 'tip') return {};
    if (old) { old.count++; old.byMe = true; if (!old.reasons.includes(reason)) old.reasons.push(reason); if (note.trim()) old.notes = [...(old.notes ?? []), note.trim()]; } else D.reports.push({ id: ++D.next, kind, target: id, reasons: [reason], notes: note.trim() ? [note.trim()] : [], count: 1, byMe: true, createdAt: Date.now() });
    return {};
  },
  'POST /problems': (_, b) => {
    if (b.place) { if (b.issue === 'diger' && b.body.trim().length < 3) fail('Neyin yanlış olduğunu birkaç kelimeyle yaz.'); const p = byKey(b.place); troubles().push({ id: ++D.next, user: D.me, body: [ISSUES[b.issue], b.body.trim()].filter(Boolean).join('. '), device: '', place: { id: p.id ?? p.key, name: p.name }, createdAt: Date.now() }); return {}; }
    if (b.body.trim().length < 5) fail('Ne olduğunu birkaç kelimeyle yaz.'); troubles().push({ id: ++D.next, user: D.me, body: b.body.trim(), device: b.device ?? '', createdAt: Date.now() }); return {}; },
  'GET /landmarks': (_, __, q) => {
    const dull = (l) => ['ucak', 'tren', 'stadyum', 'baraj'].includes(l.mark);
    const list = all.filter((l) => !l.country && l.city === q.get('city')).sort((a, b) => dull(a) - dull(b));
    return { total: list.length, places: list.slice(0, 15).map((l) => ({ ...l, ...tale(l.key) })) };
  },
  'GET /routes': () => { const v = visitsOf(D.me); return routes.map((t) => progress(t, v)); },
  'GET /routes/:': (slug) => {
    const t = routes.find((x) => x.slug === slug) ?? fail('Böyle bir rota yok.'); const v = visitsOf(D.me);
    return { ...progress(t, v), stops: t.stops.map((s) => ({ ...s, ...tale(s.key), at: v.get(s.key)?.at ?? null, tz: v.get(s.key)?.tz ?? null })) };
  },
  // Yalnızca deneme sürümünde: davet edilen biri katılmış gibi yapar.
  'POST /demo-invite': () => {
    if (D.users.yeni_arkadas) fail('Örnek arkadaşın zaten katıldı.');
    D.users.yeni_arkadas = { name: 'Örnek arkadaş', bio: 'Davetinle geldim', createdAt: Date.now(), sample: true };
    D.follows.push(['yeni_arkadas', D.me], [D.me, 'yeni_arkadas']);
    D.notes.unshift({ id: ++D.next, kind: 'invite', user: 'yeni_arkadas', createdAt: Date.now() });
    return {};
  },
  'GET /places': (_, __, qs) => {
    const f = { q: qs.get('q') ?? '', city: qs.get('city') ?? '', type: qs.get('type') ?? '' };
    const stamped = placeStats(f).sort(byName(f.q)).slice(0, 20);
    if (!f.q && !f.city && !f.type) return stamped;
    const seen = new Set(stamped.map((p) => p.key));
    return [...stamped, ...all.filter((l) => !seen.has(l.key) && placeFilter(f)(l)).sort(byName(f.q)).slice(0, 40 - stamped.length).map((l) => ({ ...l, id: null, kind: 'landmark', posts: 0, cover: null }))];
  },
  'GET /atlas': () => all.map((l) => [l.key, l.name, l.district ?? '', l.city ?? '', l.country ?? '', l.lat, l.lng, markOf(l).glyph]),
  'GET /map': () => ({ been: [...visitsOf(D.me).keys()], wished: D.wishes, extra: [] }),
  'GET /places/:/tips': (id, _, q) => tipsOf(+id).filter((t) => t.id < Number(q.get('before') ?? 1e15)).slice(0, 20).map((t) => ({ ...t, mine: t.user === D.me, held: false, user: user(t.user) })),
  'PUT /places/:/tip': (id, b) => {
    mayWrite();
    if (!b.stars) fail('Bir puan seç.');
    const old = D.tips.find((t) => t.place === +id && t.user === D.me); const t = { stars: b.stars, best: b.best, body: b.body.trim(), createdAt: Date.now() };
    if (old) Object.assign(old, t); else D.tips.push({ id: ++D.next, place: +id, user: D.me, ...t });
    return {};
  },
  'DELETE /places/:/tip': (id) => { D.tips = D.tips.filter((t) => t.place !== +id || t.user !== D.me); return {}; },
  'GET /known/:': (key) => ({ ...(byKey(key) ?? fail('Bu mekan bulunamadı.')), ...tale(key), posts: 0, visitors: 0, visited: false, first: null, wished: D.wishes.includes(key) }),
  'GET /wishes': () => D.wishes.map(byKey).filter(Boolean),
  'PUT /wishes': (_, b) => { if (!D.wishes.includes(b.key)) D.wishes.unshift(b.key); return {}; },
  'DELETE /wishes': (_, b) => { D.wishes = D.wishes.filter((k) => k !== b.key); return {}; },
  'GET /places/:': (id) => {
    const p = placeStats({}).find((x) => x.id === +id);
    if (!p) { const [key, old] = Object.entries(D.places).find(([, x]) => x.id === +id) ?? fail('Bu mekan bulunamadı.'); return { ...old, ...tale(key), key, wished: D.wishes.includes(key), posts: 0, visitors: 0, rating: { count: 0 } }; }
    const f = D.posts.filter((x) => D.places[x.place].id === +id).reduce((a, b) => (b.takenAt < a.takenAt ? b : a));
    return { ...p, first: p.kind === 'area' || blocked(f.user) || !open(f.user) ? null : { user: user(f.user), at: f.takenAt, tz: f.tz } };
  },
};

// Tanıtım metinleri büyük: açılışı bekletmeden iner, yalnızca gösterileceği yerde beklenir.
const stories = Promise.all(['./wiki-stories.js', './world-stories.js'].map((f) => import(f).then((m) => addStories(m.texts)).catch(() => {})));
export async function api(method, url, body = {}) {
  const [path, qs] = url.split('?');
  const parts = path.split('/'); // ['', 'posts', '12', 'like']
  let key = `${method} ${path}`; let arg;
  if (!ROUTES[key] && parts[1] === 'admin') { arg = parts[3]; parts[3] = ':'; key = `${method} ${parts.join('/')}`; } else if (!ROUTES[key]) { arg = parts[2]; parts[2] = ':'; key = `${method} ${parts.join('/')}`; }
  if (!ROUTES[key]) fail('Bulunamadı.');
  if (['POST /posts', 'GET /posts/:', 'GET /places/:', 'GET /landmarks', 'GET /routes/:', 'GET /known/:'].includes(key)) await stories;
  const out = structuredClone(ROUTES[key](arg, body, new URLSearchParams(qs)));
  if (method !== 'GET') save();
  return out;
}
export const push = { state: async () => 'demo', enable: async () => {}, disable: async () => {} };
export const remember = () => {};
export const install = () => {};
export const currentUser = async () => { if (D.me) gift(); return D.me ? mine() : null; };

let spot = 'landmark:kiz-kulesi';
export const locate = async () => {
  const l = spot === UNKNOWN.key ? UNKNOWN : byId.get(spot);
  return l === UNKNOWN ? { lat: 0, lng: 0, accuracy: 10 } : { lat: l.lat, lng: l.lng, accuracy: 10 };
};
const label = (l) => [l.name, l.city, land(l.country)].filter(Boolean).join(', ');
export const spotPicker = (h, find) => {
  const pick = h('select', { onchange: (e) => { spot = e.target.value; find(); } }, h('option', { value: UNKNOWN.key }, 'Bilinmeyen bir yer (normal damga)'),
    [...landmarks].sort((a, b) => a.city.localeCompare(b.city, 'tr')).map((l) => h('option', { value: l.key, selected: l.key === spot }, `${l.city}: ${l.name}`)));
  const hits = h('ul', { class: 'list hits' });
  const search = h('input', { type: 'search', placeholder: `${all.length.toLocaleString('tr')} yer içinde ara`, 'aria-label': 'Yer ara', oninput: () => {
    const term = tr(search.value.trim());
    hits.replaceChildren(...(term.length < 2 ? [] : all.filter((l) => tr(label(l)).includes(term)).slice(0, 6)).map((l) => h('li', {}, h('button', { type: 'button', onclick: () => {
      spot = l.key; hits.replaceChildren(); search.value = label(l); find();
    } }, label(l)))));
  } });
  return h('div', { class: 'field' }, 'Deneme konumu', pick, search, hits, h('span', { class: 'hint' }, 'Gerçek uygulama yerini GPS’ten bulur.'));
};
