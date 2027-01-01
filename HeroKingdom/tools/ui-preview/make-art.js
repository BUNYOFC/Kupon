// Writes the white, tintable UI icons and gradients used by Theme.uss.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const set = require('@iconify-json/game-icons/icons.json').icons;
const root = path.join(__dirname, '../../client/Assets/HeroKingdom/Resources/HK');

const icons = {
  settings: 'cog', diamond: 'cut-diamond', gold: 'two-coins', chest: 'chest', daily: 'present', quests: 'scroll-unfurled',
  battle: 'crossed-swords', heroes: 'visored-helm', inventory: 'knapsack', shop: 'shopping-bag', arena: 'trophy',
  pass: 'crown', inbox: 'envelope', lock: 'padlock', events: 'party-popper', health: 'health-normal', attack: 'broadsword',
  defense: 'shield', check: 'check-mark', friends: 'three-friends',
  'class-warrior': 'barbute', 'class-mage': 'pointy-hat', 'class-archer': 'bow-arrow', 'class-assassin': 'hood',
  'class-tank': 'checked-shield', 'class-healer': 'hearts'
};
const own = {
  left: '<path d="M320 90 160 256l160 166" fill="none" stroke="#fff" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>',
  right: '<path d="M192 90l160 166-160 166" fill="none" stroke="#fff" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>',
  plus: '<path d="M256 110v292M110 256h292" fill="none" stroke="#fff" stroke-width="56" stroke-linecap="round"/>',
  minus: '<path d="M110 256h292" fill="none" stroke="#fff" stroke-width="56" stroke-linecap="round"/>'
};
const art = {
  sheen: [8, 64, 'linear-gradient(to bottom, rgba(255,255,255,.95), rgba(255,255,255,0))'],
  fade_up: [8, 128, 'linear-gradient(to top, #fff, rgba(255,255,255,0))'],
  glow: [256, 256, 'radial-gradient(closest-side, #fff, rgba(255,255,255,.35) 45%, rgba(255,255,255,0))']
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const shoot = async (w, h, html, file) => {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<body style="margin:0;background:transparent">${html}</body>`);
    await page.screenshot({ path: file, omitBackground: true });
  };
  for (const [name, source] of Object.entries(icons)) {
    if (!set[source]) throw new Error('No icon ' + source);
    own[name] = set[source].body.replace(/currentColor/g, '#fff');
  }
  for (const [name, body] of Object.entries(own))
    await shoot(128, 128, `<svg width="128" height="128" viewBox="0 0 512 512" style="display:block" color="#fff">${body}</svg>`,
      path.join(root, 'Icons', name + '.png'));
  for (const [name, [w, h, css]] of Object.entries(art))
    await shoot(w, h, `<div style="width:${w}px;height:${h}px;background:${css}"></div>`, path.join(root, 'Art', name + '.png'));
  await browser.close();
})();
