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
const { nearbyLandmarks, parseGeocode } = await import('../places.js');

const PHOTO = `data:image/jpeg;base64,${Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200)]).toString('base64')}`;
const USKUDAR = { lat: 41.0225, lng: 29.0085, accuracy: 10 }; // kıyı, kuleye ~400 m
const base = { photo: PHOTO, ...USKUDAR, tz: 'Europe/Istanbul', placeKey: 'landmark:kiz-kulesi' };

async function start(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'damga-'));
  const server = createApp({ dataDir });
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
  assert.equal((await c('POST', '/api/register', { username, password: 'gizli-sifre' })).status, 200);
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
  assert.equal((await c('POST', '/api/register', { username: 'a b', password: 'gizli-sifre' })).status, 400);
  assert.equal((await c('POST', '/api/register', { username: 'ayse', password: 'kisa' })).status, 400);
  await signup(client, 'Ayse');
  assert.equal((await c('POST', '/api/register', { username: 'ayse', password: 'gizli-sifre' })).status, 409);
  assert.equal((await c('POST', '/api/login', { username: 'ayse', password: 'yanlis-sifre' })).status, 401);
  assert.equal((await c('POST', '/api/login', { username: 'ayse', password: 'gizli-sifre' })).status, 200);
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
  await can('POST', '/api/register', { username: 'can', password: 'gizli-sifre', invitedBy: 'ayse' });
  const p = (await can('GET', '/api/users/ayse')).body;
  assert.deepEqual([p.following, p.followsMe], [true, true]);
  assert.equal((await ayse('GET', '/api/notifications')).body[0].kind, 'invite');
  assert.equal((await client()('POST', '/api/register', { username: 'eve', password: 'gizli-sifre', invitedBy: 'yok' })).status, 200);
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
