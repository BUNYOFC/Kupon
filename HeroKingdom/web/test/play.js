// Plays the built page like a person with a phone. Run: cd tools/ui-preview && node ../../web/test/play.js
const path = require('path'), fs = require('fs');
const from = m => require(require.resolve(m, { paths: [path.join(__dirname, '../../tools/ui-preview')] }));
const { chromium, devices } = from('playwright');
const assert = require('assert/strict');
const build = path.join(__dirname, '../../tools/ui-preview/node_modules/three/build');
const out = path.join(__dirname, '../dist');
const phones = { iphone: devices['iPhone 13'], android: devices['Pixel 7'], small: { viewport: { width: 360, height: 560 }, hasTouch: true, isMobile: true }, landscape: devices['iPhone 13 landscape'] };

async function play(browser, name) {
  const context = await browser.newContext({ ...phones[name], deviceScaleFactor: 1, defaultBrowserType: undefined, locale: 'tr-TR' });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push(m.text()); });
  await page.route('https://game.test/', r => r.fulfill({ path: path.join(out, 'index.html'), contentType: 'text/html' }));
  await page.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: path.join(build, path.basename(r.request().url())), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  const load = async () => { await page.goto('https://game.test/'); await page.waitForSelector('#loading', { state: 'detached', timeout: 10000 }).catch(() => { throw new Error(name + ' did not start: ' + errors.join(' | ')); }); };
  const at = n => page.locator(`.game-screen:visible [data-name="${n}"]`).first();
  const text = n => at(n).textContent();
  const tap = n => at(n).tap({ timeout: 5000 });
  const toast = () => page.locator('[data-name="toast-text"]').textContent();
  const shot = n => page.screenshot({ path: path.join(out, `${name}-${n}.png`) });
  const layout = async where => {
    const bad = await page.evaluate(() => {
      const r = e => e.getBoundingClientRect(), seen = e => e.getClientRects().length && e.closest('.game-screen') && !e.closest('.columns,.list');
      const list = [...document.querySelectorAll('.Button,.Label')].filter(seen), bad = [];
      for (const e of list) { const b = r(e); if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) bad.push((e.dataset.name || e.textContent) + ' off screen'); }
      for (const e of document.querySelectorAll('.Button')) { const b = r(e); if (b.height && (b.height < 36 || b.width < 36)) bad.push(e.dataset.name + ' too small ' + Math.round(b.height)); }
      for (const e of document.querySelectorAll('.game-screen .Label')) if (e.getClientRects().length && e.scrollWidth > e.clientWidth + 1) bad.push((e.dataset.name || e.textContent) + ' cut off');
      const blocks = ['.side', '.hero-card', '.nav', '.battle', '.plate', '.switcher', '.hint'].map(s => [s, document.querySelector(s)]).filter(([, e]) => e.getClientRects().length).map(([s, e]) => [s, r(e)]);
      blocks.forEach(([a, x], i) => blocks.slice(i + 1).forEach(([b, y]) => { if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) bad.push(a + ' overlaps ' + b); }));
      const labels = [...document.querySelectorAll('.hero-card .Label,.header .Label,.header .Button')].filter(e => e.getClientRects().length);
      labels.forEach((a, i) => labels.slice(i + 1).forEach(b => { const x = r(a), y = r(b); if (x.left < y.right - 2 && y.left < x.right - 2 && x.top < y.bottom - 5 && y.top < x.bottom - 5) bad.push(a.textContent + ' covers ' + b.textContent); }));
      for (const h of document.querySelectorAll('.header')) if (h.getClientRects().length && r(h.querySelector('.Button')).left > r(h.querySelector('.Label')).left) bad.push('back button is not first');
      return bad;
    });
    assert.deepEqual(bad, [], `${name} ${where}`);
  };

  await load();
  await page.waitForTimeout(400);
  await shot('menu'); await layout('menu');
  assert.equal(await text('gold'), '0');
  await tap('hero-next'); assert.equal(await text('hero-name'), 'Nerissa');
  await tap('hero-next'); await tap('hero-next'); assert.equal(await text('hero-name'), 'Aldric');
  await tap('hero-prev'); assert.equal(await text('hero-name'), 'Fenn');
  for (const f of await page.locator('#main-menu [data-name^="feature-"]').evaluateAll(a => a.map(e => e.dataset.name))) {
    await tap(f); assert.match(await toast(), /Faz \d/, f);
  }
  const box = await at('hero-stage').boundingBox(), x = box.width / 2, y = box.height * 0.3;
  await page.touchscreen.tap(x, y);
  await page.waitForTimeout(350); await shot('attack');
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 120, y + 10, { steps: 6 }); await page.mouse.up();
  await page.waitForTimeout(500); await shot('turned');

  await tap('open-inbox'); await page.waitForTimeout(600); await layout('inbox');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.backdrop')).opacity), '1'); await shot('inbox');
  await tap('claim'); assert.match(await toast(), /eklendi/);
  assert.equal(await at('claim').isVisible(), false);
  await tap('back'); assert.equal(await text('gold'), '1.000'); assert.equal(await text('diamond'), '50');
  assert.equal(await at('inbox-badge').isVisible(), false);

  await tap('open-profile'); await layout('profile'); await shot('profile');
  await page.fill('#name-input', 'ab'); await tap('save-name'); assert.match(await toast(), /3-16/);
  await page.fill('#name-input', 'Işık Gölge'); await tap('save-name'); assert.equal(await text('player-name'), 'Işık Gölge');
  await tap('back'); await tap('open-settings'); await layout('settings'); await shot('settings');
  for (const b of ['quality-Low', 'quality-High', 'fps-30', 'music-down', 'sfx-up', 'language-en']) await tap(b);
  assert.equal(await page.locator('[data-name="music-pips"] .pip--on').count(), 5);
  assert.equal(await page.locator('#settings .header__title').textContent(), 'Settings');
  await tap('open-credits'); await layout('credits'); await tap('back'); await tap('back');
  await layout('English menu');

  await load();
  assert.deepEqual([await text('gold'), await text('player-name'), await text('hero-name'), await text('hero-class')], ['1,000', 'Işık Gölge', 'Fenn', 'Archer']);
  assert.deepEqual(errors, [], name);
  await context.close();
  console.log(name, 'ok');
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const results = await Promise.allSettled(Object.keys(phones).map(n => play(browser, n)));
  await browser.close();
  for (const r of results) if (r.status === 'rejected') { console.log(r.reason.message.slice(0, 900)); process.exitCode = 1; }
})();
