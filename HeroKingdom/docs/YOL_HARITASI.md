# Yol haritası

## Faz 1: temel (kod tamam, Unity'de doğrulama bekliyor)

- [x] Unity 6.3 LTS proje yapısı, URP, otomatik kurulum
- [x] Ana menü: döndürülebilir 3D kahraman, seviye, ad, altın, elmas
- [x] Ayarlar, profil, bildirimler, emeği geçenler
- [x] Türkçe ve İngilizce
- [x] Yerel test sunucusu, işlem defteri, tek seferlik ödül
- [x] Otomatik testler ve Unity DLL'lerine karşı derleme
- [ ] Unity editöründe ilk açılış ve elle kontrol listesi
- [ ] Gerçek Android telefonda FPS ve bellek ölçümü

Geçici içerik: 3 kahraman modeli, salon, bütün sesler.

## Sonraki fazlar

| Faz | İçerik | Bitti sayılması için |
|---|---|---|
| 2 | 20+ kahraman, geliştirme, yıldız, evrim, ekipman, envanter | Her yükseltme sunucu kurallarından geçer; kahramanlar görünüşçe farklıdır |
| 3 | Gerçek zamanlı 5 kişilik savaş, düşman AI, boss'lar, hikâye, zindan | Orta segment telefonda akıcı; sonuç yeniden hesaplanarak doğrulanabilir |
| 4 | Görevler, günlük ödül, Battle Pass, sandıklar (oran ve garanti), etkinlikler | Ödüller bir kez alınır; oranlar benzetimle doğrulanır |
| 5 | Elmas, mağaza, uygulama içi satın alma | Google ve Apple test hesaplarıyla alım; fiş sunucuda doğrulanır |
| 6 | Hesap, arkadaş, sohbet, lonca, arena, sıralama | Engelleme ve raporlama çalışır; yerel test sunucusu devre dışıdır |
| 7 | Yönetim paneli, güvenlik, optimizasyon, yayın | Kapalı testten geçen sürüm |

**Sıra değişikliği önerisi:** Faz 5'te gerçek satın almayı doğrulamak sunucu ister. Hesap ve cüzdan sunucusu Faz 6'dan Faz 5'in başına alınmalı.

## Bekleyen kararlar

**Oyun motoru.** Proje yalnızca telefonla yönetiliyor; Unity Personal lisansı ise bilgisayardaki Unity Hub ile etkinleşiyor.

| | Web (three.js) + mağaza paketi | Unity |
|---|---|---|
| Bilgisayar ihtiyacı | Yok | Var |
| Telefonda deneme | Bağlantıya dokunarak | Her seferinde APK |
| Google Play / App Store | Uygulama paketine alınır; derleme bulutta yapılabilir (henüz denenmedi) | Doğrudan |
| Grafik sınırı | Stilize low-poly için yeterli görünüyor; 5 kişilik savaşta ölçülecek | Daha yüksek |

Önerim: web sürümüyle devam. Unity kodu depoda duruyor, bilgisayar bulunursa dönülebilir.

| Karar | Ne zaman | Önerim |
|---|---|---|
| Ekran yönü | Faz 2'den önce | Yatay (uygulanan) |
| Görsel stil | Faz 2'den önce | Stilize low-poly: üretmesi ucuz, telefonda hızlı |
| Sunucu | Faz 4 sonu | Kendi C# sunucumuz |
| Kalıcı uygulama kimliği | Faz 5'ten önce | Şu an `com.herokingdom.dev`. Yayından sonra değişmez |
| İsim ve marka kontrolü | Faz 5'ten önce | "Hero Kingdom" genel bir ad; mağazalarda ve marka kayıtlarında araştırılmalı |

## Senden ileride gerekecekler

- Unity hesabı (ücretsiz): şimdi
- Google Play geliştirici hesabı (ücretli), ödeme profili: Faz 5
- Apple Developer üyeliği (ücretli) ve Mac: Faz 5
- 3D model, animasyon ve müzik için bütçe veya kaynak: Faz 2'den itibaren
