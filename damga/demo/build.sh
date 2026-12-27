#!/bin/sh
# Deneme sürümünü verilen klasöre toplar: arayüz aynı, sunucunun yerinde demo/platform.js var.
set -eu
out=${1:?"kullanım: demo/build.sh <klasör>"}
cd "$(dirname "$0")"
mkdir -p "$out/img"
cp index.html platform.js seed.js ../landmarks.js ../stories.js ../routes.js ../public/provinces.js ../public/recap.js ../LICENSE-harita.txt ../public/app.js ../public/style.css "$out/"
cp img/*.jpg "$out/img/"
