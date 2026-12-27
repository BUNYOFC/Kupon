import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

process.env.GEOCODER_URL = ''; // testler dış servise bağlanmaz
const { createApp } = await import('../server.js');
const { landmarks } = await import('../landmarks.js');
const { tale } = await import('../stories.js');
const { provinces } = await import('../public/provinces.js');
const { recap, recapYears } = await import('../public/recap.js');
const { routes } = await import('../routes.js');
const { encrypt, validSubscription, createPush } = await import('../push.js');
const { nearbyLandmarks, parseGeocode } = await import('../places.js');

const PHOTO = `data:image/jpeg;base64,${Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200)]).toString('base64')}`;
const USKUDAR = { lat: 41.0225, lng: 29.0085, accuracy: 10 }; // kıyı, kuleye ~400 m
const base = { photo: PHOTO, ...USKUDAR, tz: 'Europe/Istanbul', placeKey: 'landmark:kiz-kulesi' };

async function start(t, options = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'damga-'));
  const server = createApp({ dataDir, ...options });
  await new Promise((r) => { server.listen(0, r); });
  t.after(() => new Promise((r) => {
    server.closeAllConnections();
    server.close(() => { fs.rmSync(dataDir, { recursive: true }); r(); });
  }));
  const origin = `http://localhost:${server.address().port}`;
  start.dataDir = dataDir;
  return (cookie = '') => {
    const call = async (method, url, body) => {
      const res = await fetch(origin + url, { method, headers: { cookie, 'content-type': 'application/json' },
        body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
      const set = res.headers.get('set-cookie');
      if (set) cookie = set.split(';')[0];
      return { status: res.status, body: await res.json().catch(() => null) };
    };
    return call;
  };
}
const signup = async (client, username) => {
  const c = client();
  assert.equal((await c('POST', '/api/register', { username, password: 'gizli-sifre', email: `${username}@ornek.test`, terms: true })).status, 200);
  return c;
};

test('Kız Kulesi kıyıdan tanınır, uzaktan tanınmaz', () => {
  assert.equal(nearbyLandmarks(USKUDAR)[0].name, 'Kız Kulesi');
  assert.deepEqual(nearbyLandmarks({ lat: 40.2, lng: 33 }), []);
});

test('adres yanıtı ilçe ve ile ayrılır', () => {
  const address = { road: 'Moda Cd.', neighbourhood: 'Caferağa Mahallesi', town: 'Kadıköy', province: 'İstanbul' };
  const at = { osm_type: 'way', osm_id: 5, address };
  const base = { key: 'osm:way:5', hood: 'Caferağa Mahallesi', district: 'Kadıköy', city: 'İstanbul' };
  assert.deepEqual(parseGeocode({ ...at, category: 'amenity', type: 'cafe', name: 'Köşe' }), { ...base, name: 'Köşe', mark: 'kahve' });
  // Cadde ve apartman adı kendiliğinden mekan olmaz.
  assert.equal(parseGeocode({ ...at, category: 'highway', type: 'residential', name: 'Moda Cd.' }).name, null);
  assert.equal(parseGeocode({ ...at, category: 'building', type: 'apartments', name: 'Gül Apt.' }).name, null);
  const district = (a) => parseGeocode({ ...at, address: a }).district;
  assert.equal(district({ suburb: 'Caferağa Mahallesi', city: 'Kadıköy', province: 'İstanbul' }), 'Kadıköy');
  assert.equal(district({ suburb: 'Çarşıbaşı Mahallesi', city: 'Sivas Belediyesi', county: 'Sivas Merkez', province: 'Sivas' }), 'Merkez');
  assert.equal(district({ suburb: 'Kışla Mahallesi', city: 'Antalya', town: 'Muratpaşa', province: 'Antalya' }), 'Muratpaşa');
  assert.equal(parseGeocode({ error: 'Unable to geocode' }), null);
});

test('hesap kuralları', async (t) => {
  const client = await start(t);
  const c = client();
  assert.equal((await c('GET', '/api/posts')).status, 401);
  assert.equal((await c('POST', '/api/register', { username: 'a b', email: 'x@ornek.test', terms: true, password: 'gizli-sifre' })).status, 400);
  assert.equal((await c('POST', '/api/register', { username: 'ayse', email: 'x@ornek.test', terms: true, password: 'kisa' })).status, 400);
  await signup(client, 'Ayse');
  assert.equal((await c('POST', '/api/register', { username: 'ayse', email: 'x@ornek.test', terms: true, password: 'gizli-sifre' })).status, 409);
  assert.equal((await c('POST', '/api/login', { username: 'ayse', email: 'x@ornek.test', terms: true, password: 'yanlis-sifre' })).status, 401);
  assert.equal((await c('POST', '/api/login', { username: 'ayse', email: 'x@ornek.test', terms: true, password: 'gizli-sifre' })).status, 200);
  assert.equal((await c('GET', '/api/me')).body.username, 'ayse');
  await c('POST', '/api/logout');
  assert.equal((await c('GET', '/api/me')).status, 401);
});

test('paylaşım, profil, beğeni ve yorum', async (t) => {
  const client = await start(t);
  const ayse = await signup(client, 'ayse');
  const can = await signup(client, 'can');
  const { status, body: post } = await ayse('POST', '/api/posts', { ...base, note: 'Rüzgârlı' });
  assert.equal(status, 200);
  assert.equal(post.place.name, 'Kız Kulesi');
  assert.ok(Math.abs(Date.now() - post.takenAt) < 5000);
  assert.doesNotMatch(JSON.stringify(post), /41\.02|"lat"/); // tam konum sızmaz

  const profile = (await can('GET', '/api/users/ayse')).body;
  assert.equal(profile.stats.places, 1);
  assert.equal(profile.badges[0].earned, true);
  assert.equal((await can('GET', '/api/posts?user=ayse')).body.posts.length, 1);
  assert.equal((await can('GET', '/api/users?q=@ay')).body[0].username, 'ayse');

  await can('PUT', `/api/posts/${post.id}/like`);
  assert.equal((await can('PUT', `/api/posts/${post.id}/like`)).body.likes, 1);
  assert.equal((await can('POST', `/api/posts/${post.id}/comments`, { body: '  ' })).status, 400);
  const { body: comment } = await can('POST', `/api/posts/${post.id}/comments`, { body: 'Harika' });
  assert.equal((await ayse('GET', `/api/posts/${post.id}/comments`)).body[0].body, 'Harika');

  const eve = await signup(client, 'eve');
  assert.equal((await eve('DELETE', `/api/comments/${comment.id}`)).status, 404);
  assert.equal((await eve('DELETE', `/api/posts/${post.id}`)).status, 404);
  assert.equal((await client()('GET', post.photo)).status, 401);

  assert.equal((await ayse('DELETE', `/api/posts/${post.id}`)).status, 200);
  assert.equal((await ayse('GET', `/api/posts/${post.id}`)).status, 404);
});

test('sahte mekan, saat ve fotoğraf kabul edilmez', async (t) => {
  const c = await signup(await start(t), 'ayse');
  assert.equal((await c('POST', '/api/posts', { ...base, placeKey: 'landmark:anitkabir' })).status, 422);
  assert.equal((await c('POST', '/api/posts', { ...base, lat: 'x' })).status, 400);
  assert.equal((await c('POST', '/api/posts', { ...base, photo: 'data:image/jpeg;base64,AAAA' })).status, 400);
  const old = (await c('POST', '/api/posts', { ...base, takenAt: 1000 })).body;
  assert.ok(old.takenAt > Date.now() - 5000);
  assert.equal((await c('POST', '/api/posts', { ...base, photo: 'x'.repeat(7e6) }).catch(() => ({ status: 413 }))).status, 413);
});

test('ilçe düzeyinde ve elle yazılan mekan', async (t) => {
  const c = await signup(await start(t), 'ayse');
  assert.equal((await c('POST', '/api/posts', { ...base, placeKey: 'area' })).body.place.name, 'Üsküdar, İstanbul');
  const p = (await c('POST', '/api/posts', { ...base, placeKey: 'custom', placeName: 'Çaycı Hasan' })).body.place;
  assert.equal(p.kind, 'custom');
  assert.equal(p.city, 'İstanbul');
});

test('akış sayfalanır', async (t) => {
  const c = await signup(await start(t), 'ayse');
  for (let i = 0; i < 14; i++) await c('POST', '/api/posts', base);
  const first = (await c('GET', '/api/posts')).body;
  assert.equal(first.posts.length, 12);
  assert.equal(first.more, true);
  const second = (await c('GET', `/api/posts?before=${first.posts.at(-1).id}`)).body;
  assert.equal(second.posts.length, 2);
  assert.equal(second.more, false);
});

test('takip, akış ve bildirimler', async (t) => {
  const client = await start(t);
  const [ayse, can, eve] = [await signup(client, 'ayse'), await signup(client, 'can'), await signup(client, 'eve')];
  const post = (await ayse('POST', '/api/posts', base)).body;
  assert.equal((await can('GET', '/api/posts?feed=following')).body.posts.length, 0);
  assert.equal((await can('GET', '/api/suggestions')).body[0].username, 'ayse');
  await can('PUT', '/api/users/ayse/follow');
  await can('PUT', '/api/users/ayse/follow');
  assert.equal((await can('PUT', '/api/users/can/follow')).status, 400);
  assert.equal((await can('GET', '/api/posts?feed=following')).body.posts.length, 1);
  assert.equal((await can('GET', '/api/suggestions')).body.length, 0);
  const p = (await can('GET', '/api/users/ayse')).body;
  assert.deepEqual([p.stats.followers, p.following, p.followsMe], [1, true, false]);
  assert.equal((await eve('GET', '/api/users/ayse/followers')).body[0].username, 'can');

  await can('PUT', `/api/posts/${post.id}/like`);
  await can('POST', `/api/posts/${post.id}/comments`, { body: 'Bak @eve, @ayse çekmiş.' });
  assert.deepEqual((await ayse('GET', '/api/notifications')).body.map((n) => n.kind), ['comment', 'like', 'follow']);
  assert.equal((await eve('GET', '/api/notifications')).body[0].kind, 'mention');
  assert.equal((await ayse('GET', '/api/notifications/count')).body.count, 3);
  await ayse('POST', '/api/notifications/seen');
  assert.equal((await ayse('GET', '/api/notifications/count')).body.count, 0);
  await can('DELETE', `/api/posts/${post.id}/like`);
  await can('DELETE', '/api/users/ayse/follow');
  assert.deepEqual((await ayse('GET', '/api/notifications')).body.map((n) => n.kind), ['comment']);

  await can('PUT', `/api/posts/${post.id}/save`);
  assert.equal((await can('GET', '/api/posts?saved=1')).body.posts[0].saved, true);
  assert.equal((await ayse('GET', '/api/posts?saved=1')).body.posts.length, 0);
});

test('engellenenler birbirini görmez', async (t) => {
  const client = await start(t);
  const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  const post = (await ayse('POST', '/api/posts', base)).body;
  await can('PUT', '/api/users/ayse/follow');
  await can('POST', `/api/posts/${post.id}/comments`, { body: 'Selam' });
  await ayse('PUT', '/api/users/can/block');
  assert.equal((await can('GET', '/api/users/ayse')).status, 404);
  assert.equal((await can('GET', '/api/posts')).body.posts.length, 0);
  assert.equal((await can('GET', '/api/places')).body.length, 0);
  assert.equal((await can('GET', `/api/posts/${post.id}/comments`)).status, 404);
  assert.equal((await can('POST', `/api/posts/${post.id}/comments`, { body: 'x' })).status, 404);
  assert.equal((await can('PUT', `/api/posts/${post.id}/like`)).status, 404);
  assert.equal((await ayse('GET', `/api/posts/${post.id}/comments`)).body.length, 0);
  assert.equal((await ayse('GET', '/api/notifications')).body.length, 0);
  assert.equal((await ayse('GET', '/api/me/blocked')).body[0].username, 'can');
  await ayse('DELETE', '/api/users/can/block');
  assert.equal((await can('GET', '/api/users/ayse')).body.stats.followers, 0);
});

test('profil düzenleme, şikâyet ve hesap silme', async (t) => {
  const client = await start(t);
  const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  const me = (await ayse('PATCH', '/api/me', { name: 'Ayşe Işık', bio: 'Gezgin', avatar: PHOTO })).body;
  assert.match(me.avatar, /^\/photos\//);
  assert.equal((await can('GET', `/api/users?q=${encodeURIComponent('IŞIK')}`)).body[0].username, 'ayse');
  const post = (await ayse('POST', '/api/posts', base)).body;
  assert.equal((await can('GET', `/api/places?q=${encodeURIComponent('kız')}`)).body.length, 1);
  assert.equal((await can('POST', '/api/reports', { kind: 'post', id: post.id, reason: 'spam' })).status, 200);
  assert.equal((await can('POST', '/api/reports', { kind: 'user', id: 'ayse', reason: 'x' })).status, 400);
  assert.equal((await ayse('DELETE', '/api/me', { password: 'yanlis-sifre' })).status, 403);
  assert.equal((await ayse('DELETE', '/api/me', { password: 'gizli-sifre' })).status, 200);
  assert.equal((await ayse('GET', '/api/me')).status, 401);
  assert.equal((await can('GET', '/api/users/ayse')).status, 404);
  assert.equal((await can('GET', post.photo)).status, 404);
});

test('her ünlü yerin hikâyesi ve haritada ili var', () => {
  const names = new Set(provinces.map(([name]) => name));
  assert.equal(names.size, 81);
  for (const l of landmarks) {
    assert.ok(tale(l.key).story, l.name);
    assert.ok(names.has(l.city), l.city);
  }
  assert.equal(tale('osm:way:5').story, null);
  assert.equal(new Set(landmarks.map((l) => l.key)).size, landmarks.length);
  assert.deepEqual([...names].filter((n) => !landmarks.some((l) => l.city === n)), []); // her ilden en az bir yer
});

test('hikâye, gezilen iller ve geçen yıl bugün', async (t) => {
  const client = await start(t);
  const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  const post = (await ayse('POST', '/api/posts', base)).body;
  assert.match(post.place.story, /yılan/);
  const place = (await ayse('GET', `/api/places/${post.place.id}`)).body;
  assert.equal(place.story, post.place.story);
  assert.equal(place.key, undefined);
  assert.deepEqual((await can('GET', '/api/users/ayse')).body.provinces, ['İstanbul']);

  const url = '/api/memories?tz=Europe/Istanbul';
  assert.equal((await ayse('GET', url)).body.length, 0);
  const db = new DatabaseSync(path.join(start.dataDir, 'damga.db'));
  const move = (days) => db.prepare('UPDATE posts SET taken_at = ? WHERE id = ?').run(days, post.id);
  const past = new Date(); past.setUTCFullYear(past.getUTCFullYear() - 2);
  const leapDay = past.getUTCMonth() !== new Date().getUTCMonth(); // 29 Şubat
  move(+past);
  if (!leapDay) assert.equal((await ayse('GET', url)).body[0].years, 2);
  assert.equal((await can('GET', url)).body.length, 0);
  move(+past - 3 * 864e5);
  assert.equal((await ayse('GET', url)).body.length, 0);
  db.close();
});

test('yıl özeti yılı damganın kendi saatine göre ayırır', () => {
  const row = (id, iso, likes, place, city) => ({ id, takenAt: Date.parse(iso), tz: 'Europe/Istanbul', likes, place: { id: place, name: `Yer ${place}`, city, kind: 'osm' } });
  const rows = [row(1, '2025-05-01T10:00:00Z', 9, 1, 'İzmir'), row(2, '2025-12-31T22:30:00Z', 1, 1, 'İzmir'), // İstanbul'da 1 Ocak 2026
    row(3, '2026-03-05T10:00:00Z', 4, 2, 'Van'), row(4, '2026-03-09T10:00:00Z', 2, 2, 'Van')];
  assert.deepEqual(recapYears(rows), [2026, 2025]);
  const r = recap(rows, 2026);
  assert.deepEqual([r.posts, r.places.length, r.provinces, r.newProvinces, r.likes, r.bestId, r.favorite.name], [3, 2, ['İzmir', 'Van'], ['Van'], 7, 3, 'Yer 2']);
  assert.deepEqual(r.months.slice(0, 4), [1, 0, 2, 0]);
  assert.equal(recap(rows, 2024), null);
});

test('yıl özeti yalnızca kendi damgalarını sayar', async (t) => {
  const client = await start(t);
  const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  assert.deepEqual((await ayse('GET', '/api/recap')).body, []);
  const post = (await ayse('POST', '/api/posts', base)).body;
  const [year] = (await ayse('GET', '/api/recap')).body;
  const r = (await ayse('GET', `/api/recap/${year}`)).body;
  assert.deepEqual([r.posts, r.best.id, r.provinces], [1, post.id, ['İstanbul']]);
  assert.equal((await can('GET', `/api/recap/${year}`)).status, 404);
});

test('rotalar yalnızca listedeki yerlerden oluşur', () => {
  for (const r of routes) {
    assert.match(r.slug, /^[a-z0-9_.]+$/);
    assert.ok(r.stops.every(Boolean), r.slug);
    assert.equal(new Set(r.stops).size, r.stops.length);
  }
});

test('davetle gelen ile davet eden takipleşir', async (t) => {
  const client = await start(t);
  const ayse = await signup(client, 'ayse');
  const can = client();
  assert.deepEqual((await can('GET', '/api/invite/ayse')).body, { username: 'ayse', name: '' });
  assert.equal((await can('GET', '/api/invite/yok')).status, 404);
  await can('POST', '/api/register', { username: 'can', email: 'x@ornek.test', terms: true, password: 'gizli-sifre', invitedBy: 'ayse' });
  const p = (await can('GET', '/api/users/ayse')).body;
  assert.deepEqual([p.following, p.followsMe], [true, true]);
  assert.equal((await ayse('GET', '/api/notifications')).body[0].kind, 'invite');
  assert.equal((await client()('POST', '/api/register', { username: 'eve', email: 'x@ornek.test', terms: true, password: 'gizli-sifre', invitedBy: 'yok' })).status, 200);
});

test('ilk basan ve rota tamamlama', async (t) => {
  const client = await start(t);
  const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  const a = (await ayse('POST', '/api/posts', base)).body;
  assert.equal(a.first, true);
  assert.equal((await can('POST', '/api/posts', base)).body.first, false);
  assert.equal((await can('GET', `/api/places/${a.place.id}`)).body.first.user.username, 'ayse');
  await ayse('PUT', '/api/users/can/block');
  assert.equal((await can('GET', `/api/places/${a.place.id}`)).body.first, null);

  const tour = routes.find((r) => r.slug === 'kapadokya');
  const done = [];
  for (const s of tour.stops) done.push((await ayse('POST', '/api/posts', { ...base, lat: s.lat, lng: s.lng, placeKey: s.key })).body.completed.map((c) => c.slug));
  assert.deepEqual(done, [[], [], [], ['kapadokya']]);
  const again = tour.stops[0];
  assert.deepEqual((await ayse('POST', '/api/posts', { ...base, lat: again.lat, lng: again.lng, placeKey: again.key })).body.completed, []);
  assert.equal((await ayse('GET', '/api/routes/kapadokya')).body.done, 4);
  assert.equal((await ayse('GET', '/api/users/ayse')).body.tours[0].slug, 'kapadokya');
  assert.equal((await ayse('GET', `/api/landmarks?city=${encodeURIComponent('Sinop')}`)).body.places[0].name, 'Sinop Cezaevi');
});

test('bu hafta: kişilere göre gruplanır, eskiler ve engellenenler çıkmaz', async (t) => {
  const client = await start(t);
  const [ayse, can, eve] = [await signup(client, 'ayse'), await signup(client, 'can'), await signup(client, 'eve')];
  const post = async (c, more) => (await c('POST', '/api/posts', { ...base, takenAt: Date.now(), ...more })).body.id;
  await post(can); await post(eve);
  const [a1, a2] = [await post(ayse), await post(ayse)];
  await ayse('PUT', '/api/users/can/follow');
  let week = (await ayse('GET', '/api/week')).body;
  assert.deepEqual(week.map((p) => p.user.username), ['ayse', 'can', 'eve']);
  assert.deepEqual(week[0].posts.map((p) => p.id), [a1, a2]);
  await eve('PUT', '/api/users/ayse/block');
  week = (await ayse('GET', '/api/week')).body;
  assert.deepEqual(week.map((p) => p.user.username), ['ayse', 'can']);
});

test('bilinen yerler listesi tutarlı ve her birinin damgası var', async () => {
  const [{ known }, { GLYPHS, markOf, SHAPES }, { provinces }, { landmarks }] = await Promise.all(['../known.js', '../public/marks.js', '../public/provinces.js', '../landmarks.js'].map((f) => import(f)));
  const cities = new Set(landmarks.map((l) => l.city));
  assert.ok(known.length > 5000);
  assert.equal(new Set(known.map((k) => k.key)).size, known.length);
  for (const k of known) {
    assert.ok(k.name && cities.has(k.city) && k.radius > 0 && k.lat > 35 && k.lat < 43 && k.lng > 25 && k.lng < 45, JSON.stringify(k));
    assert.ok(GLYPHS[k.mark] && SHAPES[markOf(k).shape], k.name);
  }
  const { tale } = await import('../stories.js');
  for (const k of [...landmarks, ...known]) {
    const { story, source } = tale(k.key);
    assert.ok(story?.length >= 35 && story.length < 600, k.name);
    assert.equal(!!source, k.key.startsWith('wiki:'), k.name); // Vikipedi metni kaynaksız gösterilmez
  }
  assert.equal(provinces.length, 81);
  assert.equal(nearbyLandmarks({ lat: 41.1034, lng: 28.991 })[0].name, 'Rams Park');
});

test('bilinmeyen yer mahallenin adıyla sade damga alır', async (t) => {
  const fetchReal = globalThis.fetch;
  t.after(() => { globalThis.fetch = fetchReal; });
  globalThis.fetch = async () => Response.json({ osm_type: 'way', osm_id: 1, category: 'highway', type: 'residential', name: 'Ihlamur Sk.',
    address: { road: 'Ihlamur Sk.', suburb: 'Kale Mahallesi', town: 'Beypazarı', province: 'Ankara' } });
  process.env.GEOCODER_URL = 'http://ornek.test/';
  const { recognize: withMap } = await import('../places.js?harita');
  const { candidates } = await withMap({ lat: 40.3, lng: 31.6, accuracy: 5 });
  assert.deepEqual(candidates.map((c) => [c.name, c.mark, c.landmark]), [['Kale Mahallesi', 'pin', false]]);
});

test('bildirim şifrelemesi RFC 8291 örneğiyle aynı sonucu verir', () => {
  const b = (x) => Buffer.from(x, 'base64url');
  const out = encrypt('When I grow up, I want to be a watermelon', {
    p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg',
  }, { salt: b('DGv6ra1nlYgDCS1FRnbzlw'), privateKey: b('yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw') });
  assert.equal(out.toString('base64url'), 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
});

const DEVICE = (id) => ({ endpoint: `https://fcm.googleapis.com/fcm/send/${id}`,
  keys: { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' } });

test('bildirim adresi yalnızca bilinen servisler olabilir, sunucu anahtarı kalıcıdır', (t) => {
  assert.ok(validSubscription(DEVICE('a')));
  for (const endpoint of ['http://fcm.googleapis.com/x', 'https://localhost/x', 'https://evilfcm.googleapis.com.example.com/', 'https://fcm.googleapis.com:8443/x', 'https://169.254.169.254/']) {
    assert.equal(validSubscription({ ...DEVICE('a'), endpoint }), false, endpoint);
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'damga-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  const file = path.join(dir, 'k.json');
  assert.equal(createPush(file, 'https://x.test').publicKey, createPush(file, 'https://x.test').publicKey);
});

test('anlık bildirim cihaza gider, geçersiz cihaz silinir', async (t) => {
  const sent = []; let alive = true;
  const client = await start(t, { pusher: { publicKey: 'k', send: async (d, m) => { sent.push([d.endpoint, m]); return alive; } } });
  const ayse = await signup(client, 'ayse'); const can = await signup(client, 'can');
  assert.equal((await ayse('PUT', '/api/push', { endpoint: 'https://10.0.0.1/' })).status, 400);
  assert.equal((await ayse('PUT', '/api/push', DEVICE('a'))).status, 200);
  const { body: post } = await ayse('POST', '/api/posts', base);
  await can('POST', `/api/posts/${post.id}/comments`, { body: 'Harika' });
  assert.deepEqual(sent, [[DEVICE('a').endpoint, { title: 'can yorum yaptı', body: 'Harika', url: `/d/${post.id}` }]]);
  alive = false;
  await can('PUT', '/api/users/ayse/follow');
  await can('PUT', `/api/posts/${post.id}/like`);
  assert.equal(sent.length, 2);
});

test('kayıtta e-posta ve onay gerekir; e-posta yalnızca sahibine görünür', async (t) => {
  const client = await start(t);
  const form = { username: 'ayse', password: 'gizli-sifre', email: 'Ayse@Ornek.test', terms: true };
  assert.equal((await client()('POST', '/api/register', { ...form, email: 'yok' })).status, 400);
  assert.equal((await client()('POST', '/api/register', { ...form, terms: false })).status, 400);
  const ayse = client();
  assert.equal((await ayse('POST', '/api/register', form)).body.email, 'ayse@ornek.test');
  const can = await signup(client, 'can');
  assert.ok(!JSON.stringify((await can('GET', '/api/users/ayse')).body).includes('ornek.test'));
  assert.equal((await ayse('PATCH', '/api/me', { email: 'yeni@ornek.test', password: 'yanlis' })).status, 403);
  assert.equal((await ayse('PATCH', '/api/me', { email: 'yeni@ornek.test', password: 'gizli-sifre' })).body.email, 'yeni@ornek.test');
});

test('şifre yenileme: tek kullanımlık bağlantı, eski oturumlar kapanır, hesap varlığı sızmaz', async (t) => {
  const mails = [];
  const client = await start(t, { publicUrl: 'https://damga.test', mailer: async (m) => { mails.push(m); } });
  const ayse = await signup(client, 'ayse');
  const anon = client();
  const known = await anon('POST', '/api/forgot', { who: 'ayse@ornek.test' });
  assert.deepEqual(await anon('POST', '/api/forgot', { who: 'kimse@ornek.test' }), known);
  assert.equal(mails.length, 1);
  assert.equal(mails[0].to, 'ayse@ornek.test');
  const token = /https:\/\/damga\.test\/sifre\/([\w-]+)/.exec(mails[0].text)[1];
  assert.equal((await anon('POST', '/api/reset', { token: 'uydurma', password: 'yeni-sifre-1' })).status, 410);
  assert.equal((await anon('POST', '/api/reset', { token, password: 'kisa' })).status, 400);
  assert.equal((await anon('POST', '/api/reset', { token, password: 'yeni-sifre-1' })).body.username, 'ayse');
  assert.equal((await anon('GET', '/api/me')).status, 200);
  assert.equal((await ayse('GET', '/api/me')).status, 401);
  assert.equal((await client()('POST', '/api/reset', { token, password: 'yeni-sifre-2' })).status, 410);
  assert.equal((await client()('POST', '/api/login', { username: 'ayse', password: 'yeni-sifre-1' })).status, 200);
  for (let i = 0; i < 3; i++) await anon('POST', '/api/forgot', { who: 'ayse' });
  assert.equal((await anon('POST', '/api/forgot', { who: 'ayse' })).status, 429);
});

test('e-posta ayarlı değilse şifre yenileme bunu açıkça söyler', async (t) => {
  const client = await start(t, { mailer: null });
  assert.equal((await client()('POST', '/api/forgot', { who: 'ayse' })).status, 503);
});

test('yanıtlar tek zincirde toplanır, yorum beğenilir, silinince yanıtlar da gider', async (t) => {
  const client = await start(t);
  const [ayse, can, eve] = [await signup(client, 'ayse'), await signup(client, 'can'), await signup(client, 'eve')];
  const { body: post } = await ayse('POST', '/api/posts', base);
  const url = `/api/posts/${post.id}/comments`;
  const { body: c1 } = await can('POST', url, { body: 'Nerede?' });
  const { body: c2 } = await eve('POST', url, { body: '@can Üsküdar', replyTo: c1.id });
  await can('POST', url, { body: '@eve sağ ol', replyTo: c2.id });
  const { body: other } = await ayse('POST', '/api/posts', base);
  assert.equal((await can('POST', `/api/posts/${other.id}/comments`, { body: 'x', replyTo: c1.id })).status, 404);
  await ayse('PUT', `/api/comments/${c1.id}/like`); await ayse('PUT', `/api/comments/${c1.id}/like`);
  const list = (await ayse('GET', url)).body;
  assert.deepEqual(list.map((c) => c.parentId), [null, c1.id, c1.id]);
  assert.deepEqual([list[0].likes, list[0].liked], [1, true]);
  // Yanıt verilen kişi tek bildirim alır, ayrıca "senden bahsetti" gelmez.
  assert.deepEqual((await can('GET', '/api/notifications')).body.map((n) => n.kind), ['clike', 'reply']);
  await ayse('DELETE', `/api/comments/${c1.id}/like`);
  assert.deepEqual((await can('GET', '/api/notifications')).body.map((n) => n.kind), ['reply']);
  await can('PUT', '/api/users/eve/block');
  assert.equal((await eve('PUT', `/api/comments/${c1.id}/like`)).status, 404);
  assert.equal((await eve('POST', url, { body: 'x', replyTo: c1.id })).status, 404);
  await can('DELETE', `/api/comments/${c1.id}`);
  assert.equal((await ayse('GET', url)).body.length, 0);
});

test('açıklama düzenlenir, birlikte gidilenler eklenir ve kişi kendini çıkarabilir', async (t) => {
  const client = await start(t);
  const [ayse, can, eve] = [await signup(client, 'ayse'), await signup(client, 'can'), await signup(client, 'eve')];
  assert.equal((await ayse('POST', '/api/posts', { ...base, people: ['can'] })).status, 400); // takip yok
  await ayse('PUT', '/api/users/can/follow'); await eve('PUT', '/api/users/ayse/follow');
  const { body: post } = await ayse('POST', '/api/posts', { ...base, note: 'Selam @can', people: ['can'] });
  assert.deepEqual([post.edited, post.people.map((u) => u.username)], [false, ['can']]);
  assert.deepEqual((await can('GET', '/api/notifications')).body.map((n) => n.kind), ['with', 'follow']);
  const url = `/api/posts/${post.id}`;
  assert.equal((await can('PATCH', url, { note: 'x' })).status, 404);
  const { body: next } = await ayse('PATCH', url, { note: 'Selam @can ve @eve', people: ['can', 'eve'] });
  assert.deepEqual([next.note, next.edited, next.people.length, next.takenAt], ['Selam @can ve @eve', true, 2, post.takenAt]);
  assert.deepEqual((await can('GET', '/api/notifications')).body.length, 2); // ikinci kez haber gitmez
  assert.deepEqual((await can('DELETE', `${url}/with`)).body.people.map((u) => u.username), ['eve']);
  await can('PUT', '/api/users/eve/block');
  assert.deepEqual((await can('GET', url)).body.people, []);
  assert.equal((await ayse('PATCH', url, { people: ['ayse'] })).status, 400);
});
