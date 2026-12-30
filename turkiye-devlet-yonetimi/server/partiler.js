// Siyasi partiler: kuruluş, üyelik, yönetim, bütçe, mitingler, il bazında destek.
import { PARTI_AMBLEM, PARTI_RENK } from '../shared/sabitler.js';
import { PARTI_PARSEL } from '../shared/mekanlar.js';
import { ILLER } from '../shared/iller.js';
import { IL } from '../shared/yetki.js';
import { kos, hata, metin, tam, sayi, biri, yuv, yeniId, temizle, norm, kis, rast, para, kabaMi } from './yardim.js';

// Gerçek partilerin taklit edilmemesi için adları kapalıdır
const YASAK_KISA = new Set(['akp', 'ak parti', 'chp', 'mhp', 'iyi', 'iyi parti', 'dem', 'dem parti', 'hdp', 'tip', 'saadet', 'deva', 'yrp', 'zafer', 'bbp', 'dsp', 'anap', 'dyp', 'rp', 'tkp', 'pkk', 'fetö']);
const YASAK_AD = ['adalet ve kalkınma', 'cumhuriyet halk', 'milliyetçi hareket', 'iyi parti', 'halkların eşitlik', 'halkların demokratik', 'türkiye işçi partisi', 'saadet partisi', 'yeniden refah', 'zafer partisi', 'gelecek partisi', 'demokrasi ve atılım', 'büyük birlik', 'demokratik sol', 'vatan partisi', 'anahtar parti'];
const GECIS_GUN = 30;

export default function (o) {
  const S = o.S, Y = o.Y;
  o.uyeler = pid => S.dizi('oyuncu').filter(x => x.parti === pid);
  o.partiAdDogrula = (ad, kisa, haric) => {
    ad = metin(ad, 4, 40, 'Parti adı').replace(/\s+/g, ' '); kisa = metin(kisa, 2, 8, 'Kısaltma').toLocaleUpperCase('tr');
    kos(/^[\p{L}\d .'-]+$/u.test(ad) && /^[\p{L}\d .]+$/u.test(kisa), 'Parti adı yalnızca harf ve rakam içerebilir.'); kos(!kabaMi(ad) && !kabaMi(kisa), 'Bu ad kullanılamaz.');
    kos(!YASAK_KISA.has(norm(kisa)) && !YASAK_KISA.has(norm(ad)) && !YASAK_AD.some(x => norm(ad).includes(x)), 'Gerçek siyasi partilerin adları kullanılamaz. Kendinize özgü bir ad seçin.');
    for (const p of S.hepsi('parti')) if (p.id !== haric) kos(norm(p.ad) !== norm(ad) && norm(p.kisa) !== norm(kisa), 'Bu ad veya kısaltma başka bir partide.');
    return [ad, kisa];
  };
  // Parti değiştirme kuralı: ayrıldıktan sonra bekleme süresi, aday listesi kesinleşince geçiş yasağı
  const gecisUygun = u => {
    const x = o.oyuncu(u); kos(!x.parti, 'Önce mevcut partinizden ayrılmalısınız.'); kos(!/^(vali|vy):/.test(Y.makamGorevi(S, u) || ''), 'Valiler ve vali yardımcıları partiye üye olamaz.');
    if (x.partiCikis != null && o.gun < x.partiCikis + GECIS_GUN) hata(`Parti değiştirmek için ${Math.ceil(x.partiCikis + GECIS_GUN - o.gun)} gün daha beklemelisiniz.`);
  };
  o.partidenCikar = (uid, neden, sessiz) => {
    const x = o.oyuncu(uid), p = x.parti && S.al('parti', x.parti); if (!p) return;
    x.parti = null; x.partiCikis = yuv(o.gun); S.degisti('oyuncu', uid); p.yardimcilar = p.yardimcilar.filter(y => y !== uid); p.gorev && delete p.gorev[uid]; if (p.cbAday === uid) p.cbAday = null;
    p.uyeSayi = o.uyeler(p.id).length;
    const v = S.al('vekil', uid); if (v) { v.parti = 'bagimsiz'; S.degisti('vekil', uid); const m = S.al('meclis', 'ana'); m.koltuk[p.id] = Math.max(0, (m.koltuk[p.id] || 0) - 1); m.koltuk.bagimsiz = (m.koltuk.bagimsiz || 0) + 1; S.degisti('meclis', 'ana'); }
    o.secimdenCek?.(uid, p.id);
    if (p.baskan === uid) {
      const ad = p.yardimcilar[0] || o.uyeler(p.id).sort((a, b) => a.partiGiris - b.partiGiris)[0]?.id;
      if (ad) { p.baskan = ad; p.yardimcilar = p.yardimcilar.filter(y => y !== ad); o.haber('siyaset', `${p.ad} genel başkanlığını ${o.ad(ad)} üstlendi`, neden, { parti: p.id }); o.bildir(ad, `${p.ad} genel başkanı oldunuz.`, 'parti:' + p.id); }
      else { partiKapat(p); return; }
    }
    S.degisti('parti', p.id); if (!sessiz) o.haber('siyaset', `${x.ad}, ${p.kisa} üyeliğinden ayrıldı`, neden, { parti: p.id, uid });
  };
  const partiKapat = p => {
    const m = S.al('meclis', 'ana'); if (m?.koltuk[p.id]) { m.koltuk.bagimsiz = (m.koltuk.bagimsiz || 0) + m.koltuk[p.id]; delete m.koltuk[p.id]; S.degisti('meclis', 'ana'); }
    S.sil('parti', p.id); o.secimPartiSil?.(p.id); for (const b of S.dizi('partibasvuru')) if (b.parti === p.id) S.sil('partibasvuru', b.id);
    o.haber('siyaset', `${p.ad} kapandı`, 'Partinin üyesi kalmadı.');
  };
  o.partiKapat = partiKapat;
  o.destekEkle = (p, il, n) => { p.destek[il - 1] = yuv(kis(p.destek[il - 1] + n, 1, 100), 1); };

  o.eylem('parti.kur', { bekle: 10 }, (u, v) => {
    gecisUygun(u); const [ad, kisa] = o.partiAdDogrula(v.ad, v.kisa); biri(v.amblem, PARTI_AMBLEM, 'Amblem'); biri(v.renk, PARTI_RENK, 'Renk'); biri(v.renk2, PARTI_RENK, 'İkinci renk');
    const prog = temizle(metin(v.program, 20, 2000, 'Parti programı')); const dolu = new Set([...S.hepsi('parti')].map(p => p.parsel)); let parsel = PARTI_PARSEL.findIndex((_, i) => !dolu.has(i));
    kos(S.tablo('parti').size < 30, 'Şu anda en fazla 30 parti faaliyet gösterebilir.');
    const x = o.oyuncu(u), id = yeniId();
    const p = S.koy('parti', id, { ad, kisa, amblem: v.amblem, renk: v.renk, renk2: v.renk2, program: prog, baskan: u, yardimcilar: [], uyeSayi: 1, kasa: 1, kurulus: yuv(o.gun), parsel, cbAday: null, giris: 'onayli', sonOy: 0, destek: ILLER.map(i => yuv(14 + rast(0, 6) + (i.p === x.il ? 12 : 0) + (i.bolge === IL[x.il]?.bolge ? 4 : 0), 1)) });
    x.parti = id; x.partiGiris = yuv(o.gun); S.degisti('oyuncu', u); const vk = S.al('vekil', u); if (vk) vekilTasi(u, id);
    o.itibar(u, 5); o.haber('siyaset', `Yeni parti: ${ad} (${kisa}) kuruldu`, `Kurucu genel başkan ${x.ad}. ${prog.slice(0, 200)}`, { uid: u, parti: id }); return p.id;
  });
  const vekilTasi = (u, pid) => { const vk = S.al('vekil', u), m = S.al('meclis', 'ana'); if (!vk) return; m.koltuk[vk.parti] = Math.max(0, (m.koltuk[vk.parti] || 0) - 1); m.koltuk[pid] = (m.koltuk[pid] || 0) + 1; vk.parti = pid; S.degisti('vekil', u); S.degisti('meclis', 'ana'); };
  const uyeYap = (uid, p) => { const x = o.oyuncu(uid); x.parti = p.id; x.partiGiris = yuv(o.gun); S.degisti('oyuncu', uid); vekilTasi(uid, p.id); p.uyeSayi = o.uyeler(p.id).length; if (x.il) o.destekEkle(p, x.il, 2); S.degisti('parti', p.id); for (const b of S.dizi('partibasvuru')) if (b.uid === uid) S.sil('partibasvuru', b.id); o.bildir(uid, `${p.ad} üyesi oldunuz.`, 'parti:' + p.id); };
  o.eylem('parti.basvur', { bekle: 3 }, (u, v) => {
    gecisUygun(u); const p = S.al('parti', v.id); kos(p, 'Parti bulunamadı.'); kos(![...S.hepsi('partibasvuru')].some(b => b.uid === u && b.parti === p.id), 'Bu partiye başvurunuz beklemede.');
    if (p.giris === 'acik') { uyeYap(u, p); return 'uye'; }
    S.koy('partibasvuru', yeniId(), { uid: u, parti: p.id, gun: yuv(o.gun) }); o.bildir(p.baskan, `${o.ad(u)} partinize katılmak istiyor.`, 'parti:' + p.id); return 'basvuru';
  });
  o.eylem('parti.basvuruYanit', {}, (u, v) => {
    const b = S.al('partibasvuru', v.id); kos(b, 'Başvuru bulunamadı.'); if (b.uid === u) { S.sil('partibasvuru', b.id); return; }
    kos(Y.partiYonetimi(S, u, b.parti), 'Yetkiniz yok.'); if (v.kabul === true) { kos(!o.oyuncu(b.uid).parti, 'Oyuncu başka bir partiye katılmış.'); gecisUygun(b.uid); uyeYap(b.uid, S.al('parti', b.parti)); } else { S.sil('partibasvuru', b.id); o.bildir(b.uid, 'Parti üyelik başvurunuz kabul edilmedi.'); }
  });
  o.eylem('parti.ayril', {}, u => { kos(o.oyuncu(u).parti, 'Bir parti üyesi değilsiniz.'); o.partidenCikar(u, 'Kendi isteğiyle ayrıldı.'); });
  const bas = { yetki: u => Y.baskanMi(S, u), neden: 'Bu işlemi yalnızca parti genel başkanı yapabilir.' }, yon = { yetki: u => Y.partiYonetimi(S, u), neden: 'Bu işlem için parti yönetiminde olmalısınız.' };
  const uyem = (p, uid) => { const x = o.oyuncu(uid); kos(x.parti === p.id, 'Oyuncu partinizin üyesi değil.'); return x; };
  o.eylem('parti.ihrac', bas, (u, v) => { const p = Y.partim(S, u); uyem(p, v.uid); kos(v.uid !== u, 'Kendinizi ihraç edemezsiniz.'); o.partidenCikar(v.uid, 'Parti yönetimi kararıyla ihraç edildi.'); o.bildir(v.uid, `${p.ad} üyeliğiniz sona erdirildi.`); });
  o.eylem('parti.yardimci', bas, (u, v) => {
    const p = Y.partim(S, u); uyem(p, v.uid); kos(v.uid !== u, 'Genel başkan yardımcı olamaz.'); const var_ = p.yardimcilar.includes(v.uid);
    if (var_) p.yardimcilar = p.yardimcilar.filter(x => x !== v.uid); else { kos(p.yardimcilar.length < 6, 'En fazla 6 genel başkan yardımcısı olabilir.'); p.yardimcilar.push(v.uid); o.bildir(v.uid, `${p.ad} genel başkan yardımcısı oldunuz.`, 'parti:' + p.id); } S.degisti('parti', p.id);
  });
  o.eylem('parti.duzenle', bas, (u, v) => {
    const p = Y.partim(S, u); if (v.program !== undefined) { p.program = temizle(metin(v.program, 20, 2000, 'Program')); o.haber('siyaset', `${p.ad} yeni programını açıkladı`, p.program.slice(0, 280), { parti: p.id, uid: u }); }
    if (v.amblem !== undefined) p.amblem = biri(v.amblem, PARTI_AMBLEM); if (v.renk !== undefined) p.renk = biri(v.renk, PARTI_RENK); if (v.renk2 !== undefined) p.renk2 = biri(v.renk2, PARTI_RENK); if (v.giris !== undefined) p.giris = biri(v.giris, ['acik', 'onayli']); S.degisti('parti', p.id);
  });
  // Tanıtım kampanyası: parti bütçesiyle bir bölgede desteği artırır
  o.eylem('parti.kampanya', yon, (u, v) => {
    const p = Y.partim(S, u), t = sayi(v.tutar, 0.05, 5, 'Tutar'), il = tam(v.il, 1, 81, 'İl'); kos(p.kasa >= t, `Parti kasası yetersiz (${para(p.kasa)}).`); o.gunBekle(`kamp:${p.id}:${il}`, 5, 'Bu ilde yakın zamanda kampanya yapıldı');
    p.kasa = yuv(p.kasa - t, 3); const g = 6 * Math.log2(1 + t * 4); for (const i of ILLER) if (i.p === il) o.destekEkle(p, i.p, g); else if (IL[il].komsu.includes(i.p)) o.destekEkle(p, i.p, g * 0.35); S.degisti('parti', p.id);
    o.haber('siyaset', `${p.kisa}, ${IL[il].ad} ve çevresinde kampanya başlattı`, `Harcama: ${para(t)}.`, { parti: p.id, il });
  });
  o.eylem('parti.miting', { yetki: u => Y.partiYonetimi(S, u) || Y.vekilMi(S, u) && !!Y.partim(S, u) || o.cbAdayMi(u), neden: 'Mitingi parti yöneticileri, milletvekilleri veya cumhurbaşkanı adayları düzenleyebilir.' }, (u, v) => {
    const il = tam(v.il, 1, 81, 'İl'), p = Y.partim(S, u), m = 0.15; kos(![...S.hepsi('miting')].some(x => x.uid === u || x.il === il), 'Sizin veya bu ilin zaten süren bir mitingi var.');
    if (p) { kos(p.kasa >= m, `Miting için parti kasasında ${para(m)} olmalı.`); p.kasa = yuv(p.kasa - m, 3); S.degisti('parti', p.id); }
    o.gunBekle('miting:' + u, 4, 'Yeni miting için bekleyin');
    const b = temizle(metin(v.baslik, 4, 80, 'Miting başlığı')), alan = il === 6 ? 'ankara' : 'il:' + il; const x = S.koy('miting', yeniId(), { uid: u, parti: p?.id || null, il, baslik: b, alan, bas: yuv(o.gun), bit: yuv(o.gun + 2), katilan: [u], alkis: 0 });
    o.haber('secim', `${IL[il].ad} meydanında miting: ${b}`, `${o.ad(u)} ${p ? `(${p.kisa}) ` : ''}kürsüde. Meydana giderek katılabilirsiniz.`, { uid: u, il, parti: p?.id, alan }); return x.alan;
  });
  o.mitingBitir = x => {
    const n = x.katilan.length, p = x.parti && S.al('parti', x.parti), g = 5 + 3.5 * Math.log2(n + 1) + Math.min(4, x.alkis * 0.1), s = o.genelSecim(), a = s?.adaylar.find(y => y.uid === x.uid);
    for (const i of [x.il, ...IL[x.il].komsu]) { const k = i === x.il ? 1 : 0.4; if (p) o.destekEkle(p, i, g * k); if (a) a.destek[i] = yuv((a.destek[i] || 0) + g * k * 0.8, 1); }
    if (p) S.degisti('parti', p.id); if (a) S.degisti('secim', s.id); S.sil('miting', x.id); o.itibar(x.uid, Math.min(6, n * 0.5));
    o.haber('secim', `${IL[x.il].ad} mitingi sona erdi: “${x.baslik}”`, `Meydanda ${n} oyuncu yer aldı.`, { il: x.il, parti: x.parti });
  };
  o.partiGun = () => {
    const cb = S.al('makam', 'cb'), iktidar = cb && S.al('oyuncu', cb.uid)?.parti;
    for (const p of S.hepsi('parti')) { // destek yavaşça tabana döner; iktidar partisi memnuniyetten etkilenir
      const tab = 12 + Math.min(18, Math.log2(1 + p.uyeSayi) * 4);
      for (let i = 0; i < 81; i++) { const h = tab + (p.id === iktidar ? (S.al('il', i + 1).memnuniyet - 48) * 0.7 : 0); p.destek[i] = yuv(kis(p.destek[i] + (h - p.destek[i]) * 0.012, 1, 100), 1); }
      S.degisti('parti', p.id);
    }
  };
  o.partiAy = () => { // hazine yardımı: son seçimde %3 ve üzeri oy alanlara, oy oranıyla; üye aidatı herkese
    for (const p of S.hepsi('parti')) { const a = 0.12 + Math.min(1, p.uyeSayi * 0.04) + (p.sonOy >= 3 ? p.sonOy * 0.035 : 0); p.kasa = yuv(p.kasa + a, 3); if (p.sonOy >= 3) o.hazineHarca(p.sonOy * 0.035); S.degisti('parti', p.id); }
  };
}
