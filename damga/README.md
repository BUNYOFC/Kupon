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
| `BACKUP_DIR` | kapalı | Günlük yedeğin yazılacağı klasör. **Başka bir diskte olmalı** |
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

- **Arama:** `public/atlas.js`. Damga basılmamış bilinen yerler de çıkar; Türkçe harf farkı aranmaz ("kiz" = "Kız").
- **Paylaşma:** Kendi damganı paylaşınca `/p/<rastgele>` adresi oluşur; üye olmayan da görür, menüden kapatılır. Başkasının damgası yalnızca üyelere açılan `/d/<no>` ile paylaşılır.
- **Gidilecekler:** Mekan sayfasında "Gideceğim"; profildeki Kayıtlı sekmesinde haritayla görünür, damga basınca listeden çıkar.
- **Küçük fotoğraf:** Telefon her fotoğrafın 450 piksellik kopyasını da gönderir (`-k.jpg`). Eski kayıtlarda büyüğü kullanılır.
- **Karşılama:** Yeni hesap `/hosgeldin` adımlarından geçer: fotoğraf, takip, bildirim izni, ilk damga. Hepsi geçilebilir.
- **Yanıtlar** tek düzeydir; bir yanıta verilen yanıt aynı zincire eklenir.
- **Birlikte gidilenler:** Yalnızca takipleşilen kişiler eklenir (en fazla 10); etiketlenen kendini çıkarabilir.
- **Düzenleme:** Yalnızca açıklama ve kişiler değişir. Fotoğraf, mekan ve tarih değişmez.

## Yayına almadan önce

- Nominatim'in ortak sunucusu saniyede 1 istekle sınırlıdır ve kaynak gösterimi
  (© OpenStreetMap katkıcıları) ister. Kullanıcı artınca ücretli ya da kendi sunucuna geç.
- **Yedek:** `BACKUP_DIR` ver. Her gün veritabanının kopyası alınır (son 7 gün), fotoğraflar kopyalanır (silinenler 30 gün daha durur).
  Yedek aynı diskteyse disk bozulunca o da gider; ayrı disk ya da bağlanmış uzak depolama kullan. Geri yüklemek için
  uygulamayı durdur, `veritabani/damga-<tarih>.db` dosyasını `DATA_DIR/damga.db` olarak (varsa eski `-wal` ve `-shm` dosyalarını silerek),
  `fotograflar/` içeriğini `DATA_DIR/photos/` içine, `push-key.json` dosyasını `DATA_DIR` içine kopyala.
- **Sahte hesap:** Bir adresten saatte en çok 20 hesap açılır. E-posta ayarlıysa adres doğrulanır; bir gün içinde
  doğrulamayan paylaşım ve yorum yapamaz. Uygulama tek bir vekil sunucunun arkasında olmalı ve vekil `X-Forwarded-For`
  başlığına ziyaretçinin adresini eklemelidir; önüne ikinci bir katman (ör. Cloudflare) koyarsan `server.js` içindeki `ipOf`'u uyarla.
- `PUBLIC_URL` WhatsApp gibi uygulamalardaki bağlantı önizlemesi için de kullanılır.
- Şikâyetler kendiliğinden işlenmez, birinin düzenli bakması gerekir (aşağıya bak).
- **Yasal metinler taslaktır.** `public/legal.js` başındaki `OWNER` alanını (ad, adres, e-posta) doldur ve metinleri
  bir hukukçuya okut. Doldurulana kadar sayfalarda "Taslak" uyarısı görünür.
- **E-posta:** E-posta doğrulama ve şifre yenileme için [Resend](https://resend.com) hesabı aç, alan adını doğrula ve sunucuya üç ayar ver:
  `RESEND_API_KEY`, `MAIL_FROM` (ör. `Damga <merhaba@alanadin.com>`), `PUBLIC_URL` (ör. `https://alanadin.com`, sonda `/` yok).
  Ayarlar yoksa "Şifremi unuttum" bunu açıkça söyler. Başka servis kullanacaksan yalnızca `mail.js` değişir.
- **Anlık bildirim:** Ek hesap gerekmez, yalnızca https ister. Anahtar ilk açılışta `DATA_DIR/push-key.json` olarak
  üretilir; yedekle, silinirse herkesin yeniden izin vermesi gerekir. iPhone'da uygulama ana ekrana eklenmiş olmalıdır.

## Şikâyetler

Kendini yönetici yap, sonra telefondan Ayarlar > Şikâyetler'i kullan:

    node moderate.js yonetici <kullanıcı adı>        # geri almak için: yonetici-kaldir

Komut satırından:

    node moderate.js            # bekleyenleri listeler
    node moderate.js sil 3      # 3 numaralı şikâyetteki içeriği kalıcı olarak siler
    node moderate.js kapat 3    # içeriğe dokunmadan kapatır

## Deneme sürümü

`demo/build.sh <klasör>` arayüzü sunucusuz çalışan bir sayfa olarak toplar. Veriler tarayıcıda
kalır, konum listeden seçilir. Örnek kişiler uydurmadır, fotoğraflar Unsplash'tendir
(Unsplash lisansı); asıl uygulamada kullanılmazlar.
