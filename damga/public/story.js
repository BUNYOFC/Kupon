// Damgayı telefon ekranını dolduran dikey bir görsele çevirir (1080 × 1920). Görsel yalnızca cihazda hazırlanır.
const [W, H] = [1080, 1920];
const CARD = { x: 80, y: 270, w: 920, h: 1150, r: 56 }; // üst ve alt boşluk: hikâye uygulamaları oralara kendi düğmelerini koyar
const FONT = 'Figtree, system-ui, sans-serif';

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Görsel hazırlanamadı.')); i.src = src; });
/** Resmi verilen kutuyu dolduracak biçimde ortadan kırparak çizer. */
function cover(c, img, x, y, w, h) {
  const k = Math.max(w / img.width, h / img.height); const [sw, sh] = [w / k, h / k];
  c.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}
/** Mühür bir SVG'dir; sayfanın biçimleri onunla gelmediği için gerekli olanlar içine yazılır. */
function sealOf(mark) {
  const s = mark.cloneNode(true); const [x, y, w, h] = s.getAttribute('viewBox').split(' ').map(Number);
  s.setAttribute('viewBox', `${x - 4} ${y - 4} ${w + 8} ${h + 8}`); s.setAttribute('width', 640); s.setAttribute('height', 640);
  const css = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  css.textContent = 'text{fill:#fff;font-family:ui-monospace,"SF Mono","Roboto Mono",Menlo,Consolas,monospace;font-weight:700}.line{fill:none;stroke:#fff;stroke-linecap:round;stroke-linejoin:round}svg>path:first-of-type{fill:rgba(0,0,0,.42)}';
  s.prepend(css);
  return load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(s))}`);
}
/** Yazıyı en çok iki satıra böler, sığana kadar küçültür. */
function fit(c, text, width, size) {
  for (let s = size; ; s -= 4) {
    c.font = `800 ${s}px ${FONT}`;
    const lines = [''];
    for (const word of text.split(' ')) { const next = `${lines.at(-1)} ${word}`.trim(); if (!lines.at(-1) || c.measureText(next).width <= width) lines[lines.length - 1] = next; else lines.push(word); }
    if ((lines.length <= 2 && lines.every((l) => c.measureText(l).width <= width)) || s <= 34) return { size: s, lines: lines.slice(0, 2) };
  }
}

/** @returns {Promise<HTMLCanvasElement>} */
export async function storyImage({ photo, mark, title, sub, who, site }) {
  const [img, seal] = await Promise.all([load(photo), sealOf(mark), document.fonts.load(`800 60px Figtree`, title), document.fonts.load('600 36px Figtree', title + sub)]);
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d'); c.imageSmoothingQuality = 'high';
  // Zemin: aynı fotoğrafın bulanık hâli. Safari'de bulanıklık süzgeci olmadığı için küçültüp büyüterek yapılır.
  let blur = img;
  for (const n of [270, 90, 30, 18, 60, 240]) { const t = document.createElement('canvas'); t.width = n; t.height = Math.round((n * H) / W); const tc = t.getContext('2d'); tc.imageSmoothingQuality = 'high'; cover(tc, blur, 0, 0, t.width, t.height); blur = t; }
  c.drawImage(blur, 0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.46)'; c.fillRect(0, 0, W, H);
  const { x, y, w, h, r } = CARD;
  const box = new Path2D(); box.moveTo(x + r, y); box.arcTo(x + w, y, x + w, y + h, r); box.arcTo(x + w, y + h, x, y + h, r); box.arcTo(x, y + h, x, y, r); box.arcTo(x, y, x + w, y, r); box.closePath();
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 60; c.shadowOffsetY = 20; c.fillStyle = '#222'; c.fill(box); c.restore();
  c.save(); c.clip(box); cover(c, img, x, y, w, h);
  const shade = c.createLinearGradient(0, y + h * 0.55, 0, y + h); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,.72)');
  c.fillStyle = shade; c.fillRect(x, y, w, h); c.restore();
  const s = 380; c.save(); c.translate(x + w - 40 - s / 2, y + h - 40 - s / 2); c.rotate((-9 * Math.PI) / 180); c.drawImage(seal, -s / 2, -s / 2, s, s); c.restore();
  c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
  const room = w - s - 120; const name = fit(c, title, room, 72); let base = y + h - 56;
  if (sub) { const small = fit(c, sub, room, 36); c.font = `600 ${small.size}px ${FONT}`; for (const l of [...small.lines].reverse()) { c.fillText(l, x + 52, base); base -= small.size * 1.2; } base -= 12; }
  c.font = `800 ${name.size}px ${FONT}`; for (const l of [...name.lines].reverse()) { c.fillText(l, x + 52, base); base -= name.size * 1.06; }
  const foot = y + h + 104;
  c.font = `650 40px ${FONT}`; c.fillText(`@${who}`, x + 12, foot);
  c.textAlign = 'right'; c.font = `900 76px ${FONT}`; if ('letterSpacing' in c) c.letterSpacing = '-4px'; c.fillText('damga', x + w - 12, foot + 6);
  if (site) { if ('letterSpacing' in c) c.letterSpacing = '0px'; c.font = `500 32px ${FONT}`; c.globalAlpha = 0.85; c.fillText(site, x + w - 12, foot + 58); }
  return canvas;
}
