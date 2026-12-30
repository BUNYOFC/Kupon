// Profil, sohbet, özel mesaj, arkadaşlık ve toplantılar.
import { AVATAR } from '../shared/sabitler.js';
import { kos, metin, tam, biri, yuv, yeniId, temizle, norm, Kova } from './yardim.js';
export default function (o) {
  const S = o.S, Y = o.Y;
  // Yeniden başlatmada herkes çevrimdışı başlar
  for (const x of S.hepsi('oyuncu')) if (x.cevrimici) { x.cevrimici = false; S.degisti('oyuncu', x.id); }
  for (const t of S.dizi('toplanti')) { t.icinde = []; S.degisti('toplanti', t.id); }
  o.eylem('profil.guncelle', { bekle: 1 }, (u, v) => {
    const x = o.oyuncu(u); if (v.avatar !== undefined) { const a = {}; for (const k in AVATAR) a[k] = tam(v.avatar?.[k], 0, AVATAR[k].length - 1, 'Görünüm'); x.avatar = a; }
    if (v.bio !== undefined) x.bio = temizle(metin(v.bio, 0, 200, 'Tanıtım'));
    if (v.il !== undefined && v.il !== x.il) { const p = tam(v.il, 1, 81, 'İl'); const s = o.genelSecim(); if (x.il) { kos(!s || s.asama === 'adaylik', 'Seçim sürecinde seçmen ili değiştirilemez.'); o.gunBekle('il:' + u, 60, 'Seçmen ilinizi yakın zamanda değiştirdiniz'); } x.il = p; }
    S.degisti('oyuncu', u);
  });
  o.eylem('profil.parola', {}, async (u, v) => { await o.kimlik.parolaDegis(u, v.eski ?? '', v.yeni); });
  o.eylem('oyuncu.getir', {}, (u, v) => { kos(Array.isArray(v.ids) && v.ids.length <= 100, 'İstek geçersiz.'); return v.ids.map(i => S.al('oyuncu', String(i))).filter(Boolean); });
  o.eylem('oyuncu.getirAra', {}, (u, v) => { const q = norm(metin(v.q, 0, 24, 'Arama')), r = []; for (const x of S.hepsi('oyuncu')) if (norm(x.ad).includes(q)) { r.push(x); if (r.length >= 200) break; } return r.sort((a, b) => b.cevrimici - a.cevrimici || b.itibar - a.itibar).slice(0, 40).map(x => x.id); });

  // ---- Sohbet ----
  const kova = new Map();
  const susturulmus = u => { const k = o.kimlik.kullanici(u); return k.susturma > Date.now() ? Math.ceil((k.susturma - Date.now()) / 60000) : 0; };
  const dmKanal = (a, b) => 'dm:' + [a, b].sort().join(':');
  o.kanalYetki = (u, k) => { const [t, a, b] = k.split(':'); return t === 'genel' || t === 'dm' && (a === u || b === u) && !!S.al('oyuncu', a) && !!S.al('oyuncu', b) || t === 'parti' && !!a && S.al('oyuncu', u)?.parti === a || t === 'kabine' && Y.kabineMi(S, u) || t === 'meclis' && Y.vekilMi(S, u) || t === 'toplanti' && !!S.al('toplanti', a)?.icinde.includes(u); };
  o.eylem('sohbet.gonder', {}, (u, v) => {
    const m = temizle(metin(v.metin, 1, 300, 'Mesaj')); let k = kova.get(u); if (!k) kova.set(u, k = new Kova(6, 0.7)); kos(k.al(), 'Çok hızlı yazıyorsunuz.'); const s = susturulmus(u); kos(!s, `Sohbetiniz ${s} dakika daha kapalı.`);
    if (v.kanal === 'yakin') { o.ag.yakinda(u, { t: 'balon', uid: u, metin: m }); return; }
    kos(typeof v.kanal === 'string' && v.kanal.length < 90 && o.kanalYetki(u, v.kanal), 'Bu kanala yazamazsınız.');
    const r = S.calistir('INSERT INTO mesaj(kanal,uid,metin,zaman) VALUES(?,?,?,?)', v.kanal, u, m, Date.now()), p = { t: 'mesaj', m: { id: Number(r.lastInsertRowid), kanal: v.kanal, uid: u, metin: m, zaman: Date.now() } };
    if (v.kanal === 'genel') o.ag.yayinla(p); else { const [t, a, b] = v.kanal.split(':'); const al = t === 'dm' ? [a, b] : t === 'toplanti' ? S.al('toplanti', a).icinde : S.dizi('oyuncu').filter(x => x.cevrimici && o.kanalYetki(x.id, v.kanal)).map(x => x.id); for (const x of new Set(al)) o.ag.kisiye(x, p); }
    if (v.kanal === 'genel' && Number(r.lastInsertRowid) % 200 === 0) S.calistir("DELETE FROM mesaj WHERE kanal='genel' AND id < (SELECT MAX(id)-3000 FROM mesaj)");
  });
  o.eylem('sohbet.gecmis', {}, (u, v) => { kos(typeof v.kanal === 'string' && o.kanalYetki(u, v.kanal), 'Bu kanalı göremezsiniz.'); const r = S.sor('SELECT id,kanal,uid,metin,zaman FROM mesaj WHERE kanal=? ORDER BY id DESC LIMIT 60', v.kanal).reverse(); if (v.kanal.startsWith('dm:') && r.length) S.calistir('INSERT INTO okundu(uid,kanal,son) VALUES(?,?,?) ON CONFLICT(uid,kanal) DO UPDATE SET son=excluded.son', u, v.kanal, r.at(-1).id); return r; });
  o.eylem('sohbet.dmler', {}, u => S.sor("SELECT m.kanal, MAX(m.id) son, COUNT(CASE WHEN m.id>COALESCE(k.son,0) AND m.uid<>?1 THEN 1 END) yeni FROM mesaj m LEFT JOIN okundu k ON k.kanal=m.kanal AND k.uid=?1 WHERE m.kanal LIKE 'dm:'||?1||':%' OR m.kanal LIKE 'dm:%:'||?1 GROUP BY m.kanal ORDER BY son DESC LIMIT 40", u).map(r => ({ ...r })));

  // ---- Arkadaşlık ----
  const ark = u => S.al('arkadas', u) || S.koy('arkadas', u, { liste: [], gelen: [], giden: [], engel: [] }), cik = (d, x) => d.filter(y => y !== x);
  o.eylem('arkadas.ekle', { bekle: 1 }, (u, v) => { const h = o.oyuncu(v.uid); kos(h.id !== u, 'Kendinizi ekleyemezsiniz.'); const a = ark(u), b = ark(h.id); kos(!a.liste.includes(h.id), 'Zaten arkadaşsınız.'); kos(!b.engel.includes(u), 'Bu oyuncuya istek gönderilemez.'); kos(a.liste.length < 200 && a.giden.length < 50, 'Sınıra ulaştınız.');
    if (a.gelen.includes(h.id)) { a.gelen = cik(a.gelen, h.id); b.giden = cik(b.giden, u); a.liste.push(h.id); b.liste.push(u); o.bildir(h.id, `${o.ad(u)} arkadaşlık isteğinizi kabul etti.`, 'arkadas'); } else { kos(!a.giden.includes(h.id), 'İstek zaten gönderildi.'); a.giden.push(h.id); b.gelen.push(u); o.bildir(h.id, `${o.ad(u)} size arkadaşlık isteği gönderdi.`, 'arkadas'); } S.degisti('arkadas', u); S.degisti('arkadas', h.id); });
  o.eylem('arkadas.sil', {}, (u, v) => { const h = o.oyuncu(v.uid), a = ark(u), b = ark(h.id); for (const k of ['liste', 'gelen', 'giden']) { a[k] = cik(a[k], h.id); b[k] = cik(b[k], u); } S.degisti('arkadas', u); S.degisti('arkadas', h.id); });

  // ---- Toplantılar ----
  const topBul = id => { const t = S.al('toplanti', id); kos(t, 'Toplantı sona ermiş.'); return t; };
  const girebilir = (u, t) => t.host === u || t.davetli.includes(u) || t.tur === 'kabine' && Y.kabineMi(S, u) || t.tur === 'parti' && S.al('oyuncu', u)?.parti === t.parti || t.tur === 'grup' && Y.vekilMi(S, u) && S.al('oyuncu', u)?.parti === t.parti || t.tur === 'acik';
  o.toplantiGirebilir = girebilir;
  o.eylem('toplanti.kur', { bekle: 10 }, (u, v) => {
    const tur = biri(v.tur, ['kabine', 'parti', 'grup', 'ozel', 'acik'], 'Tür'), b = temizle(metin(v.baslik, 4, 80, 'Başlık')); kos(![...S.hepsi('toplanti')].some(t => t.host === u), 'Zaten süren bir toplantınız var.'); const g = Y.makamGorevi(S, u), p = Y.partim(S, u); let alan = null;
    if (tur === 'kabine') { kos(Y.cbMi(S, u) || Y.cbYrdMi(S, u), 'Kabineyi Cumhurbaşkanı veya yardımcısı toplar.'); alan = 'kulliye'; } else if (tur === 'parti' || tur === 'grup') { kos(Y.partiYonetimi(S, u), 'Parti toplantısını parti yönetimi düzenler.'); alan = tur === 'grup' ? 'tbmm' : 'parti:' + p.id; } else { const [t, x] = (g || '').split(':'); alan = t === 'bak' ? 'bakanlik:' + x : t === 'vali' ? 'valilik:' + x : g === 'cb' ? 'kulliye' : p ? 'parti:' + p.id : 'basin'; }
    kos(Array.isArray(v.davetli || []) && (v.davetli || []).length <= 40, 'En fazla 40 davetli.'); const d = [...new Set(v.davetli || [])].filter(x => S.al('oyuncu', x) && x !== u);
    const t = S.koy('toplanti', yeniId(), { tur, baslik: b, host: u, parti: ['parti', 'grup'].includes(tur) ? p.id : null, alan, davetli: d, icinde: [u], gundem: [], karar: [], gun: yuv(o.gun) });
    for (const x of S.dizi('oyuncu')) if (x.cevrimici && x.id !== u && tur !== 'acik' && girebilir(x.id, t)) o.bildir(x.id, `${o.ad(u)} sizi toplantıya çağırıyor: ${b}`, 'toplanti'); if (tur === 'kabine') o.haber('cumhurbaskanligi', 'Kabine toplandı', b, { uid: u }); return t.id;
  });
  o.eylem('toplanti.katil', {}, (u, v) => { const t = topBul(v.id); kos(girebilir(u, t), 'Bu toplantıya davetli değilsiniz.'); for (const y of S.hepsi('toplanti')) if (y.id !== t.id && y.icinde.includes(u) && y.host !== u) { y.icinde = cik(y.icinde, u); S.degisti('toplanti', y.id); } if (!t.icinde.includes(u)) t.icinde.push(u); S.degisti('toplanti', t.id); return t.alan; });
  o.eylem('toplanti.ayril', {}, (u, v) => { const t = topBul(v.id); if (t.host === u) return toplantiBitir(t); t.icinde = cik(t.icinde, u); S.degisti('toplanti', t.id); });
  const host = (u, id) => { const t = topBul(id); kos(t.host === u, 'Bunu yalnızca toplantı başkanı yapabilir.'); return t; };
  o.eylem('toplanti.gundem', {}, (u, v) => { const t = host(u, v.id); kos(t.gundem.length < 12, 'Gündem dolu.'); t.gundem.push({ metin: temizle(metin(v.metin, 3, 160, 'Gündem maddesi')), oy: {}, durum: 'acik' }); S.degisti('toplanti', t.id); });
  o.eylem('toplanti.oy', {}, (u, v) => { const t = topBul(v.id); kos(t.icinde.includes(u), 'Toplantıda değilsiniz.'); const g = t.gundem[tam(v.i, 0, 11, 'Madde')]; kos(g?.durum === 'acik', 'Madde kapandı.'); g.oy[u] = biri(v.oy, ['kabul', 'ret'], 'Oy'); S.degisti('toplanti', t.id); });
  o.eylem('toplanti.karar', {}, (u, v) => { const t = host(u, v.id), g = t.gundem[tam(v.i, 0, 11, 'Madde')]; kos(g?.durum === 'acik', 'Madde kapandı.'); const y = Object.values(g.oy), k = y.filter(x => x === 'kabul').length; g.durum = k > y.length - k ? 'kabul' : 'ret'; S.degisti('toplanti', t.id); });
  const toplantiBitir = t => { const k = t.gundem.filter(g => g.durum === 'kabul').map(g => g.metin); if (t.tur === 'kabine') o.haber('cumhurbaskanligi', 'Kabine toplantısı sona erdi', k.length ? 'Kararlar: ' + k.join('; ') + '.' : 'Toplantı sonrasında karar açıklanmadı.', { uid: t.host }); else if (t.tur === 'parti' && k.length) o.haber('siyaset', `${S.al('parti', t.parti)?.kisa} parti toplantısından kararlar çıktı`, k.join('; ') + '.', { parti: t.parti }); for (const x of t.icinde) if (x !== t.host) o.bildir(x, `Toplantı sona erdi: ${t.baslik}`); S.sil('toplanti', t.id); S.calistir('DELETE FROM mesaj WHERE kanal=?', 'toplanti:' + t.id); };
  o.sosyalDongu = () => { for (const t of S.dizi('toplanti')) { const ic = t.icinde.filter(x => o.ag.cevrimiciMi(x)); if (!ic.includes(t.host) && (t.yok = (t.yok || 0) + 1) > 60) { toplantiBitir(t); continue; } if (ic.includes(t.host)) t.yok = 0; if (ic.length !== t.icinde.length && ic.includes(t.host)) { t.icinde = ic; S.degisti('toplanti', t.id); } } };
}
