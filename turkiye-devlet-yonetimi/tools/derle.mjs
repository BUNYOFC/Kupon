// İstemciyi derler: esbuild ile paketler, dosya adlarına özet ekler, önceden sıkıştırır.
import { build } from 'esbuild';
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const KOK = path.dirname(path.dirname(fileURLToPath(import.meta.url))), C = path.join(KOK, 'client'), D = path.join(C, 'dist');
if (process.argv.includes('--gerekirse') && fs.existsSync(path.join(D, 'index.html'))) process.exit(0);
fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true }); fs.cpSync(path.join(C, 'public'), D, { recursive: true });
const r = await build({ entryPoints: { oyun: path.join(C, 'src/ana.jsx'), stil: path.join(C, 'src/stil.css') }, bundle: true, minify: true, splitting: true, format: 'esm', target: ['es2021', 'safari15'], outdir: D, entryNames: '[name]-[hash]', chunkNames: '[name]-[hash]', assetNames: '[name]-[hash]', jsx: 'automatic', jsxImportSource: 'preact', loader: { '.woff2': 'file', '.woff': 'empty' }, metafile: true, logLevel: 'warning', legalComments: 'none' });
const ciktilar = Object.entries(r.metafile.outputs).map(([k, v]) => [path.basename(k), v]), bul = u => ciktilar.find(([k, v]) => v.entryPoint?.endsWith(u))[0];
const on = ciktilar.filter(([k]) => /barlow-latin-(400|600)-normal.*woff2$|barlow-latin-ext-(400|600)-normal.*woff2$/.test(k)).map(([k]) => `<link rel="preload" href="/${k}" as="font" type="font/woff2" crossorigin>`).join('');
fs.writeFileSync(path.join(D, 'index.html'), fs.readFileSync(path.join(C, 'index.html'), 'utf8').replace('%JS%', '/' + bul('ana.jsx')).replace('%CSS%', '/' + bul('stil.css')).replace('%ON%', on));
let t = 0; for (const f of fs.readdirSync(D)) { if (!/\.(js|css|html|json|svg|webmanifest)$/.test(f)) continue; const b = fs.readFileSync(path.join(D, f)), br = zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 10 } }); fs.writeFileSync(path.join(D, f + '.br'), br); fs.writeFileSync(path.join(D, f + '.gz'), zlib.gzipSync(b, { level: 9 })); t += br.length; }
console.log(`Derlendi: ${ciktilar.length} dosya, sıkıştırılmış toplam ${(t / 1024).toFixed(0)} KB`);
