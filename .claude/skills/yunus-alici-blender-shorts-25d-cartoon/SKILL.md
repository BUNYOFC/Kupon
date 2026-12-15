---
name: yunus-alici-blender-shorts-25d-cartoon
description: >-
  Yunus Alıcı 2.5D hand-drawn cartoon Short & animation skill for Claude Code.
  Creates vertical 9:16 cartoon Shorts (flat hand-drawn characters acting inside a painted 3D world
  with smooth dark-brown ink outlines, glow, haze, depth blur, and dynamic camera zooms) from one
  scene.js file—either fast in a headless browser (under 30s) or path-traced in Blender (~1 hr).
  Includes progressive-disclosure references for rigging/IK, audio-first SFX, high-retention editing,
  and closed-loop visual QA. Use when the user asks for a cartoon Short, 2.5D/3D animation,
  "Yunus Alıcı" style Short, or Blender-vs-fast animation workflow.
compatibility: >-
  Requires Python 3, Node.js, FFmpeg/ffprobe, Chromium/Chrome, and optionally Blender 4.5+
  (missing tools auto-installed locally via setup.sh or setup.ps1).
metadata:
  author: "Yunus Alıcı (@yunusaliciai)"
  channel: "https://www.youtube.com/@yunusaliciai"
  style: "2.5D Hand-Drawn Cartoon (Painted 3D + Ink Outlines)"
  version: "2.0.0"
---

# Yunus Alıcı · Blender Shorts (2.5D Hand-Drawn Cartoon)

Write one deterministic `scene.js` file and render it two ways without opening any GUI:

- **Fast mode (default, headless browser):** under 30 seconds from start to finished MP4 for a 9-second Short.
- **Blender mode (path-traced lighting):** Blender lights every frame with real bounce light and soft contact shadows (~1 hour for 9 seconds; indoor rooms come out moodier/darker), preserving identical ink outlines, glow, haze, depth blur, and captions.

**Visual signature:** Smooth dark-brown ink outlines (`#2b211c`-range) on all geometry, flat painted colours, bloom glow, atmospheric haze, depth blur, expressive front-facing cartoon actors, and continuous micro-zoom cameras.

## Progressive-Disclosure Reference Map

Load supporting references only when needed for the active subtask:

- **[references/video-animation-architecture.md](references/video-animation-architecture.md)**: Deep engineering standards (rigging/IK & grasping, damped harmonic springs, spline cameras & ACES/lut3d, audio-first whisperX/beat-grid sync, Anti-Whoosh / Openverse / Freesound CC0-CC BY real SFX + `-14 LUFS` two-pass mastering, Murch Rule of Six & retention editing, closed-loop visual/audio QA).
- **[real-materials.md](real-materials.md)**: Alternative Blender kit (`short.py`) when the user explicitly requests **real-world PBR materials** (Poly Haven scanned walls, real grass, photo skies) or **16:9 widescreen** framing.
- **[docs/Claude-Code-Video-Animasyon-Mimarisi.docx](docs/Claude-Code-Video-Animasyon-Mimarisi.docx)**: Original Turkish technical whitepaper with all 28 architecture diagrams, IK/oscillator plots, and tables.

## 1. Pre-Production Gate (Grill-Me Frontier Protocol)

Do not invent answers to environment facts and do not write scene code before locking the creative brief.

1. **Probe facts silently first**: Inspect workspace files, FFmpeg, Node.js, Chrome/Chromium, and Blender availability yourself without asking the user.
2. **Ask only independent creative decisions in one concise message**, each with a clear default they can accept by replying "you pick":
   - **Story & Hook:** What happens in the first second, what goes wrong, and what is the payoff?
   - **Setting:** Where does it take place (sunny street, rainy night, cosy shop, desert island, interior room)?
   - **Duration:** `5s`, `10s` (recommended first), or `20s`?
   - **Render Engine:** Fast headless browser (recommended first, `<30s`), Blender path tracing (`~1h`), or both side-by-side?
   - **Audio:** Silent picture-only (to mix later) or synced to an existing voiceover / SFX + music bed?
3. **Lock the 3–4 line story summary** with user confirmation before touching `setup` or `scene.js`.

## 2. One-Time Tool Setup

Run the setup script from this skill's directory yourself; never ask the user to install dependencies manually:

- **macOS / Linux:** `sh <skill-dir>/setup.sh` (pass `--no-blender` if fast mode only)
- **Windows (PowerShell):** `powershell -ExecutionPolicy Bypass -File <skill-dir>\setup.ps1` (pass `-NoBlender` if fast mode only)

Setup checks existing `Blender`, `ffmpeg`, `Node.js`, and Chrome/Chromium installations first, downloading only missing binaries from official sources into `<skill-dir>/tools/` (~200 MB without Blender, ~600 MB with Blender / 1.5 GB unpacked — warn the user in one line if downloading Blender). It ends by printing `READY` and the Python executable path to invoke with `run.py` if `python3` is unavailable. Setup supports Windows (tested on RTX GPUs), macOS (Apple Silicon / Intel), and Linux.

## 3. Deterministic Build & Closed-Loop QA Workflow

1. **Shot List:** Plan a new framing every `1.3–2.0s` (4–6 shots per 10s Short). Open on a mid-action contradiction or pattern interrupt in the first `0–1.5s`; withhold the explanation until the payoff.
2. **Author `scene.js`:** Place in a dedicated project folder (use absolute paths with `run.py`). Inspect `cartoon/examples/milk-shop.js` and `cartoon/examples/night-baker.js` as golden references.
3. **Stills Inspection (Fast):**
   ```bash
   python3 <skill-dir>/run.py cartoon <project>/scene.js --stills 0.5,2.1,3.9
   ```
   Render mid-shot and mid-crossfade frames (`<project>/out/`). View them full-size to inspect silhouettes, face readability, hand-to-prop contact, and framing. Fix defects iteratively before rendering video.
4. **Fast Video + Contact Sheet Verification:**
   ```bash
   python3 <skill-dir>/run.py cartoon <project>/scene.js --video
   ffmpeg -y -i <project>/out/scene.mp4 -vf "fps=2,scale=480:-1,tile=5x4:padding=4:margin=8:color=white" -frames:v 1 <project>/out/contact_sheet.png
   ```
   Inspect `contact_sheet.png` (and extract 6–10 fps motion clips if needed) to verify camera zooms, walks, blinks, fades, and caption readability (`15–20 CPS`).
5. **Blender Light Pass (Only When Requested, After Fast Mode Is Approved):**
   - Show fast-mode stills/video and get confirmation before starting the long render.
   - Run 1–2 single-frame checks first (`15–35s` each):
     `python3 <skill-dir>/run.py cartoon <project>/scene.js --blender --stills 2.1`
     Compare against fast mode; fix burnt highlights, dark rooms, or coplanar box patches:
     - **Walls block sunlight:** Omit the wall behind the camera or light interiors with practical lamps.
     - **Coplanar boxes cause black Z-patches:** Offset intersecting thin members (e.g., window muntins) by a few millimetres.
   - Warn the user of wait time (~7–8 min/sec on Apple Silicon; similar/longer on mid-range GPUs depending on scene) and advise keeping the machine awake.
   - Render full video: `python3 <skill-dir>/run.py cartoon <project>/scene.js --blender --video` → produces `out/scene-blender.mp4` and `out/scene-side-by-side.mp4`. Interrupted runs resume cleanly from cached frames in `out/light/` (`250–350 MB/s`); offer to delete `out/light/` and `out/light-test/` once approved.

## 4. Golden `scene.js` Pattern & `cartoon/look.js` API

Every scene must be **100% deterministic from `t`/`k`**: never drive motion with wall-clock time, `requestAnimationFrame` delta, `Math.random()` inside frame callbacks, or unpaused CSS animations.

```js
import {makeLook} from '/cartoon/look.js';          // always this path

// Mood: background & haze colour, haze density, exposure, bloom [strength, radius, threshold]
const L = makeLook({bg: '#e9dcc4', fog: '#eadbc0', fogDensity: 0.012, exposure: 0.92, bloom: [0.28, 0.45, 0.95]});
const {THREE, scene, camera, tex, line, brush, paint, add, box, mix, smooth} = L;

// Set: flat-painted boxes & geometries with automatic smooth dark-brown ink outlines
const wall = paint({color: '#efe2c8'});
const floorTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#9fbca5'; g.fillRect(0, 0, w, h);
  for (let i = 0; i <= 8; i++) { line(g, i * w / 8, 0, i * w / 8, h, 4); line(g, 0, i * h / 8, w, i * h / 8, 4); }
}, [4, 6]);
add(new THREE.PlaneGeometry(10, 16), paint({map: floorTex}), [0, 0, -2], [-Math.PI / 2, 0, 0], false);
box(8, 3, 0.2, wall, [0, 1.5, -6.6]);
scene.add(new THREE.HemisphereLight('#fff3df', '#8a7a64', 1.0));
const sun = new THREE.DirectionalLight('#ffe7c2', 1.2); sun.position.set(2.5, 5, 4); sun.castShadow = true; scene.add(sun);

// Actors: define appearance once, animate poses per shot via L.act
const ann = L.person({seed: 4, hair: '#2b211c', top: '#ec7a2e', topShade: '#c55a1c', hat: false, apron: null,
                      buttons: false, zip: true, face: 'smirk', holding: 'none'}, [0, 0, 0]);

L.play({
  seconds: 4,
  captions: [[0.1, 0.9, 'Ever noticed'], [0.9, 2.0, 'this?'], [2.1, 4.0, 'Nobody does.']],
  shots: [
    {from: 0, to: 2, zoom: {punches: [[0, 0.22], [0.9, 0.15]]}, focusOn: () => ann.position.toArray(),
     camera(t, k) {                                                     // k runs 0 -> 1 through the shot
       camera.position.set(...mix([0.1, 1.2, 2.6], [0.1, 1.2, 2.4], smooth(k))); camera.lookAt(0, 1.05, 0);
       L.face(ann);                                                     // orient to camera once per shot
       L.act(ann, {lean: 3 + 5 * k, tilt: 6 * k, blink: t > 1.0 && t < 1.07});
     }},
    {from: 2, to: 4, zoom: {start: 1.5, punches: [[1.9, -0.45, 0.6]]}, focusOn: () => ann.position.toArray(),
     camera(t, k) {
       camera.position.set(1.4, 1.3, 2.2); camera.lookAt(0, 1.0, 0);
       L.face(ann);
       L.act(ann, {face: 'happy', wave: 30 + 14 * Math.sin(t * 17)});
     }},
  ],
  world(t) {},                                                          // ambient motion: dust, signs, water
});
```

### API Reference

- **`makeLook({...})`**: `bg`, `fog`, `fogDensity`, `exposure`, `bloom: [strength, radius, threshold]`, `blur` (depth blur `6–7`), `focus`, `fov` (`50`), `lineWidth` (`2.6`), `seed`. Returns `rnd()`, `shade(colour, k)`, `INK`, `setFocus(metres)`, `redraw(person, canvas => {...})`, and render layers `PEOPLE` / `AIR` (objects on `AIR` receive no ink outlines).
- **Set & Textures**: `add(geometry, material, [x, y, z], [rotX, rotY, rotZ], castShadow)`, `box(w, h, d, material, [x, y, z], roundness, [rot])`, `paint({color, map, roughness, metalness, emissive, emissiveIntensity})`, `tex(w, h, (g, w, h) => {...}, [repeatX, repeatY])`, `line(g, x1, y1, x2, y2, width, colour)`, `brush(g, w, h, colour, count, size, alpha)`.
  - Emissives (lamps/windows): `new THREE.MeshBasicMaterial({map or color, toneMapped: false})` with `m.color.multiplyScalar(1.2)`. Light screens: keep multiplier `0.85–1.0` to avoid blowing out white.
  - Weather & Wet Puddles: `L.rain({count, from, to, length, speed, colour, opacity})`, `L.wet(material, height, {puddles, size, shine, ripple})` (once per ground material), `L.dust(count, cornerA, cornerB, colour, size, opacity)` (animate inside `world(t)`).
- **Actors**: `L.person(looks, [x, groundY, z], height = 1.74, glow = 0.24)`.
  - `looks`: `seed`, `hair`, `top`, `topShade`, `apron`, `apronShade`, `flour`, `buttons`, `zip`, `tie`, `collar`, `hat`, `face` (`'smirk'`, `'happy'`, `'tired'`, `'shock'`, `'down'`, `'angry'`), `holding` (`'none'`, `'phone'` + `screen`, `'basket'`, `'pin'`).
  - Canvas scale is `1400 × 2100` (~`0.87 mm/unit`); head sits ~`1.27 m` high (size furniture to match). Use `glow ≈ 0.25` in daylight, `0.4` at night. Import `drawPerson` from `/cartoon/person.js` and `redraw()` for custom props.
  - Per-frame pose via `L.act(person, {...})`: `face`, `blink`, `lean` (deg), `tilt` (deg), `bob` (negative = up), `walk` (`t * 9.5` + `bob: -Math.abs(Math.sin(t * 9.5)) * 16`), `wave` (`30 + 14 * Math.sin(t * 17)` when right hand free), `reach: [x, y, z]`, `reachL: [x, y, z]`, `armL` (`-90` clears torso). Undefined properties preserve defaults.
  - First-person POV hands: `const me = L.hands();` → call `me.hold(leftPos, rightPos)` inside that shot's `camera()`. Always call `L.face(person)` once per shot.
- **Timeline & Helpers**: `L.play({seconds, fps, fade, shots, captions, world})`. Shots support `zoom: {start, creep = 0.18, punches: [[time, amount, over]]}` and `focusOn(t)`. `fade: 0` gives a hard cut; default `0.2s` cross-fade. Captions `[from, to, '1–3 words']` sit at 70% height (`15–20 CPS` max). Helpers: `mix(a, b, k)`, `smooth(k)`, `ease(k)`, `at(t, a, b)`.

## 5. Engineering & Retention Guardrails

- **No static stickers:** Actors move in every shot (`lean`, `tilt`, `walk`, `reach`, `wave`), changing expression behind a 2–3 frame `blink`.
- **Single readable beat per shot:** Ramp limbs/leans smoothly over `0.3–0.5s` (`smooth(at(t, ...))`) and hold; never snap poses in 1 frame or loop nervous micro-twitches.
- **Continuity & Eye Trace:** Keep subjects centered (zooms push inward); cut to distinctly different scales or angles every `1.3–2.0s` (use `fade: 0` hard cuts between similar framings to avoid ghost doubles). Move POV-occluded actors aside for that shot.
- **Camera & Lighting Safety:** Keep faces at `1–3 m`, passing vehicles at `5–8 m`, point lights away from faces (`< 2` intensity), and avoid high-speed pass-bys filling the frame (no motion blur). Paint borders on flat paper/tape planes instead of relying on dashed 3D edge outlines.
- **Audio-First & Anti-Whoosh Rule (When Adding Audio):** Sync cuts and captions to word timestamps (`words.json`) / `sync-map.json`; never generate raw synthetic sine beeps in code or spam generic whooshes on every cut. Prefer real CC0/CC BY recordings (`CREDITS.md`) ducked cleanly under voice and two-pass mastered to `-14 LUFS / -1 dBTP`. Read [references/video-animation-architecture.md](references/video-animation-architecture.md) for the complete audio/SFX pipeline.

## Limits

- Six preset expressions (`drawPerson`/`redraw` extends faces and held props).
- No native motion blur on fast pass-bys (slow movers or cut around them).
- `cartoon` renders silent MP4 video (`1080×1920`, `H.264`, `yuv420p`); add TTS/SFX/music in a follow-up mix pass aligned to your script timestamps.
