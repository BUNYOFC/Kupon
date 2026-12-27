# Rastgele Reis, Android uygulaması

- **Uygulama kimliği:** `com.rastgelereis.oyun` (Play Store'a ilk yüklemeden sonra bir daha değiştirilemez)
- **En eski Android:** 7.0 · **Hedef:** Android 16
- **İzinler:** yalnızca titreşim. İnternet izni yok, veri toplanmaz.

## Oyunu güncellemek
1. `python3 oyunu_al.py` canlı oyunu uygulamaya alır.
2. `app/build.gradle` içinde `versionCode` bir artırılır.
3. `gradle assembleRelease` telefona kurulacak APK'yı, `gradle bundleRelease` Play Store'a yüklenecek AAB'yi üretir.

## İmza
Play Store için `imza.properties` gerekir (`dosya=`, `sifre=`, `ad=`). Bu dosya ve anahtar **depoya konmaz**.
Yoksa paket deneme anahtarıyla imzalanır; o paket telefonda denenebilir ama mağazaya yüklenemez.

## Klasörler
- `app/src/main/java`: uygulama kabuğu (tam ekran, geri tuşu, kalıcı kayıt, av kartı paylaşma)
- `app/src/main/assets/index.html`: `oyunu_al.py` tarafından üretilir, elle düzenlenmez
- `magaza/simge-512.png`: Play Store simgesi
