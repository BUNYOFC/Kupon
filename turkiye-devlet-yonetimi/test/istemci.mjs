// Testler için gerçek HTTP + WebSocket kullanan küçük oyuncu istemcisi
import WebSocket from 'ws';
import { sunucuBaslat } from '../server/index.js';
export const bekle = ms => new Promise(c => setTimeout(c, ms));
export const sunucu = (e = {}) => sunucuBaslat({ port: 0, veri: ':memory:', gunMs: 100, kayitSiniri: 5000, olayHizi: 0, bosDk: 0, ...e });
export class Istemci {
  constructor(port) { this.port = port; this.d = {}; this.mesajlar = []; this.bek = new Map(); this.no = 0; }
  async post(yol, v, baslik = {}) { const r = await fetch(`http://127.0.0.1:${this.port}/api/${yol}`, { method: 'POST', headers: { 'content-type': 'application/json', ...baslik }, body: JSON.stringify(v) }); return { kod: r.status, ...(await r.json()) }; }
  async kayit(ad, il = 34) { const r = await this.post('kayit', { ad, parola: 'gizli-parola-1', il }); if (!r.token) throw new Error(r.hata); this.token = r.token; this.ad = ad; await this.baglan(); return this; }
  uygula(k, s) { for (const t in k || {}) for (const o of k[t]) (this.d[t] ||= new Map()).set(o.id, o); for (const t in s || {}) for (const i of s[t]) this.d[t]?.delete(i); }
  baglan() {
    return new Promise((coz, red) => {
      this.ws = new WebSocket(`ws://127.0.0.1:${this.port}/ws`); this.ws.on('open', () => this.yolla({ t: 'giris', token: this.token })); this.ws.on('error', red);
      this.ws.on('message', d => { const m = JSON.parse(d); this.mesajlar.push(m); if (this.mesajlar.length > 3000) this.mesajlar.shift();
        if (m.t === 'hos') { this.uid = m.uid; this.n = m.n; this.d = {}; this.uygula(m.durum); this.uygula(m.ozel); this.ham = m; coz(this); } else if (m.t === 'red') red(new Error('red')); else if (m.t === 'p') this.uygula(m.k, m.s); else if (m.t === 'ozel') { for (const t in m.ozel) this.d[t] = new Map(m.ozel[t].map(o => [o.id, o])); } else if (m.t === 'alan') this.alan = m;
        else if (m.t === 'r') { this.bek.get(m.id)?.(m); this.bek.delete(m.id); } });
    });
  }
  yolla(m) { this.ws.send(JSON.stringify(m)); }
  ham_(ad, v = {}) { return new Promise(c => { const id = ++this.no; this.bek.set(id, c); this.yolla({ t: 'e', id, ad, v }); }); }
  async yap(ad, v) { const r = await this.ham_(ad, v); if (!r.ok) throw new Error(`${ad}: ${r.hata}`); await bekle(15); return r.v; }
  async hata(ad, v) { const r = await this.ham_(ad, v); if (r.ok) throw new Error(`${ad} başarılı oldu, reddedilmeliydi`); return r.hata; }
  git(id) { this.alan = null; this.yolla({ t: 'alan', id }); return this.kadar(() => this.alan); }
  async kadar(f, ms = 8000) { const s = Date.now(); for (;;) { const r = f(); if (r) return r; if (Date.now() - s > ms) throw new Error('Zaman aşımı: ' + f); await bekle(20); } }
  al(t, id) { return this.d[t]?.get(String(id)); } dizi(t) { return [...(this.d[t]?.values() || [])]; }
  kapat() { this.ws.close(); }
}
