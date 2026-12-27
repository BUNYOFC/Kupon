import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.GEOCODER_URL = ''; // testler dış servise bağlanmaz
const { createApp } = await import('../server.js');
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
  assert.deepEqual(parseGeocode({ osm_type: 'way', osm_id: 5, name: '', address: { road: 'Moda Cd.', town: 'Kadıköy', province: 'İstanbul' } }),
    { key: 'osm:way:5', name: 'Moda Cd.', district: 'Kadıköy', city: 'İstanbul' });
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
  assert.equal((await eve('PATCH', '/api/me', { avatarPost: post.id })).status, 404);
  assert.equal((await client()('GET', post.photo)).status, 401);

  await ayse('PATCH', '/api/me', { avatarPost: post.id });
  assert.equal((await ayse('DELETE', `/api/posts/${post.id}`)).status, 200);
  assert.equal((await ayse('GET', '/api/me')).body.avatar, null);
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
