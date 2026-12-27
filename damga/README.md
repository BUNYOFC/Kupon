# Damga

Gittiğin yeri uygulama içinden fotoğrafla; mekan, tarih ve saat otomatik eklensin.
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

## Yayına almadan önce

- Nominatim'in ortak sunucusu saniyede 1 istekle sınırlıdır ve kaynak gösterimi
  (© OpenStreetMap katkıcıları) ister. Kullanıcı artınca ücretli ya da kendi sunucuna geç.
- Şifre sıfırlama, hesap silme, şikâyet etme ve engelleme henüz yok.
- KVKK aydınlatma metni gerekir.
