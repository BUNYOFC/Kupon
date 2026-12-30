// TBMM: teklif → komisyon → genel kurul görüşmesi → oylama → Cumhurbaşkanı onayı → yürürlük.
// 600 sandalyenin oyuncu olmayanları, partilerinin grup kararına göre oy kullanır.
import { BAK, REFORMLAR, REFORM_KOMISYON, TEKLIF_TURLERI, MECLIS, KOMISYONLAR, VERGILER } from '../shared/sabitler.js';
import { kos, metin, tam, sayi, anahtar, biri, yuv, yeniId, temizle, para } from './yardim.js';

export default function (o) {
  const S = o.S, Y = o.Y, E = o.eko;
  const M = S.al('meclis', 'ana') || S.koy('meclis', 'ana', { koltuk: {}, donem: 0, secimGun: null });
  const vekil = { yetki: u => Y.vekilMi(S, u), neden: 'Bu işlem yalnızca milletvekilleri içindir.' };
  o.vekilDusur = (uid, neden) => { if (!S.al('vekil', uid)) return; S.sil('vekil', uid); if (Y.mbMi(S, uid)) S.sil('makam', 'mb'); o.haber('meclis', `${o.ad(uid)} milletvekilliğinden ayrıldı`, neden, { uid }); };
  o.eylem('meclis.istifa', vekil, u => o.vekilDusur(u, 'Vekillikten istifa etti.'));
  o.eylem('meclis.komisyon', vekil, (u, v) => {
    anahtar(v.k, KOMISYONLAR, 'Komisyon'); const x = S.al('vekil', u); if (x.komisyon.includes(v.k)) x.komisyon = x.komisyon.filter(k => k !== v.k);
    else { kos(x.komisyon.length < 2, 'En fazla iki komisyonda görev alabilirsiniz.'); kos([...S.hepsi('vekil')].filter(y => y.komisyon.includes(v.k)).length < 26, 'Komisyon dolu.'); x.komisyon.push(v.k); } S.degisti('vekil', u);
  });

  // ---- Teklif verme ----
  o.teklifEkle = (tur, ad, gerekce, veri, uid, komisyon) => {
    const b = S.koy('teklif', yeniId(), { tur, ad, gerekce, veri, uid, parti: uid ? S.al('oyuncu', uid)?.parti || null : null, komisyon, asama: 'komisyon', bitis: yuv(o.gun + MECLIS.komisyonGun, 3), gun: yuv(o.gun), kom: {}, oy: {}, grup: {}, gorus: [], sayim: null, sonuc: null });
    o.haber('meclis', `Meclise sunuldu: ${ad}`, `${KOMISYONLAR[komisyon]} gündemine alındı.`, { uid, teklif: b.id }); return b;
  };
  const acik = t => ['komisyon', 'gorusme', 'oylama', 'onay'].includes(t.asama);
  o.eylem('meclis.teklif', { yetki: (u, v) => Y.vekilMi(S, u) || v.tur === 'butce' && (Y.cbMi(S, u) || Y.bakanMi(S, u, 'hazine')), neden: 'Kanun teklifini milletvekilleri verebilir. Bütçe teklifini Cumhurbaşkanlığı sunar.' }, (u, v) => {
    anahtar(v.tur, TEKLIF_TURLERI, 'Teklif türü'); kos(v.tur !== 'antlasma', 'Antlaşmalar imzalanınca meclise kendiliğinden gelir.');
    const g = temizle(metin(v.gerekce, 15, 2000, 'Gerekçe')), a = S.dizi('teklif').filter(acik);
    kos(a.filter(t => t.uid === u).length < 2, 'Aynı anda en fazla iki teklifiniz gündemde olabilir.'); kos(a.length < 15, 'Meclis gündemi dolu.'); kos(M.donem > 0, 'Meclis henüz oluşmadı.');
    const ayni = (k, val) => a.some(t => t.tur === v.tur && t.veri?.[k] === val); let ad, veri = {}, kom = 'plan';
    if (v.tur === 'reform') { anahtar(v.k, REFORMLAR, 'Reform'); kos(!ayni('k', v.k), 'Bu konuda bir teklif zaten gündemde.'); kos(![...S.hepsi('kanun')].some(k => k.aktif && k.k === v.k), 'Bu kanun zaten yürürlükte.'); ad = REFORMLAR[v.k].ad; veri = { k: v.k }; kom = REFORM_KOMISYON[v.k]; }
    else if (v.tur === 'vergi') { anahtar(v.k, VERGILER, 'Vergi'); const t = VERGILER[v.k], x = tam(v.oran, t.min, t.max, 'Oran'); kos(x !== E.vergiKanun[v.k], 'Kanuni oran zaten bu değerde.'); kos(!ayni('k', v.k), 'Bu vergi için bir teklif zaten gündemde.'); ad = `${t.ad} oranının %${E.vergiKanun[v.k]} yerine %${x} olması`; veri = { k: v.k, oran: x }; }
    else if (v.tur === 'butce') {
      kos(!a.some(t => t.tur === 'butce'), 'Bir bütçe teklifi zaten gündemde.'); const od = {}; let T = 0; kos(v.odenek && typeof v.odenek === 'object', 'Ödenekler eksik.');
      for (const k in BAK) { const m = S.al('bakanlik', k).odenek; od[k] = yuv(sayi(v.odenek[k], m * 0.5, m * 2, BAK[k].kisa + ' ödeneği'), 1); T += od[k]; }
      const yil = o.tarihYil(); ad = `Merkezi Yönetim Bütçe Kanunu (${para(T)})`; veri = { odenek: od, yil };
    }
    else if (v.tur === 'emekli') { kos(!a.some(t => t.tur === 'emekli'), 'Bu konuda bir teklif zaten gündemde.'); const x = Math.round(sayi(v.tutar, E.emekli, E.emekli * 1.5, 'Aylık')); kos(x > E.emekli, 'Yeni tutar mevcut aylıktan yüksek olmalı.'); ad = `En düşük emekli aylığının ${x.toLocaleString('tr-TR')} ₺ olması`; veri = { tutar: x }; }
    else if (v.tur === 'kararname_iptal') { const k = S.al('kararname', v.id); kos(k?.aktif, 'Kararname yürürlükte değil.'); kos(!ayni('id', k.id), 'Bu konuda bir teklif zaten gündemde.'); ad = `${k.no} sayılı kararnamenin kaldırılması (${k.ad})`; veri = { id: k.id }; kom = 'anayasa'; }
    else if (v.tur === 'yururluk') { const k = S.al('kanun', v.id); kos(k?.aktif && k.e, 'Kanun yürürlükte değil.'); kos(!ayni('id', k.id), 'Bu konuda bir teklif zaten gündemde.'); ad = `${k.no} sayılı kanunun yürürlükten kaldırılması (${k.ad})`; veri = { id: k.id }; kom = 'anayasa'; }
    else if (v.tur === 'erken_secim') { kos(!o.genelSecim(), 'Zaten bir seçim süreci işliyor.'); kos(!a.some(t => t.tur === 'erken_secim'), 'Teklif zaten gündemde.'); ad = 'Cumhurbaşkanlığı ve TBMM seçimlerinin yenilenmesi'; kom = 'anayasa'; }
    else { ad = temizle(metin(v.ad, 5, 100, 'Teklif adı')); kom = anahtar(v.komisyon, KOMISYONLAR, 'Komisyon'); }
    o.itibar(u, 1); return o.teklifEkle(v.tur, ad, g, veri, u, kom).id;
  });
  o.eylem('meclis.geriCek', {}, (u, v) => { const t = S.al('teklif', v.id); kos(t && t.uid === u && ['komisyon', 'gorusme'].includes(t.asama), 'Teklif geri çekilemez.'); t.asama = 'geri'; t.bitis = yuv(o.gun); S.degisti('teklif', t.id); o.haber('meclis', `Teklif geri çekildi: ${t.ad}`, '', { uid: u }); });

  // ---- Komisyon, görüşme, oylama ----
  const OY = ['kabul', 'ret', 'cekimser'];
  o.eylem('meclis.komisyonOy', vekil, (u, v) => { const t = S.al('teklif', v.id); kos(t?.asama === 'komisyon', 'Teklif komisyonda değil.'); kos(S.al('vekil', u).komisyon.includes(t.komisyon), `Oy kullanmak için ${KOMISYONLAR[t.komisyon]} üyesi olmalısınız.`); t.kom[u] = biri(v.oy, OY, 'Oy'); S.degisti('teklif', t.id); });
  o.eylem('meclis.gorus', { yetki: u => Y.vekilMi(S, u) || Y.kabineMi(S, u), neden: 'Genel Kurulda milletvekilleri ve kabine üyeleri söz alabilir.', bekle: 15 }, (u, v) => {
    const t = S.al('teklif', v.id); kos(t && ['komisyon', 'gorusme', 'oylama'].includes(t.asama), 'Bu teklif görüşmeye açık değil.'); const m = temizle(metin(v.metin, 5, 800, 'Konuşma')); biri(v.yon, ['lehte', 'aleyhte', 'sahsi'], 'Söz türü');
    t.gorus.push({ uid: u, metin: m, yon: v.yon, gun: yuv(o.gun) }); if (t.gorus.length > 60) t.gorus.shift(); S.degisti('teklif', t.id); o.itibar(u, 0.3); o.ag.alanaYayin('tbmm', { t: 'balon', uid: u, metin: m.slice(0, 160), kursu: 1 });
  });
  o.eylem('meclis.oy', vekil, (u, v) => { const t = S.al('teklif', v.id); kos(t?.asama === 'oylama', 'Oylama açık değil.'); t.oy[u] = biri(v.oy, OY, 'Oy'); t.sayim = o.oySay(t); S.degisti('teklif', t.id); });
  o.eylem('meclis.grup', { yetki: u => Y.baskanMi(S, u), neden: 'Grup kararını parti genel başkanı alır.' }, (u, v) => {
    const t = S.al('teklif', v.id), p = Y.partim(S, u); kos(t && ['komisyon', 'gorusme', 'oylama'].includes(t.asama), 'Teklif oylamaya uygun değil.'); kos(M.koltuk[p.id] > 0, 'Partinizin Meclis grubu yok.');
    if (v.karar === null) delete t.grup[p.id]; else t.grup[p.id] = biri(v.karar, [...OY, 'serbest'], 'Karar'); if (t.asama === 'oylama') t.sayim = o.oySay(t); S.degisti('teklif', t.id);
  });
  o.eylem('meclis.gundem', { yetki: u => Y.mbMi(S, u), neden: 'Gündemi TBMM Başkanı yönetir.' }, (u, v) => {
    const t = S.al('teklif', v.id); kos(t?.asama === 'gorusme', 'Teklif görüşme aşamasında değil.');
    if (v.is === 'oyla') { t.bitis = yuv(o.gun, 3); o.haber('meclis', `TBMM Başkanı oylamaya geçti: ${t.ad}`, '', { uid: u, teklif: t.id }); } else if (v.is === 'uzat') { kos(!t.uzatma, 'Görüşme süresi yalnızca bir kez uzatılabilir.'); t.uzatma = 1; t.bitis = yuv(t.bitis + 1.5, 3); } else kos(false, 'İşlem geçersiz.'); S.degisti('teklif', t.id);
  });
  o.oySay = t => {
    const r = { kabul: 0, ret: 0, cekimser: 0, parti: {} }, ekle = (p, y, n) => { if (n <= 0) return; r[y] += n; (r.parti[p] ||= { kabul: 0, ret: 0, cekimser: 0 })[y] += n; }, oyuncu = {}, egilim = {};
    for (const v of S.hepsi('vekil')) { oyuncu[v.parti] = (oyuncu[v.parti] || 0) + 1; const y = t.oy[v.id]; if (y) { ekle(v.parti, y, 1); (egilim[v.parti] ||= { kabul: 0, ret: 0, cekimser: 0 })[y]++; } }
    for (const [p, n] of Object.entries(M.koltuk)) {
      const npc = n - (oyuncu[p] || 0); if (npc <= 0) continue; let k = t.grup[p]; const e = egilim[p];
      if (p === 'bagimsiz') { const u = Math.round(npc * 0.35); ekle(p, 'kabul', u); ekle(p, 'ret', u); continue; }
      if (k === 'serbest' || !k) { if (e) { const T = e.kabul + e.ret + e.cekimser; if (k === 'serbest') { ekle(p, 'kabul', Math.round(npc * e.kabul / T)); ekle(p, 'ret', Math.round(npc * e.ret / T)); continue; } k = e.kabul > e.ret ? 'kabul' : e.ret > e.kabul ? 'ret' : 'cekimser'; } else k = t.parti === p ? 'kabul' : null; }
      if (k) ekle(p, k, npc);
    }
    r.katilan = r.kabul + r.ret + r.cekimser; return r;
  };
  // Teklifin gerekli çoğunluğu
  o.gerekli = t => t.tur === 'erken_secim' ? MECLIS.erkenSecim : t.iade ? MECLIS.salt : MECLIS.karar;
  const kapa = (t, a, s) => { t.asama = a; t.bitis = yuv(o.gun, 3); t.sonuc = s; };
  o.meclisDongu = () => {
    for (const t of S.dizi('teklif')) {
      if (!acik(t) || o.gun < t.bitis) { if (!acik(t) && o.gun - t.bitis > 200) S.sil('teklif', t.id); continue; }
      if (t.asama === 'komisyon') {
        const y = Object.values(t.kom), k = y.filter(x => x === 'kabul').length, r = y.filter(x => x === 'ret').length;
        if (r > k) { kapa(t, 'ret', `Komisyonda reddedildi (${k} kabul, ${r} ret).`); o.haber('meclis', `Komisyon teklifi reddetti: ${t.ad}`, t.sonuc, { teklif: t.id }); }
        else { t.asama = 'gorusme'; t.bitis = yuv(o.gun + MECLIS.gorusmeGun, 3); o.haber('meclis', `Genel Kurul gündeminde: ${t.ad}`, y.length ? `Komisyon ${k} kabul, ${r} ret oyuyla onayladı.` : 'Komisyon raporu Genel Kurula sevk etti.', { teklif: t.id }); }
      } else if (t.asama === 'gorusme') { t.asama = 'oylama'; t.bitis = yuv(o.gun + MECLIS.oylamaGun, 3); t.sayim = o.oySay(t); o.haber('meclis', `Oylama başladı: ${t.ad}`, `Kabul için ${o.gerekli(t)} oy gerekiyor.`, { teklif: t.id }); for (const v of S.hepsi('vekil')) o.bildir(v.id, `Oylama başladı: ${t.ad}`, 'teklif:' + t.id); }
      else if (t.asama === 'oylama') {
        const s = t.sayim = o.oySay(t), g = o.gerekli(t), m = `${s.kabul} kabul, ${s.ret} ret, ${s.cekimser} çekimser.`;
        if (s.katilan < MECLIS.toplanti) { kapa(t, 'ret', `Toplantı yeter sayısı (${MECLIS.toplanti}) sağlanamadı. ${m}`); o.haber('meclis', `Yeter sayı bulunamadı: ${t.ad}`, t.sonuc, { teklif: t.id }); }
        else if (s.kabul > s.ret && s.kabul >= g) {
          if (t.uid) o.itibar(t.uid, 4); o.haber('meclis', `TBMM kabul etti: ${t.ad}`, m, { teklif: t.id });
          if (['erken_secim', 'antlasma'].includes(t.tur) || t.iade) o.yururluk(t, m); else { t.asama = 'onay'; t.bitis = yuv(o.gun + MECLIS.onayGun, 3); t.sonuc = m; const cb = S.al('makam', 'cb'); if (cb) o.bildir(cb.uid, `Onayınızı bekliyor: ${t.ad}`, 'teklif:' + t.id); }
        } else { kapa(t, 'ret', `${m} Gerekli: ${g}.`); o.haber('meclis', `TBMM reddetti: ${t.ad}`, t.sonuc, { teklif: t.id }); }
      } else if (t.asama === 'onay') o.yururluk(t, (t.sonuc || '') + ' 15 gün içinde iade edilmediği için yayımlandı.');
      S.degisti('teklif', t.id);
    }
    for (const q of S.dizi('onerge')) { if (!q.yanit && !q.gecti && o.gun > q.bitis) { q.gecti = 1; S.degisti('onerge', q.id); const b = S.al('bakanlik', q.bakan); b.hizmet = Math.max(5, b.hizmet - 2); S.degisti('bakanlik', q.bakan); E.guven = Math.max(2, E.guven - 0.5); S.degisti('ekonomi', 'ana'); o.haber('meclis', `Yanıtsız kalan soru önergesi: ${q.konu}`, `${BAK[q.bakan].kisa} Bakanlığı 15 gün içinde yanıt vermedi.`); } else if (o.gun - q.bitis > 120) S.sil('onerge', q.id); }
  };
  o.eylem('meclis.onay', { yetki: u => Y.cbMi(S, u), neden: 'Kanunları Cumhurbaşkanı onaylar.' }, (u, v) => {
    const t = S.al('teklif', v.id); kos(t?.asama === 'onay', 'Onay bekleyen bir kanun değil.');
    if (v.karar === 'onay') o.yururluk(t, t.sonuc + ' Cumhurbaşkanı onayladı.');
    else { kos(v.karar === 'iade', 'Karar geçersiz.'); const g = temizle(metin(v.gerekce, 10, 500, 'İade gerekçesi')); t.iade = g; t.asama = 'gorusme'; t.bitis = yuv(o.gun + MECLIS.gorusmeGun, 3); t.oy = {}; t.grup = {}; t.sayim = null; t.sonuc = null; o.haber('meclis', `Cumhurbaşkanı kanunu Meclise iade etti: ${t.ad}`, `${g} Meclis aynen kabul için ${MECLIS.salt} oy aramalı.`, { uid: u, teklif: t.id }); }
    S.degisti('teklif', t.id);
  });
  o.yururluk = (t, sonuc) => {
    kapa(t, 'kabul', sonuc); const v = t.veri || {}; let e = null, ek = {};
    if (t.tur === 'erken_secim') { S.degisti('teklif', t.id); o.secimBaslat('TBMM kararı'); return; }
    if (t.tur === 'antlasma') { const a = S.al('antlasma', v.id); if (a) { a.durum = 'yururlukte'; a.gun = yuv(o.gun); S.degisti('antlasma', a.id); o.haber('diplomasi', `${t.ad} yürürlüğe girdi`, sonuc); } return; }
    if (t.tur === 'reform') { e = REFORMLAR[v.k].e; ek.k = v.k; }
    if (t.tur === 'vergi') { E.vergiKanun[v.k] = v.oran; E.vergi[v.k] = v.oran; S.degisti('ekonomi', 'ana'); }
    if (t.tur === 'butce') { for (const k in v.odenek) { const b = S.al('bakanlik', k); b.odenek = v.odenek[k]; S.degisti('bakanlik', k); } o.ana.butceYili = Math.max(o.ana.butceYili || 0, v.yil + (o.tarihAy() >= 8 ? 1 : 0)); S.degisti('dunya', 'ana'); }
    if (t.tur === 'emekli') { E.emekli = Math.max(E.emekli, v.tutar); E.emekliFe = E.fe; S.degisti('ekonomi', 'ana'); }
    if (t.tur === 'kararname_iptal') { const k = S.al('kararname', v.id); if (k) { k.aktif = false; k.bitis = yuv(o.gun); S.degisti('kararname', k.id); } }
    if (t.tur === 'yururluk') { const k = S.al('kanun', v.id); if (k) { k.aktif = false; k.bitis = yuv(o.gun); S.degisti('kanun', k.id); } }
    const no = ++o.ana.kanunNo; S.degisti('dunya', 'ana'); S.koy('kanun', yeniId(), { no, ad: t.ad, tur: t.tur, e, aktif: true, gun: yuv(o.gun), uid: t.uid, ...ek }); S.degisti('teklif', t.id);
    o.haber('meclis', `${no} sayılı kanun Resmî Gazete'de: ${t.ad}`, sonuc, { teklif: t.id });
  };

  // ---- Denetim ----
  o.eylem('meclis.onerge', { ...vekil, bekle: 30 }, (u, v) => {
    anahtar(v.bakan, BAK, 'Bakanlık'); const k = temizle(metin(v.konu, 5, 120, 'Konu')), m = temizle(metin(v.metin, 10, 1000, 'Soru')); kos([...S.hepsi('onerge')].filter(q => q.uid === u && !q.yanit && !q.gecti).length < 3, 'En fazla 3 yanıtsız önergeniz olabilir.');
    S.koy('onerge', yeniId(), { uid: u, bakan: v.bakan, konu: k, metin: m, gun: yuv(o.gun), bitis: yuv(o.gun + 15), yanit: null }); const b = S.al('makam', 'bak:' + v.bakan); if (b) o.bildir(b.uid, `Yazılı soru önergesi: ${k}`, 'meclis');
    o.haber('meclis', `${BAK[v.bakan].kisa} Bakanına soru önergesi: ${k}`, m.slice(0, 200), { uid: u });
  });
  o.eylem('meclis.onergeYanit', {}, (u, v) => { const q = S.al('onerge', v.id); kos(q && !q.yanit, 'Önerge bulunamadı.'); kos(Y.bakanlikYonetir(S, u, q.bakan), 'Bu önergeyi yalnızca ilgili bakan yanıtlayabilir.'); q.yanit = { uid: u, metin: temizle(metin(v.metin, 10, 1500, 'Yanıt')), gun: yuv(o.gun) }; S.degisti('onerge', q.id); o.itibar(u, 1); o.bildir(q.uid, `Önergeniz yanıtlandı: ${q.konu}`, 'meclis'); o.haber('meclis', `Bakanlık yanıtladı: ${q.konu}`, q.yanit.metin.slice(0, 240), { uid: u }); });
}
