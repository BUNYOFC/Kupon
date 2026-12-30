// Çizim motoru: tek WebGL bağlamı, kalite ayarı, kare hızına göre uyarlanan çözünürlük
import { WebGLRenderer, ACESFilmicToneMapping, PCFShadowMap, SRGBColorSpace, PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export const mobil = matchMedia('(pointer: coarse)').matches || innerWidth < 800;
const KALITE = { dusuk: { dpr: 1, golge: 0 }, orta: { dpr: 1.5, golge: 1024 }, yuksek: { dpr: 2, golge: 2048 } };
export const M = { r: null, sahne: null, kaliteAd: localStorage.getItem('kalite') || (mobil ? 'orta' : 'yuksek'), dpr: 1, fps: 60, hata: null };
let son = 0, top = 0, n = 0, cevre;
export const kalite = () => KALITE[M.kaliteAd] || KALITE.orta;
export function motorBaslat(tuval) {
  try { M.r = new WebGLRenderer({ canvas: tuval, antialias: M.kaliteAd !== 'dusuk', powerPreference: 'high-performance' }); } catch { M.hata = 'Cihazınız 3D görüntülemeyi (WebGL) desteklemiyor veya kapalı.'; return false; }
  M.r.toneMapping = ACESFilmicToneMapping; M.r.toneMappingExposure = 1; M.r.outputColorSpace = SRGBColorSpace; M.r.shadowMap.type = PCFShadowMap; uygula();
  const p = new PMREMGenerator(M.r); cevre = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose();
  addEventListener('resize', boyut); boyut(); M.r.setAnimationLoop(kare); return true;
}
export const cevreDoku = () => cevre;
function uygula() { M.dpr = Math.min(devicePixelRatio || 1, kalite().dpr); M.r.shadowMap.enabled = kalite().golge > 0; }
export function kaliteSec(k) { M.kaliteAd = k; localStorage.setItem('kalite', k); uygula(); boyut(); M.sahne?.kaliteDegisti?.(); }
function boyut() { M.r.setPixelRatio(M.dpr); M.r.setSize(innerWidth, innerHeight); M.sahne?.boyut?.(innerWidth, innerHeight); }
export function sahneSec(s) { if (M.sahne === s) return; M.sahne?.durdur?.(); M.sahne = s; s?.boyut?.(innerWidth, innerHeight); s?.baslat?.(); son = 0; }
function kare(t) {
  if (document.hidden || !M.sahne) return; const dt = son ? Math.min(0.1, (t - son) / 1000) : 0.016; son = t;
  if (M.sahne.guncelle(dt, t / 1000) !== false) M.r.render(M.sahne.sahne, M.sahne.kamera);
  top += dt; if (++n >= 90) { M.fps = n / top; n = top = 0; if (M.sahne.surekli) { const ust = Math.min(devicePixelRatio || 1, kalite().dpr); if (M.fps < 32 && M.dpr > 0.75) { M.dpr = Math.max(0.75, M.dpr - 0.25); boyut(); } else if (M.fps > 56 && M.dpr < ust) { M.dpr = Math.min(ust, M.dpr + 0.125); boyut(); } } }
}
