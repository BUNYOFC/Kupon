// Yakınlaştırılabilen harita. Çizimler uygulamanın içindedir, dış harita servisine istek gitmez.
import { provinces } from './provinces.js';
import { countries } from './countries.js';
import { GLYPHS, markOf } from './marks.js';
import { pinOf, spotOf, land } from './atlas.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v); e.append(...kids); return e; };
const WORLD = { x0: -10600, x1: 7950, y0: -5000, y1: 6000 };
const [MIN, MAX] = [0.02, 1200]; // birim başına piksel; 1 birim yaklaşık 2 km
const CELL = 58;
const CLOSE = 14; // sınır çizgileri bundan yakında gerçeği göstermeyecek kadar kabadır, gizlenir; yerlerin adı yazılır
/** Yolun ilk (en büyük kabul edilen) parçasının ortası; ad buraya yazılır. */
function middle(d) {
  let best = [0, 0, 0];
  for (const part of d.split('M').slice(1)) {
    const rel = part.includes('l'); const n = part.match(/-?[\d.]+/g).map(Number);
    let [x, y] = n; let [ax, bx, ay, by] = [x, x, y, y];
    for (let i = 2; i + 1 < n.length; i += 2) { if (rel) { x += n[i]; y += n[i + 1]; } else { x = n[i]; y = n[i + 1]; } ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y); }
    if ((bx - ax) * (by - ay) > best[2]) best = [(ax + bx) / 2, (ay + by) / 2, (bx - ax) * (by - ay), bx - ax];
  }
  return best;
}
let labels;

/** @param points { key, name, lat, lng, mark, been, wished }
 *  @param onpick(points) dokunulan yer ya da artık ayrılamayan küme  @param onmove(görünen yerler) */
export function createMap({ points, onpick, onmove, beenCountries = [], beenProvinces = new Set() }) {
  labels ??= [...provinces.map(([name, d]) => ({ name, at: middle(d), il: true })), ...countries.filter(([c]) => c).map(([c, d]) => ({ name: land(c), at: middle(d) }))];
  const pts = points.map((p) => ({ ...p, at: pinOf(p) }));
  const shape = el('g', { class: 'land' }, ...countries.map(([c, d]) => el('path', { d, class: beenCountries.includes(c) ? 'on' : null })), ...provinces.map(([n, d]) => el('path', { d, class: `il${beenProvinces.has(n) ? ' on' : ''}` })));
  const names = el('g', { class: 'names' }); const pins = el('g', { class: 'pins' });
  const svg = el('svg', { role: 'img', 'aria-label': 'Harita. Görünen yerler aşağıda listelenir.' }, shape, names, pins);
  const bar = document.createElement('i'); const km = document.createElement('span'); const scale = document.createElement('div'); scale.className = 'scale'; scale.setAttribute('aria-hidden', 'true'); scale.append(km, bar);
  let [w, H] = [0, 0]; let k = 0.36; let [cx, cy] = [505, 224];
  let show = () => true; let here = null; let clusters = [];
  const toScreen = ([x, y]) => [(x - cx) * k + w / 2, (y - cy) * k + H / 2];
  const clamp = () => { k = Math.min(MAX, Math.max(Math.max(MIN, H / (WORLD.y1 - WORLD.y0)), k)); cx = Math.min(WORLD.x1, Math.max(WORLD.x0, cx)); cy = Math.min(WORLD.y1, Math.max(WORLD.y0, cy)); };

  function drawPins() {
    // Hücreler haritaya sabittir, kaydırırken kümeler yer değiştirmez.
    const size = CELL / 2 ** Math.round(Math.log2(k)); const cells = new Map();
    const [mx, my] = [(w / 2 + 60) / k, (H / 2 + 60) / k];
    for (const p of pts) {
      if (Math.abs(p.at[0] - cx) > mx || Math.abs(p.at[1] - cy) > my || !show(p)) continue;
      const id = `${Math.floor(p.at[0] / size)},${Math.floor(p.at[1] / size)}`;
      if (cells.has(id)) cells.get(id).list.push(p); else cells.set(id, { list: [p] });
    }
    clusters = [];
    // Komşu hücrelerin kümeleri üst üste binerse kalabalık olana katılır.
    for (const c of [...cells.values()].sort((a, b) => b.list.length - a.list.length)) {
      c.at = [0, 1].map((i) => c.list.reduce((n, x) => n + x.at[i], 0) / c.list.length);
      const host = clusters.find((o) => Math.hypot(o.at[0] - c.at[0], o.at[1] - c.at[1]) * k < 42);
      if (host) host.list.push(...c.list); else clusters.push(c);
    }
    // Adlar birbirinin, ölçeğin ve komşu yerlerin üstüne binmez; kenarda kalan ad içeri kaydırılır.
    const taken = [[0, 0, 128, 50], ...clusters.map((c) => { const [x, y] = toScreen(c.at); return [x - 19, y - 19, x + 19, y + 17]; })];
    const place = (name, x, y) => {
      const half = name.length * 3.3 + 3; if (x < 0 || x > w || y > H) return null;
      const mid = Math.min(w - half - 4, Math.max(half + 4, x)); const box = [mid - half, y + 18, mid + half, y + 33];
      if (box[3] > H || taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) return null;
      taken.push(box); return mid - x;
    };
    pins.replaceChildren(...clusters.map((c) => {
      const p = c.list[0]; const many = c.list.length > 1;
      const [x, y] = toScreen(c.at); const { glyph, tint } = markOf(p);
      const title = p.name.length > 22 ? `${p.name.slice(0, 20)}…` : p.name; const dx = !many && k > CLOSE ? place(title, x, y) : null;
      return el('g', { class: `pin tint-${tint}${c.list.some((q) => q.been) ? ' been' : ''}${!many && p.wished ? ' wished' : ''}${many ? ' many' : ''}`, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` },
        el('circle', { r: many ? Math.min(24, 14 + Math.log2(c.list.length) * 1.6) : 16 }),
        many ? el('text', { y: 4.5, 'text-anchor': 'middle' }, String(c.list.length)) : el('path', { d: GLYPHS[glyph], transform: 'translate(-9 -9) scale(.75)' }),
        ...(dx != null ? [el('text', { class: 'title', x: dx, y: 30, 'text-anchor': 'middle' }, title)] : []));
    }), ...(here ? [el('circle', { class: 'here', r: 8, cx: toScreen(pinOf(here))[0], cy: toScreen(pinOf(here))[1] })] : []));
    names.replaceChildren(...labels.filter((l) => (l.il ? k > 0.55 && k < 14 : k < 0.6) && l.at[3] * k > (l.il ? 40 : 46)).flatMap((l) => {
      const [x, y] = toScreen(l.at);
      return x < -40 || x > w + 40 || y < 0 || y > H ? [] : [el('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': 'middle' }, l.name)];
    }));
  }
  function drawScale() {
    const perKm = (k * 0.4658) / Math.cos((spotOf([cx, cy]).lat * Math.PI) / 180);
    const size = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].findLast((n) => n * perKm < 90) ?? 0.1;
    km.textContent = size < 1 ? `${size * 1000} m` : `${size} km`; bar.style.width = `${size * perKm}px`;
  }
  let frame = 0; let built = null; let quiet;
  function draw() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!w) return;
      clamp();
      shape.setAttribute('transform', `translate(${w / 2 - cx * k} ${H / 2 - cy * k}) scale(${k})`);
      const far = !built || built.k !== k || Math.hypot(built.cx - cx, built.cy - cy) * k > 50;
      if (far) { drawPins(); built = { k, cx, cy }; svg.classList.toggle('close', k > CLOSE); drawScale(); }
      const move = `translate(${(built.cx - cx) * k} ${(built.cy - cy) * k})`;
      pins.setAttribute('transform', move); names.setAttribute('transform', move);
      clearTimeout(quiet);
      quiet = setTimeout(() => onmove?.(pts.filter((p) => Math.abs(p.at[0] - cx) * k < w / 2 && Math.abs(p.at[1] - cy) * k < H / 2 && show(p))), 180);
    });
  }
  const redraw = () => { built = null; draw(); };
  function zoom(f, at = [w / 2, H / 2]) {
    const before = [(at[0] - w / 2) / k + cx, (at[1] - H / 2) / k + cy];
    k *= f; clamp();
    cx = before[0] - (at[0] - w / 2) / k; cy = before[1] - (at[1] - H / 2) / k; draw();
  }
  let glide; let aimed = false;
  /** Yumuşak geçiş; hareket azaltma açıksa doğrudan. */
  function fly(x, y, scale) {
    cancelAnimationFrame(glide); aimed = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !w) { [cx, cy, k] = [x, y, scale]; draw(); return; }
    const from = [cx, cy, Math.log(k)]; const to = [x, y, Math.log(scale)]; const t0 = performance.now();
    const step = (t) => { const s = Math.min(1, (t - t0) / 380); const e = 1 - (1 - s) ** 3; const v = from.map((a, i) => a + (to[i] - a) * e); [cx, cy, k] = [v[0], v[1], Math.exp(v[2])]; draw(); if (s < 1) glide = requestAnimationFrame(step); };
    glide = requestAnimationFrame(step);
  }
  // ---- Dokunma, fare ve tekerlek ----
  const touches = new Map(); let moved = 0;
  const spread = () => { const [a, b] = [...touches.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; };
  const local = (e) => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  svg.addEventListener('pointerdown', (e) => { cancelAnimationFrame(glide); svg.setPointerCapture(e.pointerId); if (!touches.size) moved = 0; touches.set(e.pointerId, local(e)); });
  svg.addEventListener('pointermove', (e) => {
    const old = touches.get(e.pointerId); if (!old) return;
    const now = local(e);
    if (touches.size === 2) { const [d0, m0] = spread(); touches.set(e.pointerId, now); const [d1, m1] = spread(); cx -= (m1[0] - m0[0]) / k; cy -= (m1[1] - m0[1]) / k; zoom(d1 / (d0 || 1), m1); moved = 99; return; }
    moved += Math.hypot(now[0] - old[0], now[1] - old[1]);
    touches.set(e.pointerId, now); cx -= (now[0] - old[0]) / k; cy -= (now[1] - old[1]) / k; draw();
  });
  const lift = (e) => {
    if (!touches.delete(e.pointerId) || e.type !== 'pointerup' || moved > 8) return;
    const at = local(e);
    const hit = clusters.map((c) => { const [x, y] = toScreen(c.at); return [Math.hypot(x - at[0], y - at[1]), c]; }).filter(([d]) => d < 28).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (!hit) return;
    const [sx, sy] = [0, 1].map((i) => Math.max(...hit.list.map((p) => p.at[i])) - Math.min(...hit.list.map((p) => p.at[i])));
    if (hit.list.length === 1 || k >= MAX * 0.95 || Math.max(sx, sy) * MAX < CELL) onpick(hit.list);
    else fly(hit.at[0], hit.at[1], Math.min(MAX, k * Math.max(2, Math.min(8, Math.min(w, H) / (Math.max(sx, sy) * k * 1.5 || 1)))));
  };
  svg.addEventListener('pointerup', lift); svg.addEventListener('pointercancel', lift);
  svg.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), local(e)); }, { passive: false });
  new ResizeObserver(([e]) => { const first = !w; w = e.contentRect.width; H = e.contentRect.height; if (first && !aimed) k = w / 1040; redraw(); }).observe(svg);
  return {
    node: svg, scale, zoom,
    filter: (fn) => { show = fn; redraw(); },
    /** Yeri ekranın ortasına getirir; `km` ekrana sığacak genişlik. */
    goTo: (p, km = 6) => { const [x, y] = pinOf(p); fly(x, y, Math.min(MAX, (Math.min(w || 380, H || 380) / km) * 2.15 * Math.cos((p.lat * Math.PI) / 180))); },
    me: (p) => { here = p; redraw(); },
    turkey: () => fly(505, 224, (w || 380) / 1040), world: () => fly(-300, 1500, (w || 380) / 12000),
    middle: () => spotOf([cx, cy]),
  };
}
