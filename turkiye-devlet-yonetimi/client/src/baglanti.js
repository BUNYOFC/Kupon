// Sunucu bağlantısı ve istemci tarafı durum deposu
import { useEffect, useReducer } from 'preact/hooks';
import * as Y from '../../shared/yetki.js';
const T = new Map(), dinleyici = new Set(), olaylar = new Map();
let ws, no = 0, bek = new Map(), gunR = 0, gunZ = 0, denem = 0, istek = new Set(), kapali = false;
const tab = t => { let m = T.get(t); if (!m) T.set(t, m = new Map()); return m; };
export const S = { al: (t, i) => T.get(t)?.get(String(i)), hepsi: t => tab(t).values(), dizi: t => [...tab(t).values()] };
export const O = { uid: null, n: 0, oylar: [], gunMs: 120000, bagli: false, surum: 0, okunmamis: {}, durakla: false };
export const gun = () => O.durakla ? gunR : gunR + (Date.now() - gunZ) / O.gunMs;
export const ben = () => S.al('oyuncu', O.uid);
export const olay = (ad, f) => { let s = olaylar.get(ad); if (!s) olaylar.set(ad, s = new Set()); s.add(f); return () => s.delete(f); };
export const tetikle = (ad, v) => olaylar.get(ad)?.forEach(f => f(v));
let planli = 0; const bildirDegisim = (k) => { O.surum++; k?.forEach(t => tetikle('d:' + t)); if (!planli) planli = requestAnimationFrame(() => { planli = 0; dinleyici.forEach(f => f()); }); };
export const yenile = () => bildirDegisim();
export function useDurum() { const [, f] = useReducer(x => x + 1, 0); useEffect(() => { dinleyici.add(f); return () => dinleyici.delete(f); }, []); return S; }
export function oyuncu(uid) { const o = S.al('oyuncu', uid); if (!o && uid && O.bagli) { if (!istek.size) setTimeout(() => { const ids = [...istek].slice(0, 100); istek.clear(); yap('oyuncu.getir', { ids }).then(r => { r.forEach(o => tab('oyuncu').set(o.id, o)); bildirDegisim(); }).catch(() => {}); }, 60); istek.add(uid); } return o || { id: uid, ad: '…', avatar: null }; }
export const unvan = uid => Y.unvan(S, uid);
const uygula = (k, s) => { for (const t in k || {}) for (const o of k[t]) tab(t).set(o.id, o); for (const t in s || {}) for (const i of s[t]) tab(t).delete(i); };
export const gonder = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
export function yap(ad, v = {}) { return new Promise((c, r) => { if (ws?.readyState !== 1) return r(new Error('Sunucu bağlantısı yok.')); const id = ++no, z = setTimeout(() => { bek.delete(id); r(new Error('Sunucu yanıt vermedi.')); }, 12000); bek.set(id, m => { clearTimeout(z); if (m.oylar) { O.oylar = m.oylar; yenile(); } m.ok ? c(m.v) : r(new Error(m.hata)); }); gonder({ t: 'e', id, ad, v }); }); }
export async function api(yol, v) { const r = await fetch('/api/' + yol, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) }).catch(() => { throw new Error('Sunucuya ulaşılamıyor.'); }); const j = await r.json(); if (!r.ok) throw new Error(j.hata || 'Hata oluştu.'); return j; }
export function baglan(token) {
  kapali = false; ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); const w = ws;
  ws.onopen = () => gonder({ t: 'giris', token });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    switch (m.t) {
      case 'hos': T.clear(); for (const t in m.durum) tab(t); uygula(m.durum); uygula(m.ozel); Object.assign(O, { uid: m.uid, n: m.n, oylar: m.oylar, gunMs: m.gunMs, bagli: true, durakla: !!S.al('dunya', 'ana').duraklat }); gunR = m.gun; gunZ = Date.now(); denem = 0; tetikle('hos'); bildirDegisim(T.keys() ? [...T.keys()] : []); break;
      case 'p': uygula(m.k, m.s); gunR = m.g; gunZ = Date.now(); if (m.k?.dunya) { O.gunMs = m.k.dunya[0].gunMs; O.durakla = !!m.k.dunya[0].duraklat; } if (m.k?.haber) tetikle('haber', m.k.haber); bildirDegisim([...new Set([...Object.keys(m.k || {}), ...Object.keys(m.s || {})])]); break;
      case 'ozel': for (const t in m.ozel) T.set(t, new Map(m.ozel[t].map(o => [o.id, o]))); bildirDegisim(Object.keys(m.ozel)); break;
      case 'g': gunR = m.g; gunZ = Date.now(); O.gunMs = m.ms; O.durakla = m.d; break;
      case 'r': bek.get(m.id)?.(m); bek.delete(m.id); break;
      case 'red': kapali = true; tetikle('cikis', ''); break;
      case 'atildi': kapali = true; tetikle('cikis', m.neden); break;
      default: tetikle(m.t, m);
    }
  };
  ws.onclose = () => { if (w !== ws) return; O.bagli = false; bek.forEach(f => f({ ok: false, hata: 'Bağlantı koptu.' })); bek.clear(); bildirDegisim(); if (!kapali) setTimeout(() => baglan(token), Math.min(15000, 800 * 2 ** denem++) * (0.7 + Math.random() * 0.6)); };
}
export const kopar = () => { kapali = true; O.bagli = false; ws?.close(); };
