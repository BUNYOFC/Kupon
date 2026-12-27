// Fotoğrafı tam ekran gösterir: iki parmakla ya da çift dokunarak büyür, büyüyünce kaydırılır.
export function photoViewer(h, iconBtn, photos, start, alt) {
  let n = start; let [s, x, y] = [1, 0, 0]; let tap = 0; let moved = 0;
  const img = h('img', { alt, draggable: 'false' });
  const stage = h('div', { class: 'stage' }, img);
  const count = h('span', { class: 'grow center', role: 'status' });
  const paint = () => {
    s = Math.min(6, Math.max(1, s));
    const [mx, my] = [(stage.clientWidth * (s - 1)) / 2, (stage.clientHeight * (s - 1)) / 2];
    x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y));
    img.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  };
  const go = (to) => { if (!photos[to]) return; n = to; [s, x, y] = [1, 0, 0]; img.src = photos[n]; count.textContent = photos.length > 1 ? `${n + 1} / ${photos.length}` : ''; prev.disabled = !n; next.disabled = n === photos.length - 1; paint(); };
  const zoom = (f, cx = stage.clientWidth / 2, cy = stage.clientHeight / 2) => {
    const [px, py] = [cx - stage.clientWidth / 2, cy - stage.clientHeight / 2]; const old = s;
    s = Math.min(6, Math.max(1, s * f)); x = px - ((px - x) * s) / old; y = py - ((py - y) * s) / old; paint();
  };
  const pts = new Map(); const gap = () => { const [a, b] = [...pts.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const at = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener('pointerdown', (e) => { stage.setPointerCapture(e.pointerId); if (!pts.size) moved = 0; pts.set(e.pointerId, at(e)); });
  stage.addEventListener('pointermove', (e) => {
    const old = pts.get(e.pointerId); if (!old) return; const now = at(e);
    if (pts.size === 2) { const [d0] = gap(); pts.set(e.pointerId, now); const [d1, cx, cy] = gap(); zoom(d1 / (d0 || 1), cx, cy); moved = 999; return; }
    moved += now[0] - old[0]; pts.set(e.pointerId, now);
    if (s > 1) { x += now[0] - old[0]; y += now[1] - old[1]; paint(); }
  });
  const up = (e) => {
    if (!pts.delete(e.pointerId) || e.type !== 'pointerup' || pts.size) return;
    if (s === 1 && Math.abs(moved) > 60 && Math.abs(moved) < 900) { go(n + (moved < 0 ? 1 : -1)); return; }
    if (Math.abs(moved) > 8) return;
    if (Date.now() - tap < 320) { const [cx, cy] = at(e); if (s > 1) { [s, x, y] = [1, 0, 0]; paint(); } else zoom(2.5, cx, cy); tap = 0; } else tap = Date.now();
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.003), ...at(e)); }, { passive: false });
  const prev = iconBtn('back', 'Önceki fotoğraf', () => go(n - 1)); const next = iconBtn('next', 'Sonraki fotoğraf', () => go(n + 1));
  const d = h('dialog', { class: 'photo', 'aria-label': 'Fotoğraf', onclose: () => d.remove(), onkeydown: (e) => { if (e.key === 'ArrowLeft') go(n - 1); if (e.key === 'ArrowRight') go(n + 1); } },
    h('header', { class: 'row' }, iconBtn('close', 'Kapat', () => d.close()), count, iconBtn('minus', 'Küçült', () => zoom(1 / 1.6)), iconBtn('plus', 'Büyüt', () => zoom(1.6))), stage,
    photos.length > 1 && h('footer', { class: 'row' }, prev, h('span', { class: 'grow' }), next));
  document.body.append(d); d.showModal(); go(start);
}
