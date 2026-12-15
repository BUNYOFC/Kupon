import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { openDb } from '../src/db.js';
import { createApp } from '../src/app.js';
import { normalizePhone, slugify } from '../src/util.js';

function setup() {
  return request(createApp(openDb(':memory:')));
}

async function registerBusiness(api, overrides = {}) {
  const res = await api
    .post('/api/business/register')
    .send({ name: 'Çınar Kahve', email: 'cinar@example.com', password: 'gizli-sifre', ...overrides })
    .expect(201);
  return res.body;
}

async function loginCustomer(api, phone = '0532 111 22 33') {
  const otp = await api.post('/api/customer/otp').send({ phone }).expect(200);
  const res = await api.post('/api/customer/verify').send({ phone, code: otp.body.devCode }).expect(200);
  return res.body;
}

test('normalizePhone and slugify', () => {
  assert.equal(normalizePhone('0532 111 22 33'), '+905321112233');
  assert.equal(normalizePhone('+90 (532) 111-22-33'), '+905321112233');
  assert.equal(normalizePhone('5321112233'), '+905321112233');
  assert.equal(normalizePhone('0212 111 22 33'), null);
  assert.equal(slugify('Çınar Kahve & Şekerleme'), 'cinar-kahve-sekerleme');
});

test('business registration, login and duplicate email', async () => {
  const api = setup();
  const { business, token } = await registerBusiness(api);
  assert.equal(business.slug, 'cinar-kahve');
  assert.ok(token);
  await api.post('/api/business/register')
    .send({ name: 'X', email: 'cinar@example.com', password: 'gizli-sifre' }).expect(409);
  await api.post('/api/business/login').send({ email: 'cinar@example.com', password: 'yanlis' }).expect(401);
  await api.post('/api/business/login').send({ email: 'CINAR@example.com', password: 'gizli-sifre' }).expect(200);
  // Same name gets a unique slug.
  const second = await registerBusiness(api, { email: 'other@example.com' });
  assert.notEqual(second.business.slug, 'cinar-kahve');
});

test('customer OTP login: wrong code, attempts limit, reuse', async () => {
  const api = setup();
  const phone = '05321112233';
  await api.post('/api/customer/otp').send({ phone: '123' }).expect(400);
  const otp = await api.post('/api/customer/otp').send({ phone }).expect(200);
  await api.post('/api/customer/otp').send({ phone }).expect(429);
  const wrong = otp.body.devCode === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) {
    await api.post('/api/customer/verify').send({ phone, code: wrong }).expect(400);
  }
  // Locked after max attempts even with the right code.
  await api.post('/api/customer/verify').send({ phone, code: otp.body.devCode }).expect(400);
});

test('stamp, reward, redeem flow and isolation between businesses', async () => {
  const api = setup();
  const { token: bizToken } = await registerBusiness(api);
  const bearer = { Authorization: `Bearer ${bizToken}` };
  await api.patch('/api/business/me').set(bearer).send({ stampsRequired: 3, rewardText: 'Bedava latte' }).expect(200);

  const { token: custToken, customer } = await loginCustomer(api);
  assert.match(customer.code, /^[A-Z2-9]{8}$/);

  // Customer token cannot be used on business endpoints.
  await api.post('/api/business/stamp').set({ Authorization: `Bearer ${custToken}` })
    .send({ code: customer.code }).expect(401);

  await api.post('/api/business/redeem').set(bearer).send({ code: customer.code }).expect(409);
  await api.post('/api/business/stamp').set(bearer).send({ code: 'NOPE1234' }).expect(404);

  let res = await api.post('/api/business/stamp').set(bearer).send({ code: customer.code.toLowerCase() }).expect(200);
  assert.equal(res.body.card.stamps, 1);
  res = await api.post('/api/business/stamp').set(bearer).send({ code: customer.code, count: 3 }).expect(200);
  assert.equal(res.body.card.stamps, 4);
  assert.equal(res.body.card.rewardsAvailable, 1);

  res = await api.post('/api/business/redeem').set(bearer).send({ code: customer.code }).expect(200);
  assert.deepEqual(
    { stamps: res.body.card.stamps, redeemed: res.body.card.rewardsRedeemed, available: res.body.card.rewardsAvailable },
    { stamps: 1, redeemed: 1, available: 0 },
  );

  const cards = await api.get('/api/customer/cards').set({ Authorization: `Bearer ${custToken}` }).expect(200);
  assert.equal(cards.body.cards.length, 1);
  assert.equal(cards.body.cards[0].business.rewardText, 'Bedava latte');

  // A second café sees an empty card for the same customer.
  const { token: otherToken } = await registerBusiness(api, { name: 'Mavi Fincan', email: 'mavi@example.com' });
  const look = await api.get(`/api/business/customers/${customer.code}`)
    .set({ Authorization: `Bearer ${otherToken}` }).expect(200);
  assert.equal(look.body.card.stamps, 0);
  assert.match(look.body.customer.phone, /\*\*\*/);

  const stats = await api.get('/api/business/stats').set(bearer).expect(200);
  assert.deepEqual(stats.body.stats, { customers: 1, stamps: 4, redeems: 1, stampsToday: 4 });
});

test('rotating the card code invalidates the old one', async () => {
  const api = setup();
  const { token: bizToken } = await registerBusiness(api);
  const { token, customer } = await loginCustomer(api);
  const rotated = await api.post('/api/customer/me/rotate-code').set({ Authorization: `Bearer ${token}` }).expect(200);
  assert.notEqual(rotated.body.customer.code, customer.code);
  await api.post('/api/business/stamp').set({ Authorization: `Bearer ${bizToken}` })
    .send({ code: customer.code }).expect(404);
});
