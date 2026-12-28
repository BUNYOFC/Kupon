# Damga

Gittiğin yeri uygulama içinden fotoğrafla; mekan, tarih ve saat otomatik eklensin.
Takip, beğeni, yorum, @etiketleme, bildirim, kaydetme, engelleme ve şikâyet içerir.
Telefon tarayıcısında açılır; bitince Google Play ve App Store'da yayınlanacak. Harici paket kullanmaz.

## Çalıştırma

Node.js 22.16 veya üstü gerekir.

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
| `GEOCODER_URL` | OpenStreetMap Nominatim | Nominatim biçiminde yanıt veren adres servisi. Anahtar gerekiyorsa adrese yazılır (`https://…/reverse?key=…`). Boş bırakılırsa kapanır |
| `GEOCODER_GAP_MS` | 1100 | İki istek arasında beklenen süre. Ücretli serviste düşürülebilir |

## Mekan nasıl tanınır?

Tanıma fotoğrafın içeriğine değil **konuma** dayanır. Önce `landmarks.js` içindeki
ünlü yerlere bakılır, sonra OpenStreetMap'ten en yakın yer sorulur. Kullanıcı listeden
seçer, kendi yazar ya da yalnızca bölgeyi gösterir. Yeni ünlü yer eklemek için
`landmarks.js` dosyasına bir satır eklemek yeterlidir.

Koordinatlar yaklaşık 10 m'ye yuvarlanıp adres servisine gönderilir. Damgaya ya da hesaba yazılmaz; yalnızca
servisin yanıtı, yuvarlanmış noktayla ve kime ait olduğu yazılmadan 90 gün saklanır (aynı yer yeniden sorulmasın diye).

## Harita, hikâyeler ve anılar

- **Harita:** `public/provinces.js` 81 ilin çizimini içerir (kaynak ve MIT lisansı: `LICENSE-harita.txt`).
  Damganın ili boyanır; yurt dışındaki damgalar il sayısına girmez, "Gezilen ülkeler"de görünür.
- **Büyük harita:** `/harita`, `public/map.js`. Ülke ve il çizimleri uygulamanın içindedir (`countries.js`: Natural Earth, kamu malı), dış harita servisi
  kullanılmaz. Çizimler kaba olduğu için sokak düzeyinde yalnızca yerler ve ölçek görünür. "Yakınımda" hesabı telefonda yapılır, konum sunucuya gitmez.
- **Bilinen yerler:** `landmarks.js` elle yazılmış, hikâyeli yerlerdir. `known.js` Türkçe Vikipedi'de maddesi olan 5.000'den fazla yeri içerir (Wikidata, CC0), `world.js` yurt dışından 2.700'den fazla yeri. Hiçbirinde yoksa OpenStreetMap'teki mekan, o da yoksa mahalle adı kullanılır.
- **Hikâyeler:** `stories.js` elle yazılmıştır. Yeni ünlü yer eklerken hikâyesini de ekle; testler eksik olanı yakalar. `wiki-stories.js` ve `world-stories.js` Türkçe Vikipedi'den kısaltılmış metinlerdir (CC BY-SA 4.0); ekranda kaynak bağlantısı kaldırılmamalıdır.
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
- **Düzenleme:** Açıklama, kişiler ve saatin gizlenmesi her zaman değişir. Mekan ilk 24 saat içinde, basıldığı an yakında bulunan yerlerden biriyle değiştirilebilir (`place_options`; uzaklık yazılmaz, süresi dolunca silinir). Fotoğraf ve tarih değişmez.
- **Damga gönderme:** Paylaş menüsünden, takipleşilen ve o damgayı görebilen kişilere. Yazışma yoktur; damga karşıdakinin Bildirimler sayfasına düşer.
- **Yer yanlışlığı:** Mekan sayfasının altından bildirilir, Yönetim > Sorunlar'da görünür. Bilinen yerlerin bilgisi `landmarks.js`, `known.js` ve `world.js` içinde elle düzeltilir.
- **Kamera ve konum izni:** Adımlar `app.js` içindeki `GUIDE`'dadır; Apple ve Google'ın Türkçe yardım sayfalarına göre yazıldı, menü adları değişirse güncelle.
- **Gizli hesap:** Damgaları yalnızca onaylanan takipçiler (ve o damgaya eklenen kişiler) görür. Görünürlük kuralı `server.js` içindeki `seen`'dir; damga okuyan her sorgu onu kullanmalıdır.
- **Geciktirme ve saat gizleme:** Damga 1 saat, 3 saat ya da 1 gün sonra yayınlanabilir. "Oradan ayrılınca" yayınlamak mümkün değildir: web uygulaması kapalıyken konumu izleyemez.
- **İnternetsiz:** `sw.js` uygulama dosyalarını saklar, `outbox.js` damgaları telefonda bekletir; bağlantı gelince **uygulama açıkken** gönderilir. `public/` içine yeni dosya eklersen `sw.js` içindeki `SHELL` listesine de ekle; testler eksiği yakalar.
- **Rozetler:** `public/badges.js`. **Mekan yorumları** yalnızca oraya damga basanlardan alınır, kişi başına bir tanedir.
- **Sınırlar:** Aynı yere günde 5, toplam günde 60 damga; damga başına 4 fotoğraf.

## Yayına almadan önce

- Nominatim'in ortak sunucusu saniyede 1 istekle sınırlıdır ve kaynak gösterimi
  (© OpenStreetMap katkıcıları) ister. Kullanıcı artınca ücretli ya da kendi sunucuna geç.
- **Yedek:** `BACKUP_DIR` ver. Her gün veritabanının kopyası alınır (son 7 gün), fotoğraflar kopyalanır; bu sırada uygulama çalışmaya devam eder (silinenler 30 gün daha durur).
  Yedek aynı diskteyse disk bozulunca o da gider; ayrı disk ya da bağlanmış uzak depolama kullan. Geri yüklemek için
  uygulamayı durdur, `veritabani/damga-<tarih>.db` dosyasını `DATA_DIR/damga.db` olarak (varsa eski `-wal` ve `-shm` dosyalarını silerek),
  `fotograflar/` içeriğini `DATA_DIR/photos/` içine, `push-key.json` dosyasını `DATA_DIR` içine kopyala.
- **Sahte hesap:** Bir adresten saatte en çok 20 hesap açılır. Giriş kullanıcı adı ve şifreyledir; e-posta sonradan bağlanır,
  bağlanmadan paylaşım ve yorum yapılamaz. E-posta ayarlıysa adres doğrulanır; bir gün içinde
  doğrulamayan paylaşım ve yorum yapamaz. Uygulama tek bir vekil sunucunun arkasında olmalı ve vekil `X-Forwarded-For`
  başlığına ziyaretçinin adresini eklemelidir; önüne ikinci bir katman (ör. Cloudflare) koyarsan `server.js` içindeki `ipOf`'u uyarla.
- `PUBLIC_URL` WhatsApp gibi uygulamalardaki bağlantı önizlemesi için de kullanılır.
- Şikâyetler kendiliğinden sonuçlanmaz, birinin düzenli bakması gerekir (aşağıya bak).
- **Yasal metinler taslaktır.** `public/legal.js` başındaki `OWNER` alanını (ad, adres, e-posta) doldur ve metinleri
  bir hukukçuya okut. Doldurulana kadar sayfalarda "Taslak" uyarısı görünür.
- **E-posta:** E-posta doğrulama ve şifre yenileme için [Resend](https://resend.com) hesabı aç, alan adını doğrula ve sunucuya üç ayar ver:
  `RESEND_API_KEY`, `MAIL_FROM` (ör. `Damga <merhaba@alanadin.com>`), `PUBLIC_URL` (ör. `https://alanadin.com`, sonda `/` yok).
  Ayarlar yoksa "Şifremi unuttum" bunu açıkça söyler. Başka servis kullanacaksan yalnızca `mail.js` değişir.
- **Anlık bildirim:** Ek hesap gerekmez, yalnızca https ister. Anahtar ilk açılışta `DATA_DIR/push-key.json` olarak
  üretilir; yedekle, silinirse herkesin yeniden izin vermesi gerekir. iPhone'da tarayıcı bildirimi
  gelmez; mağaza uygulamasında telefonun kendi bildirim sistemi bağlanacak.

## Resmi hesap ve yönetim paneli

Sunucuyu kurunca resmi hesabı bir kez aç:

    node moderate.js resmi                  # @damga; başka ad için: resmi <kullanıcı adı>

Komut geçici bir şifre yazar ve bir daha göstermez. O şifreyle giriş yap; şifreni değiştirip e-postanı bağlayınca
Ayarlar > Yönetim paneli açılır. Şifre unutulursa `node moderate.js sifre damga` yenisini üretir ve bütün oturumları kapatır.

- **Bölümler:** Özet, Şikâyetler, Üyeler, Damgalar, Duyuru, Kayıt. Adresler `admin.js` içindedir.
- **Resmi hesap** onay işaretlidir; adı değişmez, silinmez. Yönetici ekleyip çıkarmak ve duyuru göndermek yalnızca ona açıktır.
  Diğer yöneticiler şikâyetlere bakar, üyeleri uyarır, askıya alır, siler. Yöneticiler birbirine işlem yapamaz.
- **Şifre yeniden sorulur:** hesap silerken, yönetici belirlerken, duyuru gönderirken.
- **Görülemeyenler:** E-postalar gizlenmiş gösterilir, gizli hesapların damgaları şikâyet edilmedikçe listelenmez.
- Her işlem kayda geçer, kayıtlar bir yıl saklanır. `damga`, `destek`, `admin` gibi adlar kimseye verilmez (`RESERVED`).

Şikâyetler komut satırından da sonuçlandırılabilir:

    node moderate.js            # bekleyenleri listeler
    node moderate.js uyar 3     # içerik kalır, sahibine uyarı gider
    node moderate.js sil 3      # 3 numaralı şikâyetteki içeriği (hesap şikâyetinde hesabı) kalıcı olarak siler
    node moderate.js aski 3     # içeriği siler, sahibini 7 gün askıya alır
    node moderate.js kapat 3    # içeriğe dokunmadan kapatır

Yeni şikâyet gelince yöneticiye bildirim gider. Üç ayrı kişinin şikâyet ettiği içerik, karar verilene kadar kendiliğinden gizlenir.
Sonuç hem içeriğin sahibine hem şikâyet edene bildirilir. Silinen hesabın e-postasıyla bir yıl yeniden hesap açılamaz.

## Deneme sürümü

`demo/build.sh <klasör>` arayüzü sunucusuz çalışan bir sayfa olarak toplar. Veriler tarayıcıda
kalır, konum listeden seçilir. Örnek kişiler uydurmadır, fotoğraflar Unsplash'tendir
(Unsplash lisansı); asıl uygulamada kullanılmazlar.
