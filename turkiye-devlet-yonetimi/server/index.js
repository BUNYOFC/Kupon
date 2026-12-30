// Giriş noktası: HTTP (statik dosyalar + kayıt/giriş) ve WebSocket sunucusu.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Depo } from './depo.js';
import { Kimlik } from './kimlik.js';
import { Oyun } from './oyun.js';
import { Ag } from './ag.js';
import { Hata } from './yardim.js';
import { VARSAYILAN_AVATAR, AVATAR } from '../shared/sabitler.js';

const KOK = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const BASLIK = {
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' ws: wss:; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
};

export function sunucuBaslat({ port = 3000, veri = path.join(KOK, 'data', 'oyun.db'), gunMs, vekil = false, kayitSiniri, olayHizi, bosDk, statik = path.join(KOK, 'client', 'dist') } = {}) {
  const depo = new Depo(veri), kimlik = new Kimlik(depo, { kayitSiniri }), oyun = new Oyun(depo, kimlik, { gunMs: gunMs || depo.al('dunya', 'ana')?.gunMs, olayHizi, bosDk });
  oyun.ana.gunMs = oyun.gunMs;
  // Vekil sunucu arkasında gerçek adres başlığın sonundadır; öndekiler istemci tarafından uydurulabilir
  const ipAl = req => vekil && req.headers['x-forwarded-for']?.split(',').at(-1).trim() || req.socket.remoteAddress || '?';
  const kokenUygun = req => { const k = req.headers.origin; if (!k) return true; try { return new URL(k).host === req.headers.host; } catch { return false; } };
  const onbellek = new Map();
  const dosya = (req, res) => {
    let y; try { y = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    if (y === '/') y = '/index.html'; const tam = path.join(statik, path.normalize(y)); if (!tam.startsWith(statik + path.sep) || y.includes('\0')) { res.writeHead(404).end(); return; }
    const kod = /\bbr\b/.test(req.headers['accept-encoding'] || '') ? '.br' : /\bgzip\b/.test(req.headers['accept-encoding'] || '') ? '.gz' : '';
    for (const u of kod ? [kod, ''] : ['']) { let v = onbellek.get(tam + u); if (!v) { try { v = fs.readFileSync(tam + u); } catch { continue; } onbellek.set(tam + u, v); }
      const h = { ...BASLIK, 'Content-Type': TUR[path.extname(tam)] || 'application/octet-stream', 'Cache-Control': /-[A-Z0-9]{8}\./.test(y) ? 'public, max-age=31536000, immutable' : 'no-cache', 'Content-Length': v.length, Vary: 'Accept-Encoding' }; if (u) h['Content-Encoding'] = u === '.br' ? 'br' : 'gzip'; res.writeHead(200, h).end(req.method === 'HEAD' ? undefined : v); return; }
    res.writeHead(404, BASLIK).end('Bulunamadı');
  };
  const govde = req => new Promise((coz, red) => { let d = ''; req.on('data', p => { d += p; if (d.length > 10000) { red(new Hata('İstek çok büyük.')); req.destroy(); } }); req.on('end', () => { try { const j = JSON.parse(d || '{}'); j && typeof j === 'object' ? coz(j) : red(new Hata('İstek geçersiz.')); } catch { red(new Hata('İstek geçersiz.')); } }); req.on('error', red); });
  const sunucu = http.createServer(async (req, res) => {
    const y = req.url.split('?')[0], json = (k, o) => res.writeHead(k, { ...BASLIK, 'Content-Type': TUR['.json'], 'Cache-Control': 'no-store' }).end(JSON.stringify(o));
    if (y === '/saglik') return json(200, { durum: 'iyi', cevrimici: ag.sayi() });
    if (!y.startsWith('/api/')) return ['GET', 'HEAD'].includes(req.method) ? dosya(req, res) : res.writeHead(405).end();
    if (req.method !== 'POST' || !kokenUygun(req) || !/^application\/json/.test(req.headers['content-type'] || '')) return json(400, { hata: 'İstek geçersiz.' });
    try {
      const v = await govde(req), ip = ipAl(req);
      if (y === '/api/kayit') {
        const il = Number(v.il); if (!Number.isInteger(il) || il < 1 || il > 81) throw new Hata('Seçmen ilinizi seçin.');
        const avatar = {}; for (const k in AVATAR) { const a = v.avatar?.[k]; avatar[k] = Number.isInteger(a) && a >= 0 && a < AVATAR[k].length ? a : VARSAYILAN_AVATAR[k]; }
        const k = await kimlik.kayit(v, ip, oyun.gun); depo.koy('oyuncu', k.id, { ad: k.ad, il, avatar, bio: '', parti: null, partiCikis: null, itibar: 0, cevrimici: false, yer: null, yonetici: false, katilim: Math.floor(oyun.gun) }); depo.yaz(); return json(200, { token: k.token });
      }
      if (y === '/api/giris') return json(200, { token: (await kimlik.giris(v, ip)).token });
      if (y === '/api/cikis') { kimlik.kapat(v.token); return json(200, {}); }
      json(404, { hata: 'Bulunamadı.' });
    } catch (e) { if (!(e instanceof Hata)) console.error(e); if (!res.headersSent) json(e instanceof Hata ? 400 : 500, { hata: e instanceof Hata ? e.message : 'Sunucu hatası.' }); }
  });
  const ag = new Ag(sunucu, oyun, { ipAl, kokenUygun });
  const dongu = setInterval(() => oyun.dongu(), Math.min(1000, Math.max(50, oyun.gunMs / 8)));
  return new Promise(coz => sunucu.listen(port, '0.0.0.0', () => coz({ port: sunucu.address().port, oyun, ag, depo, kimlik, kapat: () => new Promise(b => { clearInterval(dongu); clearInterval(kimlik.temizlik); ag.kapat(); sunucu.closeAllConnections?.(); sunucu.close(() => { oyun.kapat(); b(); }); }) })));
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const e = process.env, s = await sunucuBaslat({ port: Number(e.PORT) || 3000, veri: e.VERI_DOSYASI || undefined, gunMs: e.GUN_SURESI_SN ? Number(e.GUN_SURESI_SN) * 1000 : undefined, vekil: e.GUVENILIR_VEKIL === '1' });
  console.log(`TÜRKİYE — DEVLET YÖNETİMİ çalışıyor: http://localhost:${s.port}`); if (!e.YONETICI_KODU) console.log(`Yönetici kodu (Hesabım > Yönetici girişi): ${s.oyun.yoneticiKodu()}`);
  let kapaniyor = false; for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, async () => { if (kapaniyor) return; kapaniyor = true; setTimeout(() => process.exit(1), 5000).unref(); await s.kapat(); process.exit(0); });
  process.on('unhandledRejection', x => console.error('[yakalanmayan]', x));
}
