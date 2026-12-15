#!/usr/bin/env python3
"""Sound for the Thodex teaser: real CC0 recordings (see sounds.json / CREDITS.md) placed on the picture's beats.

    python3 audio/mix.py            # fetches missing sounds into audio/raw/, writes out/scene-sound.mp4

No whoosh on cuts: each scene gets its own space (room tone, street, kitchen clock, empty office), the screen
taps and calendar tears sit on the frames they belong to, and the only hit is the impact on "11,196 YEARS",
after a short silence. Master: two-pass EBU R128 loudnorm to -14 LUFS / -1 dBTP, measured on the final MP4.
"""
import json, os, re, subprocess, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VIDEO = os.path.join(ROOT, "out", "scene.mp4")
OUT = os.path.join(ROOT, "out", "scene-sound.mp4")
SOUNDS = json.load(open(os.path.join(HERE, "sounds.json")))
RAW = os.path.join(HERE, "raw")

# (sound, offset into file s, place at s, length s, gain dB, fade in s, fade out s)
CUES = [
    ("music",  5.0,  0.0,  30.0, -14, 1.0, 1.5),
    ("room",  20.0,  0.0,   8.1,  28, 0.3, 0.4),     # bedroom at night
    ("tap",    0.85, 1.75,  0.3,  40, 0.0, 0.05),    # he opens the app
    ("tap",    2.10, 6.02,  0.3,  40, 0.0, 0.05),    # refresh
    ("street", 10.0, 8.0,   4.1, -10, 0.4, 0.3),     # the whole block outside
    ("kitchen", 15.0, 12.0, 4.1,   4, 0.3, 0.3),
    ("clock",   3.0, 12.0,  4.2,   6, 0.3, 0.3),     # her kitchen clock
    ("room",   60.0, 18.0,  2.1,  28, 0.2, 0.3),     # back in his room, later
    ("office", 30.0, 20.0,  4.7,   4, 0.4, 0.4),     # empty office, ends in a short silence
    ("impact",  0.0, 25.0,  5.0,  -2, 0.0, 1.5),     # 11,196 YEARS
]
# calendar pages: one tear per flip (scene.js: t0 = 16.15, a page every 0.23 s)
TEARS = [("tear2", 0.22, 6), ("tear3", 0.0, -4), ("tear1", 0.17, 0)]
for n in range(1, 8):
    src, off, gain = TEARS[n % 3]
    CUES.append((src, off, round(16.15 + n * 0.23, 3), 0.45, gain, 0.0, 0.1))

# music: dips to near silence before the impact, comes back a little lower after it
MUSIC_VOL = "if(lt(t,25), 1-0.95*clip((t-24.3)/0.5,0,1), 0.8)"


def fetch():
    os.makedirs(RAW, exist_ok=True)
    files = {}
    for name, s in SOUNDS.items():
        fn = os.path.join(RAW, name + os.path.splitext(s["url"])[1])
        if not os.path.exists(fn):
            req = urllib.request.Request(s["url"], headers={"User-Agent": "cartoon-short-sfx/1.0"})
            open(fn, "wb").write(urllib.request.urlopen(req, timeout=60).read())
        files[name] = fn
    return files


def run(cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True)


def main():
    files = fetch()
    names = sorted({c[0] for c in CUES})
    args = ["ffmpeg", "-y", "-hide_banner"]
    for n in names:
        args += ["-i", files[n]]
    parts, labels = [], []
    for i, (src, off, at, dur, gain, fi, fo) in enumerate(CUES):
        chain = (f"[{names.index(src)}:a]atrim={off}:{off + dur},asetpts=PTS-STARTPTS,"
                 f"aformat=sample_rates=48000:channel_layouts=stereo,volume={gain}dB")
        if fi: chain += f",afade=t=in:d={fi}"
        if fo: chain += f",afade=t=out:st={dur - fo}:d={fo}"
        chain += f",adelay={int(at * 1000)}:all=1"
        if src == "music": chain += f",volume='{MUSIC_VOL}':eval=frame"
        parts.append(chain + f"[c{i}]"); labels.append(f"[c{i}]")
    graph = ";".join(parts) + ";" + "".join(labels) + f"amix=inputs={len(labels)}:normalize=0,atrim=0:30[mix]"
    wav = os.path.join(ROOT, "out", "scene-mix.wav")
    run(args + ["-filter_complex", graph, "-map", "[mix]", "-ar", "48000", "-c:a", "pcm_s24le", wav])

    # two-pass loudnorm: measure, then apply with the measured values
    target = "I=-14:TP=-1.5:LRA=11"   # -1.5 so the AAC encode lands under -1 dBTP
    log = run(["ffmpeg", "-hide_banner", "-i", wav, "-af", f"loudnorm={target}:print_format=json", "-f", "null", "-"]).stderr
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", log, re.S).group(0))
    ln = (f"loudnorm={target}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    run(["ffmpeg", "-y", "-hide_banner", "-i", VIDEO, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-af", ln + ",aresample=48000", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT])

    # check on the final MP4, not the intermediate wav
    log = run(["ffmpeg", "-hide_banner", "-i", OUT, "-map", "0:a", "-af", "loudnorm=print_format=json", "-f", "null", "-"]).stderr
    f = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", log, re.S).group(0))
    print(f"=== {OUT}\n    integrated {f['input_i']} LUFS | true peak {f['input_tp']} dBTP | LRA {f['input_lra']} LU")


if __name__ == "__main__":
    sys.exit(main())
