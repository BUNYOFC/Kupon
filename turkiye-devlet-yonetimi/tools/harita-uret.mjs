// Harita verisini üretir (bir kez çalıştırılır; çıktılar depoda tutulur).
// Kaynaklar:
//  - İl sınırları: Natural Earth 10m admin-1 (kamu malı), react-turkey-map paketinden (MIT)
//  - Bölge, komşuluk, yüzölçümü, nüfus: turkey-map-react paketi (MIT)
//  - Gelir / işsizlik / deprem riski: oyun için YAKLAŞIK değerler
// Kullanım: node tools/harita-uret.mjs <react-turkey-map dizini> <turkey-map-react dizini>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const [a, b] = process.argv.slice(2);
const tmp = path.join(path.resolve(a), 'geo.mjs');
fs.copyFileSync(path.join(a, 'src/geoCities.js'), tmp);
const geo = (await import(pathToFileURL(tmp).href)).default;
const { cities } = createRequire(import.meta.url)(path.resolve(b, 'lib/data/index.js'));

// Kişi başına gelir (bin $, yaklaşık), plaka sırasıyla
const gelir = [12.5,7.5,9.5,4.4,9,18.5,14.5,12.5,12,12,14.5,6.5,5.5,13.5,10.5,15.5,13.5,10.5,9,13,6.5,12,8.5,10.5,8,15,10.5,8,8.5,6,7.2,10,12,21.5,16,6,10,11.5,14,9.5,23,11.5,11.5,8.5,13.5,9.5,5.5,14,5.5,10.5,9.5,8.5,10.5,13.5,10,6.5,9.5,9.5,17,8.5,11,9,4.8,12.5,4.7,8.5,11.5,9,8,12,11,6.5,6.5,11.5,7,7,14.5,12,8,8.5,12.5];
const issiz = { marmara: 8.4, ege: 8.6, akdeniz: 9.8, 'ic-anadolu': 8.6, karadeniz: 7.2, 'dogu-anadolu': 11, 'guneydogu-anadolu': 14 };
const risk3 = [2,4,9,10,11,12,14,16,17,20,23,24,31,34,35,41,43,45,46,48,49,54,59,64,77,81,80,12,13,62,65,60,5,18];
const risk1 = [6,42,51,68,70,33,73,47,63,61,53,57,8,75,50,40];
const kiyi = [1,7,8,9,10,14,16,17,22,28,31,33,34,35,37,39,41,48,52,53,54,55,57,59,61,67,74,77,81];
const bolgeAd = { marmara:'Marmara', ege:'Ege', akdeniz:'Akdeniz', 'ic-anadolu':'İç Anadolu', karadeniz:'Karadeniz', 'dogu-anadolu':'Doğu Anadolu', 'guneydogu-anadolu':'Güneydoğu Anadolu' };

const LON0 = 35.2, LAT0 = 39.05, OLC = 11, C = Math.cos(LAT0 * Math.PI / 180);
const proj = ([lo, la]) => [(lo - LON0) * C * OLC, -(la - LAT0) * OLC];
const alan = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0]*r[i][1]-r[i][0]*r[j][1]; return s/2; };
const merkez = r => { let x=0,y=0,s=0; for (let i=0,j=r.length-1;i<r.length;j=i++){const f=r[j][0]*r[i][1]-r[i][0]*r[j][1];x+=(r[j][0]+r[i][0])*f;y+=(r[j][1]+r[i][1])*f;s+=f;} return [x/(3*s),y/(3*s)]; };
const id2p = Object.fromEntries(cities.map(c => [c.id, c.plateNumber]));
const iller = [], harita = {};
for (const c of [...cities].sort((x, y) => x.plateNumber - y.plateNumber)) {
  const p = c.plateNumber, g = geo.find(g => +g.plate === p);
  const halkalar = g.paths.map(r => r.map(proj)).sort((x, y) => Math.abs(alan(y)) - Math.abs(alan(x)));
  harita[p] = halkalar.map(r => r.flatMap(([x, y]) => [Math.round(x * 100), Math.round(y * 100)]));
  const m = merkez(halkalar[0]);
  iller.push({ p, ad: c.name, bolge: bolgeAd[c.region], komsu: c.neighbors.map(n => id2p[n]).sort((x, y) => x - y), alan: c.areaKm2, nufus: c.population,
    x: +m[0].toFixed(2), z: +m[1].toFixed(2), kiyi: kiyi.includes(p) ? 1 : 0, gelir: gelir[p - 1],
    issiz: +(issiz[c.region] + (12 - Math.min(16, gelir[p - 1])) * 0.25 + ((p * 37) % 13 - 6) * 0.12).toFixed(1),
    risk: risk3.includes(p) ? 3 : risk1.includes(p) ? 1 : 2 });
}
// 600 milletvekili: her ile 1 + kalan nüfusa göre (en büyük artık yöntemi)
const top = iller.reduce((s, i) => s + i.nufus, 0);
let kalan = 519; const pay = iller.map(i => { const q = i.nufus / top * 519; i.vekil = 1 + Math.floor(q); kalan -= Math.floor(q); return [q % 1, i]; });
pay.sort((x, y) => y[0] - x[0]).slice(0, kalan).forEach(([, i]) => i.vekil++);
fs.writeFileSync('shared/iller.js', '// tools/harita-uret.mjs tarafından üretildi — elle düzenlemeyin.\nexport const ILLER = [\n' + iller.map(i => '  ' + JSON.stringify(i)).join(',\n') + '\n];\n');
fs.writeFileSync('client/public/harita.json', JSON.stringify(harita));
fs.unlinkSync(tmp);
console.log(iller.length, 'il', top, 'nüfus', iller.reduce((s, i) => s + i.vekil, 0), 'vekil', JSON.stringify(harita).length, 'bayt', Object.keys(harita).length);
