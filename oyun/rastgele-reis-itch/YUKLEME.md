# itch.io'ya yükleme

1. itch.io'da hesap aç, sağ üstteki menüden **Upload new project** seç.
2. Alanları doldur:
   - **Title** ve **Short description:** `tanitim-yazisi.md` içinden kopyala.
   - **Kind of project:** `HTML`
   - **Pricing:** `No payments` (ya da bağış istersen `$0 or donate`)
3. **Uploads:** `rastgele-reis.zip` dosyasını yükle. Zip'i açma. Yanındaki **This file will be played in the browser** kutusunu işaretle.
4. **Embed options:**
   - Boyut: `960 x 640`
   - **Mobile friendly:** açık, yön `Default`
   - **Fullscreen button:** açık
   - **Enable scrollbars:** kapalı
5. **Description:** Türkçe yazıyı, altına İngilizcesini yapıştır.
6. **Genre:** `Action`. **Tags:** `fishing, arcade, casual, cozy, boat, 2d, turkish, singleplayer`
7. **Generative AI** sorusuna **evet** de; kod, grafik, ses ve metni işaretle. Oyun gerçekten böyle yapıldı, saklarsan sayfa listelerden çıkarılabilir.
8. **Cover image:** `gorseller/kapak.png`. **Screenshots:** `gorseller` içindeki 1-5 numaralı resimler.
9. **Visibility:** Önce `Draft` bırakıp **Save & view page** ile telefonunda dene. Sorun yoksa `Public` yap.

Not: Alan adları itch.io'da zamanla değişebilir. Oyun güncellenince `python3 paketle.py` yeni zip'i üretir, eskisinin yerine yüklersin; oyuncuların kaydı genelde korunur.
