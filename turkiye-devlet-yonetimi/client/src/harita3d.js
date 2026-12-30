// Ana ekran: 81 ilin gerçek sınırlarından üretilmiş 3D Türkiye haritası
import { Scene, PerspectiveCamera, Shape, ExtrudeGeometry, MeshStandardMaterial, Mesh, Color, HemisphereLight, DirectionalLight, BufferGeometry, LineSegments, LineBasicMaterial, Float32BufferAttribute, InstancedMesh, BoxGeometry, Matrix4, PlaneGeometry, Raycaster, Vector2, Vector3, Fog, CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { S, olay } from './baglanti.js';
import { M, kalite, cevreDoku } from './motor.js';
import { ILLER } from '../../shared/iller.js';
import { IL } from '../../shared/yetki.js';

// Sıralı ölçekler: açık = düşük, koyu = yüksek; memnuniyet gibi iki yönlü göstergelerde orta ton nötr
const RAMPA = { iyi: ['#e9dcc3', '#bfcfb0', '#7fb39b', '#3d8f86', '#175f66'], kotu: ['#e9dcc3', '#e8bf8f', '#dc8f62', '#bf5a45', '#8a2b35'], iki: ['#9d3a3f', '#d28d6f', '#e6dcc6', '#86b39d', '#2b7a74'] };
export const KATMAN = {
  memnuniyet: { ad: 'Memnuniyet', al: i => i.memnuniyet, r: 'iki', a: 35, b: 65, y: v => v.toFixed(0) }, issizlik: { ad: 'İşsizlik', al: i => i.issizlik, r: 'kotu', a: 4, b: 18, y: v => '%' + v.toFixed(1).replace('.', ',') },
  gelir: { ad: 'Kişi başına gelir', al: i => i.gelir, r: 'iyi', a: 4, b: 22, y: v => v.toFixed(1).replace('.', ',') + ' bin $' }, nufus: { ad: 'Nüfus', al: i => Math.log10(i.nufus), r: 'iyi', a: 4.9, b: 7.2, y: (v, i) => i ? i.nufus.toLocaleString('tr-TR') : Math.round(10 ** v / 1e3).toLocaleString('tr-TR') + ' bin' },
  altyapi: { ad: 'Altyapı', al: i => i.altyapi, r: 'iyi', a: 25, b: 80, y: v => v.toFixed(0) }, saglik: { ad: 'Sağlık', al: i => i.saglik, r: 'iyi', a: 30, b: 80, y: v => v.toFixed(0) }, egitim: { ad: 'Eğitim', al: i => i.egitim, r: 'iyi', a: 30, b: 80, y: v => v.toFixed(0) },
  guvenlik: { ad: 'Güvenlik', al: i => i.guvenlik, r: 'iyi', a: 30, b: 85, y: v => v.toFixed(0) }, hazirlik: { ad: 'Afet hazırlığı', al: i => i.hazirlik, r: 'iyi', a: 20, b: 75, y: v => v.toFixed(0) }, risk: { ad: 'Deprem riski', al: i => IL[i.id].risk, r: 'kotu', a: 1, b: 3, y: v => ['', 'Düşük', 'Orta', 'Yüksek'][Math.round(v)] },
};
const renkler = Object.fromEntries(Object.entries(RAMPA).map(([k, v]) => [k, v.map(x => new Color(x))])), gec = new Color();
export const rampa = k => RAMPA[KATMAN[k].r];
export function degerRenk(k, i) { const K = KATMAN[k], r = renkler[K.r], t = Math.max(0, Math.min(0.9999, (K.al(i) - K.a) / (K.b - K.a))) * 4, j = Math.floor(t); return gec.copy(r[j]).lerp(r[j + 1], t - j); }

export class Harita3D {
  constructor() {
    this.sahne = new Scene(); this.sahne.background = new Color('#14232b'); this.sahne.fog = new Fog('#14232b', 150, 330); this.sahne.environment = cevreDoku(); this.sahne.environmentIntensity = 0.35;
    this.kamera = new PerspectiveCamera(38, 1, 1, 900); this.h = { x: 0, z: 3, d: 125, a: 0, e: 0.95 }; this.g = { ...this.h }; this.katman = 'gelir'; this.il = {}; this.meshler = []; this.kirli = true; this.secili = null; this.ozelRenk = null; this.isaret = new Map();
    this.sahne.add(new HemisphereLight('#dfeaf0', '#33454b', 1.15)); const g = this.gunes = new DirectionalLight('#fff1da', 2.0); g.position.set(-55, 75, 35); g.castShadow = true; Object.assign(g.shadow.camera, { left: -90, right: 90, top: 55, bottom: -55, near: 10, far: 220 }); g.shadow.mapSize.setScalar(kalite().golge || 512); g.shadow.bias = -0.0015; g.shadow.normalBias = 0.12; this.sahne.add(g);
    // Deniz: eşderinlik hissi veren ince dokulu düzlem
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#2b6272'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(150,200,205,${Math.random() * 0.05})`; x.beginPath(); const y = Math.random() * 256, w = Math.random() * 256; x.moveTo(w, y); x.quadraticCurveTo(w + 14, y - 2, w + 28, y); x.stroke(); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(55, 55);
    const d = new Mesh(new PlaneGeometry(1600, 1600), new MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.1 })); d.rotation.x = -Math.PI / 2; d.receiveShadow = true; this.sahne.add(d); this.deniz = t;
    this.etiket = document.getElementById('etiketler'); this.isin = new Raycaster(); this.kanca = [olay('d:il', () => this.boya()), olay('d:olay', () => this.isaretle()), olay('d:secim', () => this.boya()), olay('d:miting', () => this.isaretle())]; this.girdi();
  }
  async yukle() {
    const v = await (await fetch('/harita.json')).json(), lm = new LineBasicMaterial({ color: '#22363c', transparent: true, opacity: 0.8 });
    for (const i of ILLER) {
      const cizgi = [], sek = v[i.p].map(h => { const s = new Shape(); for (let k = 0; k < h.length; k += 2) s[k ? 'lineTo' : 'moveTo'](h[k] / 100, -h[k + 1] / 100); for (let k = 0; k < h.length; k += 2) { const m = (k + 2) % h.length; cizgi.push(h[k] / 100, 1.02, h[k + 1] / 100, h[m] / 100, 1.02, h[m + 1] / 100); } return s; });
      const ge = new ExtrudeGeometry(sek, { depth: 1, bevelEnabled: false }); ge.rotateX(-Math.PI / 2); const m = new Mesh(ge, [new MeshStandardMaterial({ roughness: 0.82 }), new MeshStandardMaterial({ color: '#5a6a68', roughness: 0.9 })]); m.scale.y = m.userData.y = 1.4 + Math.min(2.2, i.nufus / 7e6) * 0.5; m.userData.p = i.p; m.castShadow = m.receiveShadow = true; const lg = new BufferGeometry(); lg.setAttribute('position', new Float32BufferAttribute(cizgi, 3)); m.add(new LineSegments(lg, lm)); this.il[i.p] = m; this.meshler.push(m); this.sahne.add(m);
    }
    // Nüfusa göre küçük kent siluetleri
    const bl = []; for (const i of ILLER) { const n = Math.min(34, Math.round(2 + Math.sqrt(i.nufus / 1e5) * 2.4)); for (let k = 0; k < n; k++) { const a = k * 2.4, r = Math.sqrt(k) * 0.4, s = Math.sin(i.p * 91 + k * 47) * 0.5 + 0.5; bl.push([i.x + Math.cos(a) * r, i.z + Math.sin(a) * r, 0.24 + s * 0.2, (0.4 + s * 0.9) * (1 + Math.min(2.4, i.nufus / 4e6)) * (1 - r / 4), this.il[i.p].userData.y]); } }
    const im = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new MeshStandardMaterial({ color: '#f4efe3', roughness: 0.6 }), bl.length), mt = new Matrix4(); bl.forEach(([x, z, w, h, y], k) => im.setMatrixAt(k, mt.makeScale(w, Math.max(0.1, h), w).setPosition(x, y, z))); im.castShadow = kalite().golge > 1024; this.sahne.add(im);
    this.hazir = true; this.boya(); this.isaretle();
  }
  katmanSec(k, ozel = null) { this.katman = k; this.ozelRenk = ozel; this.boya(); }
  boya() { if (!this.hazir) return; for (const p in this.il) { const i = S.al('il', p); if (!i) continue; const o = this.ozelRenk?.(+p); this.il[p].material[0].color.copy(o ? gec.set(o) : degerRenk(this.katman in KATMAN ? this.katman : 'memnuniyet', i)); } this.kirli = true; }
  sec(p) { if (this.secili) this.il[this.secili].material[0].emissive.set(0); this.secili = p; if (p) { const i = IL[p]; this.il[p].material[0].emissive.set('#5b3a12'); this.g.x = i.x; this.g.z = i.z + (innerWidth < 800 ? 16 : 0); this.g.d = Math.min(this.g.d, 72); if (innerWidth >= 800) this.g.x = i.x + 13; } this.kirli = true; }
  genel() { this.sec(null); this.sigdir(); this.kirli = true; }
  // Bütün ülkeyi panellerin açıkta bıraktığı alana sığdırır
  sigdir() {
    const w = innerWidth, h = innerHeight, oy = document.body.classList.contains('oyunda'), genis = w >= 900, b = !oy ? (genis ? [0, 0, 440, 0] : [0, 0, 0, 0]) : genis ? [70, 176, 90, 320] : h > 600 ? [150, 6, 350, 6] : [60, 6, 130, 6];
    const e = 1.02, tn = Math.tan(19 * Math.PI / 180), bw = w - b[1] - b[3], bh = h - b[0] - b[2], T = 171, H = 74 * Math.sin(e) + 6, d = Math.max(T * h / (2 * tn * bw), H * h / (2 * tn * Math.max(120, bh))), pb = 2 * tn * d / h;
    Object.assign(this.g, { x: 1 + (b[3] - b[1]) / 2 * pb, z: 3 + (b[2] - b[0]) / 2 * pb / Math.sin(e), d: Math.min(600, d), a: 0, e });
  }
  isaretle() {
    if (!this.hazir) return; const g = new Map(); for (const v of S.hepsi('olay')) if (['aktif', 'mudahale'].includes(v.durum) && v.iller.length) g.set('o' + v.id, { p: v.iller[0], sinif: 'isaret olay s' + v.seviye + (v.durum === 'mudahale' ? ' mud' : ''), ad: v.ad, hedef: 'olay:' + v.id }); for (const m of S.hepsi('miting')) g.set('m' + m.id, { p: m.il, sinif: 'isaret miting', ad: 'Miting', hedef: 'secim' });
    for (const [k, e] of this.isaret) if (!g.has(k)) { e.remove(); this.isaret.delete(k); }
    for (const [k, v] of g) { let e = this.isaret.get(k); if (!e) { e = document.createElement('button'); e.onclick = () => this.tikIsaret?.(e.dataset.h); this.etiket.append(e); this.isaret.set(k, e); } e.className = v.sinif; e.textContent = v.ad; e.dataset.h = v.hedef; e.p = v.p; } this.kirli = true;
  }
  girdi() {
    const t = M.r.domElement, el = new Map(); let tas = 0, pin = 0;
    const kay = (dx, dy) => { const k = this.g.d * 0.0011; this.g.x -= dx * k; this.g.z -= dy * k * 1.2; this.g.x = Math.max(-66, Math.min(80, this.g.x)); this.g.z = Math.max(-40, Math.min(80, this.g.z));  this.kirli = true; };
    t.addEventListener('pointerdown', e => { if (M.sahne !== this) return; el.set(e.pointerId, [e.clientX, e.clientY]); tas = 0; t.setPointerCapture(e.pointerId); if (el.size === 2) { const [a, b] = [...el.values()]; pin = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    t.addEventListener('pointermove', e => { if (M.sahne !== this) return; const o = el.get(e.pointerId); if (!o) { if (e.pointerType === 'mouse') this.uzerinde(e); return; } const dx = e.clientX - o[0], dy = e.clientY - o[1]; el.set(e.pointerId, [e.clientX, e.clientY]); tas += Math.abs(dx) + Math.abs(dy); if (el.size === 1) { if (e.buttons === 2) { this.g.a -= dx * 0.004; this.g.e = Math.max(0.35, Math.min(1.45, this.g.e + dy * 0.004)); this.kirli = true; } else kay(dx, dy); } else { const [a, b] = [...el.values()], u = Math.hypot(a[0] - b[0], a[1] - b[1]); this.yakin(pin / u); pin = u; kay(dx / 2, dy / 2); } });
    const son = e => { if (!el.delete(e.pointerId) || M.sahne !== this) return; if (tas < 8 && !el.size) { const p = this.bul(e); this.tik?.(p); } }; t.addEventListener('pointerup', son); t.addEventListener('pointercancel', e => el.delete(e.pointerId)); t.addEventListener('contextmenu', e => e.preventDefault());
    t.addEventListener('wheel', e => { if (M.sahne !== this) return; e.preventDefault(); this.yakin(Math.exp(Math.sign(e.deltaY) * Math.min(80, Math.abs(e.deltaY)) * 0.0018)); }, { passive: false });
  }
  yakin(k) { this.g.d = Math.max(22, Math.min(600, this.g.d * k)); this.kirli = true; }
  bul(e) { this.isin.setFromCamera(new Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), this.kamera); return this.isin.intersectObjects(this.meshler, false)[0]?.object.userData.p ?? null; }
  uzerinde(e) { const z = performance.now(); if (z - (this.uz || 0) < 50) return; this.uz = z; const p = this.hazir ? this.bul(e) : null; if (p !== this.uzP) { this.uzP = p; this.uzerineGel?.(p); this.kirli = true; } M.r.domElement.style.cursor = p ? 'pointer' : ''; this.uzYer?.(e.clientX, e.clientY); }
  boyut(w, h) { this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix(); if (!this.ilkBoyut) { this.sigdir(); Object.assign(this.h, this.g, { d: this.g.d * 1.6, e: 1.3 }); this.ilkBoyut = 1; } this.kirli = true; }
  baslat() { this.etiket.hidden = false; this.kirli = true; } durdur() { this.etiket.hidden = true; M.r.domElement.style.cursor = ''; }
  guncelle(dt) {
    let har = this.kirli; this.kirli = false; const k = 1 - Math.exp(-dt * 6); for (const a in this.h) { const f = this.g[a] - this.h[a]; if (Math.abs(f) > 0.002) { this.h[a] += f * k; har = true; } }
    for (const m of this.meshler) { const h = m.userData.y + (m.userData.p === this.secili ? 1.6 : m.userData.p === this.uzP ? 0.5 : 0), f = h - m.scale.y; if (Math.abs(f) > 0.004) { m.scale.y += f * k * 1.4; har = true; } }
    if (!har) return false; const { x, z, d, a, e } = this.h; this.kamera.position.set(x + Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, z + Math.cos(a) * Math.cos(e) * d); this.kamera.lookAt(x, 0, z); this.sahne.fog.near = d + 40; this.sahne.fog.far = d + 220; this.kamera.updateMatrixWorld();
    const v = new Vector3(), say = {}; for (const el of this.isaret.values()) { const i = IL[el.p], s = say[el.p] = (say[el.p] || 0) + 1; v.set(i.x, 3.4, i.z).project(this.kamera); el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight - (s - 1) * 26).toFixed(1)}px) translate(-50%,-100%)`; }
  }
}
