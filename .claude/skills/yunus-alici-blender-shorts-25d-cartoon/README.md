# Yunus Alıcı — Blender Shorts (2.5D Hand-Drawn Cartoon Skill)

Bu paket, **[Yunus Alıcı](https://www.youtube.com/@yunusaliciai)** YouTube kanalındaki **2.5D El Çizimi Karikatür (Hand-Drawn Cartoon)** tarzında dikey (`9:16`) kısa animasyonlar ve YouTube Shorts videoları üretmek için hazırlanmış **Claude Code** becerisidir.

Tek bir `scene.js` sahne dosyasından aynı animasyonu iki farklı yolla üretir:

- **Hızlı Mod (Blender'sız):** Gizli tarayıcı (Headless Chrome + Three.js) ile **30 saniyenin altında** tam video.
- **Blender Modu (Gerçek Işık):** Blender Path Tracing ile gerçek gölgeler, ıslak zemin yansımaları ve atmosferik ışık (~1 saat / 9 sn).

**Stil Özeti (`2.5D Hand-Drawn Cartoon`):** Yumuşak koyu kahverengi dış çizgiler, düz boyanmış 3B dünya, hafif parıltı (bloom), derinlik bulanıklığı, sürekli hareket eden kamera ve kelime bazlı dinamik altyazılar.

---

## Kurulum (Claude Code)

1. Bu zip dosyasını çıkarın; içindeki `yunus-alici-blender-shorts-25d-cartoon` klasörünü masaüstüne veya İndirilenler'e bırakın.
2. Bilgisayarınızdaki **Claude** uygulamasını açıp **Code** sekmesine geçin.
3. Aşağıdaki komutu yazın:
   > *"İndirilenler klasörümdeki `yunus-alici-blender-shorts-25d-cartoon` klasörünü Skills klasörüme ekle."*

İsterseniz klasörü kendiniz de kopyalayabilirsiniz:
- **Windows:** `C:\Users\<kullanıcı-adınız>\.claude\skills\yunus-alici-blender-shorts-25d-cartoon\`
- **macOS / Linux:** `~/.claude/skills/yunus-alici-blender-shorts-25d-cartoon/` *(macOS Finder'da gizli klasörler için `Cmd + Shift + .`)*

---

## Örnek Kullanım (Promptlar)

Kurulumdan sonra hikayenizi anlatmanız yeterli:

- **Türkçe örnekler:**
  - *"Yunus Alıcı 2.5D karikatür stilinde 10 saniyelik bir Short yap: Yağmurlu bir gecede elinde kahvesiyle yürüyen kadının şemsiyesi rüzgardan ters dönsün, yanından hızla geçen araba su sıçratsın."*
  - *"Kısa animasyon yap: Bir adam pizza kutusunu açıyor ama kutu tamamen boş, önce hızlı tarayıcı sürümünü üret."*
- **English examples:**
  - *"Make a 10-second 2.5D cartoon Short: a guy opens his pizza box and finds it empty. Render fast first without Blender."*

Claude önce birkaç kısa tasarım sorusu sorar (hikaye, mekan, süre, hızlı vs. Blender render), eksik araçları (`Node.js`, `FFmpeg`, tarayıcı, isteğe bağlı `Blender`) kendisi kurar, kare kontrollerini (`--stills`) ve prova tablosunu (`contact_sheet.png`) doğrulayıp videoyu oluşturur.

---

## Paket İçeriği

| Dosya / Klasör | Açıklama |
| :--- | :--- |
| [SKILL.md](SKILL.md) | Ana Claude Code becerisi (ön-prodüksiyon kapısı, `cartoon/look.js` API, kurallar, kapalı döngü QA) |
| [references/video-animation-architecture.md](references/video-animation-architecture.md) | İskelet kinematiği (FK/IK), ses-öncelikli kurgu (WhisperX / Demucs / LUFS mastering), MCP araçları ve yüksek tutundurmalı kurgu referansı |
| [docs/Claude-Code-Video-Animasyon-Mimarisi.docx](docs/Claude-Code-Video-Animasyon-Mimarisi.docx) | Teknik referans dokümanının tüm grafikleri ve tabloları içeren orijinal Word (`.docx`) sürümü |
| [real-materials.md](real-materials.md) | Gerçekçi Poly Haven materyalleri ve 16:9 geniş ekran videolar için ikincil kit (`short.py`) |
| `cartoon/` | **2.5D Hand-Drawn Cartoon** motoru (`look.js`, `person.js`, `light.py`, `make.mjs`) ve örnek sahneler (`milk-shop.js`, `night-baker.js`) |
| `kit/`, `web/`, `examples/` | Blender Python sahne kiti (`real-materials`), hızlı WebGL çizicisi ve örnek `five-cents` Shorts |
| `run.py`, `setup.ps1`, `setup.sh` | Tek komutlu çalıştırıcı ve Windows / macOS / Linux otomatik araç kurulum betikleri |

---

## Bilmeniz Gerekenler

- **Sistem Desteği:** Windows PC (NVIDIA RTX GPU'lar dahil) ve macOS (Apple Silicon / Intel) ile Linux ortamlarında çalışır.
- **Poly Haven Varlıkları:** Gerçekçi modda indirilen 3B doku ve modeller Poly Haven kaynaklıdır (**CC0 — ticari kullanım dahil tamamen ücretsiz**).
- **Blender Süresi İpucu:** Tam Blender render'ı başlatmadan önce mutlaka tek kare önizleme (`--blender --stills 2.1`) isteyin; tek kare ~15–35 saniyede biter, tam 10 saniyelik video ise ~1 saat sürebilir.

---

## English Quick Start

This is the **Yunus Alıcı** (`@yunusaliciai`) edition of the **2.5D Hand-Drawn Cartoon** Claude Code animation skill, bundled with the complete engineering architecture guide (Markdown reference + original `.docx`).

1. Extract `yunus-alici-blender-shorts-25d-cartoon` and move it to `~/.claude/skills/` (Mac/Linux) or `C:\Users\<name>\.claude\skills\` (Windows), or ask Claude in the **Code** tab to add it from Downloads.
2. Prompt Claude with your Short idea (e.g., *"Make a 10s 2.5D cartoon Short: a guy opens his pizza box and it's empty."*).
3. Use headless browser mode first (`<30s`), inspect stills & `contact_sheet.png`, then optionally switch to `--blender` for path-traced shadows and wet reflections.
