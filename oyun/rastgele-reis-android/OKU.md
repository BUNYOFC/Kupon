# Rastgele Reis, Android uygulaması

- **Uygulama kimliği:** `com.rastgelereis.oyun` (Play Store'a ilk yüklemeden sonra bir daha değiştirilemez)
- **En eski Android:** 7.0 · **Hedef:** Android 16
- **İzinler:** titreşim, internet (reklam, satın alma, bildirim) ve oyuncu isterse bildirim. Play Store'daki **Veri güvenliği** formunda AdMob ve Firebase'in topladığı veriler (reklam kimliği, cihaz kimlikleri) belirtilmelidir.

## Oyunu güncellemek
1. `python3 oyunu_al.py` canlı oyunu uygulamaya alır.
2. `app/build.gradle` içinde `versionCode` bir artırılır.
3. `gradle assembleRelease` telefona kurulacak APK'yı, `gradle bundleRelease` Play Store'a yüklenecek AAB'yi üretir.

## Para kazanma
- **Reklam:** `gradle.properties` içinde `reklamUygulama` ve `reklamOdullu`. Şu an Google'ın deneme kimlikleri var, **para kazandırmaz**; mağazaya çıkmadan AdMob hesabındaki kimliklerle değiştirilir. Avrupa için AdMob'da "Gizlilik ve mesajlaşma" bölümünden izin mesajı yayınlanır.
- **Paketler:** Play Console'da tek seferlik ürün olarak şu kimliklerle açılır: `reklamsiz`, `baslangic`, `saltanat`, `korsan`. Fiyatı Play Console belirler, oyun oradan okur.

## Bildirim göndermek
1. console.firebase.google.com adresinde proje açılır, `com.rastgelereis.oyun` kimliğiyle Android uygulaması eklenir (Google Analytics gerekmez).
2. Verilen `google-services.json` dosyası `app/` klasörüne konur ve uygulama yeniden üretilir. Dosya yokken oyunda bildirim bölümü görünmez.
3. Bildirim, Firebase'de **Messaging** bölümünden yazılıp gönderilir. Yalnızca "Olur" diyen oyunculara ulaşır; oyun o an açıksa gösterilmez.

## İmza
Play Store için `imza.properties` gerekir (`dosya=`, `sifre=`, `ad=`). Bu dosya ve anahtar **depoya konmaz**.
Yoksa paket deneme anahtarıyla imzalanır; o paket telefonda denenebilir ama mağazaya yüklenemez.

## Klasörler
- `app/src/main/java`: uygulama kabuğu (tam ekran, geri tuşu, kalıcı kayıt, av kartı paylaşma)
- `app/src/main/assets/index.html`: `oyunu_al.py` tarafından üretilir, elle düzenlenmez
- `magaza`: Play Store simgesi, kapağı, ekran görüntüleri, yazıları ve gizlilik metni
