// Yönetici paneli: moderasyon ve sunucu yönetimi. Her işlem günlüğe yazılır.
import crypto from 'node:crypto';
import { OLAYLAR } from './olaylar.js';
import { kos, metin, tam, anahtar, temizle, yuv, norm } from './yardim.js';
export default function (o) {
  const S = o.S, Y = o.Y, adm = { yetki: u => !!o.kimlik.kullanici(u)?.yonetici, neden: 'Bu işlem yalnızca yöneticiler içindir.' };
  const kod = () => process.env.YONETICI_KODU || (S.al('gizli', 'yonetici') || S.koy('gizli', 'yonetici', { kod: crypto.randomBytes(8).toString('hex') })).kod; o.yoneticiKodu = kod;
  const e = (ad, fn) => o.eylem('yonetici.' + ad, adm, fn);
  const dogrula = new Map();
  o.eylem('hesap.yoneticiOl', { bekle: 3 }, (u, v) => { const n = dogrula.get(u) || 0; kos(n < 8, 'Çok fazla deneme.'); const a = Buffer.from(String(v.kod).slice(0, 100)), b = Buffer.from(kod()); if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) { dogrula.set(u, n + 1); kos(false, 'Kod hatalı.'); } S.calistir('UPDATE kullanici SET yonetici=1 WHERE id=?', u); const x = o.oyuncu(u); x.yonetici = true; S.degisti('oyuncu', u); });
  e('durum', () => { const m = process.memoryUsage(); return { cevrimici: o.ag.sayi(), kayitli: S.tek('SELECT COUNT(*) n FROM kullanici').n, bellek: Math.round(m.rss / 1048576), calisma: Math.round(process.uptime()), gunMs: o.gunMs, duraklat: o.duraklat, olayHizi: o.olayHizi, alanlar: o.ag.alanOzeti?.() || {}, olaylar: Object.entries(OLAYLAR).map(([k, x]) => [k, x.ad]) }; });
  e('gunluk', () => S.sor('SELECT zaman,uid,eylem,veri FROM gunluk ORDER BY id DESC LIMIT 100').map(r => ({ ...r, ad: r.uid ? o.ad(r.uid) : '—' })));
  e('oyuncuAra', (u, v) => S.sor('SELECT id,ad,yonetici,yasak,susturma,kayit,son_giris FROM kullanici WHERE ad_norm LIKE ? ORDER BY son_giris DESC LIMIT 40', '%' + norm(metin(v.q ?? '', 0, 24)).replace(/[%_]/g, '') + '%').map(r => ({ ...r, cevrimici: o.ag.cevrimiciMi(r.id) })));
  const hedef = (u, id) => { const k = o.kimlik.kullanici(id); kos(k, 'Oyuncu bulunamadı.'); kos(k.id !== u && !k.yonetici, 'Bu hesap üzerinde işlem yapılamaz.'); return k; };
  e('at', (u, v) => { hedef(u, v.uid); o.ag.at(v.uid, 'Yönetici tarafından oyundan çıkarıldınız.'); });
  e('yasakla', (u, v) => { const k = hedef(u, v.uid), n = metin(v.neden, 3, 200, 'Neden'); S.calistir('UPDATE kullanici SET yasak=? WHERE id=?', n, k.id); o.kimlik.hepsiniKapat(k.id); o.ag.at(k.id, 'Hesabınız yasaklandı: ' + n); if (Y.vekilMi(S, k.id)) S.sil('vekil', k.id); o.gorevdenAyril(k.id, 'Hesap kapatıldı.'); if (o.oyuncu(k.id).parti) o.partidenCikar(k.id, 'Hesap kapatıldı.', true); });
  e('yasakKaldir', (u, v) => S.calistir('UPDATE kullanici SET yasak=NULL WHERE id=?', String(v.uid)).changes);
  e('sustur', (u, v) => { hedef(u, v.uid); const d = tam(v.dk, 0, 10080, 'Dakika'); S.calistir('UPDATE kullanici SET susturma=? WHERE id=?', Date.now() + d * 60000, v.uid); o.bildir(v.uid, d ? `Sohbetiniz ${d} dakika kapatıldı.` : 'Sohbetiniz açıldı.'); });
  e('parola', async (u, v) => { hedef(u, v.uid); await o.kimlik.parolaDegis(v.uid, null, v.yeni); o.kimlik.hepsiniKapat(v.uid); });
  e('duyuru', (u, v) => { o.ana.duyuru = temizle(metin(v.metin ?? '', 0, 300, 'Duyuru')); S.degisti('dunya', 'ana'); if (o.ana.duyuru) o.ag.yayinla({ t: 'bildirim', metin: 'Duyuru: ' + o.ana.duyuru }); });
  e('olay', (u, v) => { anahtar(v.tur, OLAYLAR, 'Olay türü'); return o.olayOlustur(v.tur, v.il ? tam(v.il, 1, 81, 'İl') : null).id; });
  e('secim', (u, v) => { if (v.is === 'ilerlet') o.secimHizlandir(); else { kos(!o.genelSecim(), 'Seçim zaten sürüyor.'); o.secimBaslat('Yönetici kararı'); } });
  e('makam', (u, v) => { kos(v.makam === 'cb' || v.makam === 'mb' || Y.makamGecerli(v.makam), 'Makam geçersiz.'); if (v.uid) { const h = o.oyuncu(v.uid), g = Y.makamGorevi(S, h.id); if (g) S.sil('makam', g); if (v.makam !== 'mb') o.vekilDusur(h.id, 'Yönetici ataması'); o.makamVer(v.makam, h.id, u); o.haber('sondakika', `${h.ad}, ${Y.makamAdi(v.makam)} olarak görevlendirildi`, 'Sunucu yönetimi tarafından.', { uid: h.id }); } else S.sil('makam', v.makam); });
  e('hiz', (u, v) => { if (v.gunSn !== undefined) o.gunMs = tam(v.gunSn, 5, 3600, 'Gün süresi') * 1000; if (v.olayHizi !== undefined) o.olayHizi = yuv(Math.max(0, Math.min(5, Number(v.olayHizi) || 0))); if (v.duraklat !== undefined) o.duraklat = !!v.duraklat; o.ana.gunMs = o.gunMs; o.ana.gun = o.gun; o.ana.duraklat = o.duraklat; S.degisti('dunya', 'ana'); });
}
