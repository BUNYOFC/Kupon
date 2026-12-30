// Oyunun değişmeyen kuralları ve içerik tanımları. Sunucu ve istemci aynı dosyayı kullanır.
//
// ETKİ ANAHTARLARI (yıllık/puan bazında, sürekli etkiler):
//  buyume, enflasyon, issizlik : hedef orana eklenen puan
//  guven, onay                 : ekonomik güven / hükümet onayı puanı
//  ihracat, ithalat, gelir     : yüzde değişim
//  gider                       : milyar TL / yıl
//  saglik, egitim, guvenlik, altyapi : il göstergelerine eklenen puan
//  turizm, tarim, enerji       : sektör endeksi puanı
//  hizmet                      : yalnızca ilgili bakanlığın hizmet puanı
export const OYUN_ADI = 'TÜRKİYE — DEVLET YÖNETİMİ';
export const BASLANGIC_TARIHI = Date.UTC(2027, 0, 1);

export const ETKI_ADI = {
  buyume: 'Büyüme', enflasyon: 'Enflasyon', issizlik: 'İşsizlik', guven: 'Ekonomik güven', onay: 'Hükümet onayı',
  ihracat: 'İhracat', ithalat: 'İthalat', gelir: 'Devlet geliri', gider: 'Gider', saglik: 'Sağlık', egitim: 'Eğitim',
  guvenlik: 'Güvenlik', altyapi: 'Altyapı', turizm: 'Turizm', tarim: 'Tarım', enerji: 'Enerji', hizmet: 'Hizmet kalitesi',
};
export const ETKI_BIRIM = { ihracat: '%', ithalat: '%', gelir: '%', gider: ' mlr ₺/yıl', buyume: ' puan', enflasyon: ' puan', issizlik: ' puan' };
export const ETKI_TERS = new Set(['enflasyon', 'issizlik', 'gider', 'ithalat']); // artması kötü olanlar

// [ad, açıklama, etkiler]
const s = (ad, e) => ({ ad, e });
export const BAKANLIKLAR = [
  { k: 'icisleri', ad: 'İçişleri Bakanlığı', kisa: 'İçişleri', renk: '#3f5f8a', odenek: 900, alan: 'guvenlik',
    politikalar: [
      { k: 'asayis', ad: 'Asayiş yaklaşımı', s: [s('Toplum destekli polislik', { guvenlik: 2, onay: 1, gider: 15 }), s('Dengeli', {}), s('Yoğun denetim', { guvenlik: 5, onay: -1.5, gider: 30 })] },
      { k: 'afet', ad: 'Afet hazırlığı', s: [s('Asgari', { gider: -10, onay: -1 }), s('Standart', {}), s('Seferberlik', { altyapi: 2, guvenlik: 1, onay: 1, gider: 45 })] } ],
    projeler: [['Afet lojistik merkezleri', 9, 40, { guvenlik: 1.2 }], ['112 çağrı merkezi yenilemesi', 5, 25, { guvenlik: 0.8, onay: 0.3 }], ['Dijital kimlik altyapısı', 7, 35, { gelir: 0.2, onay: 0.4 }]] },
  { k: 'disisleri', ad: 'Dışişleri Bakanlığı', kisa: 'Dışişleri', renk: '#4a6d74', odenek: 60, alan: 'diplomasi',
    politikalar: [
      { k: 'eksen', ad: 'Dış politika önceliği', s: [s('Ticaret diplomasisi', { ihracat: 1.5 }), s('Dengeli', {}), s('Arabuluculuk', { onay: 1, guven: 1, gider: 5 })] },
      { k: 'temsil', ad: 'Dış temsilcilik ağı', s: [s('Tasarruf', { gider: -8, ihracat: -0.5 }), s('Mevcut', {}), s('Genişleme', { ihracat: 1, turizm: 1, gider: 12 })] } ],
    projeler: [['Yeni ticaret ataşelikleri', 2, 30, { ihracat: 0.6 }], ['Yurt dışı kültür merkezleri', 2, 30, { turizm: 0.7 }], ['Uluslararası zirve ev sahipliği', 3, 20, { guven: 0.6, onay: 0.4 }]] },
  { k: 'savunma', ad: 'Milli Savunma Bakanlığı', kisa: 'Savunma', renk: '#5b6b45', odenek: 1250, alan: 'guvenlik',
    politikalar: [
      { k: 'tedarik', ad: 'Savunma tedariki', s: [s('Yerli üretim', { ihracat: 1, buyume: 0.05, gider: 40 }), s('Karma', {}), s('Hızlı dış alım', { ithalat: 1, guvenlik: 2, gider: 20 })] },
      { k: 'sinir', ad: 'Sınır güvenliği', s: [s('Asgari', { gider: -25, guvenlik: -2 }), s('Standart', {}), s('Güçlendirilmiş', { guvenlik: 2, gider: 35 })] } ],
    projeler: [['İnsansız sistemler programı', 14, 45, { ihracat: 0.9 }], ['Sınır gözetleme sistemi', 10, 35, { guvenlik: 1.2 }], ['Askerî afet müdahale birliği', 6, 25, { guvenlik: 0.8, onay: 0.4 }]] },
  { k: 'hazine', ad: 'Hazine ve Maliye Bakanlığı', kisa: 'Hazine', renk: '#8a6a2f', odenek: 1500, alan: 'ekonomi',
    politikalar: [
      { k: 'maliye', ad: 'Maliye politikası', s: [s('Sıkı', { enflasyon: -2, buyume: -0.5, gider: -250, onay: -1.5 }), s('Dengeli', {}), s('Genişlemeci', { enflasyon: 2, buyume: 0.6, gider: 250, onay: 1 })] },
      { k: 'denetim', ad: 'Vergi denetimi', s: [s('Mükellef dostu', { gelir: -1.5, guven: 1.5 }), s('Standart', {}), s('Kayıt dışıyla mücadele', { gelir: 2.5, onay: -0.5, guven: -0.5 })] } ],
    projeler: [['Dijital vergi dairesi', 8, 35, { gelir: 0.6 }], ['Yatırımcı danışma ağı', 4, 25, { guven: 0.8 }], ['Kamu harcama gözetim sistemi', 6, 30, { gider: -18 }]] },
  { k: 'adalet', ad: 'Adalet Bakanlığı', kisa: 'Adalet', renk: '#6e3f4c', odenek: 420, alan: 'guvenlik',
    politikalar: [
      { k: 'yargi', ad: 'Yargı süreçleri', s: [s('Hızlandırılmış', { guven: 1, gider: 15 }), s('Mevcut', {}), s('Kapsamlı reform', { guven: 2.5, onay: 1, gider: 35 })] },
      { k: 'infaz', ad: 'İnfaz politikası', s: [s('Rehabilitasyon', { guvenlik: 1, gider: 12 }), s('Mevcut', {}), s('Sıkı infaz', { guvenlik: 1.5, onay: -0.5, gider: 8 })] } ],
    projeler: [['Yeni adliye binaları', 9, 40, { guven: 0.6, altyapi: 0.3 }], ['e-Duruşma sistemi', 4, 25, { guven: 0.7 }], ['Hâkim ve savcı eğitimi', 3, 30, { guven: 0.5, guvenlik: 0.4 }]] },
  { k: 'saglik', ad: 'Sağlık Bakanlığı', kisa: 'Sağlık', renk: '#a33f45', odenek: 1500, alan: 'saglik',
    politikalar: [
      { k: 'hizmet', ad: 'Hizmet modeli', s: [s('Aile hekimliği öncelikli', { saglik: 2, gider: 20 }), s('Karma', {}), s('Şehir hastaneleri öncelikli', { saglik: 3, gider: 50 })] },
      { k: 'ilac', ad: 'İlaç politikası', s: [s('Yerli ilaç teşviki', { ithalat: -0.4, saglik: 0.5, gider: 12 }), s('Mevcut', {}), s('Geniş geri ödeme', { saglik: 2, onay: 1.5, gider: 45 })] } ],
    projeler: [['Bölge hastanesi yatırımı', 16, 45, { saglik: 1.5 }], ['Mobil sağlık ekipleri', 5, 20, { saglik: 0.8, onay: 0.3 }], ['Aşı ve ilaç üretim tesisi', 9, 40, { saglik: 0.6, ithalat: -0.3 }]] },
  { k: 'egitim', ad: 'Milli Eğitim Bakanlığı', kisa: 'Milli Eğitim', renk: '#2f7a78', odenek: 2600, alan: 'egitim',
    politikalar: [
      { k: 'odak', ad: 'Eğitim odağı', s: [s('Mesleki eğitim', { issizlik: -0.3, egitim: 1, gider: 25 }), s('Dengeli', {}), s('Bilim ve teknoloji', { buyume: 0.1, egitim: 1.5, gider: 40 })] },
      { k: 'ogretmen', ad: 'Öğretmen istihdamı', s: [s('Kadro dondurma', { gider: -45, egitim: -2.5, onay: -1.5 }), s('Normal atama', {}), s('Geniş atama', { egitim: 3, issizlik: -0.15, gider: 75, onay: 1 })] } ],
    projeler: [['Yeni derslik programı', 13, 40, { egitim: 1.3 }], ['Ücretsiz okul yemeği', 11, 20, { egitim: 0.8, onay: 0.8 }], ['Dijital sınıf dönüşümü', 8, 30, { egitim: 0.9 }]] },
  { k: 'ulastirma', ad: 'Ulaştırma ve Altyapı Bakanlığı', kisa: 'Ulaştırma', renk: '#4b5a9a', odenek: 800, alan: 'altyapi',
    politikalar: [
      { k: 'oncelik', ad: 'Yatırım önceliği', s: [s('Demiryolu', { altyapi: 2, buyume: 0.08, gider: 45 }), s('Dengeli', {}), s('Karayolu', { altyapi: 2.5, ithalat: 0.3, gider: 40 })] },
      { k: 'gecis', ad: 'Köprü ve otoyol ücretleri', s: [s('İndirimli', { onay: 1.5, gelir: -0.4 }), s('Mevcut', {}), s('Artırılmış', { gelir: 0.5, onay: -2, enflasyon: 0.2 })] } ],
    projeler: [['Hızlı tren hattı', 24, 60, { altyapi: 1.8, buyume: 0.06 }], ['Liman kapasite artışı', 12, 40, { ihracat: 1 }], ['Fiber internet yaygınlaştırma', 9, 35, { altyapi: 1, buyume: 0.04 }]] },
  { k: 'enerji', ad: 'Enerji ve Tabii Kaynaklar Bakanlığı', kisa: 'Enerji', renk: '#a8702a', odenek: 350, alan: 'altyapi',
    politikalar: [
      { k: 'kaynak', ad: 'Enerji kaynağı önceliği', s: [s('Yenilenebilir', { enerji: 3, ithalat: -0.8, gider: 35 }), s('Karma', {}), s('Yerli kömür ve gaz', { enerji: 2, ithalat: -0.6, gider: 20, onay: -0.5 })] },
      { k: 'tarife', ad: 'Elektrik ve doğal gaz tarifesi', s: [s('Destekli', { enflasyon: -1, onay: 2, gider: 140 }), s('Mevcut', {}), s('Maliyet bazlı', { enflasyon: 1, onay: -2.5, gider: -110 })] } ],
    projeler: [['Güneş enerjisi sahası', 13, 40, { enerji: 1.6, ithalat: -0.3 }], ['Elektrik şebekesi güçlendirme', 10, 30, { enerji: 1.4 }], ['Doğal gaz depolama tesisi', 12, 45, { enerji: 1.2, guven: 0.3 }]] },
  { k: 'tarim', ad: 'Tarım ve Orman Bakanlığı', kisa: 'Tarım', renk: '#4f7a3a', odenek: 700, alan: 'tarim',
    politikalar: [
      { k: 'destek', ad: 'Çiftçi desteği', s: [s('Azaltılmış', { gider: -35, tarim: -3, enflasyon: 0.5, onay: -1 }), s('Mevcut', {}), s('Artırılmış', { tarim: 4, enflasyon: -0.7, gider: 60, onay: 1 })] },
      { k: 'su', ad: 'Su yönetimi', s: [s('Mevcut', {}), s('Damla sulama teşviki', { tarim: 2, gider: 18 }), s('Büyük sulama projeleri', { tarim: 3, altyapi: 0.5, gider: 38 })] } ],
    projeler: [['Baraj ve gölet yapımı', 13, 45, { tarim: 1.6 }], ['Orman yangını hava filosu', 9, 25, { guvenlik: 0.6, turizm: 0.4 }], ['Tarım kooperatifleri ağı', 5, 25, { tarim: 1, enflasyon: -0.15 }]] },
  { k: 'cevre', ad: 'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı', kisa: 'Çevre ve Şehircilik', renk: '#3d8262', odenek: 400, alan: 'altyapi',
    politikalar: [
      { k: 'donusum', ad: 'Kentsel dönüşüm', s: [s('Gönüllü dönüşüm', {}), s('Riskli yapı önceliği', { altyapi: 2, onay: 0.5, gider: 35 }), s('Büyük ölçekli dönüşüm', { altyapi: 4, buyume: 0.1, onay: -1, gider: 80 })] },
      { k: 'iklim', ad: 'İklim politikası', s: [s('Esnek', { buyume: 0.05, onay: -0.5 }), s('Mevcut', {}), s('Yeşil dönüşüm', { ihracat: 0.6, turizm: 1, gider: 22 })] } ],
    projeler: [['Sosyal konut projesi', 18, 50, { altyapi: 1.2, onay: 0.9 }], ['Atık su arıtma tesisleri', 8, 35, { altyapi: 0.8, saglik: 0.4 }], ['Millet bahçeleri', 4, 20, { onay: 0.5 }]] },
  { k: 'calisma', ad: 'Çalışma ve Sosyal Güvenlik Bakanlığı', kisa: 'Çalışma', renk: '#7a5230', odenek: 2400, alan: 'ekonomi',
    politikalar: [
      { k: 'istihdam', ad: 'İstihdam teşviki', s: [s('Kaldırılmış', { gider: -35, issizlik: 0.5 }), s('Mevcut', {}), s('Genişletilmiş', { issizlik: -0.7, gider: 60 })] },
      { k: 'kayit', ad: 'Kayıt dışı istihdam', s: [s('Esnek denetim', { issizlik: -0.1, gelir: -0.6 }), s('Mevcut', {}), s('Sıkı denetim', { gelir: 1, issizlik: 0.15 })] } ],
    projeler: [['İş başında eğitim programı', 7, 25, { issizlik: -0.2 }], ['Genç istihdam seferberliği', 9, 30, { issizlik: -0.25, onay: 0.4 }], ['İş güvenliği denetim ağı', 4, 25, { onay: 0.4, saglik: 0.3 }]] },
  { k: 'sanayi', ad: 'Sanayi ve Teknoloji Bakanlığı', kisa: 'Sanayi', renk: '#56606e', odenek: 250, alan: 'ekonomi',
    politikalar: [
      { k: 'tesvik', ad: 'Yatırım teşviki', s: [s('Bölgesel kalkınma', { issizlik: -0.2, buyume: 0.08, gider: 28 }), s('Mevcut', {}), s('Yüksek teknoloji', { ihracat: 1.5, buyume: 0.12, gider: 42 })] },
      { k: 'arge', ad: 'Ar-Ge desteği', s: [s('Mevcut', {}), s('Artırılmış', { buyume: 0.08, ihracat: 0.5, gider: 18 }), s('Millî teknoloji hamlesi', { buyume: 0.15, ihracat: 1, gider: 45 })] } ],
    projeler: [['Organize sanayi bölgesi', 10, 40, { ihracat: 0.7, issizlik: -0.12 }], ['Batarya üretim tesisi', 15, 50, { ihracat: 1.1 }], ['Teknoloji girişim fonu', 6, 25, { buyume: 0.06 }]] },
  { k: 'ticaret', ad: 'Ticaret Bakanlığı', kisa: 'Ticaret', renk: '#8c4f2b', odenek: 90, alan: 'ekonomi',
    politikalar: [
      { k: 'fiyat', ad: 'Fiyat denetimi', s: [s('Serbest piyasa', { guven: 1 }), s('Standart', {}), s('Sıkı denetim', { enflasyon: -0.7, guven: -1, onay: 0.8 })] },
      { k: 'gumruk', ad: 'Gümrük politikası', s: [s('Serbestleşme', { ithalat: 1.5, enflasyon: -0.6, ihracat: 0.5 }), s('Mevcut', {}), s('Korumacı', { ithalat: -2, enflasyon: 0.8, gelir: 0.5, ihracat: -0.5 })] } ],
    projeler: [['İhracat destek paketi', 5, 25, { ihracat: 0.8 }], ['Gümrük modernizasyonu', 3, 30, { ihracat: 0.5, gelir: 0.2 }], ['Esnaf dayanışma kredisi', 4, 20, { onay: 0.6, issizlik: -0.08 }]] },
  { k: 'kultur', ad: 'Kültür ve Turizm Bakanlığı', kisa: 'Kültür ve Turizm', renk: '#8a3f73', odenek: 110, alan: 'turizm',
    politikalar: [
      { k: 'tanitim', ad: 'Turizm tanıtımı', s: [s('Mevcut', {}), s('Kültür turizmi', { turizm: 2, gider: 7 }), s('Küresel kampanya', { turizm: 4, gider: 18 })] },
      { k: 'sanat', ad: 'Sanat desteği', s: [s('Azaltılmış', { gider: -4, onay: -0.6 }), s('Mevcut', {}), s('Artırılmış', { onay: 0.8, turizm: 0.5, gider: 7 })] } ],
    projeler: [['Arkeolojik kazı ve müze', 4, 35, { turizm: 1.2 }], ['Kış turizmi yatırımı', 6, 35, { turizm: 1.1 }], ['Ulusal kütüphane ağı', 3, 25, { egitim: 0.5, onay: 0.3 }]] },
  { k: 'genclik', ad: 'Gençlik ve Spor Bakanlığı', kisa: 'Gençlik ve Spor', renk: '#2f6f9f', odenek: 250, alan: 'egitim',
    politikalar: [
      { k: 'yurt', ad: 'Öğrenci yurdu ve burs', s: [s('Mevcut', {}), s('Burs artışı', { onay: 1, egitim: 0.8, gider: 28 }), s('Yurt seferberliği', { onay: 1.2, egitim: 1.2, gider: 42 })] },
      { k: 'spor', ad: 'Spor politikası', s: [s('Mevcut', {}), s('Tabana yayılan spor', { saglik: 0.8, gider: 9 }), s('Olimpik hedefler', { onay: 0.7, turizm: 0.5, gider: 16 })] } ],
    projeler: [['Gençlik merkezleri', 5, 25, { egitim: 0.5, onay: 0.5 }], ['Öğrenci yurdu yapımı', 9, 40, { egitim: 0.8, onay: 0.6 }], ['Spor kompleksi', 6, 30, { saglik: 0.5, onay: 0.4 }]] },
  { k: 'aile', ad: 'Aile ve Sosyal Hizmetler Bakanlığı', kisa: 'Aile', renk: '#9a5a86', odenek: 900, alan: 'sosyal',
    politikalar: [
      { k: 'yardim', ad: 'Sosyal yardımlar', s: [s('Hedefli', { gider: -25, onay: -0.5 }), s('Mevcut', {}), s('Genişletilmiş', { onay: 2.5, gider: 95, enflasyon: 0.3 })] },
      { k: 'bakim', ad: 'Bakım hizmetleri', s: [s('Mevcut', {}), s('Kreş desteği', { issizlik: -0.1, onay: 0.8, gider: 22 }), s('Yaşlı ve engelli bakımı', { saglik: 1, onay: 1, gider: 26 })] } ],
    projeler: [['Mahalle kreşleri', 6, 30, { issizlik: -0.1, onay: 0.5 }], ['Kadın destek merkezleri', 4, 25, { guvenlik: 0.5, onay: 0.5 }], ['Engelsiz yaşam merkezleri', 5, 30, { saglik: 0.5, onay: 0.4 }]] },
];
// Prototipsiz sözlük: '__proto__' gibi uydurma anahtarlar eşleşmesin
export const sozluk = d => Object.assign(Object.create(null), Object.fromEntries(d));
export const BAK = sozluk(BAKANLIKLAR.map(b => [b.k, b]));

// Vergiler: oran yüzde olarak; kanun ile taban oran, kararname ile ±BANT değiştirilebilir (Anayasa m.73)
export const VERGILER = {
  gelir: { ad: 'Gelir vergisi (ortalama)', ilk: 20, min: 5, max: 45, pay: 0.26, buyume: -0.05, onay: -0.35, enflasyon: 0 },
  kurumlar: { ad: 'Kurumlar vergisi', ilk: 25, min: 5, max: 45, pay: 0.14, buyume: -0.08, onay: 0.05, enflasyon: 0 },
  kdv: { ad: 'KDV (genel oran)', ilk: 20, min: 1, max: 35, pay: 0.34, buyume: -0.05, onay: -0.55, enflasyon: 0.4 },
  otv: { ad: 'ÖTV (endeks)', ilk: 40, min: 5, max: 90, pay: 0.16, buyume: -0.02, onay: -0.2, enflasyon: 0.08 },
};
export const VERGI_BANT = 3;

// Reform kanunları: TBMM'den geçince sürekli etki yaratır
export const REFORMLAR = {
  egitim: { ad: 'Eğitim Reformu Kanunu', ack: 'Müfredat, okul öncesi ve öğretmen gelişimi için kapsamlı reform.', e: { egitim: 5, buyume: 0.1, gider: 90 } },
  saglik: { ad: 'Genel Sağlık Güçlendirme Kanunu', ack: 'Birinci basamak sağlık hizmetleri ve personel hakları.', e: { saglik: 5, onay: 1, gider: 85 } },
  yargi: { ad: 'Yargı Reformu Kanunu', ack: 'Yargılama süreleri ve kurumsal bağımsızlık düzenlemeleri.', e: { guven: 5, guvenlik: 1, gider: 25 } },
  afet: { ad: 'Afet Direnci Kanunu', ack: 'Yapı stoku denetimi ve güçlendirme zorunluluğu; deprem hasarını azaltır.', e: { altyapi: 4, gider: 80 } },
  yesil: { ad: 'Yeşil Dönüşüm Kanunu', ack: 'Yenilenebilir enerji ve emisyon düzenlemeleri.', e: { enerji: 5, ithalat: -1.5, ihracat: 0.8, gider: 45 } },
  sanayi: { ad: 'Sanayi Yatırımları Teşvik Kanunu', ack: 'Üretim ve ihracat için yatırım indirimi.', e: { buyume: 0.35, ihracat: 2, issizlik: -0.3, gelir: -1, gider: 35 } },
  tarim: { ad: 'Tarımsal Üretimi Destekleme Kanunu', ack: 'Alım garantisi ve üretim planlaması.', e: { tarim: 6, enflasyon: -0.8, gider: 60 } },
  sosyal: { ad: 'Aile Destek Sigortası Kanunu', ack: 'Gelir eşiğinin altındaki hanelere düzenli destek.', e: { onay: 4, enflasyon: 0.5, gider: 170 } },
  tasarruf: { ad: 'Kamuda Tasarruf Kanunu', ack: 'Cari harcamalarda kalıcı kısıntı.', e: { gider: -220, enflasyon: -1, onay: -1, buyume: -0.1 } },
  seffaf: { ad: 'Kamu İhale ve Şeffaflık Kanunu', ack: 'İhale süreçlerinde açık veri ve denetim.', e: { guven: 4, onay: 1.5, gider: -30 } },
  calisma: { ad: 'Çalışma Hayatı Kanunu', ack: 'Haftalık çalışma süresi ve iş güvencesi düzenlemeleri.', e: { onay: 2.5, issizlik: 0.2, buyume: -0.1 } },
  turizm: { ad: 'Turizm Çeşitlendirme Kanunu', ack: 'Turizmi on iki aya ve tüm bölgelere yayar.', e: { turizm: 6, issizlik: -0.1, gider: 15 } },
};

// Cumhurbaşkanlığı kararnameleri: yürütme yetkisi sınırında kalan konular (Anayasa m.104)
export const KARARNAMELER = {
  tasarruf: { ad: 'Kamu Tasarruf Tedbirleri', ack: 'Kamu taşıtı, temsil ve kırtasiye giderleri kısılır.', e: { gider: -60, onay: 0.5, enflasyon: -0.2 } },
  dijital: { ad: 'Dijital Devlet Dönüşümü', ack: 'Hizmetler tek kapıda toplanır.', e: { gelir: 0.6, onay: 0.6, gider: 12 } },
  yatirim: { ad: 'Yatırım Ofisi Kurulması', ack: 'Uluslararası yatırımlar için tek başvuru noktası.', e: { guven: 2, buyume: 0.06, gider: 6 } },
  afetkurul: { ad: 'Afet Koordinasyon Kurulu', ack: 'Kurumlar arası afet müdahalesi hızlanır; müdahale başarısı artar.', e: { guvenlik: 1, gider: 8 } },
  fiyat: { ad: 'Fiyat İstikrarı Komitesi', ack: 'Gıda ve temel ürünlerde koordinasyon.', e: { enflasyon: -0.6, gider: 4 } },
  personel: { ad: 'Kamu Personeli Ek Ödemesi', ack: 'Kamu çalışanlarına ek ödeme.', e: { onay: 2, gider: 140, enflasyon: 0.4 } },
};
// Kararname ile düzenlenemeyecek alanlar arayüzde açıklama olarak gösterilir
export const KARARNAME_YASAK = ['Temel hak ve özgürlükler', 'Vergi koyma veya kaldırma (yalnızca kanunun bıraktığı ±3 puanlık bant)', 'Kanunda açıkça düzenlenen konular', 'Bütçe'];

export const IL_PROJELERI = {
  hastane: { ad: 'Devlet hastanesi ek binası', maliyet: 0.9, gun: 25, e: { saglik: 7 } },
  okul: { ad: 'Okul ve derslik yapımı', maliyet: 0.7, gun: 22, e: { egitim: 7 } },
  yol: { ad: 'Yol ve kavşak yenileme', maliyet: 0.8, gun: 18, e: { altyapi: 6 } },
  su: { ad: 'İçme suyu şebekesi', maliyet: 0.8, gun: 22, e: { altyapi: 4, saglik: 2 } },
  afet: { ad: 'Afet toplanma ve güçlendirme', maliyet: 0.9, gun: 25, e: { hazirlik: 14, altyapi: 1 } },
  guvenlik: { ad: 'Kent güvenlik sistemi', maliyet: 0.5, gun: 14, e: { guvenlik: 6 } },
  istihdam: { ad: 'Yerel istihdam ofisi ve kurslar', maliyet: 0.6, gun: 20, e: { issizlik: -0.9 } },
  sanayi: { ad: 'Küçük sanayi sitesi', maliyet: 1.1, gun: 30, e: { issizlik: -0.7, gelir: 1.5 } },
  park: { ad: 'Kent parkı ve meydan düzenleme', maliyet: 0.35, gun: 12, e: { memnuniyet: 5 } },
};
export const KURUMLAR = {
  belediye: { ad: 'Belediye', e: { altyapi: 2, memnuniyet: 2 } }, emniyet: { ad: 'İl Emniyet ve Jandarma', e: { guvenlik: 4 } },
  afad: { ad: 'İl Afet Müdürlüğü', e: { hazirlik: 6 } }, saglik: { ad: 'İl Sağlık Müdürlüğü', e: { saglik: 3 } },
  egitim: { ad: 'İl Milli Eğitim Müdürlüğü', e: { egitim: 3 } }, is: { ad: 'İl İstihdam Kurulu', e: { issizlik: -0.4 } },
};
export const IL_GOSTERGE = { memnuniyet: 'Memnuniyet', saglik: 'Sağlık', egitim: 'Eğitim', altyapi: 'Altyapı', guvenlik: 'Güvenlik', hazirlik: 'Afet hazırlığı' };

export const KOMISYONLAR = {
  plan: 'Plan ve Bütçe Komisyonu', anayasa: 'Anayasa Komisyonu', adalet: 'Adalet Komisyonu', icisleri: 'İçişleri Komisyonu',
  disisleri: 'Dışişleri Komisyonu', saglik: 'Sağlık, Aile, Çalışma ve Sosyal İşler Komisyonu', egitim: 'Millî Eğitim, Kültür, Gençlik ve Spor Komisyonu',
  sanayi: 'Sanayi, Ticaret, Enerji ve Teknoloji Komisyonu', tarim: 'Tarım, Orman ve Köyişleri Komisyonu', bayindir: 'Bayındırlık, İmar, Ulaştırma ve Turizm Komisyonu',
};
export const REFORM_KOMISYON = { egitim: 'egitim', saglik: 'saglik', yargi: 'adalet', afet: 'bayindir', yesil: 'sanayi', sanayi: 'sanayi', tarim: 'tarim', sosyal: 'saglik', tasarruf: 'plan', seffaf: 'plan', calisma: 'saglik', turizm: 'bayindir' };
export const TEKLIF_TURLERI = {
  reform: 'Reform kanunu', vergi: 'Vergi kanunu', butce: 'Bütçe kanunu', emekli: 'Emekli aylığı düzenlemesi', antlasma: 'Antlaşma onayı',
  kararname_iptal: 'Kararnamenin kaldırılması', yururluk: 'Kanunun yürürlükten kaldırılması', erken_secim: 'Seçimlerin yenilenmesi', genel: 'Genel düzenleme (yalnızca metin)',
};
export const MECLIS = { toplam: 600, toplanti: 200, karar: 151, salt: 301, erkenSecim: 360, komisyonGun: 1.5, gorusmeGun: 1.5, oylamaGun: 2, onayGun: 15 };

export const VAATLER = {
  enflasyon: { ad: 'Enflasyonu düşüreceğiz', olcu: 'Dönem sonunda enflasyon en az 5 puan düşük olmalı', bolge: null },
  issizlik: { ad: 'İşsizliği azaltacağız', olcu: 'İşsizlik en az 1 puan düşmeli', bolge: 'Güneydoğu Anadolu' },
  asgari: { ad: 'Asgari ücreti artıracağız', olcu: 'Asgari ücretin alım gücü en az %5 artmalı', bolge: 'Marmara' },
  emekli: { ad: 'Emekliye refah payı', olcu: 'Emekli aylığının alım gücü en az %5 artmalı', bolge: 'Ege' },
  vergi: { ad: 'Vergileri indireceğiz', olcu: 'KDV veya gelir vergisi en az 1 puan düşmeli', bolge: 'İç Anadolu' },
  saglik: { ad: 'Sağlıkta yeni dönem', olcu: 'Ülke sağlık ortalaması en az 3 puan artmalı', bolge: 'Doğu Anadolu' },
  egitim: { ad: 'Eğitimde fırsat eşitliği', olcu: 'Ülke eğitim ortalaması en az 3 puan artmalı', bolge: 'Karadeniz' },
  altyapi: { ad: 'Güvenli şehirler, sağlam altyapı', olcu: 'Ülke altyapı ortalaması en az 3 puan artmalı', bolge: 'Akdeniz' },
};

export const ULKELER = [
  ['AZ', 'Azerbaycan', 88, 8, 'Kafkasya'], ['DE', 'Almanya', 62, 48, 'Avrupa'], ['US', 'ABD', 55, 33, 'Kuzey Amerika'], ['GB', 'Birleşik Krallık', 63, 22, 'Avrupa'],
  ['FR', 'Fransa', 48, 22, 'Avrupa'], ['IT', 'İtalya', 66, 30, 'Avrupa'], ['ES', 'İspanya', 68, 19, 'Avrupa'], ['GR', 'Yunanistan', 45, 6, 'Avrupa'],
  ['BG', 'Bulgaristan', 60, 7, 'Avrupa'], ['RU', 'Rusya', 54, 52, 'Avrasya'], ['UA', 'Ukrayna', 62, 7, 'Avrasya'], ['CN', 'Çin', 50, 48, 'Asya'],
  ['JP', 'Japonya', 66, 6, 'Asya'], ['KR', 'Güney Kore', 66, 10, 'Asya'], ['KZ', 'Kazakistan', 74, 9, 'Asya'], ['IQ', 'Irak', 56, 16, 'Orta Doğu'],
  ['IR', 'İran', 50, 6, 'Orta Doğu'], ['SA', 'Suudi Arabistan', 58, 8, 'Orta Doğu'], ['QA', 'Katar', 78, 2, 'Orta Doğu'], ['EG', 'Mısır', 52, 9, 'Afrika'],
].map(([k, ad, iliski, ticaret, bolge]) => ({ k, ad, iliski, ticaret, bolge }));
export const ULKE = sozluk(ULKELER.map(u => [u.k, u]));
export const ANTLASMALAR = {
  ticaret: { ad: 'Ticaret Anlaşması', esik: 55, e: { ihracat: 1.2, ithalat: 0.4 } },
  enerji: { ad: 'Enerji İş Birliği', esik: 60, e: { enerji: 1.5, enflasyon: -0.15 } },
  turizm: { ad: 'Turizm ve Vize Kolaylığı', esik: 58, e: { turizm: 1.5 } },
  savunma: { ad: 'Savunma Sanayii İş Birliği', esik: 68, e: { guvenlik: 0.8, ihracat: 0.6 } },
};

export const HABER_KANALLARI = {
  sondakika: { ad: 'Son Dakika', kanal: 'Yurt Haber' }, cumhurbaskanligi: { ad: 'Cumhurbaşkanlığı', kanal: 'Başkent TV' }, bakanlik: { ad: 'Bakanlıklar', kanal: 'Başkent TV' },
  meclis: { ad: 'Meclis', kanal: 'Meclis Kanalı' }, secim: { ad: 'Seçim', kanal: 'Sandık TV' }, ekonomi: { ad: 'Ekonomi', kanal: 'Ekonomi 24' },
  il: { ad: 'İllerden', kanal: 'Yurt Haber' }, siyaset: { ad: 'Siyaset', kanal: 'Sandık TV' }, diplomasi: { ad: 'Diplomasi', kanal: 'Başkent TV' },
};

export const PARTI_AMBLEM = ['yildiz', 'gunes', 'agac', 'dag', 'basak', 'gemi', 'kopru', 'anahtar', 'el', 'kus', 'lale', 'cark', 'kitap', 'terazi', 'fener', 'dalga'];
export const PARTI_RENK = ['#b3261e', '#c4581a', '#b58a12', '#5f7d1f', '#1f7a4d', '#177a80', '#1f6bb0', '#3b4db3', '#6b3fa0', '#a3327a', '#7a4a2b', '#4a5560'];

export const AVATAR = {
  ten: ['#f3d3bd', '#e6b896', '#cf9a74', '#a8724e', '#7c4f35'],
  sac: ['#1d1815', '#3f2a1c', '#6e4a2c', '#a8793f', '#8a8a88', '#d9d7d2', '#7a2f1d'],
  sacTip: ['Kısa', 'Yana taralı', 'Uzun', 'Topuz', 'Kel', 'Kıvırcık', 'Başörtüsü'],
  kiyafet: ['Takım elbise', 'Ceket ve gömlek', 'Uzun etek ve ceket', 'Günlük'],
  renk: ['#1f2a3a', '#3a3f45', '#5b1f27', '#2f4a3a', '#4a3a5c', '#7a6242', '#24507a', '#ece7dc'],
  vurgu: ['#b3261e', '#1f6bb0', '#1f7a4d', '#b58a12', '#6b3fa0', '#e8e4da', '#1d1d1f'],
  aksesuar: ['Yok', 'Gözlük', 'Bıyık', 'Sakal', 'Gözlük ve sakal'],
  boy: [0.94, 1, 1.06],
};
export const VARSAYILAN_AVATAR = { ten: 1, sac: 1, sacTip: 0, kiyafet: 0, renk: 0, vurgu: 0, aksesuar: 0, boy: 1 };

export const DUYGULAR = { selam: 'Selam ver', alkis: 'Alkışla', elkaldir: 'El kaldır', tokalas: 'Tokalaş' };
export const HIZ = { yuru: 3.6, kos: 8 };

export const tarih = gun => new Date(BASLANGIC_TARIHI + Math.floor(gun) * 864e5);
export const tarihYaz = gun => tarih(gun).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
