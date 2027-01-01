# Kurulum

Windows veya Mac bilgisayar gerekir. iPhone sürümü derlemek için Mac şarttır.

## 1. Unity'yi kur

1. <https://unity.com/download> adresinden **Unity Hub**'ı indirip kur.
2. Hub'da ücretsiz hesap aç ve **Unity Personal** lisansını etkinleştir. Personal, son 12 ayda geliri ve yatırımı toplam 200.000 doların altında olanlar içindir; üstü için ücretli Pro gerekir.
3. **Installs > Install Editor** bölümünden **Unity 6.3 LTS, 6000.3.31f1** sürümünü seç. Listede yoksa "Archive" bağlantısını kullan.
4. Modüllerden **Android Build Support** kutusunu alt seçenekleriyle işaretle. Mac'te ayrıca **iOS Build Support**.

## 2. Projeyi aç

1. Bu depoyu GitHub Desktop ile indir ve `claude/hero-kingdom-mobile-game-59eftw` dalına geç.
2. Hub'da **Add > Add project from disk** ile `HeroKingdom/client` klasörünü seç. Depo kökünü değil, `client` klasörünü.
3. İlk açılış birkaç dakika sürer. Proje kendini otomatik kurar: grafik ayarları, malzemeler ve Boot sahnesi oluşur.
4. Console'da `Hero Kingdom: project setup finished` yazısını gör. Görünmezse üst menüden **Hero Kingdom > Set Up Project** seç.
5. Game penceresinde 2340x1080 yatay bir çözünürlük seç ve **Play**'e bas.

Kırmızı hata çıkarsa metnini aynen gönder.

## 3. İlk açılıştan sonra

Unity `.meta` dosyaları, `ProjectSettings` ve `Resources/HK/Render` içinde dosyalar üretir. **Hepsini commit'le**: kaybolursa dosyalar arası bağlantılar kopar.

## 4. Elle kontrol listesi

- [ ] Kahraman görünüyor; sürükleyince kamera dönüyor, dokununca saldırıyor
- [ ] Oklar üç kahraman arasında geçiyor; kapatıp açınca seçim korunuyor
- [ ] Bildirimlerdeki ödül bir kez alınıyor; altın ve elmas menüde güncelleniyor
- [ ] Ayarlar: müzik ve efekt sesi ayrı değişiyor, dil anında değişiyor
- [ ] Profil: ad değişiyor; "ab" gibi geçersiz ad reddediliyor
- [ ] Kilitli düğmeler hangi fazda açılacağını söylüyor
- [ ] Android'de geri tuşu bir önceki ekrana dönüyor

## 5. Telefonda dene

**Hero Kingdom > Build Android Test APK** menüsü `client/Builds/HeroKingdom-test.apk` üretir. Bu yalnızca test sürümüdür. Yayın (release) derlemesi, gerçek sunucu bağlanana kadar bilerek açılmaz.

## Geliştirici komutları

```
dotnet test tests/Core.Tests
dotnet build tests/ClientCompile -p:UnityData=<Unity>/Editor/Data
dotnet build tests/ClientCompile -p:UnityData=<Unity>/Editor/Data -p:Player=true
cd tools/ui-preview && npm install && node preview.js
```
