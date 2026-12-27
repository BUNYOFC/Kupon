# Damga

Gittiğin yeri uygulama içinden fotoğrafla; mekan, tarih ve saat otomatik eklensin.
Takip, beğeni, yorum, @etiketleme, bildirim, kaydetme, engelleme ve şikâyet içerir.
Telefon tarayıcısında açılır ve ana ekrana eklenebilir. Harici paket kullanmaz.

## Çalıştırma

Node.js 22.13 veya üstü gerekir.

    npm start      # http://localhost:3000
    npm test

Kamera ve konum yalnızca `localhost` ya da **https** adresinde açılır. Telefonda
denemek için uygulamayı https sunan bir sunucuya koy. `Dockerfile` hazırdır;
veritabanı ve fotoğraflar `/data` içinde durduğu için bu klasör kalıcı disk olmalıdır.

| Ayar | Varsayılan | Açıklama |
| --- | --- | --- |
| `PORT` | 3000 | Dinlenen port |
| `DATA_DIR` | `./data` | Veritabanı ve fotoğraflar |
| `GEOCODER_URL` | OpenStreetMap Nominatim | Adres servisi. Boş bırakılırsa kapanır |

## Mekan nasıl tanınır?

Tanıma fotoğrafın içeriğine değil **konuma** dayanır. Önce `landmarks.js` içindeki
ünlü yerlere bakılır, sonra OpenStreetMap'ten en yakın yer sorulur. Kullanıcı listeden
seçer, kendi yazar ya da yalnızca bölgeyi gösterir. Yeni ünlü yer eklemek için
`landmarks.js` dosyasına bir satır eklemek yeterlidir.

Koordinatlar (yaklaşık 10 m'ye yuvarlanıp) adres servisine gönderilir, veritabanına yazılmaz.

## Harita, hikâyeler ve anılar

- **Harita:** `public/provinces.js` 81 ilin çizimini içerir (kaynak ve MIT lisansı: `LICENSE-harita.txt`).
  Damganın ili boyanır; yurt dışındaki damgalar sayıya girmez.
- **Hikâyeler:** `stories.js` içinde, yalnızca `landmarks.js` listesindeki yerler için. Yeni ünlü yer
  eklerken hikâyesini de ekle; testler eksik olanı yakalar.
- **Bilinen yerler:** `landmarks.js` elle yazılmış, hikâyeli yerlerdir. `known.js` Türkçe Vikipedi'de maddesi olan 5.000'den fazla yeri içerir (Wikidata, CC0). İkisinde de yoksa OpenStreetMap'teki mekan, o da yoksa mahalle adı kullanılır.
- **Hikâyeler:** `stories.js` elle yazılmıştır. `wiki-stories.js` Türkçe Vikipedi'den kısaltılmış metinlerdir (CC BY-SA 4.0); ekranda kaynak bağlantısı kaldırılmamalıdır.
- **Damga çizimi:** `public/marks.js`. Yerin adından türü (cami, kale, göl, köprü…) bulunur; her türün simgesi, şekli ve rengi vardır.
- **Görünüm:** Açık/koyu ve beş mürekkep rengi Ayarlar'dan seçilir, cihazda saklanır. Renkler `style.css` başındadır.
- **Bu hafta:** Akışın üstündeki şerit, son 7 günün damgalarını kişi kişi tam ekran gösterir.
- **Rotalar:** `routes.js` içinde; duraklar `landmarks.js` anahtarlarıdır. Hepsine damga basan özel mühür kazanır.
- **Davet:** `/davet/<kullanıcı adı>` bağlantısıyla hesap açan kişi ile davet eden birbirini takip eder.
- **İlk basan:** Bir yerdeki en eski damganın sahibidir. O damga silinirse sıradaki kişiye geçer.
- **Basılacak pasaport:** `/pasaport/<yıl>` A4 bir sayfadır, tarayıcının yazdırma penceresinden PDF olarak
  kaydedilir. Baskı siparişi, ödeme ve kargo yoktur.
- **Yıl özeti:** Hesap `public/recap.js` içinde. 15 Aralık–15 Ocak arasında akışta duyurulur, profilden
  her zaman açılır; yalnızca kişinin kendisi görür.
- **Bir yıl önce bugün:** Önceki yıllarda aynı gün basılan damgalar akışın başında gösterilir.

## Yayına almadan önce

- Nominatim'in ortak sunucusu saniyede 1 istekle sınırlıdır ve kaynak gösterimi
  (© OpenStreetMap katkıcıları) ister. Kullanıcı artınca ücretli ya da kendi sunucuna geç.
- Şifre sıfırlama yok; bunun için e-posta gönderimi eklenmeli.
- Şikâyetler kendiliğinden işlenmez, birinin düzenli bakması gerekir (aşağıya bak).
- KVKK aydınlatma metni gerekir.

## Şikâyetler

    node moderate.js            # bekleyenleri listeler
    node moderate.js sil 3      # 3 numaralı şikâyetteki içeriği kalıcı olarak siler
    node moderate.js kapat 3    # içeriğe dokunmadan kapatır

## Deneme sürümü

`demo/build.sh <klasör>` arayüzü sunucusuz çalışan bir sayfa olarak toplar. Veriler tarayıcıda
kalır, konum listeden seçilir. Örnek kişiler uydurmadır, fotoğraflar Unsplash'tendir
(Unsplash lisansı); asıl uygulamada kullanılmazlar.
