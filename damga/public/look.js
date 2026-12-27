// Sayfa çizilmeden önce çalışır: seçilen tema ve mürekkep rengi ilk andan itibaren görünür.
for (const [key, name] of [['gorunum', 'look'], ['murekkep', 'ink']]) {
  try { const v = localStorage.getItem(key); if (v) document.documentElement.dataset[name] = v; } catch { /* depolama kapalı */ }
}
