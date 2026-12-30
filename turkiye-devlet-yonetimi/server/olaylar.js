// Dinamik olay motoru: nedenleri ülkenin durumuna bağlı olaylar üretir; müdahale edilmezse büyür.
import { ILLER } from '../shared/iller.js';
import { IL } from '../shared/yetki.js';
import { BAK, ULKELER, tarih } from '../shared/sabitler.js';
import { kos, tam, yuv, yeniId, rast, sec, agirlikli, kis, para } from './yardim.js';

const hepsi = () => 1, buyuk = i => Math.sqrt(i.nufus / 1e5);
// s: [ad, açıklama, maliyet katsayısı, başarı, kim (b=bakanlık, v=vali), onay etkisi]
// zarar: çözülemezse kalıcı il etkisi · ulusal: sürerken ülke etkisi · halk: memnuniyet yükü
export const OLAYLAR = {
  deprem: { ad: 'Deprem', bak: 'icisleri', sure: 8, mal: [6, 26], halk: 9, komsu: 2, ag: () => 0.35, il: i => ILLER[i.id - 1].risk ** 3, neden: ['Fay hattındaki enerji birikiminin boşalması', 'Aktif fay üzerinde kırılma'], zarar: { altyapi: -9, saglik: -4, memnuniyet: -6 }, ulusal: { buyume: -0.12, gider: 40 },
    s: [['Tam seferberlik', 'Bütün arama kurtarma ekipleri, sahra hastaneleri ve geçici barınma', 1.5, 0.93, 'b', 2], ['Bölgesel müdahale', 'Çevre illerin ekipleriyle arama kurtarma', 0.9, 0.72, 'bv', 0.5], ['İl imkânlarıyla müdahale', 'Yalnızca il afet birimleri', 0.45, 0.42, 'bv', -1]] },
  sel: { ad: 'Sel ve taşkın', bak: 'icisleri', sure: 7, mal: [2, 9], halk: 6, komsu: 1, ag: (E, ay) => [3, 4, 5, 6, 8, 9, 10].includes(ay) ? 0.9 : 0.35, il: i => ILLER[i.id - 1].bolge === 'Karadeniz' ? 5 : ILLER[i.id - 1].kiyi ? 2 : 0.7, neden: ['Kısa sürede düşen aşırı yağış', 'Dere yataklarındaki yapılaşma ve yetersiz drenaj'], zarar: { altyapi: -5, memnuniyet: -4 }, ulusal: { tarim: -0.5 },
    s: [['Tahliye ve hızlı onarım', 'Riskli mahalleler boşaltılır, yollar yeniden açılır', 1.3, 0.92, 'bv', 1.5], ['Su tahliyesi ve esnaf desteği', 'Pompalama ve zarar tespiti', 0.8, 0.74, 'bv', 0.5], ['Belediye ekiplerine bırak', 'Yerel imkânlarla temizlik', 0.3, 0.4, 'bv', -1]] },
  yangin: { ad: 'Orman yangını', bak: 'tarim', sure: 6, mal: [2, 8], halk: 6, komsu: 1, ag: (E, ay) => ay >= 5 && ay <= 8 ? 1.5 : 0.08, il: i => ['Akdeniz', 'Ege'].includes(ILLER[i.id - 1].bolge) ? 5 : 0.8, neden: ['Kuraklık, sıcak hava dalgası ve kuvvetli rüzgâr', 'İhmal sonucu çıkan ateşin rüzgârla yayılması'], zarar: { memnuniyet: -5, guvenlik: -2 }, ulusal: { turizm: -1 },
    s: [['Hava filosu ve uluslararası destek', 'Uçak, helikopter ve yurt dışı ekipler', 1.5, 0.94, 'b', 1.5], ['Kara ekipleri ve helikopter', 'Orman teşkilatının standart müdahalesi', 0.85, 0.72, 'bv', 0.3], ['Yalnızca yerleşimleri koru', 'Alevlerin sönmesi beklenir', 0.35, 0.38, 'bv', -2]] },
  kriz: { ad: 'Ekonomik kriz', bak: 'hazine', sure: 20, mal: [15, 45], halk: 5, ulke: 1, ag: E => (E.guven < 35 ? 0.8 : 0.04) + (E.enflasyon > 55 ? 0.4 : 0), neden: ['Sermaye çıkışı ve kur şoku', 'Yatırımcı güveninin sert biçimde düşmesi'], ulusal: { buyume: -0.8, enflasyon: 1.5, issizlik: 0.4, guven: -4 }, sok: { guven: -8, kur: 6 },
    s: [['İstikrar programı', 'Mali disiplin, sıkı para politikası ve reform takvimi', 0.8, 0.85, 'b', -2], ['Kredi genişlemesi', 'Kamu bankalarıyla piyasaya likidite', 1.4, 0.6, 'b', 1], ['Beklenti yönetimi', 'Yalnızca iletişim ve kısa vadeli önlemler', 0.2, 0.3, 'b', -0.5]] },
  enflasyon: { ad: 'Enflasyon artışı', bak: 'ticaret', sure: 15, mal: [3, 12], halk: 4, ulke: 1, ag: E => E.enflasyon > 28 ? 0.4 : 0.06, neden: ['Gıda ve enerji fiyatlarındaki hızlı artış', 'Döviz kurundaki yükselişin fiyatlara yansıması'], ulusal: { enflasyon: 1.8, onay: -1 }, sok: { enflasyon: 2 },
    s: [['Temel gıdada geçici destek', 'Üretici ve tüketici fiyatı farkı kamudan karşılanır', 1.4, 0.85, 'b', 1.5], ['Denetim ve ithalat kotası', 'Stok denetimi ve geçici ithalat', 0.6, 0.65, 'b', 0.3], ['Piyasaya bırak', 'Fiyatların dengelenmesi beklenir', 0.05, 0.3, 'b', -1.5]] },
  issizlik: { ad: 'İşsizlik artışı', bak: 'calisma', sure: 14, mal: [2, 8], halk: 5, komsu: 1, ag: E => 0.2 + Math.max(0, E.issizlik - 9) * 0.1, il: i => i.issizlik ** 1.6, neden: ['Bölgedeki büyük işletmelerin üretimi durdurması', 'Mevsimlik işlerin sona ermesi ve yetersiz yatırım'], zarar: { issizlik: 1.5, memnuniyet: -4 }, ulusal: { issizlik: 0.2 },
    s: [['Bölgesel istihdam paketi', 'Prim desteği ve kamu yararına çalışma programı', 1.3, 0.88, 'bv', 1.2], ['Mesleki eğitim programı', 'İşbaşı eğitim ve eşleştirme', 0.7, 0.68, 'bv', 0.5], ['Yatırımcı çağrısı', 'Özel sektöre çağrı yapılır', 0.1, 0.3, 'bv', -0.5]] },
  hastane: { ad: 'Hastane yoğunluğu', bak: 'saglik', sure: 9, mal: [1, 5], halk: 5, ag: (E, ay) => ay < 3 || ay > 10 ? 0.9 : 0.4, il: i => 90 - i.saglik, neden: ['Salgın döneminde acil servislere aşırı başvuru', 'Hekim ve yatak sayısının ihtiyacın gerisinde kalması'], zarar: { saglik: -5, memnuniyet: -3 }, ulusal: { saglik: -0.3 },
    s: [['Ek personel ve mobil hastane', 'Çevre illerden geçici görevlendirme', 1.3, 0.92, 'bv', 1], ['Mesai ve randevu düzenlemesi', 'Poliklinik saatleri uzatılır', 0.6, 0.7, 'bv', 0.2], ['Sevk sistemi uygula', 'Acil olmayan hastalar yönlendirilir', 0.25, 0.45, 'bv', -0.8]] },
  egitim: { ad: 'Eğitim sorunu', bak: 'egitim', sure: 12, mal: [1, 5], halk: 4, ag: (E, ay) => ay === 8 || ay === 1 ? 1.1 : 0.35, il: i => 90 - i.egitim, neden: ['Derslik ve öğretmen açığı nedeniyle ikili eğitime dönülmesi', 'Okul binalarının bir kısmının güvenli bulunmaması'], zarar: { egitim: -5, memnuniyet: -3 }, ulusal: { egitim: -0.3 },
    s: [['Prefabrik derslik ve ek atama', 'Eksikler dönem içinde kapatılır', 1.3, 0.92, 'bv', 1], ['Taşımalı eğitim', 'Öğrenciler yakın okullara taşınır', 0.6, 0.68, 'bv', 0], ['Dönem sonunu bekle', 'Çözüm gelecek döneme bırakılır', 0.05, 0.25, 'bv', -1.2]] },
  ulasim: { ad: 'Ulaşım sorunu', bak: 'ulastirma', sure: 9, mal: [1, 6], halk: 4, ag: (E, ay) => ay === 0 || ay === 1 ? 0.9 : 0.45, il: i => (90 - i.altyapi) * buyuk(i), neden: ['Ana arterde yol çökmesi', 'Yoğun kar nedeniyle kapanan yollar ve aksayan seferler'], zarar: { altyapi: -4, memnuniyet: -2 }, ulusal: {},
    s: [['Hızlı onarım seferberliği', 'Yirmi dört saat çalışma', 1.3, 0.93, 'bv', 1], ['Alternatif güzergâh', 'Geçici yol ve ek toplu taşıma', 0.6, 0.72, 'bv', 0.2], ['Rutin bakım takvimi', 'Sıradaki bakım beklenir', 0.2, 0.4, 'bv', -0.8]] },
  elektrik: { ad: 'Elektrik kesintisi', bak: 'enerji', sure: 5, mal: [1, 5], halk: 5, komsu: 1, ag: E => 0.4 + Math.max(0, 50 - E.enerji) * 0.04, il: hepsi, neden: ['Trafo arızası ve aşırı yük', 'İletim hattında buzlanma ve kopma'], zarar: { altyapi: -3, memnuniyet: -3 }, ulusal: { enerji: -0.8 },
    s: [['Mobil santral ve acil onarım', 'Hastaneler öncelikli beslenir', 1.3, 0.94, 'bv', 0.8], ['Arıza ekipleri', 'Dağıtım şirketi onarımı', 0.6, 0.75, 'bv', 0], ['Dönüşümlü kesinti', 'Yük azaltılır', 0.2, 0.45, 'b', -1.2]] },
  su: { ad: 'Su sıkıntısı', bak: 'tarim', sure: 14, mal: [1, 6], halk: 5, komsu: 1, ag: (E, ay) => ay >= 5 && ay <= 9 ? 0.8 : 0.12, il: i => ['İç Anadolu', 'Güneydoğu Anadolu', 'Ege'].includes(ILLER[i.id - 1].bolge) ? 3 : 1, neden: ['Barajlardaki doluluk oranının kritik seviyeye inmesi', 'Kuraklık ve şebekedeki kayıp-kaçak'], zarar: { saglik: -2, memnuniyet: -4, altyapi: -2 }, ulusal: { tarim: -0.8 },
    s: [['İsale hattı ve kuyu açma', 'Yeni kaynaklar devreye alınır', 1.4, 0.9, 'bv', 1], ['Tankerle dağıtım ve tasarruf', 'Geçici tedarik', 0.6, 0.68, 'bv', 0], ['Planlı kesinti', 'Yağış beklenir', 0.1, 0.35, 'bv', -1.2]] },
  tarim: { ad: 'Tarımsal üretim düşüşü', bak: 'tarim', sure: 16, mal: [2, 9], halk: 3, komsu: 2, ag: (E, ay) => ay >= 2 && ay <= 7 ? 0.6 : 0.15, il: i => ['Akdeniz', 'Ege', 'İç Anadolu', 'Güneydoğu Anadolu'].includes(ILLER[i.id - 1].bolge) ? 3 : 1, neden: ['Zirai don ve kuraklık', 'Girdi maliyetlerinin artması ve ekim alanlarının azalması'], zarar: { memnuniyet: -4, issizlik: 0.6 }, ulusal: { tarim: -2, enflasyon: 0.4 },
    s: [['Zarar ödemesi ve girdi desteği', 'Çiftçinin kaybı karşılanır', 1.4, 0.9, 'b', 1.2], ['Faizsiz kredi', 'Borç ertelemesi ve yeni kredi', 0.7, 0.7, 'b', 0.4], ['İthalatla dengele', 'Açık dış alımla kapatılır', 0.4, 0.5, 'b', -1]] },
  turizm: { ad: 'Turizm gelirlerinde azalma', bak: 'kultur', sure: 16, mal: [1, 6], halk: 3, komsu: 1, ag: (E, ay) => ay >= 3 && ay <= 9 ? 0.5 : 0.12, il: i => ({ 7: 9, 48: 8, 34: 7, 35: 5, 50: 5, 9: 4 })[i.id] || 0.15, neden: ['Rezervasyon iptalleri ve rakip destinasyonlardaki fiyat avantajı', 'Bölgeye ilişkin olumsuz uluslararası haberler'], zarar: { issizlik: 0.8, memnuniyet: -2 }, ulusal: { turizm: -2 },
    s: [['Uçuş desteği ve tanıtım', 'Tur operatörlerine teşvik', 1.3, 0.88, 'b', 0.5], ['İç turizm kampanyası', 'Yerli ziyaretçiye indirim', 0.6, 0.7, 'bv', 0.8], ['Sezonu bekle', 'Doğal toparlanma beklenir', 0.05, 0.3, 'bv', -0.6]] },
  ticaret: { ad: 'Dış ticaret sorunu', bak: 'ticaret', sure: 14, mal: [1, 6], halk: 2, ulke: 1, ag: E => 0.2 + Math.max(0, E.ithalat - E.ihracat - 95) * 0.01, neden: ['Önemli bir pazarın ek gümrük vergisi getirmesi', 'Küresel lojistik zincirindeki aksama'], ulusal: { ihracat: -2, guven: -0.5 },
    s: [['İhracatçıya finansman paketi', 'Kredi ve sigorta desteği', 1.2, 0.85, 'b', 0.5], ['Müzakere heyeti', 'Ticaret görüşmeleri başlatılır', 0.4, 0.65, 'b', 0.2], ['Yeni pazarlara yönel', 'Firmaların kendi çözümü beklenir', 0.1, 0.35, 'b', -0.3]] },
  diplomatik: { ad: 'Diplomatik kriz', bak: 'disisleri', sure: 12, mal: [0.4, 2], halk: 1.5, ulke: 1, dis: 1, ag: () => 0.25, neden: ['Karşılıklı açıklamaların gerginliği artırması', 'Büyükelçinin bakanlığa çağrılması'], ulusal: { ihracat: -0.8, guven: -1.5 },
    s: [['Doğrudan üst düzey görüşme', 'Liderler ve bakanlar düzeyinde temas', 0.8, 0.82, 'b', 0.8], ['Üçüncü ülke arabuluculuğu', 'Dost bir ülke devreye girer', 0.5, 0.66, 'b', 0.2], ['Sert karşılık', 'Nota ve karşı önlemler', 0.2, 0.35, 'b', 1.2]] },
  goc: { ad: 'Göç hareketi', bak: 'icisleri', sure: 14, mal: [2, 7], halk: 4, komsu: 1, ag: () => 0.25, il: i => [31, 63, 27, 79, 65, 76, 30, 73, 47, 22, 34].includes(+i.id) ? 5 : 0.1, neden: ['Sınır ötesindeki istikrarsızlık', 'Kırsaldan büyükşehirlere hızlanan iç göç'], zarar: { altyapi: -2, saglik: -2, memnuniyet: -4 }, ulusal: { gider: 15 },
    s: [['Barınma, kayıt ve uyum programı', 'Düzenli kayıt ve hizmet kapasitesi', 1.3, 0.88, 'bv', 0.3], ['Uluslararası iş birliği', 'Yük paylaşımı ve ortak denetim', 0.6, 0.68, 'b', 0.5], ['Geçici önlemler', 'Günlük çözümlerle yönetilir', 0.2, 0.4, 'bv', -1]] },
  protesto: { ad: 'Toplumsal protesto', bak: 'icisleri', sure: 7, mal: [0.4, 2], halk: 5, komsu: 1, ag: E => 0.15 + Math.max(0, 48 - E.onay) * 0.07, il: i => (100 - i.memnuniyet) ** 1.5 * buyuk(i) / 100, neden: ['Hayat pahalılığı ve geçim sıkıntısı', 'Yerel yönetim kararlarına duyulan tepki'], zarar: { memnuniyet: -6, guvenlik: -2 }, ulusal: { guven: -0.8, onay: -0.8 },
    s: [['Talepleri dinle, masa kur', 'Temsilcilerle görüşme ve somut takvim', 1, 0.86, 'bv', 2], ['Gösteri alanı aç, güvenliği sağla', 'Barışçıl gösteri hakkı korunur', 0.5, 0.68, 'bv', 0.5], ['Toplantıları sınırla', 'Valilik kararıyla kısıtlama; tepki çekebilir', 0.3, 0.4, 'bv', -3]] },
  kamu: { ad: 'Kamu çalışanlarının talepleri', bak: 'calisma', sure: 12, mal: [5, 18], halk: 3, ulke: 1, ag: E => 0.15 + (E.enflasyon > 30 ? 0.25 : 0), neden: ['Ücretlerin enflasyon karşısında erimesi', 'Toplu sözleşme görüşmelerinin tıkanması'], ulusal: { onay: -1.2, saglik: -0.4, egitim: -0.4 },
    s: [['Ek zam ve refah payı', 'Taleplerin çoğu karşılanır', 1.5, 0.94, 'b', 2], ['Hakem heyetinde uzlaşma', 'Kısmi artış', 0.7, 0.7, 'b', 0.3], ['Talepleri ertele', 'Bütçe imkânları gerekçe gösterilir', 0.05, 0.25, 'b', -2]] },
  belediye: { ad: 'Belediye hizmet sorunu', bak: 'cevre', sure: 10, mal: [0.6, 3], halk: 4, ag: () => 0.45, il: i => (90 - i.altyapi) * buyuk(i), neden: ['Çöp toplama ve temizlik hizmetinin aksaması', 'Belediyenin borç nedeniyle yatırımları durdurması'], zarar: { altyapi: -3, memnuniyet: -4, saglik: -1 }, ulusal: {},
    s: [['Valilik koordinasyonunda destek', 'Ekipman ve personel desteği', 1.2, 0.92, 'bv', 1], ['Hazine garantili kredi', 'Belediyeye kaynak sağlanır', 0.7, 0.72, 'b', 0.3], ['Belediyenin çözmesini bekle', 'Müdahale edilmez', 0.02, 0.3, 'bv', -0.8]] },
};

export default function (o) {
  const S = o.S, Y = o.Y, E = o.eko;
  const acik = () => S.dizi('olay').filter(v => ['aktif', 'mudahale'].includes(v.durum));
  o.olayOlustur = (tur, il = null, seviye = 1) => {
    const T = OLAYLAR[tur]; let iller = []; const hz = il ? S.al('il', il) : T.ulke ? null : agirlikli(S.dizi('il'), T.il);
    if (hz) { iller = [+hz.id]; const k = IL[hz.id].komsu.filter(() => Math.random() < 0.55).slice(0, T.komsu || 0); iller.push(...k); }
    const hazir = hz ? hz.hazirlik : 50, afet = ['deprem', 'sel', 'yangin'].includes(tur), direnc = [...S.hepsi('kanun')].some(k => k.aktif && k.k === 'afet') ? 0.75 : 1;
    const siddet = yuv(kis(rast(0.35, 1) * (afet ? (1.35 - hazir / 100) * direnc : 1), 0.2, 1)), mal = yuv((T.mal[0] + (T.mal[1] - T.mal[0]) * siddet) * E.fe * (hz ? kis(0.5 + Math.sqrt(hz.nufus / 2e6) * 0.6, 0.6, 1.8) : 1), 2);
    let ad = T.ad, ulke = null; if (T.dis) { ulke = sec(ULKELER.filter(u => (S.al('ulke', u.k)?.iliski || 50) < 75)) || ULKELER[1]; ad = `${ulke.ad} ile diplomatik kriz`; const x = S.al('ulke', ulke.k); x.iliski = Math.max(3, x.iliski - 10); S.degisti('ulke', ulke.k); }
    if (tur === 'deprem') ad = `${(4.8 + siddet * 2.6).toFixed(1).replace('.', ',')} büyüklüğünde deprem`;
    const v = S.koy('olay', yeniId(), { tur, ad, ulke: ulke?.k, bak: T.bak, neden: sec(T.neden) + '.', iller, siddet, seviye, maliyet: mal, halk: T.halk, ulusal: T.ulusal, gun: yuv(o.gun), bitis: yuv(o.gun + T.sure, 3), sure: T.sure, durum: 'aktif', mudahale: null, gonullu: [], gecmis: [],
      secenek: T.s.map(([a, c, k, b, kim, on]) => ({ ad: a, ack: c, mal: yuv(mal * k, 2), basari: b, kim, onay: on })) });
    if (T.sok) { for (const k in T.sok) E[k] = k === 'kur' ? E.kur * (1 + T.sok.kur / 100) : Math.max(1, E[k] + T.sok[k]); S.degisti('ekonomi', 'ana'); }
    if (afet) for (const p of iller) { const i = S.al('il', p); i.altyapi = Math.max(1, i.altyapi - 6 * siddet); i.saglik = Math.max(1, i.saglik - 3 * siddet); i.memnuniyet = Math.max(1, i.memnuniyet - 4 * siddet); S.degisti('il', p); }
    const yer = iller.length ? IL[iller[0]].ad + (iller.length > 1 ? ` ve ${iller.length - 1} il daha` : '') : 'Türkiye geneli';
    o.haber('sondakika', `${yer}: ${ad}`, `${v.neden} Tahminî maliyet ${para(mal)}. Çözüm için ${T.sure} gün var.`, { olay: v.id, il: iller[0] });
    const ilgili = [S.al('makam', 'bak:' + T.bak), S.al('makam', 'cb'), ...iller.map(p => S.al('makam', 'vali:' + p))]; for (const m of new Set(ilgili.filter(Boolean).map(m => m.uid))) o.bildir(m, `${yer}: ${ad}. Müdahaleniz bekleniyor.`, 'olay:' + v.id);
    return v;
  };
  o.olayGun = () => {
    const n = acik().length, sinir = Math.min(14, 5 + Math.floor(o.ag.sayi() / 4)); if (n >= sinir) return;
    if (Math.random() < 0.32 * o.olayHizi * (n < 2 ? 1.8 : 1)) { const ay = tarih(o.gun).getUTCMonth(), var_ = {}; acik().forEach(v => var_[v.tur] = (var_[v.tur] || 0) + 1);
      const k = agirlikli(Object.keys(OLAYLAR), t => var_[t] >= (OLAYLAR[t].ulke ? 1 : 2) ? 0 : OLAYLAR[t].ag(E, ay)); o.olayOlustur(k); }
  };
  const zarar = (v, k) => { const z = OLAYLAR[v.tur].zarar; if (!z) return; for (const p of v.iller) { const i = S.al('il', p); for (const a in z) { const d = z[a] * v.siddet * k; if (a !== 'issizlik') i[a] = kis(i[a] + d, 1, 99); i.taban[a] = kis(i.taban[a] + d * 0.5, 1, 95); } S.degisti('il', p); } };
  o.olayBuyut = (v, m) => {
    v.gecmis.push({ gun: yuv(o.gun), metin: m });
    if (v.seviye >= 3) { v.durum = 'basarisiz'; v.bitis = yuv(o.gun, 3); v.sonuc = 'Olay kontrol altına alınamadı ve kalıcı hasar bıraktı.'; zarar(v, 1.6); E.guven = Math.max(2, E.guven - 3); S.degisti('ekonomi', 'ana'); o.haber('sondakika', `Kontrol altına alınamadı: ${v.ad}`, v.sonuc, { olay: v.id, il: v.iller[0] }); }
    else { v.seviye++; v.durum = 'aktif'; v.mudahale = null; v.bitis = yuv(o.gun + v.sure * 0.8, 3); v.secenek.forEach(s => { s.mal = yuv(s.mal * 1.35, 2); }); v.maliyet = yuv(v.maliyet * 1.35, 2); zarar(v, 0.5);
      if (v.iller.length && v.iller.length < 8) { const a = [...new Set(v.iller.flatMap(p => IL[p].komsu))].filter(p => !v.iller.includes(p)); if (a.length) v.iller.push(sec(a)); }
      o.haber('sondakika', `Büyüyor: ${v.ad} ${v.seviye}. seviyeye çıktı`, m, { olay: v.id, il: v.iller[0] }); }
    S.degisti('olay', v.id);
  };
  o.eylem('olay.mudahale', {}, (u, v) => {
    const x = S.al('olay', v.id); kos(x?.durum === 'aktif', 'Bu olaya şu an müdahale edilemez.'); const s = x.secenek[tam(v.sec, 0, x.secenek.length - 1, 'Seçenek')];
    const g = Y.makamGorevi(S, u), bak = Y.bakanlikYurutur(S, u, x.bak), il = x.iller.find(p => Y.valiMi(S, u, p) || Y.valiYrdMi(S, u, p)); kos(g && (bak || il), 'Bu olaya sorumlu bakan, ilgili vali veya Cumhurbaşkanı müdahale edebilir.');
    kos(bak || s.kim.includes('v'), 'Bu seçenek bakanlık kararı gerektirir.'); let kaynak;
    if (g === 'cb' || g.startsWith('cby')) { o.hazineHarca(s.mal); kaynak = 'Hazine'; }
    else if (bak) { const b = S.al('bakanlik', x.bak); kos(b.kasa >= s.mal, `Bakanlık kasası yetersiz: ${para(s.mal)} gerekiyor, ${para(b.kasa)} var. Cumhurbaşkanı ek kaynak aktarabilir.`); b.kasa = yuv(b.kasa - s.mal, 3); S.degisti('bakanlik', x.bak); kaynak = BAK[x.bak].kisa + ' Bakanlığı'; }
    else { const i = S.al('il', il), pay = yuv(s.mal * 0.3, 3); kos(i.kasa >= pay, `İl kasası yetersiz: il payı ${para(pay)}, kasada ${para(i.kasa)} var.`); i.kasa = yuv(i.kasa - pay, 4); S.degisti('il', il); o.hazineHarca(s.mal - pay); kaynak = `${IL[il].ad} il bütçesi (%30) ve Hazine`; }
    x.durum = 'mudahale'; x.mudahale = { uid: u, sec: +v.sec, bitis: yuv(o.gun + 1, 3) }; S.degisti('olay', x.id); o.itibar(u, 2);
    o.haber(il && !bak ? 'il' : 'bakanlik', `${x.ad}: “${s.ad}” kararı alındı`, `${Y.makamAdi(g)} ${o.ad(u)} müdahaleyi başlattı. Kaynak: ${kaynak}.`, { uid: u, olay: x.id, il: x.iller[0] });
  });
  o.eylem('olay.gonullu', { bekle: 3 }, (u, v) => { const x = S.al('olay', v.id); kos(x && ['aktif', 'mudahale'].includes(x.durum), 'Olay sona ermiş.'); kos(!x.gonullu.includes(u), 'Zaten gönüllüsünüz.'); x.gonullu.push(u); S.degisti('olay', x.id); o.itibar(u, 1); });
  o.basariOrani = (x, s) => kis(s.basari - (x.seviye - 1) * 0.07 + Math.min(0.12, x.gonullu.length * 0.02) + ([...S.hepsi('kararname')].some(k => k.aktif && k.k === 'afetkurul') ? 0.04 : 0) + (S.al('bakanlik', x.bak).hizmet - 50) * 0.002 + (x.iller.length ? (S.al('il', x.iller[0]).hazirlik - 40) * 0.001 : 0), 0.05, 0.98);
  o.olayDongu = () => {
    for (const x of S.dizi('olay')) {
      if (x.durum === 'mudahale' && o.gun >= x.mudahale.bitis) {
        const s = x.secenek[x.mudahale.sec], p = o.basariOrani(x, s);
        if (Math.random() < p) { x.durum = 'cozuldu'; x.bitis = yuv(o.gun, 3); x.sonuc = `“${s.ad}” kararı başarılı oldu.`; for (const q of x.iller) { const i = S.al('il', q); i.taban.memnuniyet += 2 + s.onay; S.degisti('il', q); } if (!x.iller.length) for (const i of S.hepsi('il')) i.taban.memnuniyet += s.onay * 0.6;
          if (x.ulke) { const y = S.al('ulke', x.ulke); y.iliski = Math.min(100, y.iliski + 8); S.degisti('ulke', x.ulke); } E.guven = Math.min(98, E.guven + 1); S.degisti('ekonomi', 'ana'); o.itibar(x.mudahale.uid, 5); x.gonullu.forEach(g => o.itibar(g, 1));
          o.haber('sondakika', `Çözüldü: ${x.ad}`, x.sonuc + (x.gonullu.length ? ` ${x.gonullu.length} gönüllü destek verdi.` : ''), { olay: x.id, il: x.iller[0] }); S.degisti('olay', x.id); }
        else { if (s.onay < 0) for (const q of x.iller) S.al('il', q).taban.memnuniyet += s.onay; o.bildir(x.mudahale.uid, `Müdahale yetersiz kaldı: ${x.ad}`, 'olay:' + x.id); o.olayBuyut(x, `“${s.ad}” müdahalesi yetersiz kaldı.`); }
      } else if (x.durum === 'aktif' && o.gun >= x.bitis) o.olayBuyut(x, 'Süresi içinde müdahale edilmedi.');
      else if (['cozuldu', 'basarisiz'].includes(x.durum) && o.gun - x.bitis > 40) S.sil('olay', x.id);
    }
  };
}
