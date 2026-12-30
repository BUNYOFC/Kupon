// Diplomasi: ikili ilişkiler, görüşme, ziyaret, yardım, nota ve antlaşmalar (TBMM onayı gerekir, Anayasa m.90).
import { ULKELER, ULKE, ANTLASMALAR } from '../shared/sabitler.js';
import { kos, metin, sayi, anahtar, yuv, yeniId, rast, para, temizle, kis } from './yardim.js';
export default function (o) {
  const S = o.S, Y = o.Y, yt = { yetki: u => Y.disPolitika(S, u), neden: 'Dış politikayı Cumhurbaşkanı ve Dışişleri Bakanı yürütür.' };
  ULKELER.forEach(u => S.al('ulke', u.k) || S.koy('ulke', u.k, { iliski: u.iliski, ticaret: u.ticaret }));
  const al = k => { anahtar(k, ULKE, 'Ülke'); return S.al('ulke', k); }, deg = (x, d) => { x.iliski = yuv(kis(x.iliski + d, 1, 100), 1); S.degisti('ulke', x.id); };
  o.eylem('dis.gorusme', yt, (u, v) => { const x = al(v.k), n = temizle(metin(v.konu, 3, 120, 'Görüşme konusu')); o.gunBekle('gor:' + v.k, 6, 'Bu ülkeyle yakın zamanda görüşüldü'); const d = yuv(rast(1, 4), 1); deg(x, d); o.itibar(u, 1); o.haber('diplomasi', `${ULKE[v.k].ad} ile telefon görüşmesi`, `Gündem: ${n}. İlişki puanı ${x.iliski} oldu.`, { uid: u, ulke: v.k }); return d; });
  o.eylem('dis.ziyaret', yt, (u, v) => { const x = al(v.k); o.gunBekle('ziy:' + v.k, 40, 'Bu ülkeye yakın zamanda ziyaret yapıldı'); o.hazineHarca(0.2 * o.eko.fe); deg(x, yuv(rast(4, 8), 1)); o.itibar(u, 2); o.haber('diplomasi', `${ULKE[v.k].ad} ile resmî ziyaret gerçekleşti`, `Heyetler ticaret ve iş birliği başlıklarını görüştü. İlişki puanı ${x.iliski}.`, { uid: u, ulke: v.k }); });
  o.eylem('dis.yardim', yt, (u, v) => { const x = al(v.k), t = sayi(v.tutar, 0.5, 10, 'Tutar'); o.gunBekle('yar:' + v.k, 30, 'Bu ülkeye yakın zamanda yardım gönderildi'); o.hazineHarca(t); deg(x, yuv(3 + Math.sqrt(t) * 3, 1)); o.haber('diplomasi', `${ULKE[v.k].ad} için ${para(t)} insani yardım`, '', { uid: u, ulke: v.k }); });
  o.eylem('dis.nota', yt, (u, v) => { const x = al(v.k), n = temizle(metin(v.konu, 5, 200, 'Nota gerekçesi')); o.gunBekle('not:' + v.k, 15, 'Bu ülkeye yakın zamanda nota verildi'); deg(x, -10); for (const i of S.hepsi('il')) i.taban.memnuniyet += 0.4; o.haber('diplomasi', `${ULKE[v.k].ad} Büyükelçisine nota verildi`, n, { uid: u, ulke: v.k }); });
  o.eylem('dis.antlasma', yt, (u, v) => {
    const x = al(v.k); anahtar(v.tur, ANTLASMALAR, 'Antlaşma türü'); const t = ANTLASMALAR[v.tur]; kos(![...S.hepsi('antlasma')].some(a => a.ulke === v.k && a.tur === v.tur && a.durum !== 'bitti'), 'Bu ülkeyle aynı türde bir antlaşma zaten var.');
    kos(S.al('meclis', 'ana').donem > 0, 'Antlaşmaları onaylayacak Meclis henüz oluşmadı.'); o.gunBekle('ant:' + v.k, 10, 'Bu ülkeyle müzakereler yeni sonuçlandı'); const p = kis((x.iliski - t.esik) / 30 + 0.55, 0, 0.97);
    if (Math.random() > p) { deg(x, -1); o.haber('diplomasi', `${ULKE[v.k].ad} ile ${t.ad.toLocaleLowerCase('tr')} müzakeresi sonuçsuz kaldı`, `Karşı taraf ilişkilerin gelişmesini bekliyor (gereken yaklaşık puan ${t.esik}).`, { uid: u, ulke: v.k }); return 'red'; }
    const a = S.koy('antlasma', yeniId(), { ulke: v.k, tur: v.tur, ad: `${ULKE[v.k].ad} — ${t.ad}`, e: t.e, durum: 'mecliste', gun: yuv(o.gun), uid: u }); deg(x, 3); o.haber('diplomasi', `${ULKE[v.k].ad} ile ${t.ad.toLocaleLowerCase('tr')} imzalandı`, 'Yürürlüğe girmesi için TBMM onayı gerekiyor.', { uid: u, ulke: v.k });
    o.teklifEkle('antlasma', `${a.ad} onayının uygun bulunması`, 'İmzalanan antlaşmanın onaylanması Meclisin uygun bulmasına bağlıdır.', { id: a.id }, u, 'disisleri'); return 'imza';
  });
  o.eylem('dis.fesih', yt, (u, v) => { const a = S.al('antlasma', v.id); kos(a?.durum === 'yururlukte', 'Antlaşma yürürlükte değil.'); a.durum = 'bitti'; S.degisti('antlasma', a.id); deg(S.al('ulke', a.ulke), -12); o.haber('diplomasi', `${a.ad} feshedildi`, '', { uid: u, ulke: a.ulke }); });
  o.diplomasiGun = () => {
    if (o.sonGun % 5) return;
    for (const x of S.hepsi('ulke')) { const n = [...S.hepsi('antlasma')].filter(a => a.ulke === x.id && a.durum === 'yururlukte').length; x.iliski = yuv(x.iliski + (ULKE[x.id].iliski + n * 5 - x.iliski) * 0.02, 1); x.ticaret = yuv(ULKE[x.id].ticaret * (0.7 + x.iliski / ULKE[x.id].iliski * 0.3) * (1 + n * 0.05), 1); S.degisti('ulke', x.id); }
    for (const a of S.dizi('antlasma')) if (a.durum === 'mecliste' && ![...S.hepsi('teklif')].some(t => t.tur === 'antlasma' && t.veri.id === a.id && ['komisyon', 'gorusme', 'oylama'].includes(t.asama))) { a.durum = 'bitti'; S.degisti('antlasma', a.id); } else if (a.durum === 'bitti' && o.gun - a.gun > 200) S.sil('antlasma', a.id);
  };
}
