// node --test HeroKingdom/web/test
import test from 'node:test';
import assert from 'node:assert/strict';
import { Store, TestBackend, applyTransaction, cleanSettings, compact, levelFromXp, normalizeName } from '../src/core.js';

const memory = () => { const d = {}; return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = v; } }; };
const login = async storage => { const b = new TestBackend(new Store(storage), ['aldric', 'fenn']); await b.login(); return b; };

test('a transaction is atomic, counted once and never overdraws', () => {
  const w = { balances: {}, ledger: [] };
  assert.equal(applyTransaction(w, 'a', 't', [['diamond', 100]]).value, true);
  assert.equal(applyTransaction(w, 'a', 't', [['diamond', 100]]).value, false);
  assert.equal(applyTransaction(w, 'b', 't', [['gold', 5], ['diamond', -60], ['diamond', -60]]).error, 'InsufficientFunds');
  for (const bad of [0, NaN, Infinity, 1.5, '5', 1e15]) assert.equal(applyTransaction(w, 'c', 't', [['gold', bad]]).error, 'InvalidRequest');
  assert.deepEqual(w.balances, { diamond: 100 });
  assert.equal(w.ledger.length, 1);
});

test('the welcome reward is paid once, also after a restart', async () => {
  const storage = memory(), b = await login(storage);
  const paid = (await b.claim('welcome')).value;
  assert.deepEqual([paid.gold, paid.diamond, paid.pending], [1000, 50, 1]);
  paid.inbox[0].claimed = false; // Editing the answer must not change the account.
  assert.equal((await b.claim('welcome')).error, 'AlreadyClaimed');
  const again = await login(storage);
  assert.equal((await again.claim('welcome')).error, 'AlreadyClaimed');
  assert.equal(again.snapshot().gold, 1000);
});

test('other requests are validated', async () => {
  const b = await login(memory());
  assert.equal((await b.selectHero('nerissa')).error, 'HeroNotOwned');
  assert.equal((await b.claim('dev_status')).error, 'NothingToClaim');
  assert.equal((await b.claim('x')).error, 'UnknownMessage');
  assert.equal((await b.rename('ab')).error, 'InvalidName');
  assert.equal((await b.rename(' Işık  Gölge ')).value.name, 'Işık Gölge');
  assert.equal((await new TestBackend(new Store(memory()), ['a']).rename('Kaan')).error, 'NotLoggedIn');
});

test('the game still works when storage is blocked or damaged', async () => {
  const blocked = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  assert.equal((await (await login(blocked)).claim('welcome')).value.gold, 1000);
  assert.equal((await (await login(null)).claim('welcome')).value.gold, 1000);
  assert.ok((await login({ getItem: () => '{broken', setItem() {} })).snapshot().id);
});

test('names, levels, settings and numbers', () => {
  for (const bad of [null, '', 'ab', '<b>x</b>', 'a\nbc', 'x'.repeat(17)]) assert.equal(normalizeName(bad), null);
  assert.deepEqual(levelFromXp(99), { level: 1, xp: 99 });
  assert.deepEqual(levelFromXp(100), { level: 2, xp: 0 });
  assert.equal(levelFromXp(1e12).level, 100);
  const d = { music: 6, sfx: 8, quality: 'Medium', fps: 60, language: 'tr' };
  assert.deepEqual(cleanSettings({ music: 99, sfx: -1, quality: 'x', fps: 144, language: 'en' }, d), { ...d, music: 10, sfx: 0, language: 'en' });
  assert.deepEqual([9999, 999999, 4500000].map(n => compact(n, 'en')), ['9,999', '999.9K', '4.5M']);
});
