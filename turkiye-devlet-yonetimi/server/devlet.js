// Yürütme: makamlar, atamalar, bakanlıklar, valilikler, kararnameler, raporlar.
import { BAK, IL_PROJELERI, KURUMLAR, KARARNAMELER } from '../shared/sabitler.js';
import { IL } from '../shared/yetki.js';
import { kos, metin, tam, anahtar, biri, yuv, yeniId, para, temizle, kis } from './yardim.js';

export default function (o) {
  const S = o.S, Y = o.Y;
  o.makamVer = (makam, uid, atayan = null) => { S.koy('makam', makam, { uid, gun: yuv(o.gun), atayan }); };
  o.makamBosalt = (makam) => { const m = S.al('makam', makam); if (m) S.sil('makam', makam); return m; };
  o.kabineDagit = () => { for (const m of S.dizi('makam')) if (/^(cby|bak|by|gm):/.test(m.id)) S.sil('makam', m.id); };
  // Oyuncunun yürütmedeki görevini bırakması; cumhurbaşkanı ayrılırsa seçim yenilenir
  o.gorevdenAyril = (uid, neden) => {
    const g = Y.makamGorevi(S, uid); if (!g) return null;
    S.sil('makam', g);
    if (g === 'cb') { o.kabineDagit(); o.haber('sondakika', `Cumhurbaşkanlığı makamı boşaldı`, neden + ' Anayasa gereği seçim takvimi başlıyor.'); o.secimBaslat('Cumhurbaşkanlığı makamının boşalması'); }
    return g;
  };

  o.eylem('makam.basvur', { bekle: 5 }, (u, v) => {
    kos(Y.makamGecerli(v.makam), 'Makam geçersiz.'); kos(Y.makamGorevi(S, u) !== v.makam, 'Zaten bu görevdesiniz.');
    const m = metin(v.metin, 10, 500, 'Başvuru metni'), eski = [...S.hepsi('basvuru')].filter(b => b.uid === u);
    kos(!eski.some(b => b.makam === v.makam), 'Bu görev için bekleyen başvurunuz var.'); kos(eski.length < 5, 'En fazla 5 bekleyen başvurunuz olabilir.');
    const b = S.koy('basvuru', yeniId(), { uid: u, makam: v.makam, metin: temizle(m), gun: yuv(o.gun) });
    for (const x of new Set([...S.hepsi('makam')].map(m => m.uid))) if (Y.atayabilir(S, x, v.makam)) o.bildir(x, `${o.ad(u)}, ${Y.makamAdi(v.makam)} görevine başvurdu.`, 'devlet');
    return b.id;
  });
  o.eylem('makam.basvuruSil', {}, (u, v) => { const b = S.al('basvuru', v.id); kos(b, 'Başvuru bulunamadı.'); kos(b.uid === u || Y.atayabilir(S, u, b.makam), 'Yetkiniz yok.'); S.sil('basvuru', b.id); if (b.uid !== u) o.bildir(b.uid, `${Y.makamAdi(b.makam)} başvurunuz kabul edilmedi.`); });
  o.eylem('makam.ata', { yetki: (u, v) => Y.makamGecerli(v.makam) && Y.atayabilir(S, u, v.makam), neden: 'Bu makama atama yapma yetkiniz yok.' }, (u, v) => {
    const h = o.oyuncu(v.uid), basvurdu = [...S.hepsi('basvuru')].filter(b => b.uid === h.id && b.makam === v.makam), g = Y.makamGorevi(S, h.id);
    kos(g !== 'cb', 'Cumhurbaşkanı başka bir göreve atanamaz.'); kos(g !== v.makam, 'Bu oyuncu zaten bu görevde.');
    kos(!g || Y.atayabilir(S, u, g) || basvurdu.length, `${h.ad} hâlihazırda ${Y.makamAdi(g)}. Önce o görevden ayrılmalı veya bu göreve başvurmalı.`);
    if (Y.vekilMi(S, h.id)) { kos(basvurdu.length, `${h.ad} milletvekili. Atanırsa vekilliği düşeceği için önce bu göreve başvurması gerekir.`); o.vekilDusur(h.id, 'yürütme görevine atandı'); }
    const p = Y.partim(S, h.id); if (/^(vali|vy):/.test(v.makam) && p) { kos(basvurdu.length, 'Valiler tarafsızdır; parti üyesi olan oyuncunun önce başvurması gerekir (atanınca parti üyeliği sona erer).'); o.partidenCikar(h.id, 'Mülki idare görevine atandı', true); }
    const eski = o.makamBosalt(v.makam); if (g) S.sil('makam', g);
    if (eski) o.bildir(eski.uid, `${Y.makamAdi(v.makam)} göreviniz sona erdi.`, 'devlet');
    o.makamVer(v.makam, h.id, u); basvurdu.forEach(b => S.sil('basvuru', b.id)); o.itibar(h.id, 3);
    const ad = Y.makamAdi(v.makam);
    o.haber(v.makam.startsWith('vali') || v.makam.startsWith('vy') ? 'il' : 'cumhurbaskanligi', `${h.ad}, ${ad} oldu`, `Atama ${Y.makamAdi(Y.makamGorevi(S, u))} ${o.ad(u)} tarafından yapıldı.${eski ? ` Görevi ${o.ad(eski.uid)} devretti.` : ''}`, { uid: h.id, il: v.makam.startsWith('va') ? +v.makam.split(':')[1] : undefined });
    o.bildir(h.id, `${ad} olarak atandınız. Yönetim paneliniz açıldı.`, 'gorevim');
  });
  o.eylem('makam.al', { yetki: (u, v) => Y.makamGecerli(v.makam) && Y.atayabilir(S, u, v.makam), neden: 'Bu makamdan görevden alma yetkiniz yok.' }, (u, v) => {
    const m = S.al('makam', v.makam); kos(m, 'Makam zaten boş.'); S.sil('makam', v.makam);
    o.haber(v.makam.startsWith('va') ? 'il' : 'cumhurbaskanligi', `${o.ad(m.uid)}, ${Y.makamAdi(v.makam)} görevinden alındı`, '', { uid: m.uid }); o.bildir(m.uid, `${Y.makamAdi(v.makam)} görevinden alındınız.`);
  });
  o.eylem('makam.istifa', {}, u => {
    const g = o.gorevdenAyril(u, `${o.ad(u)} istifa etti.`); kos(g, 'Bırakacağınız bir devlet görevi yok.');
    if (g !== 'cb') o.haber('sondakika', `${o.ad(u)}, ${Y.makamAdi(g)} görevinden istifa etti`, '', { uid: u });
  });

  // ---- Bakanlıklar ----
  const bY = { yetki: (u, v) => !!BAK[v.k] && Y.bakanlikYonetir(S, u, v.k), neden: 'Bu bakanlığı yönetme yetkiniz yok.' };
  o.eylem('bakanlik.dagilim', bY, (u, v) => {
    const p = tam(v.personel, 10, 80, 'Personel payı'), h = tam(v.hizmet, 10, 80, 'Hizmet payı'), y = tam(v.yatirim, 5, 60, 'Yatırım payı'); kos(p + h + y === 100, 'Payların toplamı 100 olmalı.');
    S.al('bakanlik', v.k).dagilim = { personel: p, hizmet: h, yatirim: y }; S.degisti('bakanlik', v.k);
  });
  o.eylem('bakanlik.politika', bY, (u, v) => {
    const pol = BAK[v.k].politikalar.find(p => p.k === v.pol); kos(pol, 'Politika bulunamadı.'); const s = tam(v.sec, 0, pol.s.length - 1, 'Seçenek'), b = S.al('bakanlik', v.k);
    kos(b.pol[pol.k] !== s, 'Bu politika zaten uygulanıyor.'); o.gunBekle(`pol:${v.k}:${pol.k}`, 20, 'Bu politika yakın zamanda değişti');
    b.pol[pol.k] = s; S.degisti('bakanlik', v.k); o.haber('bakanlik', `${BAK[v.k].ad}: ${pol.ad.toLocaleLowerCase('tr')} artık “${pol.s[s].ad}”`, `Karar ${o.ad(u)} tarafından açıklandı.`, { uid: u, bakanlik: v.k });
  });
  o.projeBaslat = (sahip, ad, maliyet, gun, e, u, k) => S.koy('proje', yeniId(), { sahip, k, ad, maliyet: yuv(maliyet), bas: yuv(o.gun), bit: yuv(o.gun + gun), e, durum: 'suruyor', uid: u });
  const suren = s => [...S.hepsi('proje')].filter(p => p.sahip === s && p.durum === 'suruyor');
  o.eylem('bakanlik.proje', { yetki: (u, v) => !!BAK[v.k] && Y.bakanlikYurutur(S, u, v.k), neden: 'Bu bakanlıkta proje başlatma yetkiniz yok.' }, (u, v) => {
    const i = tam(v.i, 0, BAK[v.k].projeler.length - 1, 'Proje'), [ad, m, g, e] = BAK[v.k].projeler[i], b = S.al('bakanlik', v.k), mal = m * o.eko.fe, sh = 'bak:' + v.k, s = suren(sh);
    kos(s.length < 3, 'Aynı anda en fazla 3 proje yürütülebilir.'); kos(!s.some(p => p.k === i), 'Bu proje zaten sürüyor.'); kos(b.kasa >= mal, `Yatırım kasası yetersiz: ${para(mal)} gerekiyor, ${para(b.kasa)} var.`);
    b.kasa = yuv(b.kasa - mal, 3); S.degisti('bakanlik', v.k); o.projeBaslat(sh, ad, mal, g, e, u, i); o.itibar(u, 1);
    o.haber('bakanlik', `${BAK[v.k].kisa} Bakanlığı “${ad}” projesini başlattı`, `Maliyeti ${para(mal)}, süresi ${g} gün.`, { uid: u, bakanlik: v.k });
  });
  o.eylem('bakanlik.aciklama', { yetki: (u, v) => !!BAK[v.k] && Y.bakanlikYurutur(S, u, v.k), bekle: 60 }, (u, v) => {
    const b = metin(v.baslik, 5, 110, 'Başlık'), m = metin(v.metin, 10, 1000); o.haber('bakanlik', temizle(b), temizle(m), { uid: u, bakanlik: v.k, aciklama: 1 }); o.itibar(u, 0.5);
  });

  // ---- Valilikler ----
  const iY = { yetki: (u, v) => !!IL[v.il] && Y.ilYonetir(S, u, v.il), neden: 'Bu ili yönetme yetkiniz yok.' };
  const iYu = { yetki: (u, v) => !!IL[v.il] && Y.ilYurutur(S, u, v.il), neden: 'Bu ilde işlem yapma yetkiniz yok.' };
  o.ilMaliyet = (p, m) => m * (0.5 + S.al('il', p).nufus / 1e6) * o.eko.fe;
  o.eylem('il.proje', iYu, (u, v) => {
    anahtar(v.k, IL_PROJELERI, 'Proje'); const pr = IL_PROJELERI[v.k], i = S.al('il', v.il), mal = o.ilMaliyet(v.il, pr.maliyet), sh = 'il:' + v.il, s = suren(sh);
    kos(s.length < 3, 'İlde aynı anda en fazla 3 proje yürütülebilir.'); kos(!s.some(p => p.k === v.k), 'Bu proje zaten sürüyor.'); kos(i.kasa >= mal, `İl kasası yetersiz: ${para(mal)} gerekiyor, ${para(i.kasa)} var.`);
    i.kasa = yuv(i.kasa - mal, 4); S.degisti('il', v.il); o.projeBaslat(sh, pr.ad, mal, pr.gun, pr.e, u, v.k); o.itibar(u, 1);
    o.haber('il', `${IL[v.il].ad}: ${pr.ad} çalışması başladı`, `Yatırım tutarı ${para(mal)}, planlanan süre ${pr.gun} gün.`, { uid: u, il: +v.il });
  });
  o.eylem('il.koordinasyon', iYu, (u, v) => {
    anahtar(v.k, KURUMLAR, 'Kurum'); const i = S.al('il', v.il); kos(!(i.koord[v.k]?.b > o.gun), 'Bu kurumla koordinasyon zaten sürüyor.'); o.gunBekle(`koord:${v.il}`, 5, 'Yeni koordinasyon toplantısı için bekleyin');
    i.koord[v.k] = { b: yuv(o.gun + 30), e: KURUMLAR[v.k].e }; S.degisti('il', v.il); o.haber('il', `${IL[v.il].ad} Valiliği, ${KURUMLAR[v.k].ad} ile ortak çalışma planı açıkladı`, 'Plan 30 gün boyunca uygulanacak.', { uid: u, il: +v.il });
  });
  o.eylem('il.oncelik', iY, (u, v) => { const k = v.k === null ? null : biri(v.k, ['saglik', 'egitim', 'altyapi', 'guvenlik', 'hazirlik', 'issizlik'], 'Öncelik'); o.gunBekle('oncelik:' + v.il, 10, 'İl önceliği yakın zamanda değişti'); S.al('il', v.il).oncelik = k; S.degisti('il', v.il); });
  o.eylem('il.aciklama', { ...iYu, bekle: 60 }, (u, v) => { const b = metin(v.baslik, 5, 110, 'Başlık'), m = metin(v.metin, 10, 1000); o.haber('il', `${IL[v.il].ad}: ${temizle(b)}`, temizle(m), { uid: u, il: +v.il, aciklama: 1 }); });

  // ---- Raporlar (gizli: yalnızca yazan ve alıcı makam görür) ----
  o.eylem('rapor.gonder', { yetki: u => Y.devletGorevlisi(S, u) && !Y.cbMi(S, u), neden: 'Rapor sunmak için bir devlet görevinde olmalısınız.', bekle: 20 }, (u, v) => {
    const g = Y.makamGorevi(S, u), [t, x] = g.split(':'), konu = temizle(metin(v.konu, 3, 100, 'Konu')), m = temizle(metin(v.metin, 10, 2000));
    const alici = t === 'by' || t === 'gm' ? ['bak:' + x] : t === 'vy' ? ['vali:' + x] : t === 'vali' ? ['cb', 'bak:icisleri'] : ['cb'];
    let veri = null; if (BAK[x]) { const b = S.al('bakanlik', x); veri = { 'Hizmet puanı': b.hizmet.toFixed(0), 'Ödenek': para(b.odenek), 'Yatırım kasası': para(b.kasa), 'Süren proje': suren('bak:' + x).length }; }
    else if (IL[x]) { const i = S.al('il', x); veri = { Memnuniyet: i.memnuniyet.toFixed(0), 'İşsizlik': '%' + i.issizlik.toFixed(1), Altyapı: i.altyapi.toFixed(0), 'İl kasası': para(i.kasa), 'Süren proje': suren('il:' + x).length }; }
    S.koy('rapor', yeniId(), { uid: u, makam: g, alici, konu, metin: m, veri, gun: yuv(o.gun), not: null }); S.buda('rapor', 400);
    for (const a of alici) { const k = S.al('makam', a); if (k) o.bildir(k.uid, `${o.ad(u)} (${Y.makamAdi(g)}) rapor sundu: ${konu}`, 'rapor'); }
  });
  o.eylem('rapor.yanitla', {}, (u, v) => {
    const r = S.al('rapor', v.id); kos(r, 'Rapor bulunamadı.'); kos(r.alici.some(a => Y.makamda(S, u, a)), 'Bu rapor size sunulmadı.');
    r.not = { uid: u, metin: temizle(metin(v.metin, 2, 500, 'Talimat')) }; S.degisti('rapor', r.id); o.bildir(r.uid, `“${r.konu}” raporunuz yanıtlandı.`, 'rapor');
  });

  // ---- Kararnameler ----
  o.eylem('kararname.cikar', { yetki: u => Y.cbMi(S, u), neden: 'Kararnameyi yalnızca Cumhurbaşkanı çıkarabilir.' }, (u, v) => {
    anahtar(v.k, KARARNAMELER, 'Kararname'); const t = KARARNAMELER[v.k];
    kos(![...S.hepsi('kararname')].some(k => k.aktif && k.k === v.k), 'Bu konuda yürürlükte bir kararname var.'); o.gunBekle('kararname', 6, 'Yeni kararname için bekleyin'); o.gunBekle('kararname:' + v.k, 60, 'Bu konuda yakın zamanda kararname çıkarıldı');
    const no = ++o.ana.kararnameNo; S.degisti('dunya', 'ana'); S.koy('kararname', yeniId(), { no, k: v.k, ad: t.ad, e: t.e, gun: yuv(o.gun), aktif: true, uid: u });
    o.haber('cumhurbaskanligi', `${no} sayılı Cumhurbaşkanlığı Kararnamesi yayımlandı: ${t.ad}`, t.ack, { uid: u });
  });
  o.eylem('kararname.kaldir', { yetki: u => Y.cbMi(S, u) }, (u, v) => { const k = S.al('kararname', v.id); kos(k?.aktif, 'Kararname yürürlükte değil.'); k.aktif = false; k.bitis = yuv(o.gun); S.degisti('kararname', k.id); o.haber('cumhurbaskanligi', `${k.no} sayılı kararname yürürlükten kaldırıldı`, k.ad, { uid: u }); });
  o.eylem('basin.aciklama', { yetki: u => Y.cbMi(S, u) || Y.cbYrdMi(S, u) || Y.vekilMi(S, u) || Y.partiYonetimi(S, u), neden: 'Basın açıklaması için makam, vekillik veya parti yöneticiliği gerekir.', bekle: 60 }, (u, v) => {
    const b = temizle(metin(v.baslik, 5, 110, 'Başlık')), m = temizle(metin(v.metin, 10, 1000)), cb = Y.cbMi(S, u) || Y.cbYrdMi(S, u);
    o.haber(cb ? 'cumhurbaskanligi' : 'siyaset', b, m, { uid: u, aciklama: 1, unvan: Y.unvan(S, u) }); o.itibar(u, 0.5);
  });

  o.devletGun = () => {
    for (const p of S.dizi('proje')) {
      if (p.durum === 'suruyor' && o.gun >= p.bit) {
        p.durum = 'bitti'; p.bit = yuv(o.gun); S.degisti('proje', p.id); const [t, x] = p.sahip.split(':');
        if (t === 'il') { const i = S.al('il', x); for (const [k, d] of Object.entries(p.e)) { if (k === 'gelir') i.gelir = yuv(i.gelir * (1 + d / 100)); else if (k === 'issizlik') i.taban.issizlik = kis(i.taban.issizlik + d, 2, 40); else i.taban[k] = kis(i.taban[k] + d * (k === 'memnuniyet' ? 1 : Math.max(0.15, 1 - i.taban[k] / 110)), 1, 95); }
          i.taban.memnuniyet += 1.5; S.degisti('il', x); o.haber('il', `${IL[x].ad}: ${p.ad} tamamlandı`, 'Yatırım hizmete açıldı.', { il: +x }); }
        else o.haber('bakanlik', `${BAK[x].kisa} Bakanlığının “${p.ad}” projesi tamamlandı`, '', { bakanlik: x });
        o.itibar(p.uid, 2); o.bildir(p.uid, `Projeniz tamamlandı: ${p.ad}`);
      } else if (p.durum === 'bitti' && o.gun - p.bit > (p.sahip.startsWith('il') ? 120 : 1100)) S.sil('proje', p.id);
    }
    for (const b of S.dizi('basvuru')) if (o.gun - b.gun > 60) S.sil('basvuru', b.id);
    for (const b of S.dizi('bekle')) if (b.g < o.gun) S.sil('bekle', b.id);
    // Uzun süre oyuna girmeyen görevliler makamı kilitlemesin (gerçek zaman)
    if (o.sonGun % 5 === 0) for (const m of S.dizi('makam')) {
      const k = o.kimlik.kullanici(m.uid); const gun = k ? (Date.now() - k.son_giris) / 864e5 : 99; if (o.ag.cevrimiciMi(m.uid)) continue;
      if (gun > (m.id === 'cb' ? 5 : 4)) { const ad = Y.makamAdi(m.id); if (m.id === 'cb') o.gorevdenAyril(m.uid, 'Görev uzun süre yürütülmedi.'); else { S.sil('makam', m.id); o.haber('cumhurbaskanligi', `${ad} makamı boşaldı`, 'Görev uzun süre yürütülmedi.'); } }
    }
  };
}
