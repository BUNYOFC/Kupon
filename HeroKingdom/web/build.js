// Builds web/dist/index.html: one self-contained page from web/src plus the shared UI, text and model files.
// three.js comes from a CDN. Run: cd tools/ui-preview && npm install && npm run web
const fs = require('fs'), path = require('path');
const { HK, read, css, parse } = require('../tools/ui-preview/convert');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const THREE_VERSION = require('../tools/ui-preview/package.json').dependencies.three;

const inline = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(HK, file)).toString('base64')}`;
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const texts = Object.fromEntries(['tr', 'en'].map(l => [l, JSON.parse(read(`Data/loc_${l}.json`))]));

// Keep translation keys in the page instead of fixed text, and allow names to repeat between screens.
const keys = new Proxy({}, { get: (_, k) => '\u0001' + String(k) + '\u0002' });
const page = name => parse(name, keys)
  .replace(/class="([^"]*)">((?:<i class="bg"><\/i>)?)\u0001(.*?)\u0002/g, 'class="$1" data-text="$3">$2')
  .replace(/id=""\s?/g, '').replace(/id="/g, 'data-name="')
  .replace(/<div class="unity-text-field__input"><\/div>/, '<input class="unity-text-field__input" id="name-input" data-name="name-input" maxlength="16" autocomplete="off" spellcheck="false" aria-label="Ad / Name">')
  .replace(/<div data-name="([\w-]+)" class="ve TextField/, '<div class="ve TextField');
const asButtons = h => h.replace(/<div data-name="([^"]*)" class="ve Button/g, '<div role="button" tabindex="0" data-name="$1" class="ve Button');
const screens = ['MainMenu', 'Settings', 'Profile', 'Inbox', 'Credits'].map(s => asButtons(page(s))
  .replace(/<div data-name="([\w-]+)" class="ve VisualElement screen/, '<div id="$1" class="game-screen ve VisualElement screen')
  .replace(/<div role="button" tabindex="0" data-name="back"/, '<div role="button" tabindex="0" aria-label="Geri / Back" data-name="back"')).join('\n');

const wrap = [...read('UI/Theme.uss').matchAll(/\.([\w-]+) \{[^}]*white-space: normal/g)].map(m => '.' + m[1]).join(', ');
const style = css.replace(/url\("http:\/\/hk\/([^"]+)"\)/g, (_, f) => `url(${inline(f, 'image/png')})`);
const fonts = ['Cinzel-Bold', 'Barlow-Medium', 'Barlow-Bold']
  .map(f => `@font-face { font-family: "${f}"; src: url(${inline(`Fonts/${f}.ttf`, 'font/ttf')}); }`).join('\n');
const script = ['core.js', 'audio.js', 'stage.js', 'main.js'].map(f =>
  `// ---- ${f}\n` + src(f).replace(/^import .* from '\.\/.*';\n/gm, '').replace(/^export /gm, '')).join('\n');

fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist/index.html'), `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>Hero Kingdom</title>
<meta name="claude:search" content="A playable test build of a 3D fantasy hero collection RPG. The player turns a low-poly hero in a castle hall, taps to attack, switches between three heroes, claims an inbox reward, renames the profile and changes settings. Dark navy, gold and violet look. Battles, shop and chests are shown as locked.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${src('web.css').replace('WRAP', wrap).split('/* Upright phone */')[0]}
${fonts}
${style}
/* Upright phone */
${src('web.css').split('/* Upright phone */')[1]}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/build/three.module.min.js"}}</script>
</head>
<body>
<canvas id="scene"></canvas>
<div class="ui"><div class="ve root">
<div class="ve backdrop"></div>
${screens}
${page('Overlay')}
</div></div>
<template id="inbox-item">${asButtons(page('InboxItem'))}</template>
<template id="reward-row"><div class="ve reward"><div class="ve icon reward__icon"><i class="bg"></i></div><div class="ve Label reward__value"></div></div></template>
<div id="loading">HERO KINGDOM</div>
<script type="application/json" id="data-heroes">${json(JSON.parse(read('Data/heroes.json')))}</script>
<script type="application/json" id="data-hall">${json(JSON.parse(read('Data/menu_stage.json')))}</script>
<script type="application/json" id="data-texts">${json(texts)}</script>
<script type="module">
${script}
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.Button')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Escape') back();
});
</script>
</body>
</html>
`);
console.log('dist/index.html', Math.round(fs.statSync(path.join(__dirname, 'dist/index.html')).size / 1024) + ' KB');
