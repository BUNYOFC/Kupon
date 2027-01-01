# HERO KINGDOM

Unity 6 ile geliştirilen 3D fantastik kahraman toplama RPG'si (Android + iOS).

**Durum: Faz 1 telefonda oynanıyor (web sürümü). Unity sürümü hiç açılmadı: ücretsiz lisansı bilgisayar istiyor.** Savaş, mağaza, sandık, Battle Pass ve çevrimiçi sistemler henüz yok; oyunda kilitli görünürler.

![Ana menü önizlemesi](docs/preview-menu.png)

*Tarayıcı önizlemesidir: arayüz ve model dosyaları gerçek, ışık ve yazı Unity'de biraz farklı görünecektir. Kahraman modelleri geçicidir.*

| Belge | İçerik |
|---|---|
| [docs/KURULUM.md](docs/KURULUM.md) | Unity'yi kurma ve oyunu ilk kez açma (buradan başla) |
| [docs/MIMARI.md](docs/MIMARI.md) | Teknik mimari, güvenlik, sunucu seçenekleri |
| [docs/YOL_HARITASI.md](docs/YOL_HARITASI.md) | Fazlar, tamamlananlar, bekleyen kararlar |
| [docs/VARLIKLAR.md](docs/VARLIKLAR.md) | Gereken 3D model, animasyon, ses ve lisanslar |

```
web/      Telefon tarayıcısında oynanan sürüm (tools/ui-preview içinde: npm install && npm run web)
client/   Unity projesi; arayüz, metin ve model dosyaları iki sürümde ortak
tests/    Unity'siz çalışan testler ve derleme denetimi
tools/    Geçici model üreticisi ve arayüz önizlemesi
```
