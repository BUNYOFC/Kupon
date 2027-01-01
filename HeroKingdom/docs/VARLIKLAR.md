# Varlık planı

Oyundaki 3D modeller ve sesler **geçicidir**. Modeller `tools/generate_placeholder_heroes.py` ile basit şekillerden üretilir, sesler çalışma anında hesaplanır.

## Gereken son varlıklar

| Varlık | Adet | Teknik sınır |
|---|---|---|
| Kahraman modeli | 20+ | FBX, humanoid iskelet, en çok 12.000 üçgen, tek 1024 doku |
| Kahraman animasyonu | Kahraman başına 6 | bekleme, koşma, saldırı, yetenek, ölüm, zafer |
| Düşman / boss | 12 / 6 | 6.000 / 20.000 üçgen |
| Harita | 6 | En çok 100.000 üçgen, hazır hesaplanmış ışık |
| Müzik | menü, savaş, boss, zafer | Kusursuz döngü |
| Efekt sesi | Yaklaşık 60 | Mono |

Satın alınan paketlerin mobil oyunda ticari kullanıma izin verdiği lisansından kontrol edilmeli.

## Kullanılan üçüncü taraf içerik

| İçerik | Kaynak | Lisans |
|---|---|---|
| Arayüz ikonları (oklar, + ve - hariç) | game-icons.net katkıcıları | CC BY 3.0. Atıf zorunlu; oyunda Ayarlar > Emeği geçenler ekranındadır |
| Cinzel, Barlow | Google Fonts | SIL OFL 1.1. Lisans metinleri `Resources/HK/Fonts` içinde |

Cinzel küçük "i" harfini noktasız çizer. Türkçe metinde yalnızca büyük harf ve özel adlarda kullanılır.
