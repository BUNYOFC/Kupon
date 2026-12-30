// Seçimler. Cumhurbaşkanlığı ve milletvekili seçimleri aynı gün yapılır (Anayasa m.77).
// Sonuç = oyuncu oyları (%55) + illerdeki toplumsal eğilim (%45). Cumhurbaşkanı için %50+1, yoksa ikinci tur.
// Milletvekilleri: %7 ülke barajı, il çevrelerinde D'Hondt yöntemi, 600 sandalye.
import { VAATLER } from '../shared/sabitler.js';
import { ILLER } from '../shared/iller.js';
import { IL } from '../shared/yetki.js';
import { kos, metin, tam, anahtar, yuv, yeniId, temizle, rast, kis } from './yardim.js';

const SURE = { kurucu: { adaylik: 5, kampanya: 5, oylama: 5, ara: 3, ikinci: 3 }, normal: { adaylik: 20, kampanya: 20, oylama: 20, ara: 5, ikinci: 10 } };
export const DONEM_GUN = 5 * 365, BARAJ = 7, OYUNCU_PAY = 0.55;

export default function (o) {
  const S = o.S, Y = o.Y, E = o.eko;
  o.genelSecim = () => { for (const s of S.hepsi('secim')) if (s.tur === 'genel' && s.asama !== 'bitti') return s; return null; };
  o.cbAdayMi = u => !!o.genelSecim()?.adaylar.some(a => a.uid === u && a.onayli);
  o.secimBaslat = neden => {
    if (o.genelSecim()) return o.genelSecim(); const kur = !S.al('makam', 'cb') && !S.al('meclis', 'ana').donem, sure = kur || !S.al('makam', 'cb') ? SURE.kurucu : SURE.normal;
    const s = S.koy('secim', yeniId(), { tur: 'genel', ad: kur ? 'Kurucu Genel Seçim' : 'Cumhurbaşkanlığı ve Milletvekili Genel Seçimi', neden, asama: 'adaylik', bas: yuv(o.gun), bitis: yuv(o.gun + sure.adaylik, 3), sure, adaylar: [], listeler: {}, katilim: 0, sonuc: null });
    o.ana.sonrakiSecim = null; S.degisti('dunya', 'ana'); o.haber('secim', `Seçim takvimi başladı: ${s.ad}`, `${neden}. Adaylık başvuruları ${sure.adaylik} gün sürecek.`); return s;
  };
  if (!S.al('meclis', 'ana').donem && !o.genelSecim()) o.secimBaslat('Yeni dönemin başlangıcı');

  const imzaGerek = () => Math.max(1, Math.min(10, Math.ceil(S.dizi('oyuncu').filter(x => x.cevrimici).length * 0.1)));
  const asama = (a, m) => { const s = o.genelSecim(); kos(s && s.asama === a, m); return s; };
  const adayUygun = u => { kos(!o.genelSecim().adaylar.some(a => a.uid === u), 'Zaten aday.'); kos(!/^(vali|vy):/.test(Y.makamGorevi(S, u) || ''), 'Vali ve vali yardımcıları önce görevden ayrılmalı.'); };
  const adayEkle = (s, uid, parti, onayli) => { s.adaylar.push({ uid, parti, onayli, imza: parti ? null : [uid], vaatler: [], soz: '', destek: {} }); S.degisti('secim', s.id); if (onayli) o.haber('secim', `${o.ad(uid)} Cumhurbaşkanı adayı oldu`, parti ? `Adayı ${S.al('parti', parti).ad} gösterdi.` : 'Bağımsız aday imza koşulunu tamamladı.', { uid, parti }); };
  o.eylem('secim.aday', {}, u => { // bağımsız adaylık
    const s = asama('adaylik', 'Adaylık başvuruları şu an kapalı.'); adayUygun(u); kos(s.adaylar.length < 20, 'Aday sayısı sınırına ulaşıldı.'); const g = imzaGerek(); s.imzaGerek = g; adayEkle(s, u, null, g <= 1); return g;
  });
  o.eylem('secim.imza', {}, (u, v) => {
    const s = asama('adaylik', 'İmza süreci kapandı.'), a = s.adaylar.find(x => x.uid === v.uid && !x.parti); kos(a, 'Aday bulunamadı.'); kos(!s.adaylar.some(x => x.imza?.includes(u)), 'Bu seçimde bir adaya zaten imza verdiniz.');
    a.imza.push(u); if (!a.onayli && a.imza.length >= (s.imzaGerek || 1)) { a.onayli = true; o.haber('secim', `${o.ad(a.uid)} Cumhurbaşkanı adayı oldu`, 'Bağımsız aday imza koşulunu tamamladı.', { uid: a.uid }); } S.degisti('secim', s.id);
  });
  o.eylem('secim.partiAdayi', { yetki: u => Y.baskanMi(S, u), neden: 'Partinin adayını genel başkan belirler.' }, (u, v) => {
    const s = asama('adaylik', 'Adaylık başvuruları şu an kapalı.'), p = Y.partim(S, u), h = o.oyuncu(v.uid); kos(h.parti === p.id, 'Aday partinizin üyesi olmalı.'); kos(!p.cbAday || p.cbAday === h.id || !p.onSecim, `Ön seçimi ${o.ad(p.cbAday)} kazandı; partinin adayı odur.`);
    const e = s.adaylar.find(a => a.parti === p.id); if (e) { kos(e.uid !== h.id, 'Zaten partinizin adayı.'); s.adaylar = s.adaylar.filter(a => a !== e); } adayUygun(h.id); adayEkle(s, h.id, p.id, true); p.cbAday = h.id; S.degisti('parti', p.id); o.bildir(h.id, `${p.ad} sizi Cumhurbaşkanı adayı gösterdi.`, 'secim');
  });
  o.eylem('secim.cekil', {}, u => { const s = o.genelSecim(); kos(s && ['adaylik', 'kampanya'].includes(s.asama), 'Bu aşamada adaylıktan çekilemezsiniz.'); const a = s.adaylar.find(x => x.uid === u); kos(a, 'Aday değilsiniz.'); kos(s.asama === 'adaylik' || s.adaylar.filter(x => x.onayli).length > 1, 'Tek aday çekilemez.'); s.adaylar = s.adaylar.filter(x => x !== a); S.degisti('secim', s.id); o.haber('secim', `${o.ad(u)} adaylıktan çekildi`, '', { uid: u }); });
  o.eylem('secim.liste', { yetki: u => Y.baskanMi(S, u), neden: 'Milletvekili listesini genel başkan belirler.' }, (u, v) => {
    const s = asama('adaylik', 'Milletvekili listeleri adaylık aşamasında verilir.'), p = Y.partim(S, u); kos(Array.isArray(v.liste) && v.liste.length <= 600, 'Liste geçersiz.'); const g = new Set();
    s.listeler[p.id] = v.liste.map(x => { const h = o.oyuncu(x?.uid); kos(h.parti === p.id, `${h.ad} partinizin üyesi değil.`); kos(!g.has(h.id), 'Aynı kişi iki kez listelenemez.'); g.add(h.id); return { uid: h.id, il: tam(x.il, 1, 81, 'İl') }; }); S.degisti('secim', s.id);
  });
  o.eylem('secim.vaat', {}, (u, v) => {
    const s = o.genelSecim(); kos(s && ['adaylik', 'kampanya'].includes(s.asama), 'Vaatler kampanya bitene kadar açıklanabilir.'); const a = s.adaylar.find(x => x.uid === u); kos(a?.onayli, 'Vaat açıklamak için onaylı aday olmalısınız.');
    if (v.soz !== undefined) a.soz = temizle(metin(v.soz, 5, 400, 'Seçim sözü'));
    if (v.k !== undefined) { anahtar(v.k, VAATLER, 'Vaat'); kos(!a.vaatler.some(x => x.k === v.k), 'Bu vaat zaten açıklandı.'); kos(a.vaatler.length < 3, 'En fazla 3 temel vaat açıklanabilir; tutulmayan vaat sonraki seçimde oy kaybettirir.');
      a.vaatler.push({ k: v.k }); const b = VAATLER[v.k].bolge; for (const i of ILLER) a.destek[i.p] = yuv((a.destek[i.p] || 0) + (!b ? 2.5 : i.bolge === b ? 7 : 1), 1); o.haber('secim', `${o.ad(u)}: “${VAATLER[v.k].ad}”`, `Ölçüt: ${VAATLER[v.k].olcu}.`, { uid: u, parti: a.parti }); }
    S.degisti('secim', s.id);
  });
  o.eylem('secim.oy', {}, (u, v) => {
    const s = S.al('secim', v.id); kos(s, 'Seçim bulunamadı.');
    if (s.tur !== 'genel') {
      kos(s.asama === 'oylama', 'Oylama açık değil.'); kos(secmenMi(s, u), 'Bu seçimde oy hakkınız yok.'); kos(s.adaylar.some(a => a.uid === v.aday), 'Aday geçersiz.');
      try { S.calistir('INSERT INTO oy(secim,tur,uid,il,a,b) VALUES(?,1,?,0,?,NULL)', s.id, u, v.aday); } catch { kos(false, 'Oyunuzu zaten kullandınız.'); } s.katilim++; S.degisti('secim', s.id); return;
    }
    const tur = s.asama === 'oylama' ? 1 : s.asama === 'ikinci' ? 2 : 0; kos(tur, 'Sandıklar şu an kapalı.'); const x = o.oyuncu(u); kos(x.il, 'Oy kullanmak için önce seçmen ilinizi belirleyin.');
    kos(o.kimlik.kullanici(u).kayit_gun < (tur === 1 ? s.oyBas : s.ikinciBas) || s.sure.adaylik === 5, 'Oylama başladıktan sonra kaydolanlar bu seçimde oy kullanamaz.');
    const ad = tur === 1 ? s.adaylar.filter(a => a.onayli) : s.adaylar.filter(a => s.ikinciTur.includes(a.uid)); kos(ad.some(a => a.uid === v.cb), 'Cumhurbaşkanı adayı seçin.');
    let pr = null; if (tur === 1 && s.partiler.length) { kos(s.partiler.includes(v.parti), 'Milletvekili seçimi için parti seçin.'); pr = v.parti; }
    try { S.calistir('INSERT INTO oy(secim,tur,uid,il,a,b) VALUES(?,?,?,?,?,?)', s.id, tur, u, x.il, v.cb, pr); } catch { kos(false, 'Oyunuzu zaten kullandınız.'); }
    s.katilim++; S.degisti('secim', s.id); o.itibar(u, 1);
  });
  o.oyKullandi = (u) => S.sor('SELECT secim,tur FROM oy WHERE uid=?', u).map(r => r.secim + ':' + r.tur);
  o.secimdenCek = (uid, pid) => { const s = o.genelSecim(); if (!s) return; if (s.asama === 'adaylik') { s.adaylar = s.adaylar.filter(a => !(a.uid === uid && a.parti === pid)); if (s.listeler[pid]) s.listeler[pid] = s.listeler[pid].filter(x => x.uid !== uid); S.degisti('secim', s.id); } for (const e of S.dizi('secim')) if (e.parti === pid && e.asama !== 'bitti') { e.adaylar = e.adaylar.filter(a => a.uid !== uid); S.degisti('secim', e.id); } };
  o.secimPartiSil = pid => { for (const s of S.dizi('secim')) { if (s.parti === pid && s.asama !== 'bitti') S.sil('secim', s.id); if (s.tur === 'genel' && s.asama !== 'bitti') { delete s.listeler[pid]; if (s.partiler) s.partiler = s.partiler.filter(p => p !== pid); for (const a of s.adaylar) if (a.parti === pid) a.parti = null; S.degisti('secim', s.id); } } };

  // ---- Sayım ----
  function sayim(s, tur) {
    const oylar = S.sor('SELECT il,a,b FROM oy WHERE secim=? AND tur=?', s.id, tur), cb = S.al('makam', 'cb')?.uid;
    const hesap = (adaylar, alan, destek) => { // {ilPay:{il:{id:pay}}, oy:{id:n}}
      const ulus = {}, yerel = {}; let n = 0; for (const y of oylar) { const id = y[alan]; if (!id) continue; ulus[id] = (ulus[id] || 0) + 1; n++; const l = yerel[y.il] ||= { n: 0 }; l[id] = (l[id] || 0) + 1; l.n++; }
      const il = {}, top = Object.fromEntries(adaylar.map(a => [a, 0])); let T = 0;
      for (const i of ILLER) {
        const d = S.al('il', i.p), w = adaylar.map(a => Math.exp((destek(a, i.p) + rast(-2, 2)) / 16)), W = w.reduce((x, y) => x + y, 0), l = yerel[i.p], sec = Math.round(d.nufus * 0.72 * kis(0.8 + (d.memnuniyet - 50) * 0.001 + rast(-0.03, 0.05), 0.6, 0.95)), r = {};
        adaylar.forEach((a, j) => { const npc = w[j] / W, o1 = n ? (ulus[a] || 0) / n : npc, o2 = l && l.n >= 2 ? (l[a] || 0) / l.n : o1; const pay = n ? (1 - OYUNCU_PAY) * npc + OYUNCU_PAY * (0.6 * o1 + 0.4 * o2) : npc; r[a] = Math.round(sec * pay); top[a] += r[a]; T += r[a]; }); il[i.p] = r;
      }
      return { il, top, T };
    };
    const g = E.onay - 50, r = {};
    const cbAd = tur === 1 ? s.adaylar.filter(a => a.onayli) : s.adaylar.filter(a => s.ikinciTur.includes(a.uid));
    r.cb = hesap(cbAd.map(a => a.uid), 'a', (id, p) => { const a = cbAd.find(x => x.uid === id), pr = a.parti && S.al('parti', a.parti); return (pr ? pr.destek[p - 1] * 0.8 : 12) + (a.destek[p] || 0) + Math.min(12, (S.al('oyuncu', id)?.itibar || 0) * 0.08) + (id === cb ? g * 0.6 + (S.al('il', p).memnuniyet - 50) * 0.4 : 0) - (a.ceza || 0); });
    if (tur === 1 && s.partiler.length) r.mv = hesap(s.partiler, 'b', (id, p) => (S.al('parti', id)?.destek[p - 1] ?? 5));
    return r;
  }
  function koltukDagit(mv, partiler) {
    const yuzde = Object.fromEntries(partiler.map(p => [p, mv.top[p] / mv.T * 100])); let gecen = partiler.filter(p => yuzde[p] >= BARAJ); if (!gecen.length) gecen = [...partiler].sort((a, b) => yuzde[b] - yuzde[a]).slice(0, 1);
    const kol = Object.fromEntries(partiler.map(p => [p, 0])), il = {};
    for (const i of ILLER) { const k = il[i.p] = {}; for (let n = 0; n < i.vekil; n++) { let en = null, ev = -1; for (const p of gecen) { const v = mv.il[i.p][p] / ((k[p] || 0) + 1); if (v > ev) { ev = v; en = p; } } k[en] = (k[en] || 0) + 1; kol[en]++; } }
    return { kol, il, yuzde };
  }
  function meclisKur(s, k) {
    const M = S.al('meclis', 'ana'); for (const v of S.dizi('vekil')) S.sil('vekil', v.id); S.sil('makam', 'mb'); for (const t of S.dizi('teklif')) if (['komisyon', 'gorusme', 'oylama'].includes(t.asama)) { t.asama = 'kadük'; t.bitis = yuv(o.gun); t.sonuc = 'Meclis yenilendiği için hükümsüz kaldı.'; S.degisti('teklif', t.id); }
    M.koltuk = Object.fromEntries(Object.entries(k.kol).filter(([, n]) => n)); M.il = k.il; M.donem++; M.secimGun = yuv(o.gun); S.degisti('meclis', 'ana');
    const cbUid = s.kazanan; for (const p of s.partiler) { const pr = S.al('parti', p); if (!pr) continue; pr.sonOy = yuv(k.yuzde[p], 2); S.degisti('parti', p); const dolu = {};
      for (const x of s.listeler[p] || []) { const u = S.al('oyuncu', x.uid); if (!u || u.parti !== p || x.uid === cbUid) continue; dolu[x.il] = (dolu[x.il] || 0) + 1; if (dolu[x.il] > (k.il[x.il][p] || 0)) continue; vekilYap(x.uid, p, x.il); } }
  }
  const vekilYap = (uid, p, il) => { const g = Y.makamGorevi(S, uid); if (g && g !== 'cb') S.sil('makam', g); S.koy('vekil', uid, { parti: p, il, komisyon: [], gun: yuv(o.gun) }); o.itibar(uid, 5); o.bildir(uid, `${IL[il].ad} milletvekili seçildiniz.`, 'meclis'); };
  o.vekilYap = vekilYap;
  function vaatDenetle() { // önceki dönemin vaatleri
    const v = o.ana.vaat; if (!v) return; const b = v.taban, t = { enflasyon: E.enflasyon <= b.enflasyon - 5, issizlik: E.issizlik <= b.issizlik - 1, asgari: E.asgari / E.fe >= b.asgari * 1.05, emekli: E.emekli / E.fe >= b.emekli * 1.05, vergi: E.vergi.kdv <= b.kdv - 1 || E.vergi.gelir <= b.gelirV - 1, saglik: E.ort?.saglik >= b.saglik + 3, egitim: E.ort?.egitim >= b.egitim + 3, altyapi: E.ort?.altyapi >= b.altyapi + 3 };
    const tut = v.liste.filter(k => t[k]), yok = v.liste.filter(k => !t[k]), p = S.al('parti', v.parti), d = tut.length * 4 - yok.length * 5; if (p) { for (let i = 1; i <= 81; i++) o.destekEkle(p, i, d); S.degisti('parti', p.id); }
    if (v.liste.length) o.haber('secim', `Vaat karnesi: ${v.liste.length} vaatten ${tut.length} tanesi tutuldu`, [...tut.map(k => `Tutuldu: ${VAATLER[k].ad}`), ...yok.map(k => `Tutulmadı: ${VAATLER[k].ad}`)].join('. ') + '.', { uid: v.uid }); o.ana.vaat = null;
  }
  function cbYap(s, uid) {
    const eski = S.al('makam', 'cb'), a = s.adaylar.find(x => x.uid === uid); s.kazanan = uid; if (eski?.uid !== uid) o.kabineDagit(); const g = Y.makamGorevi(S, uid); if (g) S.sil('makam', g); if (S.al('vekil', uid)) o.vekilDusur(uid, 'Cumhurbaşkanı seçildi.');
    o.makamVer('cb', uid); o.itibar(uid, 25); const e = E.ort || {}; o.ana.vaat = { uid, parti: a.parti, liste: a.vaatler.map(x => x.k), taban: { enflasyon: E.enflasyon, issizlik: E.issizlik, asgari: E.asgari / E.fe, emekli: E.emekli / E.fe, kdv: E.vergi.kdv, gelirV: E.vergi.gelir, saglik: e.saglik || 0, egitim: e.egitim || 0, altyapi: e.altyapi || 0 } };
    o.haber('sondakika', `${o.ad(uid)} Cumhurbaşkanı seçildi`, 'Yeni Cumhurbaşkanı kabinesini oluşturacak.', { uid }); o.bildir(uid, 'Cumhurbaşkanı seçildiniz. Kabinenizi oluşturabilirsiniz.', 'devlet');
  }
  function bitir(s) { s.asama = 'bitti'; s.bitis = yuv(o.gun, 3); o.ana.sonrakiSecim = yuv(o.gun + DONEM_GUN); S.degisti('dunya', 'ana'); for (const p of S.hepsi('parti')) if (p.cbAday || p.onSecim) { p.cbAday = null; p.onSecim = false; S.degisti('parti', p.id); } const e = S.dizi('secim').filter(x => x.asama === 'bitti'); while (e.length > 25) S.sil('secim', e.shift().id); }
  const yz = (n, T) => yuv(n / T * 100, 2);

  function genelIlerle(s) {
    if (s.asama === 'adaylik') {
      if (!s.adaylar.some(a => a.onayli)) { s.bitis = yuv(o.gun + 5, 3); if (!s.uzatildi) { s.uzatildi = 1; o.haber('secim', 'Aday çıkmadı, adaylık süresi uzatıldı', 'Cumhurbaşkanlığı için en az bir aday gerekiyor.'); } }
      else {
        s.adaylar = s.adaylar.filter(a => a.onayli); vaatDenetle(); s.partiler = S.dizi('parti').map(p => p.id); s.renk = {};
        for (const p of S.hepsi('parti')) if (!s.listeler[p.id]?.length) s.listeler[p.id] = o.uyeler(p.id).filter(x => x.il && !Y.makamGorevi(S, x.id)).sort((a, b) => (b.id === p.baskan) - (a.id === p.baskan) || b.itibar - a.itibar).slice(0, 100).map(x => ({ uid: x.id, il: x.il }));
        s.asama = 'kampanya'; s.bitis = yuv(o.gun + s.sure.kampanya, 3); o.haber('secim', 'Seçim kampanyaları başladı', `Adaylar: ${s.adaylar.map(a => o.ad(a.uid)).join(', ')}.`);
      }
    } else if (s.asama === 'kampanya') { s.asama = 'oylama'; s.oyBas = o.gun; s.bitis = yuv(o.gun + s.sure.oylama, 3); o.haber('secim', 'Sandıklar açıldı', 'Oy verme işlemi başladı. Seçim panelinden oyunuzu kullanabilirsiniz.'); o.ag.yayinla({ t: 'bildirim', metin: 'Sandıklar açıldı. Oyunuzu kullanın.', hedef: 'secim' }); }
    else if (s.asama === 'oylama') {
      const r = sayim(s, 1), sira = Object.entries(r.cb.top).sort((a, b) => b[1] - a[1]); s.sonuc = { cb: { il: r.cb.il, top: r.cb.top, T: r.cb.T }, oyuncu: s.katilim }; const p1 = sira[0][1] / r.cb.T, kazandi = sira.length === 1 || p1 > 0.5;
      const oz = sira.slice(0, 4).map(([u, n]) => `${o.ad(u)} %${String(yz(n, r.cb.T)).replace('.', ',')}`).join(' · ');
      if (kazandi) cbYap(s, sira[0][0]);
      if (r.mv) { const k = koltukDagit(r.mv, s.partiler); s.sonuc.mv = { il: r.mv.il, top: r.mv.top, T: r.mv.T, koltuk: k.kol, koltukIl: k.il }; s.renk = Object.fromEntries(s.partiler.map(p => { const x = S.al('parti', p); return [p, { ad: x.kisa, renk: x.renk }]; })); meclisKur(s, k); o.haber('secim', 'Meclis dağılımı belli oldu', Object.entries(k.kol).sort((a, b) => b[1] - a[1]).map(([p, n]) => `${S.al('parti', p).kisa}: ${n}`).join(' · ')); }
      else { const M = S.al('meclis', 'ana'); if (!M.donem) { M.koltuk = { bagimsiz: 600 }; M.donem = 1; S.degisti('meclis', 'ana'); } }
      o.haber('secim', kazandi ? 'Cumhurbaşkanlığı seçimi ilk turda sonuçlandı' : 'Cumhurbaşkanlığı seçimi ikinci tura kaldı', oz);
      if (kazandi) bitir(s); else { s.ikinciTur = sira.slice(0, 2).map(x => x[0]); s.asama = 'ara'; s.katilim = 0; s.bitis = yuv(o.gun + s.sure.ara, 3); }
    } else if (s.asama === 'ara') { s.asama = 'ikinci'; s.ikinciBas = o.gun; s.bitis = yuv(o.gun + s.sure.ikinci, 3); o.haber('secim', 'İkinci tur oylaması başladı', s.ikinciTur.map(u => o.ad(u)).join(' — ')); o.ag.yayinla({ t: 'bildirim', metin: 'İkinci tur başladı. Oyunuzu kullanın.', hedef: 'secim' }); }
    else if (s.asama === 'ikinci') { const r = sayim(s, 2), sira = Object.entries(r.cb.top).sort((a, b) => b[1] - a[1]); s.sonuc.cb2 = { il: r.cb.il, top: r.cb.top, T: r.cb.T }; cbYap(s, sira[0][0]); o.haber('secim', 'İkinci tur sonuçlandı', sira.map(([u, n]) => `${o.ad(u)} %${String(yz(n, r.cb.T)).replace('.', ',')}`).join(' · ')); bitir(s); }
    S.degisti('secim', s.id);
  }

  // ---- Küçük seçimler: parti genel başkanlığı, parti içi ön seçim, TBMM Başkanlığı ----
  const TUR = { parti: 'Genel başkanlık seçimi', onsecim: 'Cumhurbaşkanı adayı ön seçimi', mb: 'TBMM Başkanlığı seçimi' };
  const secmenMi = (s, u) => s.tur === 'mb' ? Y.vekilMi(S, u) : S.al('oyuncu', u)?.parti === s.parti;
  o.eylem('secim.kucukBaslat', {}, (u, v) => {
    kos(Object.hasOwn(TUR, v.tur), 'Seçim türü geçersiz.'); let parti = null; const acik = S.dizi('secim').filter(s => s.asama !== 'bitti');
    if (v.tur === 'mb') { kos(Y.vekilMi(S, u), 'TBMM Başkanlığı seçimini milletvekilleri başlatır.'); kos(!acik.some(s => s.tur === 'mb'), 'Seçim zaten sürüyor.'); if (S.al('makam', 'mb')) o.gunBekle('mb', 730, 'TBMM Başkanının görev süresi dolmadı'); }
    else { const p = Y.partim(S, u); kos(p, 'Bir partiye üye olmalısınız.'); parti = p.id; kos(!acik.some(s => s.parti === parti && s.tur === v.tur), 'Bu seçim zaten sürüyor.');
      if (v.tur === 'onsecim') { kos(Y.baskanMi(S, u), 'Ön seçimi genel başkan başlatır.'); const g = o.genelSecim(); kos(!g || g.asama === 'adaylik', 'Adaylık süreci kapandı.'); }
      else if (!Y.baskanMi(S, u)) { const n = Math.max(2, Math.ceil(p.uyeSayi * 0.2)); p.kongre = [...new Set([...(p.kongre || []).filter(x => S.al('oyuncu', x)?.parti === parti), u])]; S.degisti('parti', parti); if (p.kongre.length < n) return `Kongre çağrısına imza verdiniz (${p.kongre.length}/${n}).`; }
      o.gunBekle('kucuk:' + v.tur + parti, 20, 'Bu seçim yakın zamanda yapıldı'); p.kongre = []; S.degisti('parti', parti); }
    const s = S.koy('secim', yeniId(), { tur: v.tur, parti, ad: (parti ? S.al('parti', parti).kisa + ' — ' : '') + TUR[v.tur], asama: 'adaylik', bas: yuv(o.gun), bitis: yuv(o.gun + 2, 3), adaylar: [], katilim: 0, sonuc: null }); o.haber(v.tur === 'mb' ? 'meclis' : 'siyaset', `${s.ad} başladı`, 'Adaylık başvuruları açıldı.', { parti }); return s.id;
  });
  o.eylem('secim.kucukAday', {}, (u, v) => { const s = S.al('secim', v.id); kos(s && s.tur !== 'genel' && s.asama === 'adaylik', 'Adaylık aşaması kapalı.'); kos(secmenMi(s, u), 'Bu seçimde aday olamazsınız.'); kos(!s.adaylar.some(a => a.uid === u), 'Zaten adaysınız.'); s.adaylar.push({ uid: u, soz: v.soz ? temizle(metin(v.soz, 0, 300)) : '' }); S.degisti('secim', s.id); });
  function kucukIlerle(s) {
    if (s.asama === 'adaylik') { if (!s.adaylar.length) { s.asama = 'bitti'; s.sonuc = { iptal: 1 }; } else { s.asama = 'oylama'; s.bitis = yuv(o.gun + 2.5, 3); } }
    else {
      const t = Object.fromEntries(s.adaylar.map(a => [a.uid, 0])); for (const y of S.sor('SELECT a FROM oy WHERE secim=? AND tur=1', s.id)) if (y.a in t) t[y.a]++;
      const sira = Object.entries(t).sort((a, b) => b[1] - a[1] || (S.al('oyuncu', b[0])?.itibar || 0) - (S.al('oyuncu', a[0])?.itibar || 0)), k = sira[0]?.[0]; s.sonuc = { top: t }; s.asama = 'bitti'; s.kazanan = k;
      if (k && s.tur === 'mb' && Y.vekilMi(S, k)) { o.makamVer('mb', k); o.haber('meclis', `${o.ad(k)} TBMM Başkanı seçildi`, `${t[k]} oy aldı.`, { uid: k }); }
      const p = s.parti && S.al('parti', s.parti); if (k && p && S.al('oyuncu', k)?.parti === p.id) { if (s.tur === 'parti') { const e = p.baskan; p.baskan = k; p.yardimcilar = p.yardimcilar.filter(x => x !== k); o.haber('siyaset', e === k ? `${o.ad(k)} yeniden ${p.kisa} genel başkanı` : `${p.kisa} genel başkanlığına ${o.ad(k)} seçildi`, `${t[k]} oy aldı.`, { uid: k, parti: p.id }); } else { p.cbAday = k; p.onSecim = true; o.haber('siyaset', `${p.kisa} ön seçimini ${o.ad(k)} kazandı`, `${t[k]} oy aldı.`, { uid: k, parti: p.id }); } S.degisti('parti', p.id); }
    }
    s.bitis = s.asama === 'bitti' ? yuv(o.gun, 3) : s.bitis; S.degisti('secim', s.id);
  }
  o.secimDongu = () => {
    for (const s of S.dizi('secim')) if (s.asama !== 'bitti' && o.gun >= s.bitis) (s.tur === 'genel' ? genelIlerle : kucukIlerle)(s);
    if (o.ana.sonrakiSecim && o.gun >= o.ana.sonrakiSecim && !o.genelSecim()) o.secimBaslat('Görev süresinin dolması');
    for (const m of S.dizi('miting')) if (o.gun >= m.bit) o.mitingBitir(m); else for (const u of o.ag.alandakiler(m.alan)) if (!m.katilan.includes(u)) { m.katilan.push(u); S.degisti('miting', m.id); }
  };
  o.secimHizlandir = () => { const s = o.genelSecim(); kos(s, 'Süren genel seçim yok.'); s.bitis = o.gun; S.degisti('secim', s.id); };
}
