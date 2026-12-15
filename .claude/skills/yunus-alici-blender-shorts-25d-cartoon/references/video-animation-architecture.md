> **Yunus Alıcı Kanal Referans Kılavuzu** — Bu doküman, paketle birlikte gelen [docs/Claude-Code-Video-Animasyon-Mimarisi.docx](../docs/Claude-Code-Video-Animasyon-Mimarisi.docx) kaynağının Claude Code için düzenlenmiş Markdown sürümüdür (tüm grafik ve görseller için DOCX kopyasına bakın).
# Claude Code ile Programatik Video ve Animasyon Mühendisliği: Skill Mimarisi, İskelet Kinematiği, Ses Tasarımı ve Yüksek Tutundurmalı Kurgu Referansı

Claude Code ile deterministik, sinematik kalitede 2D, 2.5D ve 3D animasyon üretmenin temel kilidi, modele yalnızca "daha kaliteli animasyon yaz" biçiminde soyut direktifler vermek değil; görsel kararları matematiksel kısıtlamalara, hiyerarşik dönüşüm ağaçlarına, MCP tabanlı yürütme araçlarına ve kapalı döngü (closed-loop) görsel ve işitsel doğrulama kancalarına bağlayan modüler bir SKILL.md ekosistemi kurmaktır15. Mevcut SKILL.md ve style.md dosyalarınızı inceleyip yeniden yapılandırmadan önce, ajanın en sık başarısız olduğu beş mühendislik katmanının—(1) bağlam ve karar ağacı yönetimi (grill-me ve 20 alanlı YAML mimarisi), (2) deterministik render motoru seçimi ve MCP entegrasyonları, (3) eklem hiyerarşisi ile IK/soket tabanlı obje kavrama, (4) ses-öncelikli kurgu, açık kaynak SFX/prosedürel sentez ekosistemi ve kare-duyarlı miksaj ve (5) nöro-algısal kurgu ritmi—kök nedenleri ve üretim düzeyindeki çözümleri aşağıda teknik bir referans olarak derlenmiştir.

Bu mimaride en kritik ayrım, yaratıcı tasarım kararlarını LLM'de tutmak, buna karşın tüm deterministik hesaplamaları (kare zamanlaması, beat grid çıkarımı, akustik peak ölçümü, FFmpeg/Pedalboard miksaj zincirleri, ffprobe doğrulaması ve contact sheet oluşturma) scripts/ altındaki çalıştırılabilir koda devretmektir25. Aksi halde LLM, her oturumda interpolasyon eğrilerini, kemik pivotlarını, ses senkronizasyon ofsetlerini veya kodek bayraklarını sıfırdan halüsinasyon riskiyle yeniden üretir4. Önemli bir metodolojik not olarak, farklı kodlama ajanlarının Remotion, Manim ve Blender üzerindeki hata oranlarını veya izleyici tutundurma performansını bağımsız biçimde kıyaslayan hakemli bir karşılaştırma çalışması mevcut literatürde yer almamaktadır; aşağıdaki standartlar resmi dokümantasyonlara (Remotion, Three.js, FFmpeg, Librosa, Playwright, ElevenLabs, Blender, Openverse, Freesound), akademik kinematik/ses kaynaklarına ve doğrulanmış üretim pratiklerine dayandırılmıştır.

## 1. Claude Code Skill Mimarisi, Prompt Mühendisliği ve Grill-Me Metodolojisi

Claude Code becerileri (Skills), Agent Skills açık standardını temel alan ve bağlam penceresini tüketmeden alan uzmanlığı enjekte eden üç katmanlı aşamalı yükleme (progressive disclosure) mimarisiyle çalışır1. Bir beceri klasörü zorunlu SKILL.md dosyasının yanında isteğe bağlı scripts/, references/ ve assets/ alt dizinlerini barındırır1. İlk katman olan YAML frontmatter (~100 kelime) her oturum başında sistem isteminde daima yüklü kalır; ikinci katman olan SKILL.md gövdesi (<5.000 kelime, ideal olarak tek bir ekrana sığacak kadar yalın) yalnızca görev açıklamayla eşleştiğinde bağlama alınır; üçüncü katman olan references/ (örneğin style.md, 3d.md, audio.md) yalnızca ilgili alt görevde okunur ve scripts/ altındaki Python/Bash araçları kaynak kodları bağlama hiç yüklenmeden çalıştırılabilir1.

> *[Mimari şema: 5 katmanlı Claude Code video/animasyon skill ekosistemi — `docs/Claude-Code-Video-Animasyon-Mimarisi.docx` içinde.]*

### Grill-Me Metodolojisinin İç Mimarisi ve Video Ön-Prodüksiyonuna Uyarlanması

Matt Pocock'un mattpocock/skills koleksiyonundaki /grill-me becerisi, 31 Mayıs 2026 revizyonundan bu yana tek satırlık bir sarmalayıcı (wrapper) olarak çalışır: disable-model-invocation: true ile ajanın bunu kendi başına başlatmasını engeller ve kullanıcı /grill-me çağırdığında alttaki çekirdek /grilling becerisini yürütür12. Bu yaklaşımı sıradan "bana birkaç açıklayıcı soru sor" istemlerinden ayıran üç yapısal mekanizma vardır:

- Tasarım Ağacı (Design Tree) ve Sınır Kümesi (Frontier): Sistem, projeyi bağımlılık ilişkilerine sahip bir karar ağacı olarak modeller16. Tek seferde tek soru sorup 13 tur uzatmak ya da tüm soruları gelişigüzel yığmak yerine, her turda yalnızca önkoşulları çözülmüş bağımsız kararlardan oluşan sınır kümesini (frontier) sorar14. Birbirine bağımlı iki karar (örneğin 2D/3D motor seçilmeden kamera merceği veya rig formatı) aynı turda sorulmaz; tipik olarak 13 karar ~3 turda netleşir17.

- Gerçekler (Facts) ile Kararların (Decisions) Ayrıştırılması: Dosya sisteminden, package.json bağımlılıklarından, FFmpeg/Blender kurulumundan veya mevcut varlık klasöründen öğrenilebilecek olgusal sorular kullanıcıya sorulmaz; ajan bunları bir alt-ajan (sub-agent) aracılığıyla bizzat doğrular12. Kullanıcıya yalnızca sanatsal ve mimari kararlar, numaralandırılmış başlık (❓) ve tek satırlık varsayılan öneri (➡️) formatında sunulur17.

- Ortak Anlayış Kilidi ve Dokümantasyon: Sınır kümesi tamamen boşalsa dahi ajan kullanıcıdan açık onay almadan tek satır kod yazmaz14. Projede kalıcı sözlük (GLOSSARY.md / CONTEXT.md) ve geri dönüşü zor mimari karar kayıtları (ADR — Architecture Decision Records) tutmak için aynı ailenin /grill-with-docs varyantı kullanılır15.

Kendi video/animasyon becerinizde sıfırdan mülakat metni yazmak yerine doğrudan /grilling döngüsünü ön-prodüksiyon kapısı olarak çağırmak, sahne boyutu, FPS, hedef platform (9:16 Shorts vs. 16:9 YouTube), ses katman hiyerarşisi ve karakter rig stratejisi netleşmeden ajanın hatalı kod üretmesini engeller15. Ancak iki sınır bilinmelidir: İlk olarak, pasif biçimde her öneriye "onay" vermek sahiplenilmemiş bir plan doğurur; ekran hissiyatı veya hareket akıcılığı gibi konuşarak çözülemeyen kararlar için hızlı bir prototip üretmek gerekir12. İkinci olarak, tur bazlı soru formatı yerine tek tek soru sorma temposunu tercih ederseniz CLAUDE.md içine "Ask only one question at a time during grilling" kuralını eklemek resmi olarak desteklenen bir seçenektir14.

### SKILL.md İçin 20 Resmi Frontmatter Alanı ve Sık Yapılan Hatalar

Claude Code SKILL.md dosyaları 6'sı çapraz-platform Open Agent Skills standardından, 14'ü Claude Code uzantılarından gelen toplam 20 YAML frontmatter alanını destekler20. Tanınmayan "efsaneye dayalı" (folklore) alanlar—örneğin timeout:, tools:, üst-seviye version:, author:, requires:, triggers:, keywords:, max-tokens: ve temperature:—Claude Code tarafından hiçbir uyarı verilmeden sessizce yok sayılır20.

| Kategori | Frontmatter Alanları | Video/Animasyon Skill'i İçin Stratejik Kullanım ve Kritik Tuzaklar |
| --- | --- | --- |
| Kimlik (5) | name, description, when_to_use, argument-hint, arguments | description (≤1.024 karakter) yönlendirme kuralı gibi yazılmalıdır; canlı beceri listesinde description + when_to_use toplam 1.536 karakterde kesilir4. arguments: [brief, format] tanımlayarak gövdede $1 yerine $brief kullanın20. <, > ve / içeren beceri isimleri reddedilir3. |
| Kapsam ve Tetikleme (5) | allowed-tools, disallowed-tools, paths, disable-model-invocation, user-invocable | allowed-tools ile Bash(ffmpeg:*), Bash(npx remotion:*), mcp__blender__*, mcp__earshot__* izinlerini onay diyalogsuz açın20. paths: ["video/**", "remotion/**"] ile skill'in yalnızca video dizinlerinde bağlam harcamasını sağlayın20. Tuzak: disable-model-invocation: true yapmak, skill'in alt-ajanların skills: listesiyle ön-yüklenmesini de engeller20. |
| Yürütme (5) | model, effort, context, agent, background | Ağır 3D/shader/rigging adımları için effort: high veya max belirleyin20. Render doğrulama, contact sheet incelemesi ve earshot ses denetimi gibi gürültülü görevleri context: fork + agent: general-purpose (veya özel QA ajanı) ile izole edin; böylece ara araç çıktıları ana bağlamı kirletmez20. Explore ve Plan ajanları CLAUDE.md'yi okumaz, kritik kuralları skill gövdesine yazın20. |
| Yaşam Döngüsü (2) | hooks, shell | PostToolUse kancasıyla her render sonrası otomatik ffprobe + contact sheet üretin2. Kritik davranış: Skill içi kancalar oturum sonuna kadar kalıcıdır; tek seferlik çalışmalar için once: true ekleyin20. Gövdedeki dinamik !komut enjeksiyonlarının kabuğunu shell: bash ile sabitleyin20. |
| Açık Standart (3) | license, compatibility, metadata | compatibility alanında ffmpeg, ffprobe, blender veya uvx gereksinimlerini belgeleyin; version, author, category mutlaka metadata: bloğu içinde tutulmalıdır20. |

### Prompt Mühendisliği İlkeleri ve Anti-Pattern Korumaları

Claude Code için yazılan bir SKILL.md ve style.md dosyasında tüketici son kullanıcı değil doğrudan modelin kendisidir; bu nedenle ikinci tekil şahıs anlatımından kaçınılmalı ve emir/mastar kipiyle nesnel talimatlar yazılmalıdır3. "You should use spring physics" yerine "Compute all motion curves via spring() or damped harmonic ODE; prohibit linear easing on camera or character transforms" biçiminde kesin bir ifade çok daha kararlı yürütme üretir. Aynı şekilde, üretim sahasında doğrulanan "Examples over Rules" prensibi uyarınca, yirmi maddelik soyut estetik listesi yerine tam import'lu ve çalıştırılabilir üç adet altın standart bileşen/sahne örneği sunmak Claude'un genelleme doğruluğunu belirgin biçimde artırır3.

Soyut pozitif kuralların yanına mutlaka açık bir yasak listesi (anti-pattern guardrails) eklenmelidir. Topluluk denetim araçlarında (claude-style-patch ve 62 kurallı /audit statik tarayıcıları gibi) görüldüğü üzere, kötü alışkanlığı isimlendirip "yanlış → doğru" çifti vermek—örneğin varsayılan Inter fontu, jenerik neon gradyanlar, useFrame() ile non-deterministik animasyon, SVG'de CSS transform-origin, kodda sentetik sinüs bip üretimi veya her kesmeye jenerik whoosh yerleştirme—modelin varsayılan şablonlara kaymasını durdurur228. Son olarak "tek beceri, tek iş" kuralı gözetilmeli; 3D Blender rigging, Remotion motion graphics ve FFmpeg/Pedalboard ses mastering'i tek bir devasa dosyaya yığılmak yerine yalın bir orkestratör SKILL.md üzerinden ilgili references/ ve scripts/ dosyalarına yönlendirilmelidir3.

## 2. Programatik Video Motorları, 2D / 2.5D / 3D Mimarisi ve MCP Ekosistemi

Programatik video üretiminde ilk mimari karar, zamanın kod içinde nasıl modelleneceği ve piksel üretim motorunun ne olacağıdır. Kod tabanlı motorların (Remotion, Motion Canvas, Revideo, Manim, HyperFrames, Blender bpy) üretken video modellerinden (Veo, Runway, Kling) temel farkı determinizm, piksel düzeyi kontrol, yerel donanımda sıfır API kredi maliyeti ve birebir tekrarlanabilirliktir28. Gerçek çekilmiş insan veya mekân görüntüsü (footage) gerekiyorsa üretken modeller ya da stok çekim kullanılır; ancak tipografi, UI/ürün anlatımı, karakter animasyonu, veri hikâyeciliği, teknik görselleştirme ve kurgu katmanlamasında kod motorları belirgin biçimde üstündür ve üretimde bu iki katman sıklıkla hibrit olarak birleştirilir28.

| Motor / Çerçeve | Dil ve Zaman Modeli | Render Mimarisi | En Güçlü Kullanım Alanı | Lisans ve Ajan Entegrasyon Olgunluğu |
| --- | --- | --- | --- | --- |
| Remotion | React + TypeScript; deklaratif saf kare fonksiyonu (useCurrentFrame())30 | Headless Chromium + FFmpeg; yerel CLI, Docker, AWS Lambda, Cloud Run; OpenTimelineIO dışa aktarımı30 | UI/ürün videoları, 2D SVG/Canvas, 2.5D/3D (@remotion/three), çok katmanlı ses/altyazı ve otomatik toplu üretim30 | Bireysel ve ≤3 kişi ücretsiz; >3 kişi ticari lisans32. En olgun: Resmi /remotion-best-practices ve 13 alt Agent Skill33. |
| Motion Canvas | TypeScript; imperatif generator (yield*, all(), waitFor())31 | Canvas 2D çizimi + tarayıcı editöründen kare dizisi / FFmpeg export34 | Diyagram, algoritma ve adım adım seslendirme eşlikli açıklayıcı videolar34 | MIT (tamamen ücretsiz)34. Editör odaklı; resmi AI ajan kılavuzu yok36. |
| Revideo | TypeScript; Motion Canvas generator sözdizimi36 | Node.js + Headless tarayıcı; renderVideo() otomasyon API'si29 | Motion Canvas yazım stilini koruyarak tam otomatik CLI/sunucu render'ı34 | MIT34. HTML/CSS düzeni yerine Canvas odaklı29. |
| HyperFrames | Düz HTML / CSS / GSAP (React derleme adımı yok)28 | Headless Chrome kare yakalama + FFmpeg MP428 | Ajanların hızlıca sade HTML+GSAP motion graphics üretmesi28 | Apache 2.0 (HeyGen); ajan-öncelikli tasarım, /remotion-to-hyperframes taşıma becerisi28. |
| Manim (CE) | Python; sıralı sahne kurgusu (self.play(...))29 | Yerel vektör/Cairo veya OpenGL + FFmpeg30 | Gerçek LaTeX, sembol bazlı denklem dönüşümü (3Blue1Brown tarzı) ve geometri28 | MIT29. Web/CSS arayüz bileşenleri ve bulut ölçekli render zayıf30. |
| Blender (bpy) | Python (bpy); 3D sahne grafiği ve anahtar kare/kısıtlama eğrileri39 | EEVEE (hızlı rasterizasyon) veya Cycles (fiziksel path tracing); --background headless CLI41 | Gerçekçi/stilize 3D karakter animasyonu (Rigify), fizik simülasyonları, volumetrik ışık ve sinematik kamera42 | GPL (tamamen ücretsiz)46. ahujasid/mcp-for-blender ile doğrudan canlı MCP kontrolü47. |

### 2D, 2.5D ve 3D Sahne Oluşturma, Determinizm ve Birleştirme (Compositing)

Kodla animasyon üretirken en temel teknik zorunluluk gerçek zaman saatini (wall-clock time) tamamen ortadan kaldırmaktır22. Headless tarayıcı kareleri sabit gerçek zaman akışında değil, her karenin çizim süresine göre yakalar; dolayısıyla CSS @keyframes, requestAnimationFrame delta zamanı, React Three Fiber'ın useFrame() hook'u veya duraklatılmamış GSAP ticker'ı kullanıldığında render çıktısında titreme (flickering), kare kayması ve ses senkronizasyon bozulması kaçınılmaz hale gelir22.

2D Katman ve İskelet Runtime'ları: Vektör motion graphics ve arayüz sahneleri için Remotion içinde SVG + React ya da HyperFrames/Playwright içinde duraklatılmış gsap.timeline({ paused: true }) ve window.seek(t) üzerinden tl.time(t) çağrısı kullanılır49. Çok yüksek sayıda hareketli sprite barındıran saf 2D sahnelerde topluluk pratiklerinde PixiJS sıklıkla tercih edilir51. İleri düzey 2D karakter iskeletleri için iki profesyonel runtime öne çıkar: Rive (hem vektör Bézier yollarını hem raster görselleri kemiklere bağlar, dahili State Machine ve kare-senkronize ses olayları sunar; geliştirici dokümantasyonlarına göre ~78 KB boyutundaki MIT lisanslı WASM runtime ile React'a gömülür52) ve Spine (oyun standardı ağırlıklı raster mesh deformasyonu ve dahili saç/kumaş fizik kısıtlamaları, spine-ts runtime53). Tamamen açık kaynak ve ajan odaklı yeni nesil bir alternatif olarak Spine tarzı rigging, Rive tarzı state machine ve yerleşik MCP sunucusunu birleştiren Open-Bone değerlendirilebilir55.

2.5D Paralaks ve 3D WebGL/WebGPU (Three.js + R3F + Theatre.js): 2D sanat varlıklarını 3B uzayda farklı Z derinliklerine yerleştirip gerçek kamera paralaksı, alan derinliği (bokeh) ve ışık derinliği elde etmek için Three.js (PerspectiveCamera veya izometrik sahneler için OrthographicCamera) standart tercihtir51. Remotion içinde @remotion/three paketinin <ThreeCanvas width={width} height={height}> bileşeni bu 2.5D/3D katmanı doğrudan React kompozisyonuna gömer35. <ThreeCanvas> içinde <Sequence> kullanıldığında varsayılan <div> sarmalayıcısı Three.js sahne grafiğinde hata fırlatacağından mutlaka layout="none" geçilmeli; tüm dönüşümler ve shader uniform'ları useCurrentFrame()'den türetilip useFrame() kesinlikle yasaklanmalıdır25. Karmaşık kamera ve obje anahtar karelerini görsel olarak ince ayarlamak için Theatre.js (@theatre/core, @theatre/r3f) ile dışa aktarılan state.json dosyası kare numarasına bağlı olarak deterministik biçimde sürülebilir59. Headless sunucu render'ında Remotion 4.0 için --gl=angle (GPU olmayan Lambda/Cloud Run ortamında swangle, yerel Linux GPU'da vulkan) belirtilmelidir; Remotion 5.0+ varsayılan olarak ANGLE ve otomatik SwiftShader geri dönüşü kullanır35.

3D Sinematik Üretim (Blender Headless) ve Katman Birleştirme: Yüksek fiziksel gerçekçilik, karmaşık ışık yansıması, saç/kumaş simülasyonu veya ileri karakter animasyonu gerektiğinde sahne Blender'da Python (bpy) ile kurulur40. Render çiftliği ve prodüksiyon pratiklerinde önerilen iki aşamalı strateji, zamanlama ve kamera açısı iterasyonlarını saniyeler/kare hızında çalışan EEVEE ile yapıp final çıkışta fiziksel ışık ve yumuşak gölgeler için Cycles'a geçmektir42. Cycles animasyon verimliliği için OPTIX/CUDA/HIP/METAL GPU (gerekirse +CPU), 256–512 örnek (samples), Noise Threshold 0.01, Min Samples ≥ 32, OpenImageDenoise, toplam 8–12 ışık sekmesi (katmanlı cam/şeffaf materyalde 16–32 transparency sekmesi), Persistent Images açık ve tüm fizik simülasyonları diske bake edilmiş olmalıdır41. Headless Linux sunucularında EEVEE OpenGL/EGL bağlamı gerektirdiğinden GPU yoksa llvmpipe ve xvfb-run ile çalıştırılmalıdır41. Tüm katmanları birleştiren en güçlü compositing akışı, Blender'dan şeffaf arka planlı (RGBA) PNG veya EXR kare dizisi olarak çıkarılan 3D sahneleri42 Remotion veya FFmpeg kompozisyon motoruna alıp üzerine keskin 2D vektör tipografi, UI/HUD öğeleri, dinamik altyazılar ve mastering'den geçmiş çok kanallı sesi bindirmektir28.

### Claude Code'a Bağlanması Gereken Temel MCP Sunucuları ve Beceriler

Claude Code'u salt metin üreten bir kodlayıcıdan uçtan uca bir prodüksiyon yönetmenine dönüştüren temel bağlantılar aşağıdaki tabloda özetlenmiştir:

| Bağlantı / Paket | Kurulum Komutu | Claude Code'a Kazandırdığı Yetenek |
| --- | --- | --- |
| Blender MCP (ahujasid/mcp-for-blender) | claude mcp add blender uvx mcp-for-blender (+ uvx mcp-for-blender install-addon)47 | Blender localhost:9876 soketine bağlanarak canlı bpy çalıştırma, sahne hiyerarşisini okuma, Poly Haven/Sketchfab varlık çekme ve çok açılı/wireframe/X-ray/animasyon-şeridi görsel doğrulaması (get_viewport_screenshot / look)47. Üretim güvenliği için BLENDER_MCP_SAFE_MODE=1 kullanın48. (Not: Windows Blender + WSL MCP kombinasyonunda dosya yolu uyuşmazlığı ekran görüntüsü hatası doğurabilir; ikisini aynı işletim sisteminde çalıştırın62.) |
| Earshot MCP (Leonxlnx/earshot) | claude mcp add earshot --scope user -- /path/to/earshot/.venv/bin/python -m earshot mcp6 | CPU üzerinde çalışan yerel dinleme modelleriyle (~1.1 GB ilk indirme) Claude Code'a "kulak" kazandırır; render edilen videoyu dinleyip duyulmayan, uyumsuz veya geç düşen SFX'leri raporlar ve 252+ kod tabanlı fiziksel sentez ses bankasından yedek ses üretebilir6. |
| SuperCollider MCP (jeremyruppel/claude-collider) | claude mcp add -t stdio -s user claude-collider -- node /path/to/claude-collider/dist/index.js66 | Claude Code'un gerçek zamanlı SuperCollider ses motorunu sürmesini sağlar; 27+ synth, 18+ efekt (sidechain, reverb, delay, filtre) ve .scd "Tape" oturum formatıyla prosedürel doku ve özgün müzik üretir66. |
| Freesound MCP (sandraschi/sfx-mcp / johnkimdw/freesound-mcp-server) | uv run --directory <path> python -m sfx_mcp (.mcp.json üzerinden)67 | Freesound API v2 üzerinden doğal dille CC0-filtreli gerçek SFX arama, indirme, etiketleme ve SQLite yerel önbellekleme sağlar67. |
| ElevenLabs MCP | claude mcp add --transport http elevenlabs https://api.elevenlabs.io/v1/mcp (sonra /mcp OAuth)70 | Claude Code oturumundan çıkmadan seslendirme (TTS), müzik ve SFX v3 (eleven_text_to_sound_v3) ses efektleri üretme; duration_seconds (0.5–30 sn), prompt_influence (0–1), loop: true ve wav_48000 çıktı desteği72. |
| Playwright MCP | claude mcp add playwright npx @playwright/mcp@latest75 | Remotion Studio, HyperFrames veya Three.js web sahnelerini tarayıcıda açma, accessibility tree ile DOM yapısını düşük token maliyetiyle okuma ve browser_take_screenshot ile kare bazlı görsel QA yapma75. |
| FFmpeg Skill & MCP (kajisho5/ffmpeg-skill) | npx ffmpeg-skill2 | Ham shell dizeleri yerine 41–42 tiplenmiş yerel Python aracı; ffprobe akış incelemesi, check.py platform uyumluluk testi ve look.py contact sheet görsel kontrolü2. |
| Remotion Resmi Agent Skills | npx remotion skills add (veya npx skills add remotion-dev/skills)33 | /remotion-best-practices, /remotion-markup, /remotion-render, /remotion-captions, /remotion-maps gibi 14 resmi modül ile interpolasyon, medya zamanlaması ve 3D kurallarının doğru uygulanması4. |

## 3. İleri Karakter Animasyonu: Uzuv Ayrılması, Kinematik Çözücüler ve Obje Kavrama Mühendisliği

AI kodlama ajanlarının ürettiği karakter animasyonlarında en çok göze batan iki kusur—uzuvların gövdeden kopmuş veya yapay biçimde eklenmiş görünmesi (limb detachment) ve karakterin bir objeyi tutarken eliyle objeyi ıskalaması ya da taşırken kaydırması (grasping failure)—sanatsal yetersizlikten değil, doğrudan koordinat uzayı ve kinematik mimari hatalarından kaynaklanır22.

### Uzuv Ayrılmasının Kök Nedenleri ve Katı Hiyerarşik Rig Kuralları

LLM'ler genellikle gövdeyi, üst kolu, ön kolu ve eli aynı düz (flat) koordinat uzayında ayrı şekiller olarak çizer ve her birine bağımsız translate/rotate uygular. Bu yapıda omuz döndüğünde dirseğin yeni koordinatı üst kolun uzunluğundan türetilmediği için kol gövdeden kopar. 2D SVG ortamındaki ikinci büyük tuzak ise CSS transform-origin özelliğidir: SVG elemanlarında CSS transform-origin, transform-box yorum farkları nedeniyle tarayıcılar ve headless Chromium arasında tutarsız pivot kayması yaratır22.

2D SVG karakterlerde çözüm, Root/Pelvis -> Torso -> Shoulder -> UpperArm -> Forearm -> Hand biçiminde iç içe <g> (grup) hiyerarşisi kurmak ve CSS transform-origin yerine pivot noktasını doğrudan SVG viewBox koordinat uzayına gömen transform="rotate(angle cx cy)" özniteliğini (GSAP kullanılıyorsa svgOrigin) zorunlu kılmaktır22. Ayrıca Rig bileşeni (verilen poz açılarıyla geometriyi çizer) ile Motion bileşeni (zamana bağlı açıları hesaplar) kesin olarak ayrılmalı; yürüme döngülerinde karşıt bacaklar yarım döngü (`π` radyan) faz kaydırılmış, kollar aynı taraftaki bacağa zıt salınan ve gövde her adımda bir kez yükselen tek bir phase değişkeninden (Math.sin(phase)) türetilmelidir22.

3D tarafta ise karakterler ayrık primitiflerden değil, Blender'dan glTF/GLB olarak dışa aktarılmış kemikli SkinnedMesh yapıları olarak kullanılmalıdır46. Three.js'de programatik SkinnedMesh bağlamada kök kemik mutlaka mesh.add(bones[0]) ile mesh hiyerarşisine eklenmeli, verteks başına skinIndex ve normalize edilmiş skinWeight tamponları (normalizeSkinWeights()) tanımlanmalıdır82. Blender bpy tarafında ise sıfırdan kontrolcü yazmak yerine yerleşik Rigify sistemi rigify.generate.generate_rig(bpy.context, metarig) ile tetiklenir44. Rigify 1 Blender Birimi = 1 metre ölçek varsayar; karakter önce bu ölçeğe getirilmeli, bacaklar ön görünümde düz tutulmalı ve IK çözücünün bükülme yönünü doğru öngörebilmesi için diz ile dirseklere hafif doğal ön-bükülme açısı verilmelidir84. Eklem kırılmalarını önlemek için otomatik ağırlık bağlama sonrası kritik eklemlerde ağırlık boyaması (weight painting) kontrolü şarttır85.

> *[Diyagram: İç içe SVG hiyerarşisi ve 3D SkinnedMesh eklem yapısı — `docs/Claude-Code-Video-Animasyon-Mimarisi.docx` içinde.]*

### FK vs. IK Seçimi ve Kinematik Çözücülerin Matematiksel Temeli

Profesyonel karakter animasyonunda İleri Kinematik (FK) ve Ters Kinematik (IK) birbirinin rakibi değil, farklı fiziksel niyetleri ifade eden iki zorunlu moddur80. Temel ayrım nettir: FK = doğal yaylar (arcs) ve organik akış (yürürken kol salınımı, el sallama, konuşma jestleri, kılıç savurma, omurga ve kuyruk takibi); IK = dünyaya sabitleme (pinning) ve temas hassasiyeti (yürüyüşte ayakların zemine basması, elin masaya dayanması, merdiven tırmanma ve obje kavrama)80. Kolu tamamen IK ile anime etmek, eklemlerin doğal parabolik yayını yok edip robotik düz çizgiler üretir80. Profesyonel riglerde aynı çekim içinde IK/FK geçişi yapılır; sıçrama ("pop") olmaması için geçiş karesinden 1 kare önce ve sonra her iki sisteme de güvenlik anahtar karesi (safety key) atılır ve mümkünse temasın sabit olduğu ya da hızlı hareketin geçişi gizlediği kare seçilir86.

Kod tabanlı bir sistemde (SVG, Canvas, Three.js veya oyun motoru) üç temel IK çözücü algoritması kullanılır. İki Kemikli Analitik IK (Two-Bone Analytic IK), kol ve bacak gibi iki kemikli uzuvlar için Kosinüs Teoremi'ne dayanan en hızlı, deterministik ve kesin kapalı-form çözümdür87. Kök eklem orijindeyken kemik uzunlukları `L1`, `L2` ve hedef koordinatı `(x, y)` (`r = sqrt(x^2 + y^2)`) olmak üzere ulaşılabilir çalışma alanı `|L1 - L2| <= r <= L1 + L2` halkasıdır; dirsek/diz açısı `θ2` ve omuz/kalça açısı `θ1` doğrudan şu denklemlerle çözülür:

$$
\cos(\theta_2) = \operatorname{clamp}\!\left(\frac{x^2 + y^2 - L_1^2 - L_2^2}{2 L_1 L_2}, -1, 1\right), \quad \theta_2 = \pm \arccos(\cos(\theta_2))
$$

$$
\theta_1 = \operatorname{atan2}(y, x) - \operatorname{atan2}\!\left(L_2 \sin(\theta_2),\; L_1 + L_2 \cos(\theta_2)\right)
$$

Burada `θ2` açısının işareti bükülme yönünü (sağ/sol veya öne/arkaya) belirler89. 3B uzayda dizin veya dirseğin yanlara dönmesini engellemek için eklemin bakacağı yönü tanımlayan bir Pole Vector (Kutup Vektörü) ve kol tam düzleşirken ani kilitlenme ("IK snap") oluşmaması için Soften Ratio (hedefe son birkaç derecede yumuşak yaklaşım) uygulanır86.

Üç ve daha fazla kemikli zincirlerde (omurga, dokunaç, robot kol) iki iteratif çözücü öne çıkar: FABRIK (Forward and Backward Reaching IK), açı hesaplamak yerine eklem konumlarını doğrular boyunca önce uç efektörden köke (Forward Pass), ardından kökten uca (Backward Pass) kaydırarak hızlı yakınsar ve küresel (ball-socket) eklemlerde son derece verimlidir; ancak açı kısıtlamaları yalnızca ikinci (geri) geçişte uygulanmalıdır, aksi halde kök eklem sabit noktasından kaotik biçimde sapar92. CCDIK (Cyclic Coordinate Descent IK) ise uç efektörden köke doğru her eklemi sırayla hedefe döndürür; açısal kısıtlamalı eklemlerde kontrolü kolaydır fakat FABRIK'e göre daha fazla iterasyon gerektirebilir87. Three.js'de yerleşik olarak sunulan CCDIKSolver (three/addons/animation/CCDIKSolver.js), SkinnedMesh üzerinde her kemik için limitation ekseni, rotationMin/rotationMax sınırları, iteration sayısı ve blendFactor ağırlığıyla doğrudan kullanılabilir95.

### Dinamik Obje Kavrama (Grasping) ve Bırakma Protokolü

Bir karakterin masadaki objeyi alıp başka bir yere bırakması, animasyon kodlamasında dinamik ebeveyn değiştirme (space switching) problemidir; el ile objeyi ayrı dünya koordinatlarında keyframe'lemek kaçınılmaz olarak kayma ve iç içe geçme (clipping) üretir.

Blender (bpy) ortamında objeye asla sabit hiyerarşik ebeveyn (Ctrl+P) ve aynı anda Child Of kısıtlaması birlikte verilmemelidir; bu yapı çift dönüşüm (double transform) hatasına yol açar96. Doğru yöntemde obje ebeveynsiz bırakılır, üzerine el kemiğini hedefleyen bir Child Of kısıtlaması eklenir ve hedefin orijin kaymasını sıfırlamak için Set Inverse çalıştırılır96. Tutma karesinde influence değeri Bezier değil 1 karelik adım (Constant/Square) eğrisiyle 0'dan 1'e çıkarılır; Bezier eğrisi ara karelerde objenin havada yüzmesine neden olur98. Bırakma karesinde influence doğrudan sıfırlanırsa obje başlangıç koordinatına geri ışınlanır; bu yüzden bırakma anında ya "Disable and Keep Transform" (Visual LocRotScale anahtar karesiyle birlikte) uygulanır97 ya da bırakılacak konuma ikinci bir hedef kemik/Empty koyulup iki Child Of (veya Copy Location + Copy Rotation) kısıtlamasının ağırlıkları tek karede takas edilir96.

Three.js ortamında THREE.Bone, THREE.Object3D sınıfından türediği için prop doğrudan el kemiğinin altına bağlanabilir; dünya uzayından kemik uzayına geçişte konum sıçraması olmaması için dünya matrisini koruyan yeniden-ebeveynleme (attach) ya da her render öncesi el kemiğinin güncel dünya pozisyonu ve kuaterniyonunun soket ofsetiyle birlikte objeye kopyalanması kullanılır100. 2D Rive tarafında ise el kemiğine bağlı IK Constraint'in Strength değeri %0'dan %100'e anime edilerek el hedef objeye kilitlenir ve kavrama karesinde obje el soketine devredilir103.

### Sönümlü Harmonik Osilatör (Yay Fiziği), Hacim Korunumu ve Motion Blur

Robotik animasyon ile canlı animasyon arasındaki farkın büyük bölümü ivmelenme eğrilerinden doğar. Doğrusal (linear) geçişler mekanik hissettirir; bunun yerine Sönümlü Harmonik Osilatör (Damped Harmonic Oscillator) diferansiyel denklemi kullanılır105:

$$
m\ddot{x} + c\dot{x} + kx = 0 \quad \Longleftrightarrow \quad \ddot{x} + 2\zeta\omega_n\dot{x} + \omega_n^2 x = 0
$$

Burada `m` kütle, `k` yay sertliği (stiffness), `c` viskoz sönümleme katsayısı, `ω_n = sqrt(k / m)` doğal açısal frekans ve `ζ = c / (2 * sqrt(m * k))` boyutsuz sönümleme oranıdır. Analitik yanıt grafiği (`docs/Claude-Code-Video-Animasyon-Mimarisi.docx` içinde yer alır), aynı fiziksel taban parametrelerinde (`m = 1 kg`, `k = 180 N/m`, `ω_n ≈ 13.42 rad/sn`) yalnızca sönümleme oranını (`ζ`) değiştirerek dört farklı animasyon karakterinin (`ζ < 1` zıplayan, `ζ = 1` kritik sönümlü, `ζ > 1` ağır) nasıl üretildiğini gösterir.

> *[Grafik: Farklı `ζ` değerleri için sönümlü harmonik osilatör adım yanıt eğrileri — `docs/Claude-Code-Video-Animasyon-Mimarisi.docx` içinde.]*

Yay fiziğini tamamlayan üç klasik fiziksel ilke style.md içine sayısal kural olarak işlenmelidir. İlk olarak Squash & Stretch (Hacim Korunumu) ilkesinde, hareket veya çarpma anında bir eksen uzadığında ya da sıkıştığında kütlenin sabit kalması için toplam alan (`s_x * s_y = 1`) veya hacim (`s_x * s_y * s_z = 1`) korunur; katı metal/cam objeler deforme edilmez, esnek karakter gövdelerinde ise "görmek değil hissetmek" ölçüsünde ince sıkışma uygulanır108. İkinci olarak Hazırlık (Anticipation) ve Ardıl Hareket (Follow-Through / Overlapping) uyarınca, büyük bir eylemden önce ters yönde kısa bir enerji toplama hareketi verilir; ana gövde durduğunda saç, kıyafet, kol uçları veya ikincil UI katmanları eylemsizlik nedeniyle birkaç kare faz gecikmesiyle oturur108. Üçüncü olarak hızlı kamera kaymalarında veya yüksek hızlı geçişlerde strobing etkisini engellemek için Remotion'da @remotion/motion-blur paketindeki <HtmlInCanvasMotionBlur> bileşeni (veya geçişlerde motionBlur prop'u) kullanılır111. Sinematik pozlama süresi `t_exp = θ_shutter / (360 * fps)` formülüyle hesaplanır; `θ_shutter = 180°` sinema standardıdır (örneğin 30 fps'de 1/60 sn pozlama)111. Remotion'da eski CameraMotionBlur ve Trail yaklaşımları renk/opaklık ve kare harmanlama sınırlamaları nedeniyle artık önerilmemektedir; <HtmlInCanvasMotionBlur> ise Chrome'un HTML-in-canvas desteğini gerektirir111.

## 4. Sinematik Kamera Mühendisliği, Ortam Tasarımı ve Post-Processing

Kodla oluşturulan 2.5D ve 3D sahnelerin "ucuz bilgisayar grafiği" hissinden çıkıp sinematik bir görünüm kazanması üç mühendislik katmanına bağlıdır: spline tabanlı kamera hareketi, fiziksel ışık/ton haritalama ve modern post-processing zinciri.

### Kamera Yolları, Dolly Zoom (Vertigo) ve Organik Titreşim

Üç boyutlu bir kamerayı A noktasından B noktasına doğrusal olarak taşımak yapay görünür. Üretim standardı, kamera konumu için bir THREE.CatmullRomCurve3 (curveType: 'centripetal', tension: 0.5) eğrisi, kameranın baktığı hedef (lookAt) için ise ikinci, bağımsız bir CatmullRomCurve3 eğrisi tanımlamaktır112. Bu iki eğri JSON olarak dışa aktarılabilir ve kare sayısına bağlı easing fonksiyonlarıyla deterministik olarak örneklenir113. Kamera yönelimleri (rotasyon) arasında ara değer hesaplanırken Euler açıları yerine gimbal lock sorununu ortadan kaldıran Quaternion SLERP (slerpQuaternion) kullanılmalıdır114.

Psikolojik gerilim, odak vurgusu veya çarpıcı ürün açılışları için kullanılan Dolly Zoom (Vertigo Efekti), kameranın özneye olan mesafesi `d` ile dikey görüş açısının (`FOV`) ters yönde eşzamanlı değiştirilmesidir115. Öznenin ekrandaki görünür boyutunu sabit tutup arka plan perspektifini dramatik biçimde sıkıştıran veya genişleten kesin trigonometrik bağıntı şudur116:

$$
\text{FOV}(d) = 2 \arctan\!\left(\frac{h}{2d}\right), \quad d(t) = \frac{h}{2 \tan(\text{FOV}(t) / 2)}
$$

Three.js'de her karede camera.fov güncellendikten sonra mutlaka camera.updateProjectionMatrix() çağrılmalıdır115. Ayrıca kameranın sabit durduğu anlarda bile ölü bir statiklikten kaçınmak için düşük genlikli gradyan/Perlin gürültüsü118 ile organik kamera salınımı, çarpışma ve vurgu anlarında ise sönümlenen kamera sarsıntısı (camera shake)119 eklenir.

### Ortam Işıklandırması, ACES Filmic ve WebGPU TSL Post-Processing

Standart WebGL/Three.js sahneleri varsayılan doğrusal renk kırpmasıyla parlak bölgelerde yapay beyaz patlamalar ve soluk kontrast üretir. Sinematik görüntü hattı şu üç adımı sırasıyla uygular:

- HDR Çevre Aydınlatması ve ACES Filmic Tone Mapping: Sahne lineer HDR renk uzayında işlenir; pozlama (exposure) çarpımından sonra ACES Filmic ton haritalama eğrisiyle LDR aralığına sıkıştırılır ve en son gama düzeltmesi (sRGB) uygulanır120.

- Three.js r183+ WebGPU RenderPipeline ve TSL: Eski WebGL tabanlı EffectComposer çoklu geçişlerde sahneyi ek kez işlerken, Three.js r183 ile gelen düğüm tabanlı RenderPipeline ve TSL (Three.js Shading Language), Multiple Render Targets (MRT) sayesinde renk, normal ve yüzey verilerini tek geometri geçişinde yakalar (ek normal geçişi gerektiren WebGL zincirine kıyasla ~2× draw-call avantajı)122. Efekt düğümleri three/addons/tsl/display/*.js üzerinden içe aktarılır (BloomNode, ChromaticAberrationNode, DepthOfField, Film)123. Kritik sıralama kuralı: ChromaticAberration ve Bloom gibi optik HDR efektleri tone mapping öncesinde uygulanmalıdır124. Alan derinliği (Bokeh / Depth of Field) ise odak mesafesi, diyafram (aperture) ve maksimum bulanıklık sınırı ile izleyicinin gözünü doğrudan odak düzlemine kilitler125.

- FFmpeg .cube 3D LUT Renk Derecelendirmesi: Tüm 2D/3D katmanlar birleştirildikten sonra videonun bütününe ortak bir renk kimliği kazandırmak için FFmpeg'in yerleşik lut3d filtresi kullanılır127. lut3d RGB uzayında çalıştığından H.264 uyumluluğu için mutlaka -pix_fmt yuv420p eklenmeli, LUT şiddetini yumuşatmak için filtre sonrasına eq=contrast=0.95:saturation=0.9 eklenmelidir127. LUT piksel değerlerini yeniden yazdığından -c copy kullanılamaz ve tam render öncesi mutlaka 10 saniyelik bir kesitte cilt tonları, beyaz yüzeyler ve gökyüzü gradyanlarında şeritlenme (banding) kontrolü yapılmalıdır127.

## 5. Ses-Öncelikli (Audio-First) Kurgu, Prosedürel SFX Ekosistemi ve Programatik Miksaj

Videonun profesyonel algılanmasında ses tasarımı görselin en az yarısı kadar belirleyicidir; doğru yere yerleştirilmiş birkaç ses efekti, görüntü değişmese bile bir kesmeyi rastgele sıçramadan bilinçli bir harekete dönüştürür128. Buna karşılık Claude Code'un görsel kurguda yüksek başarı yakalarken ses tasarımında tatmin etmemesinin iki yapısal mühendislik nedeni vardır: Birincisi, modelin doğal olarak "sağır" olması (ürettiği sesi duyamadığı için "iyi duyuluyor" varsayımıyla körlemesine yerleştirme yapması)6; ikincisi, elinde gerçek ses kütüphaneleri, akustik ölçüm betikleri ve dinleme araçları olmadığında ya ucuz sinüs/osilatör bip kodlarına kaçması ya da her geçişin altına klişe bir whoosh basmasıdır8.

### 5.1. "AI Whoosh Sendromu"na Karşı Doku İkamesi ve Anti-Pattern Kuralları

Her saniyede bir ses efekti veya her ekran hareketinde standart beyaz gürültü (white-noise) whoosh kullanmak, izleyicide hızla duyusal alışkanlık ve "şablon AI videosu" rahatsızlığı yaratır128. style.md ve ses kurgu becerisinde şu Anti-Whoosh ve Akustik Disiplin Kuralları deterministik kısıt olarak kodlanmalıdır:

- Sentetik Bip Yasağı: Gerçek kaydedilmiş seslerin (foley/CC0 kütüphaneler) veya fiziksel modelleme sentezinin yerine kod içinde ham sinüs dalgası bip'leri ya da işlenmemiş gürültü patlamaları üretmeyi yasaklayın8.

- Tonal Uyum (Key-Matched SFX): Chime, ping, shimmer, pluck ve yükselme dokuları rastgele perdede bırakılmamalı; arka plan müziğinin tespit edilen tonalitesine (key) akort edilmelidir5.

- Seçici SFX Bütçesi ve Tekrar Kilidi: Her kesmeye ses koymayın; efektleri yalnızca anlatısal ağırlığı olan anlara saklayın128. Ardışık beliren metin veya kartlarda aynı sesi birebir tekrarlamak yerine perdeyi hafifçe değiştirin ya da aynı aileden iki farklı kaydı dönüşümlü kullanın128. Çoklu video üretiminde klişeyi önlemek için son 10 videoda kullanılan sesleri aramadan otomatik gizleyen kullanım geçmişi (fresh / same as BRAND / mix) mantığını uygulayın5.

- Akustik Zarf ve Boşluk Kontrastı: Aşağıdaki spektral ve zamansal referans haritasında görüldüğü üzere, bir geçiş sesinin (whoosh/swish/kumaş hışırtısı) başlangıcı değil tepe noktası (peak) kesme karesine oturmalı ve hareket yönüyle uyumlu stereo panning yapılmalıdır; bir pop/click ise tam Kare 0'da tetiklenmelidir (1–2 kare gecikme yazılım lag'i hissi verir)128. Impact efektleri videoda yalnızca 1–2 kritik dönüm noktasına saklanmalı ve hemen öncesindeki mikro-sessizlikle kontrastı büyütülmelidir128.

> *[Spektral ve zamansal zarf referans haritası (Peak/Attack hizalama) — `docs/Claude-Code-Video-Animasyon-Mimarisi.docx` içinde.]*

### 5.2. Ses-Öncelikli (Audio-First) Kurgu: Eldeki Sese Göre Zaman Çizelgesi İnşası

Claude Code'un klasik hatası, önce sahne sürelerini tahmini olarak kodlayıp sonra sesi altına sıkıştırmaktır. Profesyonel programatik kurguda eldeki ses (konuşma, müzik veya ham foley) tek doğruluk kaynağıdır (sync-map.json) ve görsel <Sequence> sınırları bu ölçümlü haritadan türetilir8:

- Konuşma Temelli Kesme (m-bain/whisperX): Elde seslendirme varsa whisperX (batched faster-whisper + wav2vec2 fonem tabanlı forced alignment + VAD) ile kelime düzeyinde hassas zaman damgaları çıkarılır130. Sahne geçişleri, tipografi vurguları ve altyazılar sabit saniyelere değil, doğrudan ilgili kelimenin başlangıç karesine kilitlenir.

- Kanal Ayrıştırma + Kick-Odaklı Beat Grid (facebookresearch/demucs + librosa + libraz/bpm-detector): Ham bir müzik parçasına doğrudan librosa.beat.beat_track çalıştırmak, yoğun vokal veya synth katmanları nedeniyle vuruş ızgarasını kaydırabilir; ayrıca librosa gerçek temponun yarısına veya iki katına kilitlenebilir131. Doğru boru hattında önce facebookresearch/demucs (htdemucs modeli) ile müzik kanallarına ayrılır133, ardından vuruş tespiti izole davul / sub-120 Hz kick bandı üzerinde doğrulanır8. Off-beat (vuruş arası) kilitlenmesini önlemek için betik, kick tepe noktalarına göre yarım vuruşluk kaydırmayı sayısal olarak test eder (yarım vuruş hizalaması >%5 daha yüksek puan verirse ızgarayı otomatik kaydırır) ve tür bazlı tempo sağlaması (pop 90–130 BPM, EDM 120–128 BPM, trap 130–160 BPM, phonk 130–150 BPM) ile drop/nakarat patlaması için RMS enerji sıçraması kontrol edilir8. libraz/bpm-detector ile Krumhansl-Schmuckler tonalite (24 majör/minör ton) ve self-similarity matrix bölüm sınırları çıkarılarak kurgu akışı parçanın yapısına bağlanır134. (Çevrimdışı maksimum ritim doğruluğu için madmom, <50 ms gerçek zamanlı takip için BeatNet kullanılabilir135.)

- Çift Yönlü Senkronizasyon: Animasyon kodla düzenlenebiliyorsa sahne kesmeleri ve büyük görsel hareketler doğrudan beats.json vuruşlarına oturtulur; görsel kesmeler sabit ve değiştirilemiyorsa, müzik girişi FFmpeg -itsoffset / adelay ile kaydırılarak mevcut kesmelerin kick vuruşlarına düşmesi sağlanır8.

- SFX Akustik Ön-Ölçümü (Attack/Peak Offset): Kütüphanedeki her ses dosyasının gerçek tepe anı (peak_time), atak noktası (attack) ve perdesi (pitch) yerleştirme öncesinde Python/NumPy ile ölçülür5. Yerleştirme zamanı hedef_kare - peak_offset_karesi olarak hesaplanarak her vuruşun atağının hedef kareye ±60 ms içinde oturması ve final birleştirmede 0 ms A/V ofseti korunması garanti altına alınır5.

### 5.3. SFX ve Prosedürel Ses Kurgu Ekosistemi: Kritik GitHub Repoları ve Araçlar

Claude Code'un sağırlık ve klişe ses sorununu doğrudan çözen, üretim sahasında doğrulanan açık kaynak GitHub projeleri ve skill'leri aşağıda işlevlerine göre sınıflandırılmıştır:

| Kategori | GitHub Reposu / Araç | Teknik İşlevi ve Boru Hattındaki Rolü | Entegrasyon Yöntemi |
| --- | --- | --- | --- |
| Ajana "Kulak" Verme + Fiziksel Sentez | Leonxlnx/earshot (MIT)63 | CPU üzerinde çalışan yerel dinleme modelleriyle (~1.1 GB) final render'ı dinleyip hangi efektlerin gerçekten duyulduğunu, senkron sapmalarını ve ses piklerini puanlar5. Ayrıca kodda tanımlı 252+ ses efekti bankası ve fiziksel sentezle yeni efekt üretimi içerir64. | claude mcp add earshot --scope user -- <venv>/python -m earshot mcp6 |
| Ölçümlü Uçtan Uca Ses Tasarımı Skill'i | Mxx0b10/claude-add-sound-skill (MIT)5 | Videodaki kesme ve hareket tepelerini okuyup zaman damgalı contact sheet üretir; CC0/CC BY müzik ve SFX arar; peak/attack/pitch ölçüp tonal SFX'leri müziğin tonuna akortlar; JSON cue sheet yazar; -14 LUFS / -1 dBTP mastering yapar, ±60 ms atak ve 0 ms A/V senkronunu doğrular; earshot varsa dinleyip düzeltir; CREDITS.md ve ayrı WAV üretir5. | git clone https://github.com/Mxx0b10/claude-add-sound-skill.git ~/.claude/skills/add-sound (/add-sound)5 |
| Kayıt-Odaklı Ses Geçişi Skill'leri | Barty-Bart/motion-graphics (sound-effects), Clipwing/skills (real-sfx), EditAtlas/skills (sound-design, Apache-2.0)6 | Barty-Bart (Vox @Voxyz_ai metodu) sentetik bip'leri yasaklayıp sfx/manifest.json CC0 kitini kullanır26; Clipwing/real-sfx 78 CC0 UI sesi veya kendi arşivinizi tam kareye koyup ayrı WAV ve kulakla kontrol edilecek 5 zaman damgası raporlar (macOS'ta ffmpeg-full gerekir)6; EditAtlas aday SFX'lerin dalga formu + spektrogram görselini üretir137. | ~/.claude/skills/ kopyalama veya npx -y skills add EditAtlas/skills --skill sound-design --agent claude-code6 |
| Prosedürel Sentez & Canlı Kodlama | jeremyruppel/claude-collider & OpenRootdev/sfx-tool66 | claude-collider, Claude Code'un SuperCollider motorunu MCP üzerinden sürmesini sağlar (27+ synth, 18+ efekt, sidechain, reverb, .scd Tapes)66. sfx-tool ise yalnızca Node.js 18+ ile tarayıcıda canlı bir yerel SFX Stüdyosu açar; ajan reçete dosyaları yazar, kullanıcı 8 varyasyondan/sürgülerden ince ayar yapıp WAV veya tam soundtrack dışa aktarır139. | claude mcp add -t stdio claude-collider ... / ~/.claude/skills/sfx-tool66 |
| Freesound MCP Sarmalayıcıları | sandraschi/sfx-mcp & johnkimdw/freesound-mcp-server67 | Freesound API v2 üzerinden doğal dille arama, lisans/süre filtreleme; sfx-mcp (FastMCP 3.4+) özelinde CC0-filtreli indirme, etiketleme ve SQLite yerel önbellekleme67. | uv / STDIO MCP sunucusu67 |
| Stüdyo Kalitesinde Python DSP & VST3 | spotify/pedalboard (GPL-3.0)7 | Python GIL'ini serbest bırakan yüksek performanslı motoruyla pySoX'tan 300×'e kadar hızlı ses işler, librosa.load'dan 4× hızlı okur7. Farklı kaynaklardan gelen SFX'leri tek bir gerçekçi oda akustiği içine oturtmak için Convolution Reverb, ayrıca Compressor, Limiter, PitchShift ve pedalboard.load_plugin ile gerçek VST3 / macOS Audio Unit eklentilerini DAW açmadan çalıştırır7. | pip install pedalboard (scripts/mix_bus.py içinde)7 |
| Yerel SFX Semantik Arama | LAION-AI/CLAP140 | Contrastive Language-Audio Pretraining gömmeleriyle diskinizdeki tüm WAV arşivini indeksler; Claude Code kötü isimlendirilmiş dosyalar arasında doğal dil metin sorgusuyla doğru dokuyu bulur140. | pip install laion-clap140 |
| Açık Kaynak Üretken Müzik & Foley | ACE-Music/ACE-Step-1.5, hkchengrex/MMAudio (CVPR 2025), declare-lab/TangoFlux (ICLR 2026)141 | ACE-Step-1.5 10 sn–10 dk yerel müzik (RTX 3090'da <10 sn, <4 GB VRAM / 4B XL DiT), Vocal2BGM (konuşmaya otomatik müzik), BPM/ton/ölçek kontrolü ve REST API sunar141. TangoFlux flow-matching text-to-audio üretir144. MMAudio videodan doğrudan senkron foley üretir — Kritik Lisans Uyarısı: MMAudio ağırlıkları CC BY-NC 4.0 (yalnızca ticari olmayan kullanım) lisanslıdır142. | Yerel Python / uv run acestep-api141 |

### 5.4. Openverse ve Freesound API'lerini Claude Code'un Doğru Kullanması İçin Zorunlu Kurallar

Claude Code'a yalnızca "internetten SFX bul" denildiğinde model sıklıkla ticari kullanıma kapalı (CC BY-NC) dosya indirir, gereksiz uzunlukta kayıtlar çeker veya atıf kaydını unutur6. Beceri içindeki arama betikleri (scripts/sfx_search.py ve scripts/sfx_fetch.py) şu iki API protokolünü zorunlu kılmalıdır:

- Openverse Audio API (https://api.openverse.org/v1/audio/): Freesound ve Jamendo kaynaklı 5.2 milyondan fazla (590.000 SFX + 640.000 müzik) açık lisanslı sesi API anahtarı ve ücret olmadan sunar; anonim limit 20 istek/dakika ve 200 istek/gün düzeyindedir8. Her istekte mutlaka format=json (yoksa HTML döner), atıfsız ticari kullanım için license=cc0 veya kredi verilebiliyorsa license=cc0,by,pdm / license_type=commercial ve source=freesound,jamendo kullanılmalıdır (CC BY-NC asla alınmaz)6. Günlük 200 istek sınırını tüketmemek için her ses türü başına tek arama ("whoosh", "ui pop", "wooden click") yapılıp dönen kısa listeden seçim yapılmalı; indirilen her dosyanın attribution metni otomatik olarak CREDITS.md / credits.txt dosyasına yazılmalı ve Openverse lisansları hukuken doğrulamadığı için kaynak sayfa bağlantısı loglanmalıdır6.

- Freesound API v2 (https://freesound.org/apiv2/search/): Openverse'e kıyasla en güçlü mühendislik avantajı Solr filtre sözdizimi ve akustik içerik betimleyicileridir148. filter=duration:[0.0 TO 15.0] avg_rating:[4.5 TO 5.0] license:"Creative Commons 0" ve group_by_pack=1 parametrelerinin yanında, sesin algısal olarak baskın kaldığı süreyi (zarfın tepe noktasının %40'ı üzerindeki etkin süre) ölçen duration_effective filtresiyle kısa/perküsif tıklamalar uzun yankılı kayıtlardan kesin biçimde ayrıştırılır148.

### 5.5. Programatik Miksaj, Remotion Audio ve Final MP4 Doğrulaması

Yerel kütüphane, Openverse/Freesound ve SuperCollider/Pedalboard katmanlarına ek olarak; tarayıcı/Node ortamında hızlı buffer sentezi gerektiğinde Web Audio API OfflineAudioContext (gerçek zamandan hızlı çevrimdışı render)150, özelleşmiş foley ve sinematik braam/ambiyans gerektiğinde ise ElevenLabs MCP / SFX v3 (eleven_text_to_sound_v3, wav_48000) kullanılır73. Tüm kurgu içi ses varlıkları çift sıkıştırmayı önlemek için 48 kHz sıkıştırılmamış WAV formatında işlenmeli ve hazır paket SFX'leri konuşmanın 6–12 dB altında tutulmalıdır128.

Remotion içinde ses katmanları <Audio> (@remotion/media veya Remotion v4'te 'remotion'), trimBefore, durationInFrames ve -3 dB peak normalize edilmiş @remotion/sfx paketiyle zamanlanır27. Ses seviyesi animasyonu ve ducking için artık önerilmeyen (frame) => number callback'i yerine, Remotion Studio zaman çizelgesinde de görselleştirilebilen volume={interpolate(frame, ...)} kullanımı standarttır154. Ses reaktif görsellerde kısa dosyalar için useAudioData(), uzun dosyalar için yalnızca aktif pencere etrafını HTTP Range istekleriyle yükleyen useWindowedAudioData() ve visualizeAudio() kullanılır157.

Final ses mastering'inde, önce spotify/pedalboard üzerinden farklı kaynaklardan gelen SFX'lere hafif ortak bir Convolution Reverb ve dinamik kontrol uygulanarak "yapıştırılmış" ses hissi giderilebilir7. Ardından FFmpeg tarafında konuşma akışı asplit=2 ile bölünerek bir kopyası sidechaincompress kontrol girişine bağlanır (müziği konuşma anında 3–6 dB yumuşakça kısar), diğer kopyası amix ile birleştirilir159. Algılanan ses yüksekliğini platform hedefine (-14 ile -16 LUFS, True Peak -1.0, -1.5 veya -2.0 dBTP, LRA 7–11 LU) eşitlemek için mutlaka iki geçişli (two-pass) EBU R128 loudnorm uygulanır; tek geçişli loudnorm ani tepelerde kırpmaya (clipping) yol açabilir1595. Video akışını yeniden kodlamadan yalnızca sesi işlemek için -c:v copy bayrağı kullanılır159. Kritik ölçüm kuralı: Ses yüksekliği, tepe değerleri ve mono telefon hoparlörü uyumluluğu asla ara WAV dosyasında değil, daima AAC ile kodlanmış son MP4 çıktısı üzerinde ölçülmelidir8.

```bash
# Örnek FFmpeg zinciri: Konuşma temizliği + BGM 2-5 kHz oyma + Sidechain Ducking
ffmpeg -i bgm_48k.wav -i voice_48k.wav -filter_complex \
  "[1:a]highpass=f=85,afftdn,asplit=2[vo_ctrl][vo_mix]; \
  [0:a]equalizer=f=3200:width_type=h:width=2500:g=-3.5[bgm_carved]; \
  [bgm_carved][vo_ctrl]sidechaincompress=threshold=0.08:ratio=4:attack=20:release=250[bgm_ducked]; \
  [vo_mix][bgm_ducked]amix=inputs=2:duration=longest:dropout_transition=2[aout]" \
  -map "[aout]" -c:a pcm_s24le mixed_premaster.wav
```

## 6. İzleyiciyi Ekranda Tutan Kurgu Mühendisliği (High-Retention Editing)

Teknik olarak kusursuz bir 3D sahne veya keskin bir 2D animasyon, kurgu ritmi ve dikkat ekonomisi zayıfsa ilk 3 saniyede kaybedilir164. Programatik video üretirken Claude Code'un sahne sürelerini ve kesme noktalarını keyfi atamasını engellemek için, klasik sinema kurgu ilkelerini modern algoritma tutundurma metrikleriyle birleştiren sayısal bir kurgu kural seti tanımlanmalıdır.

### Walter Murch "Altılı Kural" Hiyerarşisi ve Plan Süresi Evrimi

Oscar ödüllü kurgucu ve ses tasarımcısı Walter Murch'ün In the Blink of an Eye eserinde tanımladığı Altılı Kural (Rule of Six), her kesmenin altı ağırlıklı ölçüte göre değerlendirilmesini öngörür166. Aşağıdaki bileşik grafik, Murch'ün öncelik ağırlıklarını ve James Cutting'in 160 Hollywood filmi üzerine yaptığı Cinemetrics ölçümlerinin modern kısa form kanca eşikleriyle karşılaştırmasını göstermektedir165.

> *[Bileşik grafik: Walter Murch Altılı Kural ağırlıkları vs. Cinemetrics plan süresi eğrisi — `docs/Claude-Code-Video-Animasyon-Mimarisi.docx` içinde.]*

### Görünmez Kurgu Grameri: Göz İzleme, Hareket Üzerinde Kesme ve Split Edits

Klasik devamlılık kurgusunun en kritik dört mekaniği programatik sahne geçişlerine doğrudan kodlanabilir. Birincisi Göz İzleme (Eye Trace) ve 30° / 180° kurallarıdır: Kesmeden hemen önce izleyicinin bakışı ekranın hangi bölgesinde odaklanmışsa, yeni planın ana hareketi veya başlığı o koordinata yakın başlamalıdır; aksi halde izleyicinin gözü ekranı taramak zorunda kalır ve akış kırılır166. Aynı öznenin ardışık iki planı arasında en az 30° kamera açısı veya belirgin ölçek farkı (Medium -> Close-Up) olmalı, karşılıklı karakterler arasındaki 180° aks çizgisi geçilmemelidir167.

İkincisi Hareket Üzerinde Kesme (Match on Action) tekniğidir: Kesme, hareketin bittiği statik anda değil, ani bir hareketin başlangıcında yapılmalıdır; dikkat araştırmaları, aynı sahnenin iki açısı arasındaki normal kesmelerin yaklaşık dörtte birinin, ani hareket başlangıcına denk gelen kesmelerin ise yaklaşık üçte birinin izleyiciler tarafından hiç fark edilmediğini ortaya koymuştur167. Üçüncüsü J-Cut ve L-Cut (Split Edits) kullanımıdır: Görüntü ile sesi aynı karede kesmek mekanik bir kesinti yaratır; J-Cut'ta yeni sahnenin sesi görüntüden önce girerek izleyiciyi sonraki sahneye çekerken, L-Cut'ta önceki sahnenin sesi yeni görüntünün üzerine taşarak anlamsal köprü kurar167. Dördüncüsü ise Tepki Önceliği kuralıdır: Aksiyon olay örgüsünü ilerletir ancak izleyiciyi duygusal olarak bağlayan tepkidir; bu yüzden sahne akışı Geniş Kuruluş (Master) -> Aksiyon -> Tepki / Detay Yakın Plan -> Sonuç sıralamasıyla plan ölçeği değiştirilerek kurulmalıdır171.

### 2025–2026 Kısa Form Algoritması, Kanca Mühendisliği ve Bilişsel Okuma Yükü

31 Mart 2025 itibarıyla YouTube Shorts'ta ham "görüntüleme" (view) metriği anlık oynatma ve tekrarı sayacak şekilde değiştirilmiş; algoritmik dağıtım ve YouTube İş Ortağı Programı (90 günde 10 milyon eşiği) için gerçek belirleyici Engaged Views ve Viewed vs. Swiped Away oranı olmuştur169. Sektör kurgu rehberleri, ilk 2 saniyede kaydırma (Swiped Away) oranı %70'in üzerindeyse kancanın kırık olduğunu belirtmekte; içerik stratejisi ve dijital pazarlama ajansı gözlemleri ise kısa form izleyicilerinin yaklaşık %65'inin ilk 3 saniyede kalıp kalmayacağına karar verdiğini (TikTok'ta <1.5 sn, Shorts'ta ~2 sn) ve ilk 3 saniyedeki statik logo, siyah ekrandan açılma veya selamlama girişlerinin kaldırılmasının tutundurmayı %15–30 yükselttiğini raporlamaktadır165. (Not: %65, %70 ve %15–30 oranları hakemli akademik ölçümlerden değil, sektör rehberleri ve ajans kampanya analizlerinden gelen pratik referanslardır.)

Yüksek tutundurma için style.md kurgu standartlarına eklenmesi gereken beş nicel kural şunlardır:

- Bilişsel Tamamlanmamışlık (Cognitive Incompletion) Kancası: İlk karede sıfır ölü zamanla eylemin ortasından (Mid-Action Open — normal anlatının ~%30'uncu noktasından) başlayın veya görsel beklentiyi kıran bir Pattern Interrupt (beklenmedik ölçek, çelişki, doğrudan soru) kullanın164. Uzun formda kanca 8–12 saniye (İddia + Kanıt + Vaat), kısa formda 1–3 saniye olmalı; ardından her 2–3 saniyede bir görsel açı, katman veya enerji değişimi (mikro-kanca) yerleştirilmelidir174.

- Ses Kapalı Tasarım (Sound-Off Design) ve İlk Kare = Thumbnail: Sektör tahminlerine göre Facebook videolarının ~%85'i ve Instagram Reels'in önemli bir bölümü sessiz başlar172. İlk kare yüksek kontrastlı, net odaklı, karanlık/karmaşık olmayan ve ses olmadan da kancayı ileten kısa bir tipografi katmanı taşımalıdır172.

- Kusursuz Döngü (Loop Engineering): Kısa formda tutundurma eğrisini %100'ün (tekrar izlenme sıçramalarının) üzerine çıkarmak için büyüme stratejisi rehberlerinde sıklıkla önerilen 14–18 saniye bandında, son karenin kamera açısı, ışığı ve ses efekti 0. saniyeye kesintisiz bağlanmalıdır164.

- Altyazı ve Ekran Metni Okuma Hızı (CPS): Yetişkin izleyiciler için uluslararası altyazı kalite standardı 15–20 karakter/saniye (CPS) aralığıdır (konforlu ortalama ~17 CPS, üst sınır 21 CPS; çocuk içeriğinde 12–13 CPS)177. 30 CPS üzerindeki metinler teknik okuma başarısızlığı doğurur177. Altyazılar en fazla 2 satır × 42 karakter, 1–7 saniye ekranda kalma süresi ve sesle ≤100 ms senkronizasyon toleransı içinde tutulmalı; ekran kartlarındaki ana başlıklar en az 2 saniye okunabilir kalmalıdır176.

- Platform Teknik Uyumluluğu: Kısa form dikey çıkışlarda 1080×1920, 30 fps, H.264, yuv420p ve başka platform filigranlarının (watermark) tamamen arındırılmış olması zorunludur164.

## 7. Mevcut Skill Dosyanızı Güncelleme Protokolü ve Görsel + İşitsel Doğrulama (QA) Döngüsü

Claude Code'un kodla video üretirken yaşadığı en büyük iki yapısal sınır, ürettiği MP4 dosyasını doğrudan insan gözü gibi izleyememesi ve insan kulağı gibi dinleyememesidir6. Mevcut SKILL.md ve style.md dosyalarınızı paylaştığınızda, bunları yalnızca estetik kurallarla değil, ajana hem görme hem de duyma/ölçme yetisi kazandıran kapalı bir QA boru hattıyla yeniden yapılandıracağız.

### Kapalı Döngü Görsel ve İşitsel Doğrulama (Probe → Render → Inspect → Listen → Fix)

- Ön İnceleme ve Ses Haritalama (Probe): Her medya veya varlık işlenmeden önce ffprobe (veya kajisho5/ffmpeg-skill) ile kesin çözünürlük, FPS, ses örnekleme hızı ve süre okunur; Remotion kompozisyon uzunluğu tahmini sabit değerle değil, gerçek ses süresi (getAudioDurationInSeconds) ve whisperX / demucs + librosa analizinden gelen sync-map.json üzerinden hesaplanır28.

- Otomatik Contact Sheet Üretimi (PostToolUse Kancası): Render tamamlandığı anda bir PostToolUse kancası (veya scripts/verify_render.py) FFmpeg ile videodan tek bir görsel prova tablosu (contact sheet) çıkarır2:

```bash
# Her 2 saniyede 1 kare, 480px genişlikte 5x4 ızgara prova tablosu
ffmpeg -i out/video.mp4 -vf "fps=1/2,scale=480:-1,tile=5x4:padding=4:margin=8:color=white" -frames:v 1 out/contact_sheet.png
```

Claude Code bu contact_sheet.png görüntüsünü okuyarak metin taşmalarını, kontrast hatalarını, karakter uzuv kopmalarını ve kesme akışını kendi başına denetler2. Contact sheet yalnızca belirli aralıklarla kare örneklediği için hızlı ara geçişler ayrıca tekil still (renderStill veya Playwright browser_take_screenshot) olarak doğrulanmalıdır75. 3D Blender sahnelerinde ise aynı görsel döngü blender-mcp üzerinden çok açılı, wireframe ve X-ray get_viewport_screenshot çağrılarıyla yürütülür48.

- Makine Dinleme (Audio QA) ve 5 Noktalı İnsan Kulak Kontrolü: Son dışa aktarılan MP4 (asla ara WAV değil) üzerinde önce ffprobe/LUFS doğrulaması ve ±60 ms atak / 0 ms A/V senkron kontrolü yapılır5. Ardından earshot MCP ile final MP4 dinlenerek duyulmayan efektler, senkron dışı vuruşlar ve miksaj dengesizlikleri raporlanıp otomatik düzeltilir5. Ajan asla "sesi güzel oldu" iddiasında bulunmaz; bunun yerine kullanıcıya kulaklıkla hızlıca kontrol edeceği en kritik 5 zaman damgasını, ayrı SFX WAV kanalını ve ticari lisans/atıf kayıtlarını içeren CREDITS.md dosyasını teslim eder5.

### Bir Sonraki Adım İçin Skill Denetim Matrisi

Mevcut SKILL.md ve style.md dosyanızı gönderdiğinizde aşağıdaki altı eksende doğrudan teknik revizyon uygulayacağız:

- Frontmatter ve Yönlendirme Denetimi: 20 geçerli alan kontrolü, sessizce yok sayılan folklore alanların temizlenmesi, description + when_to_use ≤1.536 karakter optimizasyonu, allowed-tools (FFmpeg, Blender, Earshot, SuperCollider) ve context: fork ayrımı20.

- Ön-Prodüksiyon Kapısı: Sahne/motor/ses/rig belirsizliklerini kod yazmadan çözen /grilling tasarım ağacı entegrasyonu15.

- Modüler Dosya Ayrıştırması: Şişkin tek dosyanın yalın SKILL.md + references/ (style.md, rigging-ik.md, camera-lighting.md, audio-first-sfx.md, retention-editing.md) + scripts/ (analyze_audio.py, sfx_search.py, sfx_fetch.py, mix_bus.py, contact_sheet_qa.py) mimarisine bölünmesi1.

- Determinizm ve Rigging Yasak Listesi: useFrame(), CSS @keyframes ve CSS transform-origin yasaklarının; rotate(angle cx cy) SVG pivotlarının, Two-Bone IK / CCDIKSolver / Blender Child Of (Set Inverse + Keep Transform) soket şablonlarının eklenmesi22.

- Ses-Öncelikli Kurgu ve Prosedürel SFX Boru Hattı: whisperX kelime hizalaması + demucs / librosa sub-120 Hz kick-grid çıkarımı + bpm-detector tonalite/bölüm haritası; Anti-Whoosh ve sentetik bip yasağı; Openverse (license=cc0,by,pdm, format=json, CREDITS.md) ve Freesound (duration_effective) kuralları; claude-collider / sfx-tool / ACE-Step-1.5 prosedürel-üretken entegrasyon; spotify/pedalboard Convolution Reverb bus + FFmpeg 2–5 kHz oyma, sidechain ducking ve two-pass EBU R128 loudnorm (-14 ile -16 LUFS) otomasyonu1315.

- Kurgu ve Çift Yönlü QA Kancası: Murch Altılı Kural + 1.5–3 sn kanca + 15–20 CPS okuma hızı doğrulaması; PostToolUse contact sheet görsel kontrolü + earshot MCP dinleme denetimi + final MP4 ölçümü ve 5 zaman damgalı insan kontrol raporu215.

Mevcut SKILL.md ve style.md dosyalarınızı (varsa klasör yapınız ve hedeflediğiniz video formatı — örneğin 9:16 YouTube Shorts, 16:9 açıklayıcı veya 3D karakter animasyonu — ile birlikte) paylaştığınız anda, bu mimari standartlara göre satır satır denetleyip üretime hazır yeni sürümü birlikte oluşturabiliriz.

#### Alıntılanan çalışmalar

1. The Complete Guide to Building Skills for Claude | Anthropic, https://resources.anthropic.com/hubfs/The-Complete-Guide-to-Building-Skill-for-Claude.pdf

2. Safe FFmpeg for Claude Code: Probe, Fit, and Verify, https://learnclaudeskills.com/blog/safe-ffmpeg-editor-for-claude

3. claudedesignskills/CLAUDE.md at main - GitHub, https://github.com/freshtechbro/claudedesignskills/blob/main/CLAUDE.md

4. 14 Best Claude Code Skills for Developers in 2026 - Firecrawl, https://www.firecrawl.dev/blog/best-claude-code-skills

5. Claude Code skill: add open-license music + sound effects ... - GitHub, https://github.com/Mxx0b10/claude-add-sound-skill

6. Claude Code Sound Effects: 3 Free Tools | FreshStack, https://www.freshstack.ai/resources/claude-code-sound-effects

7. GitHub - spotify/pedalboard: A Python library for audio., https://github.com/spotify/pedalboard

8. Openverse Sfx by Varnan-Tech — AI Skill for Any LLM | TypingMind, https://www.typingmind.com/skills/varnan-tech-openverse-sfx

9. Remotion Animation Timing and Audio Sync — AI Agent Skill, https://www.agentvolt.ai/marketplace/remotion-skill

10. Claude Code Skills Guide (SKILL.md) - docs.qcode.cc, https://docs.qcode.cc/en/docs/advanced/skills

11. The-Complete-Guide-to-Building-Skill-for-Claude.md - GitHub Gist, https://gist.github.com/YangSiJun528/fa5d9cd0eb41d6f545c78121d620080c

12. Grill Me — Claude Code Skill, https://skillsforai.pro/directory/grill-me/

13. https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md

14. Grilling Skill: Interrogate Your Plan with a Design Tree, https://openskills.cc/skills/mattpocock-skills-productivity-grilling

15. Grill-Me Skill: What It Does and How It Has Changed - re:cinq, https://re-cinq.com/blog/grill-me-skill

16. skills/skills/productivity/grilling/SKILL.md at main - GitHub, https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md

17. The /grilling Skill - AI Hero, https://www.aihero.dev/skills-grilling

18. Top 3 Claude Code Skills I Use Every Day (+ Bonus) - Medium, https://gabrielvrl.medium.com/top-3-claude-code-skills-i-use-every-day-bonus-dcd8f86d55df

19. Grill Me Claude Code Skill: Stress-Test Your Dev Plans - MCP Market, https://mcpmarket.com/tools/skills/grill-me-3

20. Claude Code SKILL.md Frontmatter: Every Field Explained, https://jack.direct/blog/every-knob-in-a-claude-code-skill-md/

21. Claude Code Hooks Explained: PreToolUse, PostToolUse, Stop and, https://munderdiffl.in/blog/claude-code-hooks-explained/

22. Character Animation in Remotion: Rigging 2D Characters in React, https://rendercomp.com/blog/character-animation-remotion-guide/

23. Impeccable Skill: Install & Use in Claude Code, Codex & Cursor, https://www.yeou.dev/articles/mastering-impeccable-ai-frontend-architecture/

24. Awesome Claude Code - Visual Directory, https://awesomeclaude.ai/awesome-claude-code

25. Using Three.js and React Three Fiber in Remotion - GitHub, https://github.com/davila7/claude-code-templates/blob/main/cli-tool/components/skills/creative-design/remotion-best-practices/rules/3d.md

26. Sound Effects by Barty-Bart — AI Skill for Any LLM | TypingMind, https://www.typingmind.com/skills/barty-bart-sound-effects

27. remotion-best-practices | Skills Mar... - LobeHub, https://lobehub.com/skills/haniakrim21-everything-claude-code-remotion-best-practices

28. Remotion Alternatives for AI Video: Skills for Your Coding Agent, https://pexo.ai/blog/remotion-alternatives-4966

29. 9 Best Remotion Alternatives for Programmatic Video in 2026, https://frameextractor.video/blog/remotion-alternatives/

30. Remotion vs Manim: Math and Science Animation Compared, https://rendercomp.com/blog/remotion-vs-manim-comparison/

31. Remotion vs Motion Canvas: Code-Based Video Tools Compared, https://rendercomp.com/blog/remotion-vs-motion-canvas-comparison/

32. After Effects Alternatives for Developers: Programmatic Video Tools, https://remocn.dev/docs/guides/after-effects-alternatives-for-developers

33. https://www.remotion.dev/docs/agents/skills

34. Remotion vs Motion Canvas — which to use in 2026 - snapcn, https://snapcn.dev/remotion-vs-motion-canvas

35. @remotion/three | Remotion, https://www.remotion.dev/docs/three

36. Remotion vs Motion Canvas: frames or generators - FrameJam, https://www.framejam.ai/works-with/remotion-vs-motion-canvas

37. 6 Best Remotion Alternatives in 2026 - Original Design Studio, https://originaldesignstudios.com/blog/best-remotion-alternatives

38. Five different animation engines - including remotion · Clief Notes, https://www.skool.com/cliefnotes/five-different-animation-engines-including-remotion

39. Blender with OpenAI Astra: Complete Guide + Starter Files - Kingy AI, https://kingy.ai/blog/blender-openai-astra-complete-guide/

40. Programmatic Video Rendering in Blender Using Python (2026), https://blog.cg-wire.com/blender-programmatic-rendering/

41. GitHub - maize-tech/laravel-blender: Run Blender headless from, https://github.com/maize-tech/laravel-blender

42. Blender Render Animation Guide — Cycles & Eevee (2026), https://superrendersfarm.com/article/blender-render-animation-complete-guide

43. blender-render-automation - Agent Skills Library, https://skills.rest/skill/blender-render-automation

44. Rigify - using Python to run the Generate Rig operation, https://blenderartists.org/t/rigify-using-python-to-run-the-generate-rig-operation/1517713

45. Blender as a Pipeline Engine: Make Rigged Characters with ComfyUI, https://shahriyarshahrabi.medium.com/blender-as-a-pipeline-engine-make-rigged-characters-with-comfyui-3a1e81a3e623

46. Mastering Blender Automation with Python Rigging Scripts - Ojambo, https://www.ojambo.com/mastering-blender-automation-with-python-rigging-scripts

47. Blender MCP Server: Tools, Setup & Config, https://mcp.so/servers/blender-mcp

48. GitHub - ahujasid/mcp-for-blender: Community plugin to control, https://github.com/ahujasid/mcp-for-blender

49. GSAP to MP4: export a timeline as video | vawe blog, https://vawe.dev/blog/gsap-to-mp4

50. gsap-animation-composition - Agent Skills Library, https://skills.rest/skill/gsap-animation-composition

51. Is threejs just as good for 2D games/graphics, or is there a better, https://www.reddit.com/r/threejs/comments/10efgd6/is_threejs_just_as_good_for_2d_gamesgraphics_or/

52. Engineering Interactive Mascots with Rive's State Machine and, https://dev.to/uianimation/engineering-interactive-mascots-with-rives-state-machine-and-runtime-architecture-4e2h

53. Rive vs Spine: 2D character animation compared, https://rive.app/rive-vs-spine

54. Character Animation Runtimes, Spine and Rive, https://esotericsoftware.com/forum/d/16118-character-animation-runtimes-spine-and-rive

55. GitHub - UXCentury/open-bone: Open-source 2D skeletal animation, https://github.com/UXCentury/open-bone

56. Three.js Guides: Practical Techniques, Explained, https://threejsresources.com/guides

57. ThreeCanvas component (@remotion/three), https://www.remotion.dev/docs/three-canvas

58. ThreeWebGPUCanvas component (@remotion/three), https://www.remotion.dev/docs/three-webgpu-canvas

59. With React Three Fiber - Theatre.js, https://www.theatrejs.com/docs/0.5/getting-started/with-react-three-fiber

60. (PDF) Comparison of EEVEE and Cycles Rendering Performance in, https://www.researchgate.net/publication/382713565_Comparison_of_EEVEE_and_Cycles_Rendering_Performance_in_Blender_35_in_the_Context_of_Interactive_Visuals_for_3D_Animation

61. Blender MCP: Setup, Prompts, and Finishing 3D Renders Into Video, https://chatcut.io/blog/blender-mcp

62. Bug: `get_viewport_screenshot` fails in Windows Blender + WSL, https://github.com/ahujasid/mcp-for-blender/issues/187

63. GitHub - Leonxlnx/earshot: Sound effects for coding agents: ask in, https://github.com/Leonxlnx/earshot

64. Give Claude Code a listen with this tool! - YouTube, https://www.youtube.com/shorts/xRobF2cMDM8

65. Earshot: Free Sound Effects for Your Claude-Made Videos - YouTube, https://www.youtube.com/shorts/cNYTUvhc7z0

66. GitHub - jeremyruppel/claude-collider: MCP server and live coding, https://github.com/jeremyruppel/claude-collider

67. sandraschi/sfx-mcp: Sound Effects MCP server — FreeSound API, https://github.com/sandraschi/sfx-mcp

68. Freesound MCP Server, https://mcpservers.org/servers/johnkimdw/freesound-mcp-server

69. sfx-mcp/CLAUDE.md at master - sandraschi - GitHub, https://github.com/sandraschi/sfx-mcp/blob/master/CLAUDE.md

70. ElevenLabs MCP Setup Guide: Hosted OAuth vs Video Editing, https://chatcut.io/blog/elevenlabs-mcp

71. ElevenLabs Agents & Creative MCP - Connect Your Assistant, https://elevenlabs.io/mcp

72. ElevenLabs MCP server, https://elevenlabs.io/docs/eleven-api/resources/mcp-server

73. Sound Effects | Claude Skills & Agent Skills Library, https://mcpservers.org/agent-skills/elevenlabs/sound-effects

74. Elevenlabs MCP + Claude is the Ultimate Creative Unlock - YouTube, https://www.youtube.com/watch?v=SdumUqJ3EN0

75. Taking screenshots of your app with the Playwright MCP server, https://shipyard.build/blog/playwright-mcp-screenshots/

76. Playwright MCP Claude Code Setup: Step-by-Step Guide, https://mcp.so/blog/playwright-mcp-claude-code-setup

77. Playwright MCP, https://playwright.dev/docs/getting-started-mcp

78. Playwright MCP Server + Claude Code: 2026 Setup Guide, https://qaskills.sh/blog/playwright-mcp-server-claude-code-setup

79. ffmpeg-skill/docs/demos.md at main - GitHub, https://github.com/kajisho5/ffmpeg-skill/blob/main/docs/demos.md

80. IK vs FK in 3D animation: when to use each one | UDIT, https://www.udit.es/en/ik-vs-fk-la-decision-que-separa-la-animacion-amateur-de-la-profesional/

81. SVG Character Animation Rigging | Claude Code Skill - MCP Market, https://mcpmarket.com/tools/skills/svg-character-animation

82. SkinnedMesh.bind – three.js docs, https://threejs.org/docs/#api/en/objects/SkinnedMesh.bind

83. What is the correct way to bind a Skeleton to a SkinnedMesh in three, https://stackoverflow.com/questions/46317927/what-is-the-correct-way-to-bind-a-skeleton-to-a-skinnedmesh-in-three-js

84. Extensions:2.6/Py/Scripts/Rigging/Rigify - wiki, https://wiki.blender.jp/Extensions:2.6/Py/Scripts/Rigging/Rigify

85. How to CREATE an AUTOMATIC RIG for Characters in Blender, https://www.youtube.com/watch?v=IbGbML7xMd0

86. FK vs IK: Which to Use and When - AVG Guild, https://www.avgguild.org/post/fk-vs-ik-animator-which-to-use-and-when

87. FABRIK 와 CCDIK 와 Limb IK 와 Trigonometric IK 란??, https://plzlotto1st.tistory.com/34

88. How Inverse Kinematics Works: Two Bone, CCD & FABRIK - YouTube, https://www.youtube.com/watch?v=Y63fqj9jN2E

89. Analytic Two-Bone IK in 2D - RyanJuckett.com, https://www.ryanjuckett.com/analytic-two-bone-ik-in-2d/

90. Godot 4.6 Inverse Kinematics Guide: Procedural Animation with the, https://www.strayspark.studio/blog/godot-46-inverse-kinematics-procedural-animation

91. Samples - Two bone IK, https://guillaumeblanc.github.io/ozz-animation/samples/two_bone_ik/

92. Implementation and Demo of IK algorithms (CCD and FABRIK), https://github.com/chFleschutz/inverse-kinematics-algorithms

93. Pros and cons for different inverse kinematic solution methods?, https://www.reddit.com/r/robotics/comments/g3ab07/pros_and_cons_for_different_inverse_kinematic/

94. Is it a known issue that 2D inverse kinematics with FABRIK plus, https://stackoverflow.com/questions/76805554/is-it-a-known-issue-that-2d-inverse-kinematics-with-fabrik-plus-angle-constraint

95. CCDIKSolver – three.js docs, https://threejs.org/docs/pages/CCDIKSolver.html

96. 'Child of' Constraint, setting Inverse doesn't work?, https://blender.stackexchange.com/questions/38436/child-of-constraint-setting-inverse-doesnt-work

97. "Child-of" constraint, keyframed, changing the object's position, https://www.reddit.com/r/blenderhelp/comments/1k9cl6q/childof_constraint_keyframed_changing_the_objects/

98. How to pick up AND set down an object using Child Of Constraint?, https://blenderartists.org/t/how-to-pick-up-and-set-down-an-object-using-child-of-constraint/584441

99. blender pickup up and dropping object -- setting visual keyframes, https://blender.stackexchange.com/questions/127496/blender-pickup-up-and-dropping-object-setting-visual-keyframes-just-changes-p

100. Three.js attaching object to bone - javascript - Stack Overflow, https://stackoverflow.com/questions/19031198/three-js-attaching-object-to-bone

101. Three.js parenting mesh to bone - Stack Overflow, https://stackoverflow.com/questions/54270675/three-js-parenting-mesh-to-bone

102. Setting world transforms for bones - Questions - three.js forum, https://discourse.threejs.org/t/setting-world-transforms-for-bones/37952

103. IK Constraint - Rive, https://rive.app/docs/editor/constraints/ik-constraint

104. 5.12 Rive 101 - IK Constraint, https://rive101.com/en/lesson/5-12/

105. The physics behind spring animations - The Blog of Maxime Heckel, https://blog.maximeheckel.com/posts/the-physics-behind-spring-animations/

106. Damped Harmonic Oscillator - xystress, https://xystress.com/simulations/damped-harmonic-oscillator/

107. The Physics of the Damped Harmonic Oscillator - MathWorks, https://www.mathworks.com/help/symbolic/physics-damped-harmonic-oscillator.html

108. The 12 Principles of Animation – Tina's Blog, https://media.confetti.ac.uk/tsvetinad-xs20/2020/10/04/the-12-principles-of-animation/

109. Squash and Stretch in Animation: Complete Guide to Lifelike Motion, https://rebusfarm.net/blog/squash-and-stretch-in-animation-the-essential-principle-for-lifelike-motion

110. Squash, Stretch, and Bounce! - Robert James Bruce, https://www.robertjamesbruce.com/lectures/cs116a/cs116a_lecture_week_13-squash_stretch_and_bounce.pdf

111. Motion blur - Remotion, https://www.remotion.dev/docs/motion-blur/

112. CatmullRomCurve3 – three.js docs, https://threejs.org/docs/pages/CatmullRomCurve3.html

113. A camera dolly helper for threejs - GitHub, https://github.com/ameliemaia/threejs-camera-dolly

114. Interpolation Utils - Remotion Bits, https://remotion-bits.dev/docs/reference/utils-interpolation/

115. Dolly Zoom (Vertigo Effect) - Three.js Demos, https://threejsdemos.com/demos/camera/dolly-zoom

116. From Perspective to Orthographic Camera in Three.js with Dolly Zoom, https://medium.com/@gianluca.lomarco/from-perspective-to-orthographic-camera-in-three-js-with-dolly-zoom-vertigo-effect-96de89c3a07b

117. How do i do dolly/Hitchcock/Vertigo zoom using perspective camera?, https://discourse.threejs.org/t/how-do-i-do-dolly-hitchcock-vertigo-zoom-using-perspective-camera/31894

118. Perlin Noise Demo with Three.js | PDF | Web Server - Scribd, https://www.scribd.com/document/831730298/Perlin-Noise-Documentation

119. 16b How to make camera shake effect three.js - YouTube, https://www.youtube.com/watch?v=oynUa0v-0V8

120. ACES Filmic Tone Mapping Curve | Krzysztof Narkowicz, https://knarkowicz.wordpress.com/2016/01/06/aces-filmic-tone-mapping-curve/

121. How ColorLUTs work (in 8 bits/channel color-spaces): (a) concept, https://www.researchgate.net/figure/How-ColorLUTs-work-in-8-bits-channel-color-spaces-a-concept-difference-between-a-1D_fig5_319970215

122. The Complete Guide to Three.js Post-Processing in 2026, https://threejsroadmap.com/blog/the-complete-guide-to-threejs-post-processing-in-2026

123. threejs-skills/skills/threejs-postprocessing/SKILL.md at main - GitHub, https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-postprocessing/SKILL.md

124. Chromatic Aberration - Post-processing, https://post-processing.tresjs.org/api/webgpu/chromatic-aberration

125. Depth of Field Gallery - Three.js Demos, https://threejsdemos.com/demos/lighting/depth-gallery

126. Three.js Interactive Guide - Hands-on 3D Demos, https://neuralpixelgames.github.io/threejs-visual-guide/demos/

127. Apply 3D LUTs for Color Grading with the lut3d Filter, https://ffmpeg-cookbook.com/en/articles/lut3d-filter/

128. Using Sound Effects in Video Editing: Whoosh, Risers and Impacts, https://torpilstudio.com/en/blog/video-kurgusunda-ses-efekti-kullanimi

129. sound-effects: a Claude skill - Bartosz Sokoliński, https://space-ei.sokolinski.com/skille/en/s/sound-effects-795e5b

130. WhisperX: Automatic Speech Recognition with Word-level ... - GitHub, https://github.com/m-bain/whisperx

131. librosa.beat.beat_track — librosa 0.11.0 documentation, https://librosa.org/doc/0.11.0/generated/librosa.beat.beat_track.html

132. beat-sync: a Claude skill - Bartosz Sokoliński, https://sokolinski.com/skille/en/s/beat-sync-32a50b

133. GitHub - facebookresearch/demucs: Code for the paper Hybrid, https://github.com/facebookresearch/demucs

134. GitHub - libraz/bpm-detector: A Python tool for automatic detection of, https://github.com/libraz/bpm-detector

135. Open-Source Beat Detection Models Compared (madmom, BeatNet, https://biff.ai/a-rundown-of-open-source-beat-detection-models/

136. earshot by Leonxlnx | Glama, https://glama.ai/mcp/servers/Leonxlnx/earshot

137. Sound Design (Grade A) - Claude Skill - Skills Directory, https://www.skillsdirectory.com/skills/editatlas-sound-design

138. sound-design: a Claude skill - Bartosz Sokoliński, https://space-ei.sokolinski.com/skille/en/s/sound-design-b22dfa

139. GitHub - OpenRootdev/sfx-tool: A sound effects workspace for AI, https://github.com/OpenRootdev/sfx-tool

140. GitHub - LAION-AI/CLAP: Contrastive Language-Audio Pretraining, https://github.com/LAION-AI/CLAP

141. ACE-Music/ACE-Step-1.5: The most powerful local music generation, https://github.com/ACE-Music/ACE-Step-1.5

142. README.md · hkchengrex/MMAudio at main - Hugging Face, https://huggingface.co/hkchengrex/MMAudio/blob/main/README.md

143. MMAudio on Pinokio, https://pinokio.co/apps/github-com-hkchengrex-mmaudio

144. TangoFlux/Notice at main - GitHub, https://github.com/declare-lab/TangoFlux/blob/main/Notice

145. ACE-Step 1.5, https://ace-step.github.io/ACE-Step-1.5/

146. 3 free tools that give your AI agent sound editor skills: Openverse, https://www.arifatakosker.com/en/kaynaklar/146

147. Opus 5.5 and Openverse API: automatic sound effect search for video, https://gotburnout.io/en/news/opus-5-5-and-openverse-api-automatic-sound-effect-search-for-4122

148. Resources — Freesound API documentation, https://freesound.org/docs/api/resources_apiv2.html

149. An Introduction to Freesound - Creative Commons Open Source, https://opensource.creativecommons.org/blog/entries/freesound-intro/

150. Web Audio API - MDN Web Docs - Mozilla, https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API

151. Web Audio API - Webiano Digital & Marketing Agency, https://webiano.digital/knowledge-base/web/web-apis/web-audio-api/

152. Web Audio API cheat sheet: nodes, ramps, AudioWorklet and, https://joellof.com/blog/web-audio-api-cheat-sheet/

153. GitHub - mattdiamond/synthjs: Extending the Web Audio API context, https://github.com/mattdiamond/synthjs

154. Audio component (@remotion/media), https://www.remotion.dev/docs/media/audio

155. remotion/sfx, https://www.remotion.dev/docs/sfx/

156. Volume and muting | Remotion, https://www.remotion.dev/docs/audio/volume

157. useAudioData() - Remotion, https://www.remotion.dev/docs/use-audio-data

158. useWindowedAudioData() - Remotion, https://www.remotion.dev/docs/use-windowed-audio-data

159. Advanced Audio Processing in FFmpeg – Complete Guide, https://ffmpeglab.com/articles/ffmpeg-advanced-audio-processing.html

160. audio ducking with sidechaincompress : r/ffmpeg - Reddit, https://www.reddit.com/r/ffmpeg/comments/18lz219/audio_ducking_with_sidechaincompress/

161. How should I set an EQ for background music when there is voice, https://www.reddit.com/r/mixingmastering/comments/1hho8wz/how_should_i_set_an_eq_for_background_music_when/

162. bryanwhl/ffmpeg-video-editor - GitHub, https://github.com/bryanwhl/ffmpeg-video-editor

163. A Practical FFmpeg Command Guide for Video and Audio Editing, https://medium.com/@takaaki-kurihara/a-practical-ffmpeg-command-guide-for-video-and-audio-editing-114423b6d2db

164. The YouTube Shorts Retention Curve Playbook (2026) - Aibrify, https://aibrify.com/blog/youtube-shorts-retention-curve-playbook

165. 15 Best Hook Formulas for Short-Form Video (With Examples), https://www.go-viral.app/blog/best-hooks-for-short-form-video/

166. The importance of the “rule of six” and eye trace — Artlist Blog, https://artlist.io/blog/eye-trace-and-rule-of-six-editing/

167. Walter Murch's Rule of Six: Where to Cut, and the Research, https://vinc.ai/blog/walter-murch-rule-of-six

168. Walter Murch's Rule of Six Explained | PDF | Rhythm - Scribd, https://www.scribd.com/document/252288822/Walter-Murch-s-Rule-of-Six-Art-of-the-Guillotine

169. YouTube Shorts Algorithm Explained: How Views Actually ... - Fliki, https://fliki.ai/blog/youtube-shorts-algorithm-explained

170. Film Editing | Definition, History, Techniques and Process - FilmDaft, https://filmdaft.com/film-editing/

171. Principles of Film Editing: Rule of Six, 5 E's and the Edit, https://creativehut.org/library/principles-of-editing/

172. The 3-Second Rule: Why Your Video Hook Decides Everything, https://www.perceedigital.com/insights/video-hooks-that-convert/

173. 20 High-Retention YouTube Shorts Video Prompts: 3-Second Visual, https://zubopact.in/blog/high-retention-youtube-shorts-video-prompts-visual-hooks

174. YouTube Hook Formula: Stop the Scroll in 3 Seconds - Tukey AI, https://tukey.ai/blog/the-youtube-hook-formula-that-stops-the-scroll-in-3-seconds-here-is-the-data

175. Video Hook Strategy: Nail the First 3 Seconds - ScriptStorm.ai, https://scriptstorm.ai/blog/video-hook-strategy-first-3-seconds-makes-or-breaks-reach

176. YouTube Shorts Hook Formulas That Drive 3-Second Holds, https://www.opus.pro/blog/youtube-shorts-hook-formulas

177. Quality Metrics for Multimedia: Scoring Subtitles and Dubbing, https://translated.com/resources/quality-metrics-multimedia-scoring-subtitles-dubbing

178. Subtitle reading speed (characters per second) - Edorteam Echo, https://echo.edorteam.com/en/glossary/subtitle-reading-speed

179. remotion/media-utils, https://www.remotion.dev/docs/media-utils/

180. How to Make a Contact Sheet of a Video with ffmpeg - Frooty, https://frooty.ai/blog/how-to-make-a-contact-sheet-with-ffmpeg

181. API overview | Remotion, https://www.remotion.dev/docs/api
