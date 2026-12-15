# Kupon — Kafeler için dijital damga kartı

Her kafe kendi işletme hesabını açar, sadakat programını (kaç damgada hangi ödül) belirler.
Müşteriler uygulama indirmeden telefon numaralarıyla giriş yapar; tek bir QR kodla
tüm kafelerdeki damgalarını toplar.

## Akışlar

- **İşletme:** `/isletme/kayit` → kayıt → *Ayarlar*'dan damga sayısı, ödül, renk.
  *Kasa* sekmesinde müşterinin QR kodu kamerayla okutulur (veya 8 haneli kod yazılır),
  `+1`/`+2` damga verilir, ödül hazırsa *Ödülü kullan* ile düşülür.
  *Ayarlar*'daki kasa QR'ı `/k/<slug>` tanıtım sayfasına gider; yazdırıp kasaya koyulabilir.
- **Müşteri:** `/kartim` → telefon numarası → SMS kodu → kişisel QR + tüm damga kartları.
  Kod paylaşıldıysa *Kodu yenile* ile eskisi geçersiz kılınır.

## Yapı

```
server/   Express 5 API, Node'un yerleşik SQLite'ı (node:sqlite), JWT, bcrypt
web/      React 19 + Vite, react-router, qrcode (üretme), jsQR (kamerayla okuma)
```

Veri modeli: `businesses` (program ayarları dahil), `customers` (telefon + kart kodu),
`cards` (işletme × müşteri, damga sayısı), `card_events` (damga/ödül geçmişi),
`otp_codes` (hash'li, 5 dk geçerli, 5 deneme hakkı, 60 sn yeniden gönderme sınırı).

## Çalıştırma

Node 22.13 veya üstü gerekir.

```bash
npm install
cp server/.env.example server/.env   # JWT_SECRET'i değiştirin
npm run dev        # API :4000, web :5173 (Vite /api isteklerini API'ye yönlendirir)
npm test           # API testleri
npm run build && npm start   # üretim: API, web/dist'i de sunar
```

Geliştirme modunda (`SMS_MODE=dev`) SMS gönderilmez; kod sunucu loguna yazılır ve
giriş ekranında gösterilir. Telefonda kamerayla QR okutmak için sayfanın HTTPS
üzerinden açılması gerekir (tarayıcı kısıtı); kod elle de girilebilir.

## Canlıya çıkmadan önce

- `server/src/sms.js` içine gerçek bir SMS sağlayıcısı (Netgsm, İleti Merkezi vb.) bağlanmalı.
- Kayıt/giriş uç noktalarına IP bazlı hız sınırı eklenmeli.
- İşletme başına birden fazla personel hesabı ve günlük damga sınırı (kötüye kullanıma karşı) düşünülebilir.
- Yoğun kullanımda SQLite yerine Postgres'e geçiş.
