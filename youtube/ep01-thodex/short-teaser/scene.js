// The Collapse Files #01 — Thodex teaser Short: "The Maintenance Never Ended" (30 s, 9:16, silent).
// Fast render:  python3 <skill-dir>/run.py cartoon <abs-path>/scene.js --stills 1,3,9,13,21,26 | --video
// Six small sets live far apart on the x axis; each shot points the camera at one of them and sets its mood.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#121831', fog: '#1a2244', fogDensity: 0.04, focus: 2.0, blur: 9.5, exposure: 1.0,
                    bloom: [0.6, 0.55, 0.8], seed: 21});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, INK, mix, smooth, at, ease} = L;
const FONT = '"Inter", "DejaVu Sans", sans-serif';
const X = {room: 0, street: 40, kitchen: 80, calendar: 120, office: 160, card: 200, phone: 240};

// ---------- shared painted textures ----------
const plaster = (base, hi, lo, rep = [2, 1]) => tex(1024, 1024, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  brush(g, w, h, hi, 120, 60, 0.3); brush(g, w, h, lo, 80, 50, 0.22);
}, rep);
const planks = (base) => tex(1024, 1024, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const n = 8, p = h / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = shade(base, (rnd() - 0.5) * 0.08); g.fillRect(0, i * p, w, p);
    for (let k = 0; k < 4; k++) { const y = i * p + 8 + rnd() * (p - 16); line(g, rnd() * 100, y, w - rnd() * 100, y, 2, 'rgba(60,36,24,0.35)'); }
    line(g, 0, i * p, w, i * p, 5);
  }
}, [3, 3]);
const nightSky = (lit) => tex(512, 768, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#0b1338'); grd.addColorStop(1, '#2b4584');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.3 + rnd() * 0.6; g.fillRect(rnd() * w, rnd() * h * 0.5, 3, 3); }
  g.globalAlpha = 1;
  g.fillStyle = '#0a1030'; g.beginPath(); g.moveTo(0, h * 0.62);
  for (const [x, y] of [[70, 0.5], [150, 0.58], [230, 0.44], [330, 0.55], [420, 0.48], [512, 0.6]]) g.lineTo(x, h * y);
  g.lineTo(w, h); g.lineTo(0, h); g.fill();
  for (let i = 0; i < 26; i++) { g.fillStyle = rnd() < lit ? '#8fd0ff' : '#ffcf7a'; g.fillRect(20 + rnd() * 470, h * (0.62 + rnd() * 0.3), 14, 18); }
});
const glow = (hex, k = 1.25) => { const m = new THREE.MeshBasicMaterial({color: hex, toneMapped: false}); m.color.multiplyScalar(k); return m; };

// ---------- the phone screen: one canvas, redrawn per frame (state from t only) ----------
const screenCanvas = document.createElement('canvas'); screenCanvas.width = 540; screenCanvas.height = 1080;
const screenTex = new THREE.CanvasTexture(screenCanvas); screenTex.colorSpace = THREE.SRGBColorSpace;
function drawScreen(state, spin = 0) {
  const g = screenCanvas.getContext('2d'), w = 540, h = 1080;
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#16245a'); grd.addColorStop(1, '#0c1433');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1f3378'; g.fillRect(0, 0, w, 120);                                   // app header
  g.fillStyle = '#9fc4ff'; g.font = `800 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('CRYPTO EXCHANGE', w / 2, 66);
  if (state === 'load') {
    g.lineWidth = 16; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = spin + i / 12 * Math.PI * 2;
      g.strokeStyle = `rgba(160,200,255,${0.15 + 0.85 * (i / 11)})`;
      g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 60, h / 2 + Math.sin(a) * 60); g.lineTo(w / 2 + Math.cos(a) * 100, h / 2 + Math.sin(a) * 100); g.stroke();
    }
    g.fillStyle = '#9fc4ff'; g.font = `600 34px ${FONT}`; g.fillText('Loading…', w / 2, h / 2 + 180);
  } else {
    // a wrench, drawn
    g.save(); g.translate(w / 2, 360); g.rotate(-0.7);
    g.fillStyle = '#ffcf5a'; g.fillRect(-18, -10, 36, 190);
    g.beginPath(); g.arc(0, -40, 62, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#16245a'; g.fillRect(-22, -112, 44, 74);
    g.restore();
    g.fillStyle = '#ffffff'; g.font = `900 64px ${FONT}`;
    g.fillText('UNDER', w / 2, 600); g.fillText('MAINTENANCE', w / 2, 676);
    g.fillStyle = '#9fc4ff'; g.font = `500 30px ${FONT}`;
    g.fillText('We will be back', w / 2, 770); g.fillText('in a few days.', w / 2, 810);
    g.fillStyle = '#2a3c80'; g.fillRect(70, 890, w - 140, 96);
    g.fillStyle = '#c9d8ff'; g.font = `700 34px ${FONT}`; g.fillText('Balance: ₺ ••••••', w / 2, 940);
  }
  screenTex.needsUpdate = true;
}
drawScreen('down');
const screenMat = new THREE.MeshBasicMaterial({map: screenTex, toneMapped: false}); screenMat.color.setScalar(0.62);

// =====================================================================
// SET 1 — the bedroom at night (x = 0)
// =====================================================================
{
  const x = X.room;
  const M = {wall: paint({map: plaster('#4b5a86', '#5a6a99', '#3c4870')}), floor: paint({map: planks('#6a4a3a')}),
             bed: paint({color: '#3f6fa8'}), sheet: paint({color: '#d7dcef'}), wood: paint({color: '#6b4a32'}),
             sky: new THREE.MeshBasicMaterial({map: nightSky(0.7)}), poster: paint({color: '#c4553e'}),
             lampShade: glow('#ffcf8a', 1.1)};
  add(new THREE.PlaneGeometry(10, 10), M.floor, [x, 0, 0], [-Math.PI / 2, 0, 0], false);
  box(6, 3, 0.2, M.wall, [x, 1.5, -2.6], 0.01);
  box(0.2, 3, 6, M.wall, [x - 2.4, 1.5, 0], 0.01);
  box(0.2, 3, 6, M.wall, [x + 2.4, 1.5, 0], 0.01);
  // window with the city
  add(new THREE.PlaneGeometry(1.1, 1.3), M.sky, [x + 1.1, 1.65, -2.49], [0, 0, 0], false);
  box(1.24, 0.08, 0.14, M.wood, [x + 1.1, 2.34, -2.45]); box(1.24, 0.1, 0.2, M.wood, [x + 1.1, 0.96, -2.43]);
  box(0.08, 1.4, 0.14, M.wood, [x + 0.48, 1.65, -2.45]); box(0.08, 1.4, 0.14, M.wood, [x + 1.72, 1.65, -2.45]);
  box(0.05, 1.3, 0.08, M.wood, [x + 1.1, 1.65, -2.44], 0.01);
  // bed against the left wall
  box(1.5, 0.35, 2.1, M.wood, [x - 1.5, 0.18, -1.4], 0.03);
  box(1.45, 0.2, 2.0, M.bed, [x - 1.5, 0.45, -1.35], 0.06);
  box(0.6, 0.14, 0.4, M.sheet, [x - 1.5, 0.62, -2.1], 0.06);
  box(1.5, 0.9, 0.08, M.wood, [x - 1.5, 0.6, -2.45], 0.02);
  // nightstand + lamp
  box(0.5, 0.55, 0.45, M.wood, [x - 0.45, 0.28, -2.2], 0.02);
  add(new THREE.ConeGeometry(0.16, 0.22, 20, 1, true), M.lampShade, [x - 0.45, 0.78, -2.2], [0, 0, 0], false);
  box(0.04, 0.2, 0.04, M.wood, [x - 0.45, 0.62, -2.2]);
  // a poster
  box(0.7, 0.9, 0.02, M.poster, [x - 0.4, 1.85, -2.49], 0.01);
  box(0.5, 0.25, 0.02, paint({color: '#f0d8a8'}), [x - 0.4, 2.05, -2.47], 0.01);
  const lamp = new THREE.PointLight('#ffb870', 2.2, 5, 1.8); lamp.position.set(x - 0.45, 0.95, -1.9);
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 6; scene.add(lamp);
  const screenGlow = new THREE.PointLight('#7fb6ff', 1.6, 3, 1.8); screenGlow.position.set(x + 0.2, 1.3, 0.1); scene.add(screenGlow);
}
const kid = L.person({seed: 3, hair: '#2b211c', top: '#3e8a6e', topShade: '#2c6a52', hat: false, apron: null, buttons: false,
                      zip: true, face: 'smirk', holding: 'phone', screen: '#9fd0ff'}, [X.room + 0.15, 0, -0.7], 1.78, 0.4);

// =====================================================================
// SET 2 — the apartment block, every window lit blue (x = 40)
// =====================================================================
const windows = [];
{
  const x = X.street;
  add(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({map: nightSky(0.9)}), [x, 10, -20], [0, 0, 0], false);
  add(new THREE.PlaneGeometry(30, 30), paint({map: tex(512, 512, (g, w, h) => {
    g.fillStyle = '#2a2d3a'; g.fillRect(0, 0, w, h); brush(g, w, h, '#353949', 60, 40, 0.3);
    for (let i = 0; i < 4; i++) { g.fillStyle = '#d9c98a'; g.fillRect(w / 2 - 6, i * 130 + 20, 12, 70); }
  }, [2, 2])}), [x, 0, 0], [-Math.PI / 2, 0, 0], false);
  const facade = paint({map: plaster('#7a6a8a', '#8a7a9a', '#5f526e', [3, 3])});
  box(11, 13, 1, facade, [x, 6.5, -8], 0.02);
  box(11.4, 0.3, 1.2, paint({color: '#4a3f58'}), [x, 13.1, -8], 0.02);
  const dark = paint({color: '#1a1f38'}), blue = glow('#7fc0ff', 1.15), warm = glow('#ffcf7a', 1.0);
  const frame = paint({color: '#d8cbb4'});
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
    const wx = x - 4.2 + c * 1.68, wy = 1.6 + r * 1.62;
    box(1.0, 1.15, 0.06, frame, [wx, wy, -7.47], 0.01);
    const pane = add(new THREE.PlaneGeometry(0.84, 0.99), dark, [wx, wy, -7.43], [0, 0, 0], false);
    windows.push({pane, on: 8 + ((r * 7 + c * 13) % 41) / 41 * 3.2, warm, blue, dark, keepWarm: (r * 5 + c) % 9 === 0});
  }
  // a street lamp and a parked car silhouette in the foreground
  box(0.12, 4.2, 0.12, paint({color: '#22263a'}), [x + 3.2, 2.1, -2], 0.02);
  box(0.9, 0.08, 0.12, paint({color: '#22263a'}), [x + 2.8, 4.2, -2], 0.02);
  add(new THREE.SphereGeometry(0.14, 16, 12), glow('#ffd79a', 1.6), [x + 2.4, 4.05, -2], [0, 0, 0], false);
  const streetLamp = new THREE.PointLight('#ffcf8a', 6, 9, 1.6); streetLamp.position.set(x + 2.4, 3.9, -1.8); scene.add(streetLamp);
  box(3.6, 0.9, 1.6, paint({color: '#8a3a3a'}), [x - 2.6, 0.6, -1.5], 0.25);
  box(2.0, 0.6, 1.4, paint({color: '#6e2c2c'}), [x - 2.8, 1.3, -1.5], 0.2);
  const fill = new THREE.PointLight('#6f8fff', 5, 16, 1.4); fill.position.set(x, 6, -4); scene.add(fill);
}

// =====================================================================
// SET 3 — a kitchen: an old woman, her phone, a piggy bank (x = 80)
// =====================================================================
const piggyAt = [X.kitchen + 0.42, 0.86, -0.15];
{
  const x = X.kitchen;
  const M = {wall: paint({map: plaster('#c9a77a', '#d6b88c', '#a88a62')}), floor: paint({map: tex(1024, 1024, (g, w, h) => {
              const n = 6, t = w / n;
              for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#e8dcc2' : '#7a8f9a'; g.fillRect(i * t, j * t, t, t); }
              for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 5); line(g, 0, i * t, w, i * t, 5); }
            }, [4, 4])}),
             table: paint({map: planks('#9a6a40')}), cloth: paint({color: '#c9d9c0'}), pink: paint({color: '#f2a0b4', roughness: 0.5}),
             wood: paint({color: '#6b4a32'}), sky: new THREE.MeshBasicMaterial({map: nightSky(0.8)}), cup: paint({color: '#f3ede0'})};
  add(new THREE.PlaneGeometry(10, 10), M.floor, [x, 0, 0], [-Math.PI / 2, 0, 0], false);
  box(6, 3, 0.2, M.wall, [x, 1.5, -2.4], 0.01);
  box(0.2, 3, 6, M.wall, [x - 2.2, 1.5, 0], 0.01);
  box(0.2, 3, 6, M.wall, [x + 2.2, 1.5, 0], 0.01);
  add(new THREE.PlaneGeometry(0.9, 1.0), M.sky, [x - 1.1, 1.7, -2.29], [0, 0, 0], false);
  box(1.04, 0.08, 0.14, M.wood, [x - 1.1, 2.24, -2.25]); box(1.04, 0.1, 0.2, M.wood, [x - 1.1, 1.16, -2.23]);
  box(0.08, 1.1, 0.14, M.wood, [x - 1.6, 1.7, -2.25]); box(0.08, 1.1, 0.14, M.wood, [x - 0.6, 1.7, -2.25]);
  // shelf with plates, a wall clock
  box(1.2, 0.05, 0.25, M.wood, [x + 1.0, 1.9, -2.2]);
  for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 24), M.cup, [x + 0.6 + i * 0.27, 2.04, -2.22], [Math.PI / 2, 0, 0]);
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 32), M.cup, [x + 0.3, 2.45, -2.28], [Math.PI / 2, 0, 0]);
  // the table (in front of her)
  box(1.4, 0.06, 0.8, M.table, [x + 0.1, 0.78, -0.1], 0.02);
  box(1.3, 0.02, 0.6, M.cloth, [x + 0.1, 0.82, -0.1], 0.01);
  for (const [dx, dz] of [[-0.62, -0.33], [0.62, -0.33], [-0.62, 0.33], [0.62, 0.33]]) box(0.06, 0.76, 0.06, M.table, [x + 0.1 + dx, 0.38, -0.1 + dz], 0.01);
  // the piggy bank
  const [px, py, pz] = piggyAt;
  add(new THREE.SphereGeometry(0.13, 32, 20).scale(1.3, 1, 1), M.pink, [px, py + 0.06, pz]);
  add(new THREE.CylinderGeometry(0.045, 0.05, 0.05, 20), M.pink, [px + 0.17, py + 0.07, pz], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.035, 0.06, 12), M.pink, [px + 0.09, py + 0.18, pz + s * 0.06]);
  for (const [dx, dz] of [[-0.08, -0.06], [-0.08, 0.06], [0.08, -0.06], [0.08, 0.06]]) add(new THREE.CylinderGeometry(0.025, 0.025, 0.06, 12), M.pink, [px + dx, py - 0.03, pz + dz]);
  box(0.08, 0.01, 0.015, paint({color: '#3a1f1f'}), [px, py + 0.19, pz], 0.004);
  // a tea glass
  add(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 16), paint({color: '#b5432a', roughness: 0.3}), [x - 0.35, 0.88, 0.05]);
  const lamp = new THREE.PointLight('#ffd59a', 3.2, 5, 1.8); lamp.position.set(x + 0.1, 2.2, -0.2);
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 6; scene.add(lamp);
  add(new THREE.ConeGeometry(0.24, 0.2, 24, 1, true), paint({color: '#2f5248', side: THREE.DoubleSide}), [x + 0.1, 2.35, -0.2]);
  add(new THREE.SphereGeometry(0.06, 12, 10), glow('#ffe2a8', 1.8), [x + 0.1, 2.26, -0.2], [0, 0, 0], false);
  add(new THREE.CylinderGeometry(0.006, 0.006, 0.6, 6), paint({color: '#24150f'}), [x + 0.1, 2.7, -0.2], [0, 0, 0], false);
}
const nana = L.person({seed: 8, hair: '#d9d4cc', top: '#8a5a8f', topShade: '#6a4270', hat: false, apron: null, buttons: true,
                       zip: false, face: 'down', holding: 'phone', screen: '#9fd0ff'}, [X.kitchen - 0.25, 0, -0.75], 1.62, 0.38);

// =====================================================================
// SET 4 — the calendar on a wall, tearing through the days (x = 120)
// =====================================================================
const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
const DIM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const pages = [];                                                    // 22 APR 2021, then faster and faster
{ let m = 3, d = 22, y = 2021, step = 1;
  for (let i = 0; i < 26; i++) {
    pages.push([MONTHS[m], d, y]);
    if (i > 6) step = 4; if (i > 12) step = 11; if (i > 18) step = 29;
    d += step; while (d > DIM[m]) { d -= DIM[m]; m++; if (m > 11) { m = 0; y++; } }
  }
}
const pageCanvas = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 640; return c; });
const pageTex = pageCanvas.map(c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; });
const pageDrawn = [-1, -1];
function drawPage(i, which) {
  if (pageDrawn[which] === i) return; pageDrawn[which] = i;
  const [mon, d, y] = pages[Math.min(i, pages.length - 1)], g = pageCanvas[which].getContext('2d'), w = 512, h = 640;
  g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c4382e'; g.fillRect(0, 0, w, 150);
  g.fillStyle = '#fff6e6'; g.font = `900 60px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(mon, w / 2, 62); g.font = `700 34px ${FONT}`; g.fillText(String(y), w / 2, 118);
  g.fillStyle = '#2b211c'; g.font = `900 300px ${FONT}`; g.fillText(String(d), w / 2, 400);
  line(g, 6, 6, w - 6, 6, 8); line(g, w - 6, 6, w - 6, h - 6, 10); line(g, w - 6, h - 6, 6, h - 6, 10); line(g, 6, h - 6, 6, 6, 8);
  pageTex[which].needsUpdate = true;
}
drawPage(0, 0); drawPage(0, 1);
const PAGE = [1.0, 1.25];
let calPage, tornPage;
{
  const x = X.calendar;
  add(new THREE.PlaneGeometry(10, 10), paint({map: planks('#5a4032')}), [x, 0, 0], [-Math.PI / 2, 0, 0], false);
  box(6, 3.2, 0.2, paint({map: plaster('#5d6f8f', '#6c7fa0', '#4b5a76')}), [x, 1.6, -1.2], 0.01);
  box(1.12, 1.42, 0.04, paint({color: '#3a2a20'}), [x, 1.55, -1.08], 0.01);                       // backing board
  calPage = add(new THREE.PlaneGeometry(...PAGE), paint({map: pageTex[0], roughness: 0.9}), [x, 1.52, -1.05], [0, 0, 0], false);
  tornPage = add(new THREE.PlaneGeometry(...PAGE), paint({map: pageTex[1], roughness: 0.9, side: THREE.DoubleSide}), [x, 1.52, -1.04], [0, 0, 0], false);
  for (const s of [-0.3, 0.3]) add(new THREE.TorusGeometry(0.04, 0.012, 8, 16), paint({color: '#c9c2b4', metalness: 0.4}), [x + s, 2.2, -1.03]);
  add(new THREE.SphereGeometry(0.03, 12, 10), paint({color: '#c4382e'}), [x, 2.32, -1.05]);
  const l = new THREE.PointLight('#ffe2b8', 3.0, 5, 1.8); l.position.set(x - 0.8, 2.4, 0.6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); scene.add(l);
}
function updateCalendar(t) {
  const t0 = 16.15, rate = 0.23;                                     // a new page every ~0.23 s
  const n = Math.max(0, Math.floor((t - t0) / rate));
  const i = Math.min(n, pages.length - 1);
  drawPage(i, 0);
  const local = (t - t0) / rate - n;                                 // 0..1 within the current flip
  if (t < t0 || n === 0 || n >= pages.length) { tornPage.visible = false; return; }
  drawPage(i - 1, 1);
  const k = Math.min(1, local * 1.6);
  tornPage.visible = k < 1;
  tornPage.position.set(X.calendar + 0.5 * k, 1.52 - 1.4 * k * k, -1.04 + 0.6 * k);
  tornPage.rotation.set(-0.6 * k, 0.4 * k, -1.2 * k);
}

// =====================================================================
// SET 5 — the empty office (x = 160)
// =====================================================================
const officeDust = L.dust(70, [X.office - 1.5, 0.3, -2.2], [X.office + 1.5, 2.4, 0.8], '#9fb8ff', 0.02, 0.5);
{
  const x = X.office;
  const M = {wall: paint({map: plaster('#3a4466', '#45507a', '#2e3654')}), floor: paint({map: tex(512, 512, (g, w, h) => {
              g.fillStyle = '#2f3548'; g.fillRect(0, 0, w, h); brush(g, w, h, '#3a4258', 60, 40, 0.35);
              for (let i = 0; i <= 4; i++) { line(g, i * w / 4, 0, i * w / 4, h, 3); line(g, 0, i * h / 4, w, i * h / 4, 3); }
            }, [5, 5])}),
             desk: paint({color: '#5a3e2c'}), metal: paint({color: '#4a4f5e', metalness: 0.3, roughness: 0.6}),
             black: paint({color: '#0e1018', roughness: 0.3}), paper: paint({color: '#e9e4d8', side: THREE.DoubleSide}),
             chair: paint({color: '#22252f'}), sky: new THREE.MeshBasicMaterial({map: nightSky(0.2)})};
  add(new THREE.PlaneGeometry(12, 12), M.floor, [x, 0, 0], [-Math.PI / 2, 0, 0], false);
  box(7, 3.2, 0.2, M.wall, [x, 1.6, -2.6], 0.01);
  box(0.2, 3.2, 7, M.wall, [x - 2.6, 1.6, 0], 0.01);
  box(0.2, 3.2, 7, M.wall, [x + 2.6, 1.6, 0], 0.01);
  // a wide window with blinds
  add(new THREE.PlaneGeometry(2.2, 1.4), M.sky, [x + 1.0, 1.8, -2.49], [0, 0, 0], false);
  for (let i = 0; i < 9; i++) box(2.2, 0.04, 0.03, M.metal, [x + 1.0, 1.18 + i * 0.16, -2.44], 0.005);
  // a blank plaque where a logo used to be
  box(1.0, 0.36, 0.04, M.metal, [x - 1.1, 2.3, -2.48], 0.02);
  // desk with a dead monitor
  box(1.8, 0.06, 0.8, M.desk, [x - 0.1, 0.76, -1.3], 0.02);
  for (const dx of [-0.82, 0.62]) box(0.06, 0.74, 0.7, M.desk, [x - 0.1 + dx, 0.37, -1.3], 0.01);
  box(0.9, 0.52, 0.04, M.black, [x - 0.1, 1.18, -1.55], 0.02);
  box(0.06, 0.24, 0.06, M.metal, [x - 0.1, 0.9, -1.58]); box(0.3, 0.02, 0.2, M.metal, [x - 0.1, 0.8, -1.58], 0.01);
  box(0.5, 0.02, 0.16, M.metal, [x - 0.1, 0.8, -1.2], 0.005);
  // a toppled office chair
  box(0.5, 0.08, 0.5, M.chair, [x + 0.65, 0.3, -0.5], 0.04, [0, 0.4, 1.35]);
  box(0.5, 0.6, 0.06, M.chair, [x + 0.95, 0.28, -0.45], 0.04, [0, 0.4, 1.35]);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 10), M.metal, [x + 0.42, 0.22, -0.6], [0, 0.4, 1.35]);
  add(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 5), M.metal, [x + 0.2, 0.3, -0.65], [0, 0.4, 1.35]);
  // papers everywhere
  for (let i = 0; i < 14; i++) add(new THREE.PlaneGeometry(0.21, 0.29), M.paper, [x - 1.2 + rnd() * 2.4, 0.004 + i * 0.0006, -1.6 + rnd() * 2.0], [-Math.PI / 2, 0, rnd() * 6.28], false);
  for (let i = 0; i < 4; i++) add(new THREE.PlaneGeometry(0.21, 0.29), M.paper, [x - 0.5 + i * 0.25, 0.795 + i * 0.001, -1.2 + (i % 2) * 0.12], [-Math.PI / 2, 0, i], false);
  // an open, empty filing drawer
  box(0.5, 0.9, 0.5, M.metal, [x - 2.15, 0.45, -1.9], 0.02);
  box(0.44, 0.25, 0.5, M.metal, [x - 2.15, 0.62, -1.5], 0.02);
  const moon = new THREE.PointLight('#8fa8ff', 10, 8, 1.5); moon.position.set(x + 1.0, 2.0, -1.6);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.radius = 5; scene.add(moon);
}

// =====================================================================
// SET 6 — title cards (x = 200)
// =====================================================================
const card = (draw) => { const m = new THREE.MeshBasicMaterial({map: tex(1080, 1920, draw), toneMapped: false}); m.color.setScalar(0.72); return m; };
const cardYears = card((g, w, h) => {
  g.fillStyle = '#0d0f1a'; g.fillRect(0, 0, w, h); brush(g, w, h, '#151a2e', 50, 120, 0.4);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ff5a4a'; g.font = `900 250px ${FONT}`; g.fillText('11,196', w / 2, h * 0.43);
  g.fillStyle = '#f3e7d2'; g.font = `900 150px ${FONT}`; g.fillText('YEARS', w / 2, h * 0.43 + 210);
  g.fillStyle = '#9aa4c4'; g.font = `600 46px ${FONT}`; g.fillText('in prison.', w / 2, h * 0.43 + 330);
});
const cardTitle = card((g, w, h) => {
  g.fillStyle = '#0d0f1a'; g.fillRect(0, 0, w, h); brush(g, w, h, '#151a2e', 50, 120, 0.4);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#f3e7d2'; g.font = `900 120px ${FONT}`; g.fillText('THE', w / 2, h * 0.36);
  g.fillText('COLLAPSE', w / 2, h * 0.36 + 130); g.fillText('FILES', w / 2, h * 0.36 + 260);
  g.fillStyle = '#ff5a4a'; g.fillRect(w / 2 - 260, h * 0.36 + 360, 520, 10);
  g.fillStyle = '#9aa4c4'; g.font = `700 60px ${FONT}`; g.fillText('FILE #01 · THODEX', w / 2, h * 0.36 + 450);
  g.font = `500 44px ${FONT}`; g.fillText('full story on the channel', w / 2, h * 0.36 + 560);
});
const cardA = add(new THREE.PlaneGeometry(3.6, 6.4), cardYears, [X.card, 3.2, -4], [0, 0, 0], false);
const cardB = add(new THREE.PlaneGeometry(3.6, 6.4), cardTitle, [X.card + 10, 3.2, -4], [0, 0, 0], false);

// =====================================================================
// SET 7 — POV: the phone in your hands, over a bed sheet (x = 240)
// =====================================================================
const phonePos = [X.phone, 0.9, 0];
{
  const [x, y, z] = phonePos;
  add(new THREE.PlaneGeometry(6, 6), paint({map: tex(512, 512, (g, w, h) => {
    g.fillStyle = '#3f6fa8'; g.fillRect(0, 0, w, h); brush(g, w, h, '#4d7db8', 80, 50, 0.35); brush(g, w, h, '#335d90', 60, 40, 0.3);
  }, [3, 3])}), [x, y - 0.5, z], [-Math.PI / 2, 0, 0], false);
  const body = box(0.085, 0.17, 0.012, paint({color: '#1d1f26', roughness: 0.4}), [x, y, z], 0.01, [-0.55, 0, 0]);
  add(new THREE.PlaneGeometry(0.074, 0.152), screenMat, [x, y + 0.0035, z + 0.0055], [-0.55, 0, 0], false);
  const g2 = new THREE.PointLight('#7fb6ff', 1.2, 1.5, 1.8); g2.position.set(x, y + 0.2, z + 0.2); scene.add(g2);
  scene.add(new THREE.PointLight('#ffb870', 0.8, 3, 1.8).translateX(x - 0.6).translateY(y + 0.4).translateZ(z - 0.4));
}

// ---------- global light; per-shot mood ----------
const hemi = new THREE.HemisphereLight('#5a72c4', '#2a1b2e', 1.3); scene.add(hemi);
const MOOD = {
  room:     {fog: 0.15, fc: '#26305c', hemi: 1.25, bg: '#121831'},
  phone:    {fog: 0.25, fc: '#1a2450', hemi: 0.9, bg: '#121831'},
  street:   {fog: 0.035, fc: '#1e2a5a', hemi: 1.0, bg: '#0b1338'},
  kitchen:  {fog: 0.14, fc: '#3a3044', hemi: 1.35, bg: '#1d1a2a'},
  calendar: {fog: 0.12, fc: '#26305c', hemi: 1.2, bg: '#121831'},
  office:   {fog: 0.11, fc: '#161d3c', hemi: 1.1, bg: '#0a0d1c'},
  card:     {fog: 0.0, fc: '#0d0f1a', hemi: 1.0, bg: '#0d0f1a'},
};
const mood = (name) => { const m = MOOD[name]; scene.fog.density = m.fog; scene.fog.color.set(m.fc); hemi.intensity = m.hemi; scene.background.set(m.bg); };

// POV phone shot: camera over the phone, hands at its sides, screen state by t
function phoneShot(t, k, state) {
  mood('phone');
  const [x, y, z] = phonePos;
  camera.position.set(...mix([x + 0.02, y + 0.22, z + 0.36], [x, y + 0.2, z + 0.31], smooth(k)));
  camera.lookAt(x, y - 0.035, z + 0.01);
  drawScreen(state(t).name, state(t).spin);
}

L.play({
  seconds: 30,
  captions: [
    [0.15, 1.9, 'April 2021.'], [2.1, 3.9, 'Turkey.'],
    [4.1, 5.9, 'Just a few days,'], [6.1, 7.9, 'it said.'],
    [8.1, 9.0, 'Hundreds'], [9.0, 9.9, 'of thousands.'], [10.1, 11.9, 'Same screen.'],
    [12.1, 13.9, 'Their savings'], [14.1, 15.9, 'were inside.'],
    [16.1, 17.9, 'The maintenance'], [18.1, 19.9, 'never ended.'],
    [20.1, 22.4, 'The founder?'], [22.6, 24.9, 'Already gone.'],
  ],
  shots: [
    // 0–2  the bedroom: he opens the app, relaxed
    {from: 0, to: 2, zoom: {punches: [[0, 0.2], [1.2, 0.12]]}, focusOn: () => kid.position.toArray(),
     camera(t, k) {
       mood('room');
       camera.position.set(...mix([X.room + 0.75, 1.3, 2.3], [X.room + 0.6, 1.28, 2.05], smooth(k))); camera.lookAt(X.room + 0.05, 1.1, -0.7);
       L.face(kid);
       L.act(kid, {face: 'smirk', tilt: -4 + 4 * k, lean: 2, blink: t > 1.3 && t < 1.37});
     }},
    // 2–4  POV: UNDER MAINTENANCE
    {from: 2, to: 4, fade: 0, zoom: {start: 1.0, creep: 0.08, punches: [[2.0, 0.5, 0.14]]}, focusOn: () => phonePos,
     camera(t, k) { phoneShot(t, k, () => ({name: 'down'})); }},
    // 4–6  close on him: confused
    {from: 4, to: 6, zoom: {start: 1.2, creep: 0.08, punches: [[4.5, 0.55, 0.12]]}, focusOn: () => kid.position.toArray(),
     camera(t, k) {
       mood('room');
       camera.position.set(...mix([X.room - 0.2, 1.3, 1.35], [X.room - 0.15, 1.3, 1.15], smooth(k))); camera.lookAt(X.room + 0.15, 1.3, -0.7);
       L.face(kid);
       const s = smooth(at(t, 4.3, 4.7));
       L.act(kid, {face: t < 4.5 ? 'smirk' : 'shock', tilt: 8 * s, lean: -3 * s, blink: t > 4.45 && t < 4.52});
     }},
    // 6–8  POV: he refreshes -> loading -> maintenance again
    {from: 6, to: 8, fade: 0, zoom: {start: 1.1, creep: 0.1, punches: [[7.2, 0.45, 0.12]]}, focusOn: () => phonePos,
     camera(t, k) { phoneShot(t, k, (t) => t < 7.2 ? {name: 'load', spin: t * 9} : {name: 'down'}); }},
    // 8–10  outside: the whole block, crane up as windows light blue
    {from: 8, to: 10, zoom: {start: 1.0, punches: [[9.0, 0.12, 0.6]]}, focusOn: () => [X.street, 6, -8],
     camera(t, k) {
       mood('street');
       camera.position.set(...mix([X.street + 0.5, 1.4, 13.5], [X.street + 0.3, 2.8, 12.0], ease(k))); camera.lookAt(X.street, 6.4, -8);
     }},
    // 10–12  closer on a corner of windows, the last ones flick on
    {from: 10, to: 12, fade: 0, zoom: {start: 1.3, punches: [[10.0, 0.2, 0.4]]}, focusOn: () => [X.street - 1.6, 8, -7.4],
     camera(t, k) {
       mood('street');
       camera.position.set(...mix([X.street - 1.0, 6.2, -1.0], [X.street - 1.3, 6.6, -1.4], smooth(k))); camera.lookAt(X.street - 1.7, 8.2, -7.5);
     }},
    // 12–14  the kitchen: an old woman stares at the same screen
    {from: 12, to: 14, zoom: {punches: [[12.0, 0.2], [13.0, 0.1]]}, focusOn: () => nana.position.toArray(),
     camera(t, k) {
       mood('kitchen');
       camera.position.set(...mix([X.kitchen + 0.7, 1.25, 2.1], [X.kitchen + 0.55, 1.22, 1.85], smooth(k))); camera.lookAt(X.kitchen - 0.1, 1.05, -0.6);
       L.face(nana);
       L.act(nana, {face: 'down', tilt: 6 - 4 * k, lean: -2, blink: t > 13.2 && t < 13.27});
     }},
    // 14–16  low on the piggy bank, her soft behind it; she looks up, worried
    {from: 14, to: 16, zoom: {start: 1.15, creep: 0.08, punches: [[14.9, 0.45, 0.14]]}, focusOn: () => piggyAt,
     camera(t, k) {
       mood('kitchen');
       camera.position.set(...mix([X.kitchen + 1.15, 1.08, 1.25], [X.kitchen + 1.05, 1.06, 1.05], smooth(k))); camera.lookAt(piggyAt[0] - 0.35, 1.08, piggyAt[2] - 0.3);
       L.face(nana);
       L.act(nana, {face: t < 14.9 ? 'down' : 'tired', tilt: -4 * smooth(at(t, 14.8, 15.3)), blink: t > 14.85 && t < 14.92});
     }},
    // 16–18  the calendar tears through the months
    {from: 16, to: 18, zoom: {start: 1.1, creep: 0.35}, focusOn: () => [X.calendar, 1.52, -1.05],
     camera(t, k) {
       mood('calendar');
       camera.position.set(...mix([X.calendar + 0.25, 1.5, 2.0], [X.calendar + 0.15, 1.52, 1.7], smooth(k))); camera.lookAt(X.calendar, 1.5, -1.05);
       updateCalendar(t);
     }},
    // 18–20  back on him, much later: worn out, still the blue glow
    {from: 18, to: 20, zoom: {start: 1.25, creep: 0.08, punches: [[18.8, 0.5, 0.12]]}, focusOn: () => kid.position.toArray(),
     camera(t, k) {
       mood('room');
       camera.position.set(...mix([X.room + 0.55, 1.25, 1.4], [X.room + 0.48, 1.27, 1.2], smooth(k))); camera.lookAt(X.room + 0.15, 1.08, -0.7);
       L.face(kid);
       L.act(kid, {face: t < 18.8 ? 'tired' : 'angry', tilt: -6, lean: 4 * smooth(at(t, 18.6, 19.2)), blink: t > 18.75 && t < 18.82});
     }},
    // 20–22.5  the office: slow push in through the dark
    {from: 20, to: 22.5, zoom: {start: 1.0, creep: 0.25}, focusOn: () => [X.office - 0.1, 1.0, -1.4],
     camera(t, k) {
       mood('office');
       camera.position.set(...mix([X.office - 0.3, 1.6, 4.2], [X.office - 0.2, 1.5, 2.6], ease(k))); camera.lookAt(X.office, 0.9, -1.3);
     }},
    // 22.5–25  low on the toppled chair, the dead monitor behind
    {from: 22.5, to: 25, zoom: {start: 1.1, creep: 0.08, punches: [[22.6, 0.45, 0.14]]}, focusOn: () => [X.office + 0.6, 0.3, -0.5],
     camera(t, k) {
       mood('office');
       camera.position.set(...mix([X.office + 1.9, 0.75, 1.6], [X.office + 1.7, 0.72, 1.3], smooth(k))); camera.lookAt(X.office + 0.2, 0.6, -1.0);
     }},
    // 25–27.5  11,196 YEARS
    {from: 25, to: 27.5, fade: 0.35, zoom: {start: 0.85, creep: 0.05, punches: [[25.0, 0.2, 0.12]]}, focusOn: () => [X.card, 3.2, -4],
     camera(t, k) { mood('card'); camera.position.set(X.card, 3.2, 3.3); camera.lookAt(X.card, 3.2, -4); }},
    // 27.5–30  title card
    {from: 27.5, to: 30, zoom: {start: 0.95, creep: 0.08}, focusOn: () => [X.card + 10, 3.2, -4],
     camera(t, k) { mood('card'); camera.position.set(X.card + 10, 3.2, 3.3); camera.lookAt(X.card + 10, 3.2, -4); }},
  ],
  world(t) {
    for (const w of windows) w.pane.material = w.keepWarm ? w.warm : (t >= w.on ? w.blue : w.dark);
    officeDust.position.y = t * 0.02; officeDust.rotation.y = t * 0.02;
  },
});
