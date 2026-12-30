// Ekonomi simülasyonu. Başlangıç değerleri yaklaşık ve kurgusaldır; sonrası tamamen oyuncu kararlarına bağlıdır.
import { BAKANLIKLAR, BAK, VERGILER, VERGI_BANT, tarih } from '../shared/sabitler.js';
import { ILLER } from '../shared/iller.js';
import { kis, yuv, rast, kos, sayi, anahtar, biri, para, tam } from './yardim.js';

export const varsayilanSecenek = pol => Math.max(0, pol.s.findIndex(x => !Object.keys(x.e).length));
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export default function (o) {
  const S = o.S;
  if (!S.al('ekonomi', 'ana')) {
    const v = Object.fromEntries(Object.entries(VERGILER).map(([k, t]) => [k, t.ilk]));
    S.koy('ekonomi', 'ana', { gsyh: 70000, buyume: 3.5, enflasyon: 31, issizlik: 8.6, kur: 43, faiz: 37, durus: 0, borc: 17000, ihracat: 282, ithalat: 378, turizm: 50, tarim: 50, enerji: 50,
      kisi: 18900, fe: 1, asgari: 28075, asgariGun: -999, emekli: 20000, emekliFe: 1, guven: 50, onay: 50, vergi: { ...v }, vergiKanun: { ...v }, gelir: 16200, gider: 17800, yilGelir: 0, yilGider: 0, sokGelir: 0, ucretBaski: 0, mod: {} });
    BAKANLIKLAR.forEach(b => S.koy('bakanlik', b.k, { odenek: b.odenek, kasa: yuv(b.odenek * 0.03 + 2), dagilim: { personel: 45, hizmet: 35, yatirim: 20 }, pol: Object.fromEntries(b.politikalar.map(p => [p.k, varsayilanSecenek(p)])), hizmet: 50, duyuru: '' }));
    ILLER.forEach(i => {
      const j = n => ((i.p * n) % 11) - 5, g = i.gelir, t = { saglik: kis(38 + g * 1.5 + j(7), 25, 82), egitim: kis(40 + g * 1.4 + j(5), 25, 82), altyapi: kis(34 + g * 1.7 + j(3), 22, 82), guvenlik: kis(62 + j(9) * 1.2 - (i.nufus > 3e6 ? 6 : 0), 40, 85), hazirlik: kis(30 + g + j(4) + (i.risk === 3 ? 6 : 0), 20, 70), memnuniyet: 50 };
      for (const k in t) t[k] = yuv(t[k], 1);
      S.koy('il', i.p, { nufus: i.nufus, issizlik: i.issiz, gelir: i.gelir, ...t, taban: { ...t, issizlik: i.issiz }, butce: yuv(2 + i.nufus / 1e6 * 6), kasa: yuv((2 + i.nufus / 1e6 * 6) * 0.35), koord: {}, oncelik: null });
    });
  }
  const E = o.eko = S.al('ekonomi', 'ana');

  // Yürürlükteki bütün kararların toplam etkisi
  o.etkiTopla = () => {
    const m = {}, ekle = (e, k = 1) => { for (const a in e) m[a] = (m[a] || 0) + e[a] * k; };
    for (const b of BAKANLIKLAR) for (const p of b.politikalar) ekle(p.s[S.al('bakanlik', b.k).pol[p.k]]?.e || {});
    for (const k of S.hepsi('kanun')) if (k.aktif && k.e) ekle(k.e);
    for (const k of S.hepsi('kararname')) if (k.aktif && k.e) ekle(k.e);
    for (const a of S.hepsi('antlasma')) if (a.durum === 'yururlukte') ekle(a.e);
    for (const p of S.hepsi('proje')) if (p.durum === 'bitti' && p.sahip.startsWith('bak:')) ekle(p.e, Math.max(0, 1 - (o.gun - p.bit) / 1095));
    for (const v of S.hepsi('olay')) if (['aktif', 'mudahale'].includes(v.durum) && v.ulusal) ekle(v.ulusal, v.seviye);
    delete m.hizmet; for (const a in m) m[a] = yuv(m[a]);
    return m;
  };
  o.hazineHarca = mlr => { E.borc += mlr; E.yilGider += mlr; S.degisti('ekonomi', 'ana'); };
  o.toplamOdenek = () => { let t = 0; for (const b of S.hepsi('bakanlik')) t += b.odenek; return t; };

  o.ekonomiGun = () => {
    const m = E.mod = o.etkiTopla(), d = 1 / 365, git = (a, h, k) => a + (h - a) * k;
    // Bakanlık hizmet puanları
    // Yıl içinde ödenekler enflasyonun bir kısmı kadar ek ödenekle güncellenir
    const erime = (E.fe / (E.butceFe || 1)) ** 0.7; let hz = 0; const H = {};
    for (const b of BAKANLIKLAR) {
      const x = S.al('bakanlik', b.k), reel = x.odenek * erime / (b.odenek * E.fe), c = x.dagilim;
      const hedef = kis(50 + 28 * Math.log2(Math.max(0.2, reel)) + (c.hizmet - 35) * 0.45 + (c.personel - 45) * 0.15 - Math.max(0, 30 - c.personel) * 0.6 + (S.al('makam', 'bak:' + b.k) ? 4 : 0), 5, 95);
      x.hizmet = yuv(git(x.hizmet, hedef, 0.03)); x.kasa = yuv(x.kasa + x.odenek * c.yatirim / 100 * 0.5 * d, 3); H[b.k] = x.hizmet; hz += x.hizmet / 17; S.degisti('bakanlik', b.k);
    }
    // Kamu maliyesi (yıllık hız)
    let vergiKat = 0.10, vergiB = 0, vergiE = 0, vergiO = 0;
    for (const [k, t] of Object.entries(VERGILER)) { const f = E.vergi[k] - t.ilk; vergiKat += t.pay * (E.vergi[k] / t.ilk) ** 0.85; vergiB += f * t.buyume; vergiE += f * t.enflasyon; vergiO += f * t.onay; }
    E.gelir = E.gsyh * 0.2314 * vergiKat * (1 + (m.gelir || 0) / 100) * (1 + (E.buyume - 3.5) * 0.01);
    E.faizGider = E.borc * (0.06 + E.faiz * 0.0025);
    const ilB = 678 * E.fe; E.diger = ilB + 1800 * E.fe * (E.emekli / (20000 * E.fe) - 1) + (m.gider || 0) * E.fe;
    E.gider = o.toplamOdenek() * erime + E.faizGider + E.diger;
    const acik = E.gider - E.gelir, acikP = acik / E.gsyh * 100; E.acik = acikP;
    E.borc += acik * d; E.yilGelir += E.gelir * d; E.yilGider += E.gider * d;
    // Güven, büyüme, fiyatlar
    const siyasi = (S.al('makam', 'cb') ? 2 : -3) + BAKANLIKLAR.filter(b => S.al('makam', 'bak:' + b.k)).length * 0.25;
    const reelF = E.faiz - E.enflasyon;
    E.guven = kis(git(E.guven, 51 + (hz - 50) * 0.4 + (m.guven || 0) * 1.5 - (E.enflasyon - 30) * (E.enflasyon > 30 ? 0.6 : 0.3) - Math.max(0, acikP - 3) * 2.5 - Math.max(0, E.borc / E.gsyh - 0.4) * 40 + siyasi, 0.03), 2, 98);
    const bHedef = 3.6 + (m.buyume || 0) + vergiB - 0.13 * kis(reelF - 6, -20, 25) + (E.guven - 50) * 0.05 + (hz - 50) * 0.02 + (acikP - 2.3) * 0.12 - Math.max(0, E.enflasyon - 35) * 0.06 + ((E.turizm + E.tarim + E.enerji) / 3 - 50) * 0.02;
    E.buyume = kis(git(E.buyume, bHedef, 0.02) + rast(-0.03, 0.03), -14, 14);
    const dep = kis(0.72 * (E.enflasyon - 2.5) - 0.7 * (reelF - 4) + (50 - E.guven) * 0.35 + ((E.ithalat - E.ihracat) - 96) * 0.05 - 70 * Math.log(E.kur / (43 * E.fe * 0.975 ** (o.gun / 365))), -15, 130);
    E.kurArtis = dep; E.kur *= 1 + dep / 100 * d + rast(-0.0015, 0.0015);
    E.ucretBaski *= 0.985;
    const eHedef = 0.66 * E.enflasyon + 0.34 * (12.5 + 2.1 * Math.max(-1.5, acikP) + 0.5 * dep + 2.4 * (m.enflasyon || 0) + 1.6 * vergiE + E.ucretBaski - 0.32 * (reelF - 4) + (E.buyume - 3.5) * 0.7 - (E.tarim - 50) * 0.08);
    E.enflasyon = kis(git(E.enflasyon, Math.max(1.5, eHedef), 0.018) + rast(-0.06, 0.06), -2, 180);
    E.fe *= 1 + E.enflasyon / 100 * d; E.gsyh *= 1 + (E.buyume + E.enflasyon) / 100 * d;
    E.issizlik = kis(git(E.issizlik, 8.6 - 0.42 * (E.buyume - 3.5) + (m.issizlik || 0) + E.ucretBaski * 0.05, 0.02), 2, 40);
    // Merkez Bankası kuralı: duruş (gevşek/nötr/sıkı) hedef reel faizi değiştirir
    E.faiz = kis(git(E.faiz, E.enflasyon + [0, 5.5, 11][E.durus + 1], 0.025), 1, 200);
    const rekabet = kis(dep - E.enflasyon + 9, -20, 20);
    E.ihracat = git(E.ihracat, 282 * (1 + o.gun / 365 * 0.04) * (1 + (m.ihracat || 0) / 100 + rekabet * 0.004 + (H.ticaret - 50) * 0.001 + (H.sanayi - 50) * 0.001), 0.02);
    E.ithalat = git(E.ithalat, 378 * (1 + o.gun / 365 * 0.03) * (1 + (m.ithalat || 0) / 100 + (E.buyume - 3.5) * 0.015 - rekabet * 0.003 - (E.enerji - 50) * 0.002), 0.02);
    E.turizm = kis(git(E.turizm, 50 + (m.turizm || 0) + (H.kultur - 50) * 0.3, 0.03), 0, 100);
    E.tarim = kis(git(E.tarim, 50 + (m.tarim || 0) + (H.tarim - 50) * 0.3, 0.03), 0, 100);
    E.enerji = kis(git(E.enerji, 50 + (m.enerji || 0) + (H.enerji - 50) * 0.3, 0.03), 0, 100);
    // İller
    const ulus = { saglik: (H.saglik - 50) * 0.35 + (m.saglik || 0), egitim: ((H.egitim * 2 + H.genclik) / 3 - 50) * 0.35 + (m.egitim || 0), altyapi: ((H.ulastirma + H.cevre + H.enerji) / 3 - 50) * 0.35 + (m.altyapi || 0), guvenlik: ((H.icisleri * 2 + H.savunma + H.adalet) / 4 - 50) * 0.35 + (m.guvenlik || 0), hazirlik: (H.icisleri - 50) * 0.2 };
    const olayYuk = {}; for (const v of S.hepsi('olay')) if (['aktif', 'mudahale'].includes(v.durum)) for (const p of v.iller) olayYuk[p] = (olayYuk[p] || 0) + (v.halk || 4) * v.seviye;
    const genel = -(E.enflasyon - 31) * (E.enflasyon > 31 ? 0.5 : 0.25) + (E.buyume - 3.5) * 0.8 + vergiO + (m.onay || 0) * 0.8 + (E.asgari / (28075 * E.fe) - 0.9) * 12 + (E.emekli / (20000 * E.fe) - 0.95) * 10 + (H.aile - 50) * 0.08;
    let nT = 0, mT = 0; const ort = { saglik: 0, egitim: 0, altyapi: 0, guvenlik: 0 };
    for (const i of S.hepsi('il')) {
      const oc = i.oncelik, vali = S.al('makam', 'vali:' + i.id) ? 1 : 0;
      for (const k of ['saglik', 'egitim', 'altyapi', 'guvenlik', 'hazirlik']) {
        let k2 = 0; for (const kr in i.koord) if (i.koord[kr].b > o.gun && i.koord[kr].e[k]) k2 += i.koord[kr].e[k];
        i[k] = yuv(kis(git(i[k], i.taban[k] + ulus[k] + k2 + vali + (oc ? (oc === k ? 4 : -1) : 0), 0.05), 1, 99), 2);
      }
      let ki = 0, km = 0; for (const kr in i.koord) if (i.koord[kr].b > o.gun) { ki += i.koord[kr].e.issizlik || 0; km += i.koord[kr].e.memnuniyet || 0; } else delete i.koord[kr];
      i.issizlik = yuv(kis(git(i.issizlik, i.taban.issizlik + (E.issizlik - 8.6) * 1.1 + ki + (oc === 'issizlik' ? -0.6 : 0), 0.04), 1, 45), 2);
      const hedef = 50 + ((i.saglik - i.taban.saglik) + (i.egitim - i.taban.egitim) + (i.altyapi - i.taban.altyapi) + (i.guvenlik - i.taban.guvenlik)) * 0.35 + (i.taban.memnuniyet - 50) - (i.issizlik - ILLER[i.id - 1].issiz) * 1.6 + genel + km + vali * 1.5 - (olayYuk[i.id] || 0);
      i.memnuniyet = yuv(kis(git(i.memnuniyet, hedef, 0.05), 1, 99), 2);
      i.taban.memnuniyet = git(i.taban.memnuniyet, 50, 0.004); // memnuniyet kazanımları kalıcı değildir
      i.kasa = yuv(Math.min(i.kasa + i.butce * E.fe * d, i.butce * E.fe * 1.5), 4);
      i.nufus = Math.round(i.nufus * (1 + 0.004 * d + (i.memnuniyet - 50) * 0.00004 * d));
      nT += i.nufus; mT += i.memnuniyet * i.nufus; for (const k in ort) ort[k] += i[k] * i.nufus; S.degisti('il', i.id);
    }
    for (const k in ort) ort[k] = yuv(ort[k] / nT, 1); E.ort = ort; E.nufus = nT; E.onay = mT / nT; E.kisi = E.gsyh * 1e9 / E.kur / nT;
    for (const k in E) if (typeof E[k] === 'number') E[k] = yuv(E[k], k === 'fe' || k === 'emekliFe' ? 5 : 3);
    S.degisti('ekonomi', 'ana');
  };

  o.ekonomiAy = (g, t) => {
    S.koy('gecmis', String(g).padStart(7, '0'), { gun: g, enflasyon: yuv(E.enflasyon, 1), issizlik: yuv(E.issizlik, 1), buyume: yuv(E.buyume, 1), kur: yuv(E.kur, 2), faiz: yuv(E.faiz, 1), acik: yuv(E.acik, 2), onay: yuv(E.onay, 1), borc: Math.round(E.borc), ihracat: yuv(E.ihracat, 1), ithalat: yuv(E.ithalat, 1) });
    S.buda('gecmis', 72);
    const ay = AYLAR[(t.getUTCMonth() + 11) % 12];
    o.haber('ekonomi', `${ay} ayı verileri: enflasyon %${E.enflasyon.toFixed(1)}, işsizlik %${E.issizlik.toFixed(1)}`, `Dolar kuru ${E.kur.toFixed(2)} ₺, politika faizi %${E.faiz.toFixed(1)}, büyüme %${E.buyume.toFixed(1)}. Bütçe ${E.acik > 0 ? 'açığının' : 'fazlasının'} milli gelire oranı %${Math.abs(E.acik).toFixed(1)}.`.replace(/(\d)\.(\d)/g, '$1,$2'));
    if (t.getUTCMonth() === 6 || t.getUTCMonth() === 0) { const k = E.fe / E.emekliFe; E.emekli = Math.round(E.emekli * k); E.emekliFe = E.fe; o.haber('ekonomi', `Emekli aylıklarına altı aylık enflasyon farkı: en düşük aylık ${E.emekli.toLocaleString('tr-TR')} ₺`); }
  };
  o.ekonomiYil = (g, t) => {
    const yil = t.getUTCFullYear();
    if (!o.ana.butceYili || o.ana.butceYili < yil) { // yeni bütçe kanunu yoksa önceki yılın bütçesi yeniden değerlenir (Anayasa m.161)
      const k = Math.max(1, E.fe / (E.butceFe || 1)) * 1.02; for (const b of S.hepsi('bakanlik')) { b.odenek = yuv(b.odenek * k, 1); S.degisti('bakanlik', b.id); }
      o.haber('ekonomi', `${yil} yılı için yeni bütçe kanunu çıkmadı`, 'Önceki yılın ödenekleri yeniden değerleme oranında artırılarak uygulanacak.');
    }
    E.butceFe = E.fe;
    if (E.asgari < 28075 * E.fe * 0.93) { E.asgari = Math.round(28075 * E.fe * 0.97); E.asgariGun = g; o.haber('ekonomi', `Asgari ücret ${E.asgari.toLocaleString('tr-TR')} ₺ olarak belirlendi`, 'Asgari Ücret Tespit Komisyonu yıllık kararını açıkladı.'); }
    E.yilGelir = 0; E.yilGider = 0; S.degisti('ekonomi', 'ana');
  };

  const cb = u => o.Y.cbMi(S, u);
  o.eylem('ekonomi.vergi', { yetki: cb, neden: 'Vergi oranlarını yalnızca Cumhurbaşkanı, kanunun belirlediği sınırlar içinde değiştirebilir.' }, (u, v) => {
    anahtar(v.k, VERGILER, 'Vergi'); const t = VERGILER[v.k], x = tam(v.oran, t.min, t.max, 'Oran');
    kos(Math.abs(x - E.vergiKanun[v.k]) <= VERGI_BANT, `Kararname ile kanuni oranın (%${E.vergiKanun[v.k]}) en fazla ${VERGI_BANT} puan altına veya üstüne çıkılabilir. Daha büyük değişiklik için TBMM'den kanun geçmeli.`);
    kos(x !== E.vergi[v.k], 'Oran zaten bu değerde.'); o.gunBekle('vergi:' + v.k, 15, 'Bu vergi yakın zamanda değişti');
    const eski = E.vergi[v.k]; E.vergi[v.k] = x; S.degisti('ekonomi', 'ana');
    o.haber('ekonomi', `${t.ad} %${eski} oranından %${x} oranına ${x > eski ? 'yükseltildi' : 'indirildi'}`, 'Karar Resmî Gazete\'de yayımlandı.', { uid: u });
  });
  o.eylem('ekonomi.durus', { yetki: u => cb(u) || o.Y.bakanMi(S, u, 'hazine') }, (u, v) => {
    const x = biri(v.durus, [-1, 0, 1], 'Duruş'); kos(x !== E.durus, 'Para politikası zaten bu yönde.'); o.gunBekle('durus', 20, 'Para politikası duruşu yakın zamanda değişti');
    E.durus = x; S.degisti('ekonomi', 'ana'); o.haber('ekonomi', `Ekonomi yönetimi ${['gevşek', 'dengeli', 'sıkı'][x + 1]} para politikasını destekliyor`, 'Merkez Bankası\'nın politika faizini yeni çerçeveye göre kademeli olarak ayarlaması bekleniyor.', { uid: u });
  });
  o.eylem('ekonomi.asgari', { yetki: u => cb(u) || o.Y.bakanMi(S, u, 'calisma') }, (u, v) => {
    const x = Math.round(sayi(v.tutar, E.asgari, E.asgari * 1.6, 'Asgari ücret')); kos(x > E.asgari, 'Yeni tutar mevcut asgari ücretten yüksek olmalı.'); o.gunBekle('asgari', 120, 'Asgari ücret yakın zamanda belirlendi');
    const y = (x / E.asgari - 1) * 100; E.ucretBaski += y * 0.22; E.asgari = x; E.asgariGun = o.sonGun; S.degisti('ekonomi', 'ana');
    for (const i of S.hepsi('il')) { i.taban.memnuniyet += y * 0.06; }
    o.haber('ekonomi', `Asgari ücret %${y.toFixed(1).replace('.', ',')} artışla ${x.toLocaleString('tr-TR')} ₺ oldu`, 'Ekonomistler alım gücünün artacağını, işveren maliyetlerinin ise fiyatlara baskı yapabileceğini söylüyor.', { uid: u });
  });
  o.eylem('ekonomi.hazineAktar', { yetki: cb }, (u, v) => {
    const t = sayi(v.tutar, 0.1, 50, 'Tutar'), [tip, id] = String(v.hedef).split(':'); kos(['bak', 'il'].includes(tip), 'Hedef geçersiz.');
    const x = S.al(tip === 'bak' ? 'bakanlik' : 'il', id); kos(x, 'Hedef bulunamadı.'); o.gunBekle('aktar:' + v.hedef, 10, 'Bu kuruma yakın zamanda kaynak aktarıldı');
    x.kasa = yuv(x.kasa + t, 3); S.degisti(tip === 'bak' ? 'bakanlik' : 'il', id); o.hazineHarca(t);
    o.haber('cumhurbaskanligi', `${tip === 'bak' ? BAK[id].ad : ILLER[id - 1].ad + ' iline'} ${para(t)} ek kaynak`, 'Kaynak Hazine\'den karşılanacak ve kamu borcuna yansıyacak.', { uid: u });
  });
}
