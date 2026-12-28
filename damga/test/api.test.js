import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

process.env.GEOCODER_URL = ''; // testler dış servise bağlanmaz
const { createApp } = await import('../server.js');
const { backup } = await import('../backup.js');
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
  start.dataDir = dataDir; start.origin = origin; start.server = server;
  return (cookie = '') => {
    const call = async (method, url, body) => {
      const res = await fetch(origin + url, { method, headers: { cookie, 'content-type': 'application/json' },
        body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
      const set = res.headers.get('set-cookie');
      if (set) cookie = set.split(';')[0];
      return { status: res.status, body: await res.json().catch(() => null) };
    };
    call.cookie = () => cookie;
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
  assert.equal((await c('POST', '/api/posts', { ...base, photo: 'x'.repeat(13e6) }).catch(() => ({ status: 413 }))).status, 413);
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
  for (let i = 0; i < 14; i++) await c('POST', '/api/posts', { ...base, placeKey: 'custom', placeName: `Yer ${i % 3}` });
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
  assert.equal((await can('GET', `/api/places?q=${encodeURIComponent('kiz kulesi')}`)).body[0].posts, 1);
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
  assert.equal(place.key, 'landmark:kiz-kulesi');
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
  assert.equal((await client()('POST', '/api/register', { username: 'eve', email: 'eve@ornek.test', terms: true, password: 'gizli-sifre', invitedBy: 'yok' })).status, 200);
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
  mails.length = 0; // doğrulama postası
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

const JPEG = Buffer.from(PHOTO.split(',')[1], 'base64');
const small = `data:image/jpeg;base64,${Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(120)]).toString('base64')}`;
const raw = (url, headers = {}) => fetch(start.origin + url, { headers });

test('arama bilinen bütün yerleri ve Türkçe harf farkını kapsar, süzgeçler çalışır', async (t) => {
  const client = await start(t); const ayse = await signup(client, 'ayse');
  await ayse('POST', '/api/posts', base);
  const find = async (o) => (await ayse('GET', `/api/places?${new URLSearchParams(o)}`)).body;
  assert.equal((await find({}))[0].name, 'Kız Kulesi');
  const [first] = await find({ q: 'KIZ kulesi' });
  assert.deepEqual([first.name, first.posts], ['Kız Kulesi', 1]);
  const [tomb] = await find({ q: 'anitkabir' });
  assert.deepEqual([tomb.name, tomb.id, tomb.posts], ['Anıtkabir', null, 0]);
  const castles = await find({ city: 'Van', type: 'kale' });
  assert.ok(castles.length > 1 && castles.every((p) => p.city === 'Van'));
  assert.equal((await find({ q: 'anitkabir', type: 'cami' })).length, 0);
  const page = (await ayse('GET', `/api/known/${tomb.key}`)).body;
  assert.equal(page.wished, false); assert.ok(page.lat && page.story);
  assert.equal((await ayse('GET', '/api/known/landmark:yok')).status, 404);
});

test('gidilecekler: eklenir, damga basınca listeden çıkar', async (t) => {
  const client = await start(t); const ayse = await signup(client, 'ayse');
  for (const key of ['landmark:kiz-kulesi', 'landmark:anitkabir']) assert.equal((await ayse('PUT', '/api/wishes', { key })).status, 200);
  assert.equal((await ayse('PUT', '/api/wishes', { key: 'landmark:yok' })).status, 404);
  assert.deepEqual((await ayse('GET', '/api/wishes')).body.map((w) => w.name).sort(), ['Anıtkabir', 'Kız Kulesi']);
  await ayse('POST', '/api/posts', base);
  assert.deepEqual((await ayse('GET', '/api/wishes')).body.map((w) => w.name), ['Anıtkabir']);
  await ayse('DELETE', '/api/wishes', { key: 'landmark:anitkabir' });
  assert.equal((await ayse('GET', '/api/wishes')).body.length, 0);
});

test('herkese açık bağlantıyı yalnızca sahibi açar ve kapatır; önizleme etiketleri kaçışlanır', async (t) => {
  const client = await start(t, { publicUrl: 'https://damga.test' }); const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  const { body: post } = await ayse('POST', '/api/posts', { ...base, note: '"><script>x</script>' });
  assert.equal((await raw(post.photo)).status, 401);
  assert.equal((await can('POST', `/api/posts/${post.id}/share`)).status, 404);
  const { url } = (await ayse('POST', `/api/posts/${post.id}/share`)).body;
  assert.equal((await ayse('POST', `/api/posts/${post.id}/share`)).body.url, url);
  const html = await (await raw(url)).text();
  assert.ok(html.includes('content="Kız Kulesi, İstanbul"') && html.includes(`content="https://damga.test${url}.jpg"`));
  assert.ok(!html.includes('<script>x'));
  assert.deepEqual(Buffer.from(await (await raw(`${url}.jpg`)).arrayBuffer()), JPEG);
  const open = (await client()('GET', `/api/share/${url.slice(3)}`)).body;
  assert.deepEqual([open.place.name, open.user.username, 'lat' in open.place], ['Kız Kulesi', 'ayse', false]);
  assert.equal((await can('GET', `/api/posts/${post.id}`)).body.shared, false);
  await ayse('DELETE', `/api/posts/${post.id}/share`);
  assert.equal((await raw(`${url}.jpg`)).status, 404);
  assert.equal((await client()('GET', `/api/share/${url.slice(3)}`)).status, 404);
  assert.ok(!(await (await raw(url)).text()).includes('Kız Kulesi'));
});

test('beğeniler tek bildirimde toplanır', async (t) => {
  const client = await start(t); const ayse = await signup(client, 'ayse');
  const { body: post } = await ayse('POST', '/api/posts', base);
  for (const n of ['can', 'mert', 'elif']) { const u = await signup(client, n); await u('PUT', `/api/posts/${post.id}/like`); if (n === 'elif') await u('POST', `/api/posts/${post.id}/comments`, { body: 'Güzel' }); }
  assert.deepEqual((await ayse('GET', '/api/notifications')).body.map((n) => [n.kind, n.user.username, n.others]), [['comment', 'elif', 0], ['like', 'elif', 2]]);
});

test('şikâyetleri yalnızca yönetici görür ve sonuçlandırır', async (t) => {
  const client = await start(t); const [ayse, can, sef] = [await signup(client, 'ayse'), await signup(client, 'can'), await signup(client, 'sef')];
  const { body: post } = await ayse('POST', '/api/posts', { ...base, thumb: small });
  await can('POST', '/api/reports', { kind: 'post', id: post.id, reason: 'uygunsuz' });
  await can('POST', '/api/reports', { kind: 'user', id: 'sef', reason: 'uygunsuz' });
  assert.equal((await can('GET', '/api/reports')).status, 404);
  assert.equal((await can('POST', '/api/reports/1', { action: 'sil' })).status, 404);
  const db = new DatabaseSync(path.join(start.dataDir, 'damga.db')); db.exec("UPDATE users SET admin = 1 WHERE username = 'sef'"); db.close();
  const list = (await sef('GET', '/api/reports')).body;
  const [onPost, onUser] = ['post', 'user'].map((k) => list.find((r) => r.kind === k));
  assert.deepEqual([onPost.username, onPost.count, onPost.photo], ['ayse', 1, post.photo]);
  assert.equal((await sef('POST', `/api/reports/${onUser.id}`, { action: 'sil' })).status, 403);
  assert.equal((await sef('POST', `/api/reports/${onPost.id}`, { action: 'baska' })).status, 400);
  assert.equal((await sef('POST', `/api/reports/${onPost.id}`, { action: 'sil' })).status, 200);
  assert.equal((await ayse('GET', `/api/posts/${post.id}`)).status, 404);
  assert.deepEqual(fs.readdirSync(path.join(start.dataDir, 'photos')), []);
  await sef('POST', `/api/reports/${onUser.id}`, { action: 'kapat' });
  assert.equal((await sef('GET', '/api/reports')).body.length, 0);
});

test('kayıt sınırı ve e-posta doğrulama', async (t) => {
  const mails = [];
  const client = await start(t, { publicUrl: 'https://damga.test', mailer: async (m) => { mails.push(m); } });
  const ayse = await signup(client, 'ayse');
  assert.equal((await ayse('GET', '/api/me')).body.unverified, true);
  assert.equal((await ayse('POST', '/api/posts', base)).status, 200); // ilk gün serbest
  const db = new DatabaseSync(path.join(start.dataDir, 'damga.db')); db.exec('UPDATE users SET email_at = 1'); db.close();
  assert.equal((await ayse('POST', '/api/posts', base)).status, 403);
  await ayse('POST', '/api/me/verify');
  const [old, token] = mails.map((m) => /\/onay\/([\w-]+)/.exec(m.text)[1]);
  assert.equal((await client()('POST', '/api/verify', { token: old })).status, 410);
  assert.equal((await client()('POST', '/api/verify', { token })).status, 200);
  assert.equal((await ayse('GET', '/api/me')).body.unverified, false);
  assert.equal((await ayse('POST', '/api/posts', base)).status, 200);
  for (let i = 0; i < 19; i++) await signup(client, `kisi${i}`);
  const more = { username: 'fazla', password: 'gizli-sifre', email: 'f@ornek.test', terms: true };
  assert.equal((await client()('POST', '/api/register', more)).status, 429);
});

test('şifre ve kullanıcı adı değişir; eski ad hemen başkasına geçmez', async (t) => {
  const client = await start(t); const ayse = await signup(client, 'ayse'); const other = client();
  await other('POST', '/api/login', { username: 'ayse', password: 'gizli-sifre' });
  assert.equal((await ayse('POST', '/api/me/password', { password: 'yanlis', next: 'yeni-sifre-1' })).status, 403);
  assert.equal((await ayse('POST', '/api/me/password', { password: 'gizli-sifre', next: 'yeni-sifre-1' })).status, 200);
  assert.equal((await ayse('GET', '/api/me')).status, 200);
  assert.equal((await other('GET', '/api/me')).status, 401);
  await signup(client, 'can');
  assert.equal((await ayse('POST', '/api/me/username', { username: 'can' })).status, 409);
  assert.equal((await ayse('POST', '/api/me/username', { username: 'Ayse_Gezer' })).body.username, 'ayse_gezer');
  assert.equal((await ayse('POST', '/api/me/username', { username: 'ayse3' })).status, 429);
  assert.equal((await client()('POST', '/api/register', { username: 'ayse', password: 'gizli-sifre', email: 'a@ornek.test', terms: true })).status, 409);
  assert.equal((await client()('POST', '/api/login', { username: 'ayse_gezer', password: 'yeni-sifre-1' })).status, 200);
});

test('verilerim ZIP olarak iner ve yalnızca kendi verim vardır', async (t) => {
  const client = await start(t); const ayse = await signup(client, 'ayse'); const can = await signup(client, 'can');
  const { body: post } = await ayse('POST', '/api/posts', { ...base, note: 'Benim' }); await can('POST', '/api/posts', { ...base, note: 'Onun' });
  const res = await raw('/api/me/export', { cookie: ayse.cookie() });
  assert.equal(res.headers.get('content-type'), 'application/zip');
  const file = path.join(start.dataDir, 'x.zip'); fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  const zip = fs.readFileSync(file).toString('latin1');
  assert.ok(zip.includes(`fotograflar/${post.photo.split('/').pop()}`) && zip.includes('Benim') && !zip.includes('Onun') && !zip.includes('scrypt'));
  const end = zip.lastIndexOf('PK\x05\x06'); const at = fs.readFileSync(file).readUInt32LE(end + 16);
  assert.equal(zip.slice(at, at + 4), 'PK\x01\x02');
  assert.equal((await raw('/api/me/export')).status, 401);
});

test('küçük fotoğraf, sıkıştırma ve önbellek', async (t) => {
  const client = await start(t); const ayse = await signup(client, 'ayse'); const h = { cookie: ayse.cookie() };
  const { body: a } = await ayse('POST', '/api/posts', { ...base, thumb: small }); const { body: b } = await ayse('POST', '/api/posts', base);
  const size = async (u) => (await (await raw(u, h)).arrayBuffer()).byteLength;
  assert.ok(await size(a.thumb) < await size(a.photo));
  assert.equal(await size(b.thumb), await size(b.photo)); // eski kayıtlarda büyüğü gelir
  assert.equal((await raw(a.thumb)).status, 401);
  assert.equal((await ayse('POST', '/api/posts', { ...base, thumb: 'x' })).status, 400);
  const js = await raw('/app.js', { 'accept-encoding': 'gzip' });
  assert.equal(js.headers.get('content-encoding'), 'gzip');
  assert.equal((await raw('/app.js', { 'if-none-match': js.headers.get('etag') })).status, 304);
  await ayse('DELETE', `/api/posts/${a.id}`);
  assert.equal(fs.readdirSync(path.join(start.dataDir, 'photos')).length, 1);
});

test('yedek veritabanını ve fotoğrafları kopyalar, silineni 30 gün saklar', async (t) => {
  const client = await start(t); const ayse = await signup(client, 'ayse'); const { body: post } = await ayse('POST', '/api/posts', base);
  const { dataDir } = start; const backupDir = path.join(dataDir, 'yedek'); const now = Date.now(); const photo = post.photo.split('/').pop();
  const db = new DatabaseSync(path.join(dataDir, 'damga.db')); t.after(() => db.close());
  const run = (days) => backup({ db, dataDir, backupDir, now: now + days * 864e5 });
  const copy = new DatabaseSync(await run(0)); assert.equal(copy.prepare('SELECT COUNT(*) AS n FROM posts').get().n, 1); copy.close();
  assert.ok(fs.existsSync(path.join(backupDir, 'fotograflar', photo)));
  await ayse('DELETE', `/api/posts/${post.id}`);
  await run(1); assert.ok(fs.existsSync(path.join(backupDir, 'silinenler', photo)));
  await run(32); assert.ok(!fs.existsSync(path.join(backupDir, 'silinenler', photo)));
  for (let i = 33; i < 42; i++) await run(i);
  assert.equal(fs.readdirSync(path.join(backupDir, 'veritabani')).length, 7);
});

const open = () => new DatabaseSync(path.join(start.dataDir, 'damga.db'));
const sql = (text) => { const db = open(); try { db.exec(text); } finally { db.close(); } };
const older = () => sql('UPDATE users SET created_at = created_at - 172800000'); // hesaplar iki günlük olsun
const notes = async (c) => (await c('GET', '/api/notifications')).body;

test('gizli hesap: istek, kabul, ret, takipçiyi çıkarma ve yeniden açma', async (t) => {
  const client = await start(t); const [ayse, can, eve] = [await signup(client, 'ayse'), await signup(client, 'can'), await signup(client, 'eve')];
  const { body: post } = await ayse('POST', '/api/posts', base);
  assert.equal((await ayse('PATCH', '/api/me', { private: true })).body.private, true);
  const sees = async (c) => [(await c('GET', `/api/posts/${post.id}`)).status, (await c('GET', '/api/posts')).body.posts.length, (await c('GET', '/api/week')).body.length,
    (await c('GET', '/api/places')).body.length, (await c('GET', `/api/posts/${post.id}/comments`)).status, (await c('GET', '/api/users/ayse/followers')).status, (await c('GET', '/api/users/ayse/places')).status, (await c('GET', `/api/posts?user=ayse`)).body.posts.length];
  assert.deepEqual(await sees(can), [404, 0, 0, 0, 404, 403, 403, 0]);
  const locked = (await can('GET', '/api/users/ayse')).body;
  assert.deepEqual([locked.locked, locked.places, locked.badges, locked.provinces, locked.stats.posts], [true, [], [], [], 1]);
  assert.equal((await can('PUT', `/api/posts/${post.id}/like`)).status, 404);
  assert.deepEqual((await can('PUT', '/api/users/ayse/follow')).body, { requested: true });
  assert.equal((await can('GET', '/api/users/ayse')).body.requested, true);
  await eve('PUT', '/api/users/ayse/follow');
  assert.deepEqual((await ayse('GET', '/api/requests')).body.map((u) => u.username).sort(), ['can', 'eve']);
  assert.equal((await ayse('GET', '/api/notifications/count')).body.count, 2);
  await ayse('PUT', '/api/requests/can'); await ayse('DELETE', '/api/requests/eve');
  assert.deepEqual([(await ayse('GET', '/api/requests')).body, await notes(eve), (await notes(can))[0].kind], [[], [], 'accept']);
  assert.deepEqual(await sees(can), [200, 1, 1, 1, 200, 200, 200, 1]);
  assert.deepEqual((await sees(eve))[0], 404);
  await ayse('DELETE', '/api/users/can/follower');
  assert.equal((await sees(can))[0], 404);
  // Etiketlenen kişi takipçi olmasa da damgayı görür.
  await ayse('PUT', '/api/users/eve/follow'); await ayse('PATCH', `/api/posts/${post.id}`, { people: ['eve'] });
  assert.equal((await sees(eve))[0], 200);
  await can('PUT', '/api/users/ayse/follow');
  await ayse('PATCH', '/api/me', { private: false });
  assert.deepEqual([(await can('GET', '/api/users/ayse')).body.following, (await ayse('GET', '/api/requests')).body.length], [true, 0]);
});

test('sonra paylaş: o zamana kadar yalnızca sahibi görür, etiketlenene o zaman haber gider', async (t) => {
  const client = await start(t); const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  await can('PUT', '/api/users/ayse/follow');
  const { body: post } = await ayse('POST', '/api/posts', { ...base, delay: 180, note: 'selam @can', people: ['can'] });
  assert.ok(post.waitsUntil > Date.now() + 170 * 6e4);
  assert.equal((await can('GET', `/api/posts/${post.id}`)).status, 404);
  assert.deepEqual([(await can('GET', '/api/posts')).body.posts, (await can('GET', '/api/week')).body, (await can('GET', '/api/places')).body, await notes(can)], [[], [], [], []]);
  const u = (await can('GET', '/api/users/ayse')).body;
  assert.deepEqual([u.stats.posts, u.places, u.provinces, u.badges[0].earned], [0, [], [], false]);
  assert.equal((await ayse('GET', '/api/users/ayse')).body.stats.posts, 1);
  assert.equal((await ayse('POST', `/api/posts/${post.id}/share`)).status, 409);
  await ayse('POST', '/api/posts', { ...base, placeKey: 'area' });
  start.server.release(Date.now() + 179 * 6e4);
  assert.equal((await can('GET', '/api/posts')).body.posts.length, 1);
  start.server.release(Date.now() + 181 * 6e4);
  assert.deepEqual((await can('GET', '/api/posts')).body.posts.map((p) => [p.id, p.waitsUntil]).at(0), [post.id, null]); // yayınlanınca en üste gelir
  assert.deepEqual((await notes(can)).map((n) => n.kind), ['with']);
  const { body: next } = await ayse('POST', '/api/posts', { ...base, delay: 60 });
  assert.equal((await ayse('PATCH', `/api/posts/${next.id}`, { now: true })).body.waitsUntil, null);
  assert.equal((await can('GET', `/api/posts/${next.id}`)).status, 200);
  assert.equal((await ayse('POST', '/api/posts', { ...base, delay: 7 })).status, 400);
});

test('saati gizle: hiçbir yanıtta gerçek saat yok', async (t) => {
  const client = await start(t); const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  const takenAt = Date.now() - 3600e3 * 26 + 4321;
  const { body: post } = await ayse('POST', '/api/posts', { ...base, takenAt, hideTime: true });
  assert.equal(post.hideTime, true);
  assert.match(new Intl.DateTimeFormat('tr', { timeZone: base.tz, timeStyle: 'short' }).format(post.takenAt), /^12:00$/);
  const { url } = (await ayse('POST', `/api/posts/${post.id}/share`)).body;
  for (const u of [`/api/posts/${post.id}`, '/api/posts', '/api/week', '/api/users/ayse', '/api/users/ayse/places', `/api/places/${post.place.id}`, `/api/share/${url.slice(3)}`]) {
    assert.ok(!JSON.stringify((await can('GET', u)).body).includes(String(takenAt)), u);
  }
});

test('bağlantısız çekilen damga sonradan gider, iki kez gönderilse de bir kez basılır', async (t) => {
  const c = await signup(await start(t), 'ayse'); const takenAt = Date.now() - 2 * 864e5;
  const late = { ...base, takenAt, placeKey: 'auto', client: 'telefon-123456' };
  const { body: a } = await c('POST', '/api/posts', late); const { body: b } = await c('POST', '/api/posts', late);
  assert.deepEqual([a.takenAt, a.place.name, a.id === b.id, (await c('GET', '/api/posts')).body.posts.length], [takenAt, 'Kız Kulesi', true, 1]);
  assert.equal(fs.readdirSync(path.join(start.dataDir, 'photos')).length, 1);
});

test('çoklu fotoğraf: en fazla dört, paylaşılır, silinince hepsi gider', async (t) => {
  const client = await start(t); const c = await signup(client, 'ayse'); const files = () => fs.readdirSync(path.join(start.dataDir, 'photos')).length;
  const { body: post } = await c('POST', '/api/posts', { ...base, more: [{ photo: PHOTO, thumb: small }, { photo: PHOTO }] });
  assert.deepEqual([post.photos.length, post.photos[0] === post.photo, files()], [3, true, 4]);
  const { url } = (await c('POST', `/api/posts/${post.id}/share`)).body;
  const { photos } = (await client()('GET', `/api/share/${url.slice(3)}`)).body;
  assert.deepEqual(await Promise.all([...photos, `${url}.7.jpg`].map(async (p) => (await raw(p)).status)), [200, 200, 200, 404]);
  assert.equal((await c('POST', '/api/posts', { ...base, more: [1, 2, 3, 4] })).status, 400);
  assert.equal((await c('POST', '/api/posts', { ...base, more: [{ photo: PHOTO }, { photo: 'x' }] })).status, 400);
  assert.equal(files(), 4); // yarım kalan paylaşımın dosyaları silinir
  await c('DELETE', `/api/posts/${post.id}`); assert.equal(files(), 0);
});

test('bir e-postaya bir hesap; giriş yalnızca kullanıcı adıyla, eski ad da olur', async (t) => {
  const mails = []; const client = await start(t, { publicUrl: 'https://damga.test', mailer: async (m) => { mails.push(m); } });
  const ayse = await signup(client, 'ayse'); const again = { username: 'baska', password: 'gizli-sifre', email: 'AYSE@ornek.test', terms: true };
  assert.equal((await client()('POST', '/api/register', again)).status, 409);
  const can = await signup(client, 'can');
  assert.equal((await can('PATCH', '/api/me', { email: 'ayse@ornek.test', password: 'gizli-sifre' })).status, 409);
  assert.equal((await client()('POST', '/api/login', { username: 'ayse@ornek.test', password: 'gizli-sifre' })).status, 401);
  assert.equal((await client()('POST', '/api/login', { username: 'ayse', password: 'yanlis-sifre' })).status, 401);
  await ayse('POST', '/api/me/username', { username: 'ayse.yeni' });
  assert.equal((await client()('POST', '/api/login', { username: 'ayse', password: 'gizli-sifre' })).status, 200);
  assert.equal((await can('GET', '/api/users/ayse')).body.username, 'ayse.yeni'); // eski bağlantı yeni ada gider
  await can('POST', `/api/posts/${(await can('POST', '/api/posts', { ...base, note: 'selam @ayse' })).body.id}/comments`, { body: 'x' });
  assert.equal((await notes(ayse))[0].kind, 'mention');
  // Doğrulanmamış hesap adresi sonsuza dek tutamaz.
  sql("UPDATE users SET email_at = 1 WHERE username = 'ayse.yeni'");
  assert.equal((await client()('POST', '/api/register', again)).status, 200);
  assert.equal((await ayse('GET', '/api/me')).body.email, null);
  assert.equal((await ayse('POST', '/api/posts', base)).status, 403);
});

test('kullanılan oturum uzar', async (t) => {
  const c = await signup(await start(t), 'ayse');
  const left = () => { const db = open(); try { return Math.round((db.prepare('SELECT expires_at AS t FROM sessions').get().t - Date.now()) / 864e5); } finally { db.close(); } };
  sql('UPDATE sessions SET expires_at = expires_at - 50 * 86400000'); assert.equal(left(), 10);
  assert.match((await raw('/api/me', { cookie: c.cookie() })).headers.get('set-cookie'), /Max-Age=5184000/);
  assert.equal(left(), 60);
  assert.equal((await raw('/api/me', { cookie: c.cookie() })).headers.get('set-cookie'), null);
});

test('şikâyet: yöneticiye haber, üç kişide gizlenme, temize çıkarma, sonuç bildirimi', async (t) => {
  const client = await start(t); const names = ['ayse', 'sef', 'bir', 'iki', 'ucu', 'dort']; const p = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await signup(client, n)])));
  sql("UPDATE users SET admin = 1 WHERE username = 'sef'");
  const { body: post } = await p.ayse('POST', '/api/posts', base); const say = (n) => p[n]('POST', '/api/reports', { kind: 'post', id: post.id, reason: 'spam' });
  for (const n of ['bir', 'iki', 'ucu']) await say(n);
  assert.equal((await p.dort('GET', `/api/posts/${post.id}`)).status, 200); // yeni hesaplarla gizletilemez
  assert.deepEqual((await notes(p.sef)).map((n) => n.title), ['Yeni şikâyet']);
  older(); await say('dort');
  assert.deepEqual([(await p.dort('GET', `/api/posts/${post.id}`)).status, (await p.ayse('GET', `/api/posts/${post.id}`)).body.held, (await p.sef('GET', `/api/posts/${post.id}`)).status], [404, true, 200]);
  assert.equal((await notes(p.ayse))[0].title, 'Damgan incelemeye alındı');
  const [r] = (await p.sef('GET', '/api/reports')).body; assert.deepEqual([r.count, r.hidden, r.thumb], [4, true, post.thumb]);
  await p.sef('POST', `/api/reports/${r.id}`, { action: 'kapat' });
  assert.equal((await p.dort('GET', `/api/posts/${post.id}`)).status, 200);
  assert.equal((await notes(p.bir))[0].title, 'Şikâyetin sonuçlandı');
  for (const n of ['bir', 'iki', 'ucu', 'dort']) await say(n);
  assert.equal((await p.dort('GET', `/api/posts/${post.id}`)).status, 200); // incelenmiş içerik yeniden kendiliğinden gizlenmez
});

test('uyarı, askıya alma ve silinen kişinin e-postası', async (t) => {
  const client = await start(t); const [ayse, sef, can] = [await signup(client, 'ayse'), await signup(client, 'sef'), await signup(client, 'can')];
  sql("UPDATE users SET admin = 1 WHERE username = 'sef'");
  const act = async (kind, id, action) => { await can('POST', '/api/reports', { kind, id, reason: 'taciz' }); const [r] = (await sef('GET', '/api/reports')).body; return (await sef('POST', `/api/reports/${r.id}`, { action })).status; };
  assert.equal(await act('user', 'ayse', 'uyar'), 200);
  assert.equal((await notes(ayse))[0].title, 'Uyarı aldın');
  const { body: post } = await ayse('POST', '/api/posts', base);
  assert.equal(await act('post', post.id, 'aski'), 200);
  assert.equal((await ayse('GET', `/api/posts/${post.id}`)).status, 404);
  assert.match((await ayse('POST', '/api/posts', base)).body.error, /askıda/);
  assert.ok((await ayse('GET', '/api/me')).body.suspendedUntil > Date.now() + 6 * 864e5);
  assert.equal((await ayse('POST', '/api/notifications/seen')).status, 200);
  assert.equal((await ayse('PUT', '/api/users/can/block')).status, 200);
  assert.equal((await ayse('PUT', '/api/users/sef/follow')).status, 403);
  await ayse('DELETE', '/api/users/can/block');
  assert.equal(await act('user', 'ayse', 'sil'), 200);
  assert.equal((await client()('POST', '/api/register', { username: 'ayse2', password: 'gizli-sifre', email: 'ayse+2@ornek.test', terms: true })).status, 403);
  assert.equal(await act('user', 'sef', 'aski'), 403);
});

test('sessize alma, beğenenler ve bildirim tercihleri', async (t) => {
  const sent = []; const client = await start(t, { pusher: { publicKey: 'x', send: async (d, m) => { sent.push(m.title); return true; } } });
  const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  await ayse('PUT', '/api/push', { endpoint: 'https://fcm.googleapis.com/x', keys: { p256dh: Buffer.concat([Buffer.from([4]), Buffer.alloc(64)]).toString('base64url'), auth: Buffer.alloc(16).toString('base64url') } });
  const { body: mine } = await ayse('POST', '/api/posts', base); const { body: his } = await can('POST', '/api/posts', base);
  assert.deepEqual((await ayse('PATCH', '/api/me', { quiet: ['begeni', 'uydurma'] })).body.quiet, ['begeni']);
  await can('PUT', `/api/posts/${mine.id}/like`); await can('POST', `/api/posts/${mine.id}/comments`, { body: 'Güzel' });
  assert.deepEqual(sent, ['can yorum yaptı']);
  assert.deepEqual((await ayse('GET', `/api/posts/${mine.id}/likes`)).body.map((u) => [u.username, u.following]), [['can', false]]);
  await ayse('PUT', '/api/users/can/mute');
  assert.deepEqual([(await ayse('GET', '/api/posts')).body.posts.map((p) => p.id), (await ayse('GET', '/api/week')).body.length, (await ayse('GET', '/api/posts?user=can')).body.posts.map((p) => p.id)], [[mine.id], 1, [his.id]]);
  assert.deepEqual([(await ayse('GET', '/api/users/can')).body.muted, (await ayse('GET', '/api/me/muted')).body.length], [true, 1]);
  await ayse('DELETE', '/api/users/can/mute'); assert.equal((await ayse('GET', '/api/posts')).body.posts.length, 2);
});

test('mekan yorumları yalnızca gidenlerden; puan ortalaması ve en iyi zaman', async (t) => {
  const client = await start(t); const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  const { id } = (await ayse('POST', '/api/posts', base)).body.place; const tip = { stars: 5, best: 'gunbatimi', body: 'Erken git' };
  assert.equal((await can('PUT', `/api/places/${id}/tip`, tip)).status, 403);
  await can('POST', '/api/posts', base);
  assert.equal((await ayse('PUT', `/api/places/${id}/tip`, { ...tip, stars: 6 })).status, 400);
  await ayse('PUT', `/api/places/${id}/tip`, tip); await can('PUT', `/api/places/${id}/tip`, { stars: 1, body: '' }); await can('PUT', `/api/places/${id}/tip`, { stars: 2, body: 'Kalabalık' });
  assert.deepEqual((await ayse('GET', `/api/places/${id}`)).body.rating, { stars: 3.5, count: 2, best: 'gunbatimi' });
  const list = (await ayse('GET', `/api/places/${id}/tips`)).body; assert.deepEqual(list.map((x) => [x.user.username, x.mine]), [['can', false], ['ayse', true]]);
  assert.equal((await can('POST', '/api/reports', { kind: 'tip', id: list[1].id, reason: 'spam' })).status, 200);
  await ayse('DELETE', `/api/places/${id}/tip`); assert.equal((await ayse('GET', `/api/places/${id}/tips`)).body.length, 1);
});

test('yurt dışı: tanınır, il sayılmaz, ülke sayılır; harita verisi', async (t) => {
  const c = await signup(await start(t), 'ayse');
  const { body: p } = await c('POST', '/api/posts', { ...base, lat: 48.8584, lng: 2.2945, placeKey: 'auto' });
  assert.deepEqual([p.place.name, p.place.country, p.place.city, p.earned.map((b) => b.id).filter((b) => !['gece', 'gun'].includes(b))], ['Eyfel Kulesi', 'FR', 'Paris', ['ilk', 'pasaport']]);
  const u = (await c('GET', '/api/users/ayse')).body;
  assert.deepEqual([u.provinces, u.countries, u.stats.cities, u.stats.countries], [[], ['FR'], 0, 1]);
  assert.equal((await c('GET', `/api/places?q=${encodeURIComponent('fransa louvre')}`)).body[0].name, 'Louvre Müzesi');
  const atlas = (await c('GET', '/api/atlas')).body; assert.ok(atlas.length > 4500 && atlas.every((x) => x.length === 8 && x[5] && x[6]));
  assert.deepEqual((await c('GET', '/api/map')).body.been, [atlas.find((x) => x[1] === 'Eyfel Kulesi')[0]]);
});

test('aynı yere üst üste damga sınırlı; pasaport ve yorumlar sayfalanır', async (t) => {
  const c = await signup(await start(t), 'ayse');
  for (let i = 0; i < 5; i++) assert.equal((await c('POST', '/api/posts', base)).status, 200);
  assert.equal((await c('POST', '/api/posts', base)).status, 429);
  const db = open(); const { id } = db.prepare('SELECT MIN(id) AS id FROM posts').get();
  for (let i = 0; i < 70; i++) { const r = db.prepare("INSERT INTO places (key, name, city, kind) VALUES (?, ?, 'Van', 'custom')").run(`custom:${i}`, `Yer ${i}`); db.prepare("INSERT INTO posts (user_id, place_id, photo, note, taken_at, tz, hour) VALUES (1, ?, 'x.jpg', '', ?, 'UTC', 5)").run(r.lastInsertRowid, i + 1); }
  for (let i = 0; i < 205; i++) db.prepare("INSERT INTO comments (post_id, user_id, body, created_at) VALUES (?, 1, 'x', 1)").run(id);
  db.close();
  const u = (await c('GET', '/api/users/ayse')).body; const rest = (await c('GET', '/api/users/ayse/places?from=60')).body;
  assert.deepEqual([u.places.length, u.more, rest.places.length, rest.more], [60, true, 11, false]);
  assert.equal((await c('GET', '/api/users/ayse/places?city=Van&from=60')).body.places.length, 10);
  const first = (await c('GET', `/api/posts/${id}/comments`)).body;
  assert.deepEqual([first.length, (await c('GET', `/api/posts/${id}/comments?after=${first.at(-1).id}`)).body.length], [200, 5]);
});

test('internetsiz açılış için saklanan dosyalar eksiksiz', () => {
  const dir = path.join(import.meta.dirname, '../public'); const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  const shell = read('sw.js').match(/SHELL = \[([^\]]+)\]/)[1].match(/'[^']+'/g).map((s) => s.slice(1, -1));
  const needed = new Set(); const queue = [...read('index.html').matchAll(/(?:src|href)="(\/[^"]+\.\w+)"/g)].map((m) => m[1]);
  while (queue.length) {
    const f = queue.pop(); if (needed.has(f)) continue; needed.add(f);
    if (/\.js$/.test(f)) queue.push(...[...read(f).matchAll(/from '\.(\/[\w-]+\.js)'/g)].map((m) => m[1]));
    if (/\.css$/.test(f)) queue.push(...[...read(f).matchAll(/url\(["']?\/?([\w-]+\.\w+)["']?\)/g)].map((m) => `/${m[1]}`));
  }
  assert.deepEqual([...needed].filter((f) => !shell.includes(f)), []);
  for (const f of shell.filter((x) => x !== '/')) assert.ok(fs.existsSync(path.join(dir, f)), f);
});

const sqlGet = (text) => { const db = open(); try { return db.prepare(text).get(); } finally { db.close(); } };
const cli = (...args) => execFileSync(process.execPath, [path.join(import.meta.dirname, '../moderate.js'), ...args], { env: { ...process.env, DATA_DIR: start.dataDir }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
/** Resmi hesabı komutla açar, şifresini değiştirir, e-postasını bağlar. */
const official = async (client) => {
  const temp = cli('resmi').match(/şifre\s*: (\S+)/)[1]; const c = client();
  assert.deepEqual((await c('POST', '/api/login', { username: 'damga', password: temp })).body.setup, ['sifre', 'eposta']);
  assert.equal((await c('GET', '/api/admin')).status, 403);
  assert.equal((await c('GET', '/api/reports')).status, 403);
  assert.equal((await c('POST', '/api/me/password', { password: temp, next: 'yeni-gizli-sifre' })).status, 200);
  assert.deepEqual((await c('PATCH', '/api/me', { email: 'resmi@ornek.test', password: 'yeni-gizli-sifre' })).body.setup, []);
  return c;
};

test('e-postasız hesap açılır, paylaşmadan önce bağlanır', async (t) => {
  const client = await start(t); const c = client();
  const r = await c('POST', '/api/register', { username: 'ayse', password: 'gizli-sifre', terms: true });
  assert.deepEqual([r.status, r.body.needsEmail, r.body.email], [200, true, null]);
  assert.match((await c('POST', '/api/posts', base)).body.error, /e-posta bağla/);
  assert.equal((await c('PATCH', '/api/me', { email: 'ayse@ornek.test', password: 'yanlis-sifre' })).status, 403);
  assert.equal((await c('PATCH', '/api/me', { email: 'ayse@ornek.test', password: 'gizli-sifre' })).body.needsEmail, false);
  assert.equal((await c('POST', '/api/posts', base)).status, 200);
  for (const username of ['damga', 'damga_resmi', 'admin1', 'destek.']) assert.equal((await client()('POST', '/api/register', { username, password: 'gizli-sifre', terms: true })).status, 409, username);
  assert.equal((await c('POST', '/api/me/username', { username: 'yonetim' })).status, 409);
});

test('resmi hesap: geçici şifre, onay işareti, korunan ad', async (t) => {
  const client = await start(t); const damga = await official(client); const ayse = await signup(client, 'ayse');
  assert.throws(() => cli('resmi'));
  assert.equal((await ayse('GET', '/api/users/damga')).body.official, true);
  assert.equal((await ayse('GET', '/api/suggestions')).body[0].username, 'damga');
  assert.equal((await damga('GET', '/api/users/ayse')).body.official, undefined);
  assert.equal((await damga('POST', '/api/me/username', { username: 'baska' })).status, 403);
  assert.equal((await damga('DELETE', '/api/me', { password: 'yeni-gizli-sifre' })).status, 403);
  assert.equal(sqlGet("SELECT temp_password AS n FROM users WHERE username = 'damga'").n, 0);
});

test('yönetim paneli: üyeler, işlemler, kayıt', async (t) => {
  const client = await start(t); const damga = await official(client); const pw = { password: 'yeni-gizli-sifre' };
  const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  const postless = client(); await postless('POST', '/api/register', { username: 'postasiz', password: 'gizli-sifre', terms: true });
  const act = (name, body, who = damga) => who('POST', `/api/admin/users/${name}`, body);
  for (const [m, u] of [['GET', ''], ['GET', '/users'], ['GET', '/users/can'], ['POST', '/users/can'], ['GET', '/posts'], ['DELETE', '/posts/1'], ['POST', '/announce'], ['GET', '/log']]) {
    assert.equal((await ayse(m, `/api/admin${u}`, { action: 'uyar' })).status, 404, m + u);
    assert.equal((await client()(m, `/api/admin${u}`)).status, 401, m + u);
  }
  const { id } = (await can('POST', '/api/posts', base)).body;
  const home = (await damga('GET', '/api/admin')).body;
  assert.deepEqual([home.users.total, home.users.today, home.posts.total, home.noEmail, home.active, home.days.users.at(-1), home.days.posts.length], [4, 4, 1, 1, 4, 4, 14]);
  const names = async (q) => (await damga('GET', `/api/admin/users?${q}`)).body.users.map((u) => u.username);
  assert.deepEqual(await names(''), ['postasiz', 'can', 'ayse', 'damga']);
  assert.deepEqual(await names('filter=postasiz'), ['postasiz']);
  assert.deepEqual(await names('q=AYS'), ['ayse']);
  assert.deepEqual(await names('q=ayse@ornek.test'), ['ayse']);
  assert.deepEqual(await names('q=e@ornek'), []); // adresin parçasıyla arama yok
  assert.equal((await damga('GET', '/api/admin/users?filter=constructor')).status, 400);
  assert.equal((await damga('GET', '/api/admin/users/ayse')).body.email, 'a***@ornek.test');

  assert.equal((await act('can', { action: 'aski', days: 5 })).status, 400);
  assert.equal((await act('can', { action: 'toString' })).status, 400);
  assert.equal((await act('damga', { action: 'uyar' })).status, 400);
  assert.equal((await act('can', { action: 'aski', days: 1, reason: 'Spam' })).status, 200);
  assert.equal((await can('POST', '/api/posts', base)).status, 403);
  assert.match((await notes(can)).find((n) => n.kind === 'notice').body, /Spam/);
  assert.deepEqual(await names('filter=askida'), ['can']);
  await act('can', { action: 'aski-kaldir' });
  assert.equal((await can('POST', '/api/posts', base)).status, 200);

  // Yönetici yapmak ve hesap silmek şifre ister; yöneticiyi yalnızca resmi hesap belirler.
  assert.equal((await act('ayse', { action: 'yonetici', password: 'yanlis-sifre' })).status, 403);
  assert.equal((await act('ayse', { action: 'yonetici', ...pw })).status, 200);
  assert.equal((await act('can', { action: 'yonetici', password: 'gizli-sifre' }, ayse)).status, 403);
  assert.equal((await act('damga', { action: 'sil', password: 'gizli-sifre' }, ayse)).status, 403);
  assert.equal((await ayse('POST', '/api/admin/announce', { title: 'Merhaba', body: 'Selam', password: 'gizli-sifre' })).status, 403);
  assert.equal((await ayse('GET', '/api/admin/posts')).body.posts.length, 2);
  assert.equal((await ayse('DELETE', `/api/admin/posts/${id}`, { reason: 'Bulanık' })).status, 200);
  assert.equal((await ayse('DELETE', `/api/admin/posts/${id}`)).status, 404);
  await can('PATCH', '/api/me', { private: true });
  assert.equal((await ayse('GET', '/api/admin/posts')).body.posts.length, 0); // gizli hesabın damgaları

  assert.equal((await damga('POST', '/api/admin/announce', { title: 'Yeni sürüm', body: 'Harita yenilendi.', ...pw })).body.sent, 3);
  assert.ok((await notes(postless)).some((n) => n.title === 'Yeni sürüm'));

  assert.equal((await act('can', { action: 'sil' })).status, 403);
  assert.equal((await act('can', { action: 'sil', ...pw })).status, 200);
  assert.equal((await can('GET', '/api/me')).status, 401);
  assert.equal(fs.readdirSync(path.join(start.dataDir, 'photos')).length, 0);
  const back = client(); await back('POST', '/api/register', { username: 'can2', password: 'gizli-sifre', terms: true });
  assert.notEqual((await back('PATCH', '/api/me', { email: 'can@ornek.test', password: 'gizli-sifre' })).status, 200); // yasaklı adres sonradan da bağlanamaz
  assert.equal((await act('ayse', { action: 'yonetici-kaldir', ...pw })).status, 200);
  assert.equal((await ayse('GET', '/api/admin')).status, 404);
  assert.deepEqual((await damga('GET', '/api/admin/log')).body.rows.map((r) => `${r.admin} ${r.action} ${r.target}`.trim()), ['damga Yöneticiliği kaldırdı @ayse', 'damga Hesabı sildi @can', 'damga Duyuru gönderdi',
    'ayse Damga sildi @can', 'damga Yönetici yaptı @ayse', 'damga Askıyı kaldırdı @can', 'damga Askıya aldı @can']);
});

test('yorum düzenlenir; şikâyet edilmişse ilk hâli incelemede görünür', async (t) => {
  const client = await start(t); const [ayse, can, sef] = [await signup(client, 'ayse'), await signup(client, 'can'), await signup(client, 'sef')];
  const db = new DatabaseSync(path.join(start.dataDir, 'damga.db')); db.exec("UPDATE users SET admin = 1 WHERE username = 'sef'"); db.close();
  const { body: post } = await ayse('POST', '/api/posts', base);
  const { body: { id } } = await can('POST', `/api/posts/${post.id}/comments`, { body: 'Kötü söz' });
  assert.equal((await ayse('PATCH', `/api/comments/${id}`, { body: 'Benim değil' })).status, 404);
  assert.equal((await can('PATCH', `/api/comments/${id}`, { body: '  ' })).status, 400);
  assert.equal((await ayse('POST', '/api/reports', { kind: 'comment', id, reason: 'diger', note: 'x'.repeat(301) })).status, 400);
  assert.equal((await ayse('POST', '/api/reports', { kind: 'comment', id, reason: 'diger', note: ' Hep aynısını yazıyor ' })).status, 200);
  assert.equal((await can('PATCH', `/api/comments/${id}`, { body: 'Güzel @sef' })).status, 200);
  assert.equal((await can('PATCH', `/api/comments/${id}`, { body: 'Çok güzel @sef' })).status, 200);
  const [c] = (await ayse('GET', `/api/posts/${post.id}/comments`)).body; assert.deepEqual([c.body, c.edited], ['Çok güzel @sef', true]);
  const [r] = (await sef('GET', '/api/reports')).body; assert.deepEqual([r.text, r.before, r.notes], ['Çok güzel @sef', 'Kötü söz', ['Hep aynısını yazıyor']]);
  assert.equal(JSON.stringify((await sef('GET', '/api/notifications')).body).split('"kind":"mention"').length, 2); // ikinci düzenleme yeniden haber vermez
  await sef('POST', `/api/reports/${r.id}`, { action: 'kapat' });
  await ayse('POST', '/api/reports', { kind: 'comment', id, reason: 'spam' });
  const [again] = (await sef('GET', '/api/reports')).body; assert.deepEqual([again.before, again.notes], [null, []]);
});

test('sorun bildirimi yöneticiye düşer, yanıt kişiye gider', async (t) => {
  const client = await start(t); const [can, sef] = [await signup(client, 'can'), await signup(client, 'sef')];
  const db = new DatabaseSync(path.join(start.dataDir, 'damga.db')); db.exec("UPDATE users SET admin = 1 WHERE username = 'sef'"); db.close();
  assert.equal((await can('POST', '/api/problems', { body: 'x' })).status, 400);
  assert.equal((await can('POST', '/api/problems', { body: 'Kamera açılmıyor', device: 'Deneme' })).status, 200);
  assert.equal((await can('GET', '/api/admin/problems')).status, 404);
  const [p] = (await sef('GET', '/api/admin/problems')).body; assert.deepEqual([p.body, p.device, p.user.username], ['Kamera açılmıyor', 'Deneme', 'can']);
  assert.equal((await sef('GET', '/api/admin')).body.problems, 1);
  assert.equal((await can('POST', `/api/admin/problems/${p.id}`, {})).status, 404);
  assert.equal((await sef('POST', `/api/admin/problems/${p.id}`, { reply: 'Düzelttik.' })).status, 200);
  assert.equal((await sef('POST', `/api/admin/problems/${p.id}`, {})).status, 404);
  assert.match(JSON.stringify((await can('GET', '/api/notifications')).body), /Düzelttik\./);
  for (let i = 0; i < 4; i++) await can('POST', '/api/problems', { body: 'Yine aynı sorun' });
  assert.equal((await can('POST', '/api/problems', { body: 'Yine aynı sorun' })).status, 429);
});

test('takipçi listesinde ad aranır', async (t) => {
  const client = await start(t); const [ayse, can, ece] = [await signup(client, 'ayse'), await signup(client, 'can'), await signup(client, 'ece')];
  await can('PUT', '/api/users/ayse/follow'); await ece('PUT', '/api/users/ayse/follow');
  assert.deepEqual((await ayse('GET', '/api/users/ayse/followers?q=EC')).body.map((u) => u.username), ['ece']);
  assert.equal((await ayse('GET', '/api/users/ayse/followers')).body.length, 2);
});

test('yanlış yer ilk gün içinde düzeltilir, konum saklanmaz', async (t) => {
  const client = await start(t); const [ayse, can] = [await signup(client, 'ayse'), await signup(client, 'can')];
  const { body: post } = await ayse('POST', '/api/posts', base); assert.equal(post.fixable, true);
  assert.equal((await can('GET', `/api/posts/${post.id}`)).body.fixable, undefined);
  assert.equal((await can('GET', `/api/posts/${post.id}/place`)).status, 404);
  assert.equal((await can('PUT', `/api/posts/${post.id}/place`, { placeKey: 'area' })).status, 404);
  const { body: found } = await ayse('GET', `/api/posts/${post.id}/place`);
  assert.equal(found.current, 'landmark:kiz-kulesi'); assert.ok(found.candidates.length > 1);
  const other = found.candidates.find((c) => c.key !== found.current);
  assert.equal((await ayse('PUT', `/api/posts/${post.id}/place`, { placeKey: 'landmark:goreme' })).status, 422);
  await ayse('PUT', '/api/wishes', { key: other.key });
  const { body: fixed } = await ayse('PUT', `/api/posts/${post.id}/place`, { placeKey: other.key });
  assert.deepEqual([fixed.place.name, fixed.edited], [other.name, true]);
  assert.equal((await ayse('GET', '/api/wishes')).body.length, 0);
  assert.equal((await ayse('PUT', `/api/posts/${post.id}/place`, { placeKey: 'custom', placeName: 'Çay bahçesi' })).body.place.name, 'Çay bahçesi');
  const db = new DatabaseSync(path.join(start.dataDir, 'damga.db'));
  assert.ok(JSON.parse(db.prepare('SELECT found FROM place_options').get().found).candidates.every((c) => c.distance === null && c.lat === undefined));
  start.server.release(Date.now() + 25 * 36e5);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM place_options').get().n, 0); db.close();
  assert.equal((await ayse('PUT', `/api/posts/${post.id}/place`, { placeKey: 'landmark:kiz-kulesi' })).status, 404);
});

test('damga yalnızca görebilen tanıdığa, bir kez gönderilir', async (t) => {
  const client = await start(t); const [ayse, can, ece, ali] = [await signup(client, 'ayse'), await signup(client, 'can'), await signup(client, 'ece'), await signup(client, 'ali')];
  const { body: post } = await ayse('POST', '/api/posts', base);
  await can('PUT', '/api/users/ece/follow'); await ali('PUT', '/api/users/can/follow');
  const list = async () => (await can('GET', `/api/posts/${post.id}/send`)).body.map((u) => [u.username, u.sent]);
  assert.deepEqual(await list(), [['ece', false], ['ali', false]]);
  const send = async (to) => (await can('PUT', `/api/posts/${post.id}/send`, { to })).status;
  assert.equal(await send('ece'), 200); assert.equal(await send('ece'), 200); assert.equal(await send('ayse'), 404); assert.equal(await send('yok'), 404);
  assert.deepEqual(await list(), [['ece', true], ['ali', false]]);
  const got = async () => (await ece('GET', '/api/notifications')).body.filter((n) => n.kind === 'send');
  const [n, ...more] = await got(); assert.equal(more.length, 0); assert.deepEqual([n.user.username, n.place, n.postId], ['can', 'Kız Kulesi', post.id]);
  // Hesap gizlenince ne yeni biri seçilebilir ne de eski bildirim görünür.
  await can('PUT', '/api/users/ayse/follow'); await ayse('PATCH', '/api/me', { private: true });
  assert.deepEqual(await list(), []); assert.equal(await send('ali'), 404); assert.deepEqual(await got(), []);
  assert.equal((await ece('GET', '/api/notifications/count')).body.count, 1); // yalnızca takip bildirimi
  const { body: later } = await can('POST', '/api/posts', { ...base, delay: 60 });
  assert.equal((await can('GET', `/api/posts/${later.id}/send`)).status, 409);
});

test('mekan bilgisindeki yanlışlık bildirilir', async (t) => {
  const client = await start(t); const [can, sef] = [await signup(client, 'can'), await signup(client, 'sef')];
  const db = new DatabaseSync(path.join(start.dataDir, 'damga.db')); db.exec("UPDATE users SET admin = 1 WHERE username = 'sef'"); db.close();
  const tell = async (b) => (await can('POST', '/api/problems', { place: 'landmark:kiz-kulesi', ...b })).status;
  assert.equal(await tell({ issue: 'baska' }), 400); assert.equal(await tell({ issue: 'diger' }), 400); assert.equal(await tell({ issue: 'ad', place: 'landmark:yok' }), 404);
  assert.equal(await tell({ issue: 'konum', body: 'Biraz güneyde' }), 200);
  const [p] = (await sef('GET', '/api/admin/problems')).body;
  assert.deepEqual([p.body, p.place], ['Haritadaki yeri yanlış. Biraz güneyde', { id: 'landmark:kiz-kulesi', name: 'Kız Kulesi' }]);
});

test('profildeki damgalar yıla göre süzülür', async (t) => {
  const client = await start(t); const ayse = await signup(client, 'ayse');
  const ids = []; for (let i = 0; i < 2; i++) ids.push((await ayse('POST', '/api/posts', base)).body.id);
  // UTC'de 2024 biterken İstanbul'da 2025 başlamıştır.
  const db = new DatabaseSync(path.join(start.dataDir, 'damga.db')); db.prepare('UPDATE posts SET taken_at = ? WHERE id = ?').run(Date.UTC(2024, 11, 31, 22), ids[0]); db.close();
  const year = new Date().getFullYear();
  assert.deepEqual((await ayse('GET', '/api/users/ayse')).body.years, [year, 2025]);
  assert.deepEqual((await ayse('GET', '/api/posts?user=ayse&year=2025')).body.posts.map((p) => p.id), [ids[0]]);
  assert.equal((await ayse('GET', '/api/posts?user=ayse&year=2024')).body.posts.length, 0);
});
