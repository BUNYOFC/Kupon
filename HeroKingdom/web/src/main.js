import { FEATURE_PHASE, FPS_OPTIONS, LANGUAGES, TIERS, Store, TestBackend, cleanSettings, compact, formatText, heroPower, xpToNext } from './core.js';
import { GameAudio } from './audio.js';
import { HeroStage } from './stage.js';

const VERSION = '0.1.0-web';
const data = id => JSON.parse(document.getElementById(id).textContent);
const heroes = data('data-heroes'), texts = data('data-texts');
const safeStorage = (() => { try { return window.localStorage; } catch { return null; } })();
const store = new Store(safeStorage);
const phoneLanguage = (navigator.language || 'tr').startsWith('tr') ? 'tr' : 'en';
let settings = cleanSettings(store.load('settings'), { music: 6, sfx: 8, quality: 'Medium', fps: 60, language: phoneLanguage });
const backend = new TestBackend(store, heroes.filter(h => h.Starter).map(h => h.Id));
const audio = new GameAudio();
let player, stage, screen = 'main-menu', history = [], toastTimer;

const view = id => document.getElementById(id);
const all = (name, root = document) => root.querySelectorAll(`[data-name="${name}"]`);
const one = (name, root = document) => all(name, root)[0];
const t = (key, ...args) => formatText(texts[settings.language][key] ?? `[${key}]`, ...args);
const number = n => n.toLocaleString(settings.language);
const setText = (name, value, root) => all(name, root).forEach(e => { e.textContent = value; });
const show = (element, visible) => { element.style.display = visible ? '' : 'none'; };
const heroOf = id => heroes.find(h => h.Id === id) || heroes[0];

function toast(message) {
  one('toast-text').textContent = message;
  one('toast').classList.add('toast--on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => one('toast').classList.remove('toast--on'), 2800);
}

function open(id) { if (id !== screen) { history.push(screen); go(id); } }
function back() { if (history.length) go(history.pop()); }
function go(id) {
  screen = id;
  document.querySelectorAll('.game-screen').forEach(e => show(e, e.id === id));
  document.querySelector('.backdrop').classList.toggle('backdrop--on', id !== 'main-menu');
  if (id === 'profile') one('name-input').value = player.name;
  if (stage) stage.covered = id !== 'main-menu'; // Hardly visible behind a panel: save the battery.
  refresh();
  if (id === 'inbox') request(backend.markRead());
}

/** Waits for the backend, then shows its answer everywhere. */
async function request(call, done) {
  const result = await call;
  if (result.ok) { player = result.value; done?.(); refresh(); } else toast(t('error.' + result.error));
  return result.ok;
}

function bind(name, action, sound = 'click') {
  const found = all(name);
  if (!found.length) throw new Error('No button ' + name);
  found.forEach(b => {
    b.dataset.bound = '1';
    b.addEventListener('click', () => { audio.unlock(); audio.play(sound); action(); });
  });
}

function update(change) {
  settings = cleanSettings({ ...settings, ...change }, settings);
  store.save('settings', settings);
  applySettings();
  refresh();
}

function applySettings() {
  document.documentElement.lang = settings.language;
  document.querySelectorAll('[data-text]').forEach(e => { e.textContent = t(e.dataset.text); });
  audio.setVolumes(settings);
  stage?.setQuality(settings.quality, settings.fps);
}

function setIconClass(element, heroClass) {
  for (const h of heroes) element.classList.remove('icon--class-' + h.Class.toLowerCase());
  element.classList.add('icon--class-' + heroClass.toLowerCase());
}

function refresh() {
  const hero = heroOf(player.hero), needed = xpToNext(player.level);
  stage?.show(hero);
  setText('player-name', player.name);
  setText('player-level', t('common.level_short', player.level), view('main-menu'));
  setText('player-level', t('common.level', player.level), view('profile'));
  setText('player-xp-text', `${number(player.xp)} / ${number(needed)} XP`);
  all('player-xp').forEach(e => { e.style.width = (needed ? (100 * player.xp) / needed : 100) + '%'; });
  all('avatar-icon').forEach(e => setIconClass(e, hero.Class));
  setText('gold', compact(player.gold, settings.language));
  setText('diamond', compact(player.diamond, settings.language));
  setText('inbox-count', player.pending);
  show(one('inbox-badge'), player.pending > 0);

  for (const key of ['name', 'title', 'lore']) setText('hero-' + key, t(`hero.${hero.Id}.${key}`));
  setText('hero-rarity', t('rarity.' + hero.Rarity));
  setText('hero-class', t('class.' + hero.Class));
  setText('hero-power', number(heroPower(hero)));
  setText('hero-attack', number(hero.Attack));
  setText('hero-defense', number(hero.Defense));
  setText('hero-health', number(hero.Health));
  const tag = one('hero-rarity-tag');
  for (const h of heroes) tag.classList.remove('rarity--' + h.Rarity.toLowerCase());
  tag.classList.add('rarity--' + hero.Rarity.toLowerCase());
  setIconClass(one('hero-class-icon'), hero.Class);
  show(one('hero-placeholder'), hero.PlaceholderModel);

  setText('player-since', t('profile.since', new Date(player.created).toLocaleDateString(settings.language, { day: 'numeric', month: 'long', year: 'numeric' })));
  setText('stat-battles', number(player.battles));
  setText('stat-wins', number(player.wins));
  setText('stat-hero_count', number(player.owned.length));
  const best = player.owned.map(heroOf).reduce((a, b) => (heroPower(b) > heroPower(a) ? b : a));
  setText('stat-best_hero', t(`hero.${best.Id}.name`));

  const on = (name, value) => one(name).classList.toggle('segment--on', value);
  TIERS.forEach(q => on('quality-' + q, settings.quality === q));
  FPS_OPTIONS.forEach(f => on('fps-' + f, settings.fps === f));
  LANGUAGES.forEach(l => on('language-' + l, settings.language === l));
  for (const k of ['music', 'sfx']) one(k + '-pips').querySelectorAll('.pip').forEach((p, i) => p.classList.toggle('pip--on', i < settings[k]));
  setText('version', t('common.version', VERSION));
  if (screen === 'inbox') drawInbox();
}

function drawInbox() {
  const list = one('inbox-list');
  list.replaceChildren(...player.inbox.map(m => {
    const item = view('inbox-item').content.firstElementChild.cloneNode(true);
    setText('title', t(m.text + '.title'), item);
    setText('body', t(m.text + '.body'), item);
    one('claim', item).firstElementChild.nextElementSibling.textContent = t('inbox.claim');
    setText('claimed', t('inbox.claimed'), item);
    show(one('reward', item), m.rewards.length > 0);
    show(one('claim', item), !m.claimed);
    show(one('claimed', item), m.claimed);
    one('reward-list', item).replaceChildren(...m.rewards.map(([currency, amount]) => {
      const row = view('reward-row').content.firstElementChild.cloneNode(true);
      row.querySelector('.icon').classList.add('icon--' + currency);
      row.querySelector('.reward__value').textContent = '+' + number(amount);
      return row;
    }));
    one('claim', item).addEventListener('click', e => {
      e.currentTarget.style.pointerEvents = 'none';
      audio.unlock();
      request(backend.claim(m.id), () => { audio.play('reward'); toast(t('inbox.reward_received')); });
    });
    return item;
  }));
}

function switchHero(step) {
  const i = player.owned.indexOf(player.hero);
  request(backend.selectHero(player.owned[(i + step + player.owned.length) % player.owned.length]));
}

function bindAll() {
  bind('open-profile', () => open('profile'));
  bind('open-inbox', () => open('inbox'));
  bind('open-settings', () => open('settings'));
  bind('open-credits', () => open('credits'));
  bind('back', back, 'back');
  bind('hero-prev', () => switchHero(-1));
  bind('hero-next', () => switchHero(1));
  const names = { DailyReward: 'daily', BattlePass: 'pass' };
  for (const [feature, phase] of Object.entries(FEATURE_PHASE)) {
    bind('feature-' + feature, () => toast(t('feature.locked', t('menu.' + (names[feature] || feature.toLowerCase())), phase)), 'denied');
    one('feature-' + feature).classList.add('is-locked');
  }
  for (const k of ['music', 'sfx']) {
    bind(k + '-down', () => update({ [k]: settings[k] - 1 }));
    bind(k + '-up', () => update({ [k]: settings[k] + 1 }));
  }
  TIERS.forEach(q => bind('quality-' + q, () => update({ quality: q })));
  FPS_OPTIONS.forEach(f => bind('fps-' + f, () => update({ fps: f })));
  LANGUAGES.forEach(l => bind('language-' + l, () => update({ language: l })));
  bind('save-name', () => request(backend.rename(one('name-input').value), () => {
    one('name-input').value = player.name;
    toast(t('profile.saved'));
  }));
  const dead = [...document.querySelectorAll('.Button')].filter(b => !b.dataset.bound).map(b => b.dataset.name);
  if (dead.length) throw new Error('Buttons without an action: ' + dead);
}

function bindStage() {
  const area = one('hero-stage');
  let pointer = null, last, moved;
  area.addEventListener('pointerdown', e => {
    if (pointer !== null) return;
    pointer = e.pointerId;
    last = [e.clientX, e.clientY];
    moved = 0;
    area.setPointerCapture(e.pointerId);
  });
  area.addEventListener('pointermove', e => {
    if (e.pointerId !== pointer) return;
    const dx = e.clientX - last[0], dy = e.clientY - last[1];
    last = [e.clientX, e.clientY];
    moved += Math.hypot(dx, dy);
    if (moved > 8) stage?.orbit(dx, dy);
  });
  area.addEventListener('pointerup', e => {
    if (e.pointerId !== pointer) return;
    audio.unlock();
    if (moved <= 8 && stage?.attack()) audio.play('swing');
  });
  area.addEventListener('lostpointercapture', () => { pointer = null; });
}

function resize() {
  const w = innerWidth, h = innerHeight, portrait = h > w;
  const scale = portrait ? Math.min(w / 560, h / 900) : w / h < 1.7 ? Math.sqrt((w / 1280) * (h / 720)) : h / 660;
  const ui = document.querySelector('.ui');
  document.body.classList.toggle('portrait', portrait);
  ui.style.width = w / scale + 'px';
  ui.style.height = h / scale + 'px';
  ui.style.transform = `scale(${scale})`;
  stage?.resize();
}

async function start(saved) {
  player = (await backend.login()).value;
  bindAll();
  bindStage();
  try {
    stage = new HeroStage(document.getElementById('scene'), data('data-hall'));
  } catch (e) {
    console.error(e);
    toast('3D: WebGL ✕'); // Menus still work without 3D.
  }
  applySettings();
  resize();
  go('main-menu');
  if (saved?.screen && saved.screen !== 'main-menu' && document.getElementById(saved.screen)) {
    open(saved.screen);
    if (saved.name) one('name-input').value = saved.name;
  }
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => audio.pause(document.hidden));
  document.getElementById('loading').remove();
}

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ screen, name: one('name-input').value }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
