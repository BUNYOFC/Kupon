#!/bin/sh
# Deneme sürümünü verilen klasöre toplar: arayüz aynı, sunucunun yerinde demo/platform.js var.
set -eu
out=${1:?"kullanım: demo/build.sh <klasör>"}
cd "$(dirname "$0")"
mkdir -p "$out/img"
cp index.html platform.js seed.js ../landmarks.js ../known.js ../world.js ../wiki-stories.js ../world-stories.js ../stories.js ../routes.js ../public/provinces.js ../public/countries.js ../public/badges.js ../public/outbox.js ../public/map.js ../public/viewer.js ../public/story.js ../public/recap.js ../public/marks.js ../public/look.js ../public/legal.js ../public/atlas.js ../public/ink.png ../public/figtree-latin.woff2 ../public/figtree-latin-ext.woff2 ../LICENSE-figtree.txt ../LICENSE-harita.txt ../public/app.js ../public/style.css "$out/"
cp img/*.jpg "$out/img/"
