# Teknik mimari

```
Ekranlar (UI Toolkit)   3D sahne   Ses
            \              |        /
                 PlayerSession            <- istemcinin tek veri kaynağı
                       |
                  IGameBackend            <- "ödül X'i al" gibi istekler; miktar asla gönderilmez
                 /            \
       LocalTestBackend    Çevrimiçi sunucu (Faz 6)
       (yalnızca test)
```

| Katman | Yer | Kural |
|---|---|---|
| Core | `Assets/HeroKingdom/Core` | Oyun kuralları. Unity'ye bağımlı değil; testleri Unity'siz çalışır, C# sunucuda da kullanılabilir |
| Runtime | `Assets/HeroKingdom/Runtime` | Ekranlar, 3D, ses. Ekonomi hesabı yapmaz |
| Editor | `Assets/HeroKingdom/Editor` | Otomatik kurulum, görsel sıkıştırma, test derlemesi |
| Veri | `Resources/HK/Data` | Kahramanlar ve metinler (Türkçe, İngilizce) |

## Ana kararlar

- **UI Toolkit:** Arayüz metin dosyalarından oluşur; tek tasarım dili (`Theme.uss`) bütün ekranlara uygulanır.
- **Yatay ekran:** 5 kahramanlı 3D savaş için daha uygun. Faz 2 ekranlarından önce değiştirmek kolaydır.
- **Üç grafik seviyesi:** Düşük, Orta, Yüksek. İlk açılışta telefonun belleğine göre seçilir.
- **Resources klasörü** şimdilik yeterli. Gerçek modeller gelince Addressables'a geçilecek; ilk indirme küçük kalır.

## Ekonomi güvenliği

- Bakiye yalnızca `LedgerWallet` üzerinden değişir. Her işlem ya tamamen uygulanır ya hiç uygulanmaz.
- Her işlemin kimliği vardır; aynı istek tekrar gelirse ikinci kez ödeme veya ödül oluşmaz.
- Bakiye eksiye düşemez; her hareket deftere yazılır.
- **Sınır:** `LocalTestBackend` verisi cihazdadır ve hileye karşı korumasızdır. Bu yüzden yayın derlemesinde kapalıdır ve ekranda "TEST MODU" yazar. Gerçek koruma sunucuyla gelir.

## Sunucu seçenekleri (karar bekliyor, hiçbir servis başlatılmadı)

| | PlayFab | Kendi C# sunucumuz + PostgreSQL |
|---|---|---|
| Hazır gelenler | Hesap, mağaza, sıralama, yönetim paneli | Hepsini biz yazarız |
| Kuralların paylaşımı | Core kodu Azure Functions ile | Core kodu doğrudan |
| Ücretsiz sınır | Oyun başına ömür boyu 1.000 oyuncu (Mart 2026'dan beri) | Barındırma planına bağlı |
| Sonrası | Kullanıma göre ödeme veya aylık plan | Sunucu kirası; bakım bize ait |
| Risk | Fiyat ve kural değişiklikleri | Daha çok geliştirme, güvenlik sorumluluğu |

Önerim: kendi C# sunucumuz. Ekonomi kuralları ve testler aynen taşınır, yönetim paneli zaten istediğimiz biçimde yazılacak. Çok hızlı bir kapalı test istenirse PlayFab daha çabuktur. `IGameBackend` sayesinde Faz 4 sonuna kadar karar vermek gerekmiyor. Fiyatlar karar anında yeniden doğrulanmalı.

## Mağaza kuralları

- Dijital ürünler yalnızca Google Play Billing ve Apple In-App Purchase ile satılır; fişi sunucu doğrular. Fiyatlar mağazadan okunur, koda yazılmaz.
- Google ve Apple, ücretli rastgele ödüllerde olasılıkların satın almadan önce gösterilmesini ister. Elmas parayla alındığı için elmasla açılan sandıklar da bu kapsamda ele alınacak.
- Bazı ülkeler ücretli sandıkları kısıtlar. Sandıklar ülkeye göre kapatılabilir olacak. Yayından önce güncel kurallar ve gerekiyorsa hukuki görüş alınmalı.
