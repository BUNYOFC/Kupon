// Yetki kuralları. S: { al(tur,id), hepsi(tur) } arayüzlü durum deposu (sunucu ve istemcide aynı).
// Sunucu her işlemde bunu uygular; istemci yalnızca butonları doğru göstermek için kullanır.
import { BAK, sozluk } from './sabitler.js';
import { ILLER } from './iller.js';
export const IL = sozluk(ILLER.map(i => [i.p, i]));

export const makamGorevi = (S, uid) => { for (const m of S.hepsi('makam')) if (m.uid === uid && m.id !== 'mb') return m.id; return null; };
export const makamda = (S, uid, k) => !!uid && S.al('makam', k)?.uid === uid;
export const cbMi = (S, uid) => makamda(S, uid, 'cb');
export const cbYrdMi = (S, uid) => [1, 2, 3].some(n => makamda(S, uid, 'cby:' + n));
export const bakanMi = (S, uid, k) => makamda(S, uid, 'bak:' + k);
export const bakYrdMi = (S, uid, k) => ['by', 'gm'].some(t => [1, 2].some(n => makamda(S, uid, `${t}:${k}:${n}`)));
export const valiMi = (S, uid, p) => makamda(S, uid, 'vali:' + p);
export const valiYrdMi = (S, uid, p) => [1, 2].some(n => makamda(S, uid, `vy:${p}:${n}`));
export const vekilMi = (S, uid) => !!uid && !!S.al('vekil', uid);
export const mbMi = (S, uid) => makamda(S, uid, 'mb');
export const partim = (S, uid) => { const o = S.al('oyuncu', uid); return o?.parti ? S.al('parti', o.parti) : null; };
export const baskanMi = (S, uid, pid) => { const p = pid ? S.al('parti', pid) : partim(S, uid); return !!uid && p?.baskan === uid; };
export const partiYonetimi = (S, uid, pid) => { const p = pid ? S.al('parti', pid) : partim(S, uid); return !!uid && !!p && (p.baskan === uid || p.yardimcilar.includes(uid)); };

// Bakanlık: bakan + Cumhurbaşkanı tam yetkili; yardımcı ve genel müdür yalnızca proje/müdahale
export const bakanlikYonetir = (S, uid, k) => cbMi(S, uid) || bakanMi(S, uid, k);
export const bakanlikYurutur = (S, uid, k) => bakanlikYonetir(S, uid, k) || cbYrdMi(S, uid) || bakYrdMi(S, uid, k);
export const ilYonetir = (S, uid, p) => cbMi(S, uid) || valiMi(S, uid, p);
export const ilYurutur = (S, uid, p) => ilYonetir(S, uid, p) || valiYrdMi(S, uid, p);
export const disPolitika = (S, uid) => cbMi(S, uid) || bakanMi(S, uid, 'disisleri');
export const kabineMi = (S, uid) => { const g = makamGorevi(S, uid); return !!g && (g === 'cb' || g.startsWith('cby:') || g.startsWith('bak:')); };
export const devletGorevlisi = (S, uid) => !!makamGorevi(S, uid);

// Kim hangi makama atama yapabilir?
export function atayabilir(S, uid, makam) {
  const [t, x] = makam.split(':');
  if (['cby', 'bak', 'vali'].includes(t)) return cbMi(S, uid);
  if (['by', 'gm'].includes(t)) return bakanlikYonetir(S, uid, x);
  if (t === 'vy') return ilYonetir(S, uid, x);
  return false;
}
export function makamGecerli(m) {
  const [t, x, n] = String(m).split(':');
  if (t === 'cby') return ['1', '2', '3'].includes(x) && !n;
  if (t === 'bak') return !!BAK[x] && !n;
  if (t === 'by' || t === 'gm') return !!BAK[x] && ['1', '2'].includes(n);
  if (t === 'vali') return !!IL[x] && !n;
  if (t === 'vy') return !!IL[x] && ['1', '2'].includes(n);
  return false;
}
export function makamAdi(m) {
  if (!m) return 'Vatandaş';
  const [t, x] = m.split(':');
  return { cb: 'Cumhurbaşkanı', cby: 'Cumhurbaşkanı Yardımcısı', mb: 'TBMM Başkanı', bak: (BAK[x]?.kisa || '') + ' Bakanı', by: (BAK[x]?.kisa || '') + ' Bakan Yardımcısı',
    gm: (BAK[x]?.kisa || '') + ' Genel Müdürü', vali: (IL[x]?.ad || '') + ' Valisi', vy: (IL[x]?.ad || '') + ' Vali Yardımcısı' }[t] || m;
}
export function unvan(S, uid) {
  const g = makamGorevi(S, uid); if (g) return makamAdi(g);
  if (mbMi(S, uid)) return 'TBMM Başkanı';
  const p = partim(S, uid);
  if (p?.baskan === uid) return `${p.kisa} Genel Başkanı`;
  const v = S.al('vekil', uid); if (v) return `${IL[v.il]?.ad} Milletvekili`;
  if (p) return p.yardimcilar.includes(uid) ? `${p.kisa} Gn. Bşk. Yardımcısı` : `${p.kisa} üyesi`;
  return 'Vatandaş';
}
