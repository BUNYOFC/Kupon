// Renders the real UXML, USS, text and model files in Chromium. The result is close to Unity but not equal to it:
// Unity has its own layout engine, text rendering and lighting.
const fs = require('fs'), path = require('path');
const { DOMParser } = require('@xmldom/xmldom');
const { chromium } = require('playwright');
const HK = path.join(__dirname, '../../client/Assets/HeroKingdom/Resources/HK');
const OUT = path.join(__dirname, 'out');
const read = f => fs.readFileSync(path.join(HK, f), 'utf8');

const css = read('UI/Theme.uss')
  .replace(/-unity-font-definition:\s*url\("\.\.\/Fonts\/([\w-]+)\.ttf"\)/g, 'font-family: "$1"')
  .replace(/--font-title:\s*url\("\.\.\/Fonts\/([\w-]+)\.ttf"\)/, '--font-title: "$1"')
  .replace(/-unity-font-definition:\s*var/g, 'font-family: var')
  .replace(/-unity-text-align:\s*middle-center/g, 'text-align: center; align-content: center')
  .replace(/-unity-text-align:\s*middle-left/g, 'align-content: center')
  .replace(/-unity-background-image-tint-color/g, '--tint')
  .replace(/background-image:/g, '--image:')
  .replace(/url\("\.\.\//g, `url("http://hk/`)
  .replace(/:root/, ':root, body').replace(/transition-[\w-]+:[^;]+;/g, '');

function html(node, strings) {
  let out = '';
  for (const n of Array.from(node.childNodes)) {
    if (n.nodeType !== 1) continue;
    const a = k => n.getAttribute(k) || '';
    const tag = n.localName;
    if (tag === 'UXML') { out += html(n, strings); continue; }
    let text = a('text');
    if (text.startsWith('@')) { text = strings[text.slice(1)]; if (text === undefined) throw new Error('No text ' + a('text')); }
    const body = text.replace(/\{.*?\}/g, '') + html(n, strings) + (tag === 'TextField' ? '<div class="unity-text-field__input"></div>' : '');
    const image = tag === 'Label' ? '' : '<i class="bg"></i>';
    out += `<div id="${a('name')}" class="ve ${tag} ${a('class')}">${image}${body}</div>`;
  }
  return out;
}
const parse = (file, strings) => html(new DOMParser().parseFromString(read('UI/' + file + '.uxml'), 'text/xml'), strings);

function fill({ screen, strings, hero, inboxItem, lang }) {
  const $ = id => document.getElementById(id), text = (id, v) => { const e = $(id); if (e) e.textContent = v; };
  const n = v => v.toLocaleString(lang), icon = 'icon--class-' + hero.Class.toLowerCase();
  const power = hero.Attack * 4 + hero.Defense * 3 + Math.floor(hero.Health / 4);
  for (const [k, v] of Object.entries({
    'player-name': 'Hero_4f2a9c', 'player-level': strings[screen === 'Profile' ? 'common.level' : 'common.level_short'].replace('{0}', 1),
    gold: n(1000), diamond: '50', 'inbox-count': '1', 'hero-name': strings[`hero.${hero.Id}.name`], 'hero-title': strings[`hero.${hero.Id}.title`],
    'hero-lore': strings[`hero.${hero.Id}.lore`], 'hero-rarity': strings['rarity.' + hero.Rarity], 'hero-class': strings['class.' + hero.Class],
    'hero-power': n(power), 'hero-attack': n(hero.Attack), 'hero-defense': n(hero.Defense), 'hero-health': n(hero.Health),
    'player-xp-text': '0 / 100 XP', version: strings['common.version'].replace('{0}', '0.1.0'),
    'player-since': strings['profile.since'].replace('{0}', new Date(Date.UTC(2027, 0, 1)).toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' })),
    'stat-battles': '0', 'stat-wins': '0', 'stat-hero_count': '3', 'stat-best_hero': 'Aldric'
  })) text(k, v);
  for (const id of ['avatar-icon', 'hero-class-icon']) if ($(id)) $(id).classList.add(icon);
  if ($('hero-rarity-tag')) $('hero-rarity-tag').classList.add('rarity--' + hero.Rarity.toLowerCase());
  document.querySelectorAll('[id^=feature-]').forEach(e => e.classList.add('is-locked'));
  for (const id of ['quality-Medium', 'fps-60', 'language-' + lang]) if ($(id)) $(id).classList.add('segment--on');
  for (const [id, v] of [['music-pips', 6], ['sfx-pips', 8]]) if ($(id)) [...$(id).querySelectorAll('.pip')].slice(0, v).forEach(e => e.classList.add('pip--on'));
  const input = document.querySelector('.unity-text-field__input'); if (input) input.textContent = 'Hero_4f2a9c';
  if ($('inbox-list')) {
    for (const [i, id] of ['welcome', 'dev'].entries()) {
      const box = document.createElement('div'); box.innerHTML = inboxItem; const item = box.firstChild; $('inbox-list').append(item);
      const q = s => item.querySelector('#' + s);
      q('title').textContent = strings[`inbox.${id}.title`]; q('body').textContent = strings[`inbox.${id}.body`];
      if (i) q('reward').style.display = 'none';
      q('claimed').style.display = 'none';
      for (const [c, v] of [['gold', 1000], ['diamond', 50]])
        q('reward-list').insertAdjacentHTML('beforeend', `<div class="ve reward"><div class="ve icon reward__icon icon--${c}"><i class="bg"></i></div><div class="ve Label reward__value">+${n(v)}</div></div>`);
    }
  }
  if (window.TOAST) { $('toast').classList.add('toast--on'); text('toast-text', window.TOAST); }
  // Report text or children that leave their box, and buttons smaller than a finger.
  const problems = [];
  const visible = e => e.offsetParent !== null || e.classList.contains('screen');
  const W = innerWidth / window.ZOOM, H = innerHeight / window.ZOOM;
  const box = e => { const r = e.getBoundingClientRect(); return { l: r.left / window.ZOOM, t: r.top / window.ZOOM, r: r.right / window.ZOOM, b: r.bottom / window.ZOOM }; };
  document.querySelectorAll('.Label, .Button').forEach(e => {
    if (!visible(e) || !e.getClientRects().length) return;
    const r = box(e), p = box(e.parentElement), id = e.id || e.textContent;
    if (r.l < -1 || r.t < -1 || r.r > W + 1 || r.b > H + 1) problems.push(id + ' leaves the screen');
    if (e.classList.contains('Label') && (r.r > p.r + 1 || r.b > p.b + 1 || e.scrollWidth > e.clientWidth + 1)) problems.push(id + ' overflows its parent');
    if (e.classList.contains('Button') && (r.r - r.l < 71 || r.b - r.t < 71)) problems.push(id + ' is too small to touch');
  });
  const blocks = ['.side', '.hero-card', '.nav', '.battle', '.top-bar', '.switcher', '.hint'].map(s => [s, document.querySelector(s)]).filter(x => x[1]).map(([s, e]) => [s, box(e)]);
  for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
    const [a, x] = blocks[i], [b, y] = blocks[j];
    if (x.l < y.r - 1 && y.l < x.r - 1 && x.t < y.b - 1 && y.t < x.b - 1) problems.push(`${a} overlaps ${b}`);
  }
  return problems;
}

const sceneScript = `
import * as THREE from 'http://hk-three/three.module.js';
const { hero, stage, yaw } = window.SCENE;
const renderer = new THREE.WebGLRenderer({ antialias: true, canvas: document.getElementById('scene') });
renderer.setPixelRatio(devicePixelRatio); renderer.setSize(innerWidth, innerHeight, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('rgb(10,14,36)');
scene.add(new THREE.HemisphereLight(new THREE.Color(.36,.38,.62), new THREE.Color(.16,.12,.24), 2.2));
function sun(rx, ry, color, k, shadow) { // Unity directional light from its angles
  const e = new THREE.Euler(-rx*Math.PI/180, -ry*Math.PI/180, 0, 'YXZ'); const d = new THREE.Vector3(0,0,-1).applyEuler(e);
  const l = new THREE.DirectionalLight(new THREE.Color(...color), k*Math.PI); l.position.copy(d).multiplyScalar(-10); scene.add(l);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(2048,2048); const c=l.shadow.camera; c.left=c.bottom=-3; c.right=c.top=3; l.shadow.bias=-.002; }
}
sun(38,205,[1,.9,.76],1.5,true); sun(20,20,[.5,.78,1],.9,false);
function build(parts, cast) { // Unity is left-handed: mirror Z
  const root = new THREE.Group(), joints = {};
  for (const p of parts) {
    let o; const size = p.Size || [1,1,1], pos = p.Pos || [0,0,0], rot = p.Rot || [0,0,0];
    if (p.Shape === 'pivot') joints[p.Name] = o = new THREE.Group();
    else {
      const g = p.Shape === 'box' ? new THREE.BoxGeometry(1,1,1) : (() => {
        const pts = p.Profile.map(q => new THREE.Vector2(q[0], q[1])); const a = p.Profile[0], b = p.Profile.at(-1);
        if (a[0] > 0) pts.unshift(new THREE.Vector2(0, a[1])); if (b[0] > 0) pts.push(new THREE.Vector2(0, b[1]));
        const g = new THREE.LatheGeometry(pts, p.Sides || 10); g.rotateY(Math.PI/2); return g; })();
      const color = new THREE.Color(p.Color), glow = p.Glow || 0, metal = p.Metal || 0;
      o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, flatShading: true, metalness: metal*.45, roughness: metal ? .4 : .8,
        emissive: glow ? color : 0, emissiveIntensity: glow || 1, side: THREE.DoubleSide }));
      o.scale.set(...size); o.castShadow = cast; o.receiveShadow = true;
    }
    o.position.set(pos[0], pos[1], -pos[2]);
    o.rotation.set(-rot[0]*Math.PI/180, -rot[1]*Math.PI/180, rot[2]*Math.PI/180, 'YXZ');
    (p.Parent ? joints[p.Parent] : root).add(o);
  }
  scene.add(root);
}
build(stage, false); build(hero.Model, true);
const camera = new THREE.PerspectiveCamera(32, innerWidth/innerHeight, .3, 40), a = yaw*Math.PI/180, pitch = 6*Math.PI/180;
camera.position.set(Math.sin(a)*Math.cos(pitch)*5.7, .95+Math.sin(pitch)*5.7, -Math.cos(a)*Math.cos(pitch)*5.7); camera.lookAt(0,.95,0);
renderer.render(scene, camera); window.READY = true;`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const heroes = JSON.parse(read('Data/heroes.json')), stage = JSON.parse(read('Data/menu_stage.json'));
  const three = path.join(path.dirname(require.resolve('three')), '');
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const shots = [
    ...heroes.map((h, i) => ({ name: 'menu-' + h.Id, screen: 'MainMenu', hero: i })),
    { name: 'menu-en-tablet', screen: 'MainMenu', hero: 0, lang: 'en', w: 1440, h: 1080 },
    { name: 'menu-16x9', screen: 'MainMenu', hero: 1, w: 1920, h: 1080 },
    { name: 'menu-turned', screen: 'MainMenu', hero: 2, yaw: 130 },
    { name: 'menu-locked-toast', screen: 'MainMenu', hero: 0, toast: 'Mağaza henüz hazır değil. Geliştirme planında Faz 5\'te açılacak.' },
    ...['Settings', 'Profile', 'Inbox', 'Credits'].flatMap(s => [
      { name: s.toLowerCase(), screen: s, hero: 0 }, { name: s.toLowerCase() + '-en-tablet', screen: s, hero: 0, lang: 'en', w: 1440, h: 1080 }])
  ];
  let bad = 0;
  for (const s of shots) {
    const w = s.w || 2340, h = s.h || 1080, lang = s.lang || 'tr', dpr = 1;
    const match = w / h < 1.7 ? .5 : 1, zoom = Math.pow(w / 1280, 1 - match) * Math.pow(h / 720, match);
    const strings = JSON.parse(read(`Data/loc_${lang}.json`));
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    page.on('pageerror', e => { bad++; console.log(s.name, 'PAGE ERROR', e.message); });
    await page.route('http://hk/**', r => r.fulfill({ path: path.join(HK, new URL(r.request().url()).pathname), headers: { 'access-control-allow-origin': '*' } }));
    await page.route('http://hk-three/**', r => r.fulfill({ path: path.join(three, new URL(r.request().url()).pathname), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
    const fonts = ['Cinzel-Bold', 'Barlow-Medium', 'Barlow-Bold'].map(f => `@font-face{font-family:"${f}";src:url(http://hk/Fonts/${f}.ttf)}`).join('');
    const reset = `.ve{display:flex;flex-direction:column;position:relative;box-sizing:border-box;border:0 solid transparent;min-width:0;min-height:0}
      .Label{display:block;white-space:nowrap;flex-shrink:0;line-height:1.2;z-index:1}.Button,.VisualElement{isolation:isolate}
      .bg{position:absolute;inset:0;z-index:-1;border-radius:inherit;background-color:var(--tint);-webkit-mask:var(--image) center/var(--fit,100% 100%) no-repeat;display:none}
      .bg{display:block} .ve{--image:initial;--tint:#fff} .icon{--fit:contain} canvas{position:fixed;inset:0;width:100%;height:100%} body{margin:0;overflow:hidden}
      .ui{position:fixed;left:0;top:0;width:${w / zoom}px;height:${h / zoom}px;transform:scale(${zoom});transform-origin:0 0}`;
    await page.setContent(`<!DOCTYPE html><style>${fonts}${reset}${css}
      .ve:not([class*="icon--"]):not(.battle):not(.button--gold):not(.menu-shade)>.bg{display:none}
      .Label{white-space:nowrap}${['message__body', 'hero-card__title', 'hero-card__lore', 'note', 'tile__label', 'toast__text'].map(c => '.' + c).join(',')}{white-space:pre-line}</style>
      <canvas id="scene"></canvas><div class="ui"><div class="ve root" style="position:absolute;inset:0">
      <div class="ve backdrop ${s.screen === 'MainMenu' ? '' : 'backdrop--on'}"></div>${parse(s.screen, strings)}${parse('Overlay', strings)}</div></div>`);
    await page.evaluate(([scene, zoom, toast]) => { window.SCENE = scene; window.ZOOM = zoom; window.TOAST = toast; },
      [{ hero: heroes[s.hero], stage, yaw: s.yaw || 0 }, zoom, s.toast || null]);
    await page.addScriptTag({ type: 'module', content: sceneScript });
    await page.waitForFunction('window.READY', null, { timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    const problems = await page.evaluate(fill, { screen: s.screen, strings, hero: heroes[s.hero], inboxItem: parse('InboxItem', strings), lang });
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(OUT, s.name + '.png') });
    bad += problems.length;
    console.log(s.name, problems.length ? problems : 'ok');
    await page.close();
  }
  await browser.close();
  process.exitCode = bad ? 1 : 0;
})();
