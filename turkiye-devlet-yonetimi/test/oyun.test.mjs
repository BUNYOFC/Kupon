import { test as _test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { Istemci, sunucu, bekle } from './istemci.mjs';
import { ILLER } from '../shared/iller.js';
import { BAKANLIKLAR } from '../shared/sabitler.js';
import { OLAYLAR } from '../server/olaylar.js';
// Her test kendi sunucusunu açar; bu yüzden birlikte koşabilirler
const test = (ad, f) => _test(ad, { timeout: 45000 }, f);
describe('Oyun', { concurrency: 4 }, () => {

const PARTI = { amblem: 'yildiz', renk: '#1f6bb0', renk2: '#b58a12', program: 'Refah, adalet ve bölgesel kalkınma programı.' };
const seciminSonu = (o, i) => i.kadar(() => !o.genelSecim(), 15000);
// Kurucu seçimi hızla tamamlar: a = başkan/aday, b = aynı partiden vekil, c = muhalefet partisi
async function dunya(e) {
  const s = await sunucu(e), P = s.port, o = s.oyun; const [a, b, c, d] = await Promise.all([['Ayla Deniz', 34], ['Bora Kaya', 6], ['Cem Ufuk', 35], ['Defne Su', 34]].map(([x, il]) => new Istemci(P).kayit(x, il)));
  const p1 = await a.yap('parti.kur', { ...PARTI, ad: 'Yarın Partisi', kisa: 'YRN' }), p2 = await c.yap('parti.kur', { ...PARTI, ad: 'Ufuk Hareketi', kisa: 'UFK', renk: '#1f7a4d', amblem: 'gunes' });
  await b.yap('parti.basvur', { id: p1 }); await a.kadar(() => a.dizi('partibasvuru').length); await a.yap('parti.basvuruYanit', { id: a.dizi('partibasvuru')[0].id, kabul: true });
  return { s, o, a, b, c, d, p1, p2, async sec() { await a.yap('secim.partiAdayi', { uid: a.uid }); await a.yap('secim.liste', { liste: [{ uid: b.uid, il: 6 }] }); await a.kadar(() => o.genelSecim()?.asama === 'oylama'); const id = o.genelSecim().id; for (const x of [a, b, d]) await x.yap('secim.oy', { id, cb: a.uid, parti: p1 }); await c.yap('secim.oy', { id, cb: a.uid, parti: p2 }); await seciminSonu(o, a); await bekle(250); }, son() { [a, b, c, d].forEach(x => x.kapat()); return s.kapat(); } };
}

test('Aşama 1 — kayıt, giriş, oturum ve güvenlik', async () => {
  const s = await sunucu(), i = new Istemci(s.port);
  assert.equal((await i.post('kayit', { ad: 'ab', parola: '12345678', il: 6 })).kod, 400); assert.match((await i.post('kayit', { ad: 'Yönetici', parola: '12345678', il: 6 })).hata, /kullanılamaz/); assert.match((await i.post('kayit', { ad: 'Ali Can', parola: '123', il: 6 })).hata, /8–100/); assert.match((await i.post('kayit', { ad: '<img src=x>', parola: '12345678', il: 6 })).hata, /harf/);
  await i.kayit('İpek Işık', 6); assert.match((await i.post('kayit', { ad: 'ipek ışık', parola: 'baska-parola', il: 6 })).hata, /alınmış/);
  assert.match((await i.post('giris', { ad: 'İpek Işık', parola: 'yanlış-parola' })).hata, /hatalı/); const g = await i.post('giris', { ad: 'İPEK IŞIK', parola: 'gizli-parola-1' }); assert.ok(g.token);
  assert.equal((await i.post('giris', { ad: 'x', parola: 'y' }, { origin: 'https://kotu.example' })).kod, 400);
  assert.equal(i.dizi('il').length, 81); const j = JSON.stringify(i.ham); assert.ok(!j.includes('yoneticiKodu') && !/"kod"/.test(j) && !j.includes('parola'), 'gizli veri sızmamalı');
  assert.ok((await fetch(`http://127.0.0.1:${s.port}/..%2f..%2fserver%2findex.js`)).status === 404);
  const k = new Istemci(s.port); k.token = 'uydurma'; await assert.rejects(k.baglan()); i.kapat(); await s.kapat();
});

test('Aşama 1 — ortak 3D dünyada gerçek zamanlı eşleme, hız denetimi ve kanallar', async () => {
  const s = await sunucu(), [a, b] = await Promise.all(['Ada Bir', 'Bilge İki'].map(x => new Istemci(s.port).kayit(x)));
  await a.git('ankara'); const g = await b.git('ankara'); assert.equal(g.kisiler.length, 2); assert.equal(g.oda, a.alan.oda);
  const ben = a.alan.kisiler.find(k => k.uid === a.uid); a.yolla({ t: 'k', x: ben.x + 2, z: ben.z, r: 1, h: 1 });
  await b.kadar(() => b.mesajlar.some(m => m.t === 'k' && m.l.some(l => l[0] === a.n && Math.abs(l[1] - ben.x - 2) < 0.02)));
  a.yolla({ t: 'k', x: 170, z: 170, r: 0, h: 2 }); await a.kadar(() => a.mesajlar.some(m => m.t === 'geri')); // ışınlanma engeli
  a.yolla({ t: 'duygu', d: 'selam' }); await b.kadar(() => b.mesajlar.some(m => m.t === 'duygu' && m.d === 'selam'));
  await a.yap('sohbet.gonder', { kanal: 'yakin', metin: 'Merhaba!' }); await b.kadar(() => b.mesajlar.some(m => m.t === 'balon' && m.metin === 'Merhaba!'));
  await bekle(450); await a.git('tbmm'); await b.kadar(() => b.mesajlar.some(m => m.t === 'cik' && m.n === a.n)); await b.kadar(() => b.al('oyuncu', a.uid).yer === 'tbmm');
  a.yolla({ t: 'alan', id: 'yok:1' }); await a.kadar(() => a.mesajlar.some(m => m.t === 'uyari')); await bekle(450); b.kapat(); await a.kadar(() => !a.al('oyuncu', b.uid).cevrimici); a.kapat(); await s.kapat();
});

test('Aşama 1 — durum yeniden başlatmada korunur', async () => {
  const dz = fs.mkdtempSync(path.join(os.tmpdir(), 'tdy-')), veri = path.join(dz, 'o.db'); let s = await sunucu({ veri }); const a = await new Istemci(s.port).kayit('Kalıcı Oyuncu'); const p = await a.yap('parti.kur', { ...PARTI, ad: 'Kalıcı Parti', kisa: 'KLC' }); await bekle(300); const gun = s.oyun.gun; a.kapat(); await s.kapat();
  s = await sunucu({ veri }); const b = new Istemci(s.port); b.token = (await b.post('giris', { ad: 'Kalıcı Oyuncu', parola: 'gizli-parola-1' })).token; await b.baglan(); assert.equal(b.al('parti', p).ad, 'Kalıcı Parti'); assert.equal(b.al('oyuncu', b.uid).parti, p); assert.ok(b.ham.gun >= gun - 0.01); b.kapat(); await s.kapat(); fs.rmSync(dz, { recursive: true });
});

test('Aşama 3-5 — seçim, atama, yetki, valilik, bakanlık', async () => {
  const w = await dunya(), { o, a, b, c, d, p1, p2 } = w;
  assert.match(await d.hata('makam.ata', { makam: 'bak:saglik', uid: d.uid }), /yetkiniz yok/); assert.match(await b.hata('secim.partiAdayi', { uid: b.uid }), /genel başkan/); assert.match(await b.hata('parti.kur', { ...PARTI, ad: 'İkinci Parti', kisa: 'IKN' }), /ayrılmalısınız/);
  assert.match(await d.hata('parti.kur', { ...PARTI, ad: 'Cumhuriyet Halk Partisi', kisa: 'CHP' }), /Gerçek siyasi/);
  await w.sec();
  assert.equal(d.al('makam', 'cb').uid, a.uid, 'tüm oyuncular Cumhurbaşkanını görmeli'); const son = d.dizi('secim')[0]; assert.equal(Object.keys(son.sonuc.cb.il).length, 81); assert.equal(Object.values(son.sonuc.mv.koltuk).reduce((x, y) => x + y), 600);
  assert.equal(d.al('vekil', b.uid).il, 6); assert.match(await a.hata('secim.oy', { id: son.id, cb: a.uid }), /kapalı/);
  // Bakan atama bütün oyunculara yansır
  await d.yap('makam.basvur', { makam: 'bak:saglik', metin: 'Sağlık yönetimi deneyimim var.' }); await a.kadar(() => a.dizi('basvuru').length); assert.equal(c.dizi('basvuru').length, 0, 'başvuru gizli kalmalı');
  await a.yap('makam.ata', { makam: 'bak:saglik', uid: d.uid }); await c.kadar(() => c.al('makam', 'bak:saglik')?.uid === d.uid); assert.ok(c.dizi('haber').some(h => h.baslik.includes('Sağlık Bakanı oldu')));
  // Bakan yalnızca kendi bakanlığını yönetir
  await d.yap('bakanlik.dagilim', { k: 'saglik', personel: 40, hizmet: 30, yatirim: 30 }); assert.match(await d.hata('bakanlik.dagilim', { k: 'egitim', personel: 40, hizmet: 30, yatirim: 30 }), /yetkiniz yok/); assert.match(await d.hata('bakanlik.dagilim', { k: 'saglik', personel: 40, hizmet: 30, yatirim: 40 }), /100/); assert.match(await d.hata('kararname.cikar', { k: 'dijital' }), /Cumhurbaşkanı/);
  const k0 = o.S.al('bakanlik', 'saglik').kasa; await d.yap('bakanlik.proje', { k: 'saglik', i: 1 }); assert.ok(o.S.al('bakanlik', 'saglik').kasa < k0); await d.yap('bakanlik.politika', { k: 'saglik', pol: 'hizmet', sec: 0 });
  // Vekil önce başvurmadan atanamaz; vali partisiz olur
  assert.match(await a.hata('makam.ata', { makam: 'vali:6', uid: b.uid }), /milletvekili/); await c.yap('makam.basvur', { makam: 'vali:35', metin: 'İzmir için çalışmak istiyorum.' }); await a.yap('makam.ata', { makam: 'vali:35', uid: c.uid }); assert.equal(a.al('oyuncu', c.uid).parti, null);
  o.S.al('il', 35).kasa = 50; await c.yap('il.proje', { il: 35, k: 'hastane' }); await c.yap('il.koordinasyon', { il: 35, k: 'afad' }); await c.yap('il.oncelik', { il: 35, k: 'saglik' }); assert.match(await c.hata('il.proje', { il: 34, k: 'okul' }), /yetkiniz yok/);
  const sg = o.S.al('il', 35).taban.saglik; await a.kadar(() => a.dizi('proje').some(p => p.sahip === 'il:35' && p.durum === 'bitti')); assert.ok(o.S.al('il', 35).taban.saglik > sg);
  await c.yap('rapor.gonder', { konu: 'İzmir durumu', metin: 'Hastane yatırımı tamamlanıyor.' }); await a.kadar(() => a.dizi('rapor').length); assert.equal(b.dizi('rapor').length, 0, 'rapor gizli kalmalı'); await a.yap('rapor.yanitla', { id: a.dizi('rapor')[0].id, metin: 'Teşekkürler, devam edin.' });
  // Vergi bandı ve kararname
  assert.match(await a.hata('ekonomi.vergi', { k: 'kdv', oran: 28 }), /TBMM/); await a.yap('ekonomi.vergi', { k: 'kdv', oran: 18 }); assert.equal(d.al('ekonomi', 'ana').vergi.kdv, 18); await a.yap('kararname.cikar', { k: 'dijital' }); await a.yap('ekonomi.hazineAktar', { hedef: 'bak:saglik', tutar: 5 }); await a.yap('ekonomi.asgari', { tutar: 32000 });
  // Dağınık girdi türleri sunucuyu bozmaz
  for (const v of [null, [], 'x', { k: '__proto__' }, { k: 'constructor' }, { il: '__proto__' }, { makam: {} }, { id: { a: 1 } }]) for (const ad of ['bakanlik.proje', 'il.proje', 'makam.ata', 'meclis.oy', 'dis.gorusme', 'sohbet.gecmis', 'toplanti.katil', 'parti.basvur']) { const r = await a.ham_(ad, v); assert.equal(r.ok, false, ad); assert.ok(!r.hata.includes('Beklenmeyen'), ad + JSON.stringify(v)); if (!(a.no % 20)) await bekle(4100); }
  await a.yap('makam.al', { makam: 'bak:saglik' }); await c.kadar(() => !c.al('makam', 'bak:saglik')); assert.ok(p2); await w.son();
});

test('Aşama 4 — kanun süreci: teklif, komisyon, oylama, iade, salt çoğunluk', async () => {
  const w = await dunya({ gunMs: 250 }), { o, a, b, c, d } = w; await w.sec(); const M = o.S.al('meclis', 'ana');
  assert.match(await d.hata('meclis.teklif', { tur: 'reform', k: 'saglik', gerekce: 'Gerekçe metni burada.' }), /milletvekilleri/);
  M.koltuk = { [w.p1]: 400, [w.p2]: 200 }; const id = await b.yap('meclis.teklif', { tur: 'reform', k: 'saglik', gerekce: 'Sağlık hizmetlerinin güçlendirilmesi amaçlanıyor.' });
  await b.yap('meclis.gorus', { id, metin: 'Bu teklif halkımız için önemli.', yon: 'lehte' }); assert.match(await d.hata('meclis.oy', { id, oy: 'kabul' }), /milletvekilleri/);
  await d.kadar(() => d.al('teklif', id)?.asama === 'oylama'); await b.yap('meclis.oy', { id, oy: 'kabul' }); await c.yap('meclis.grup', { id, karar: 'ret' }); await c.yap('meclis.oy', { id, oy: 'ret' }); assert.match(await b.hata('meclis.grup', { id, karar: 'ret' }), /genel başkanı/);
  await d.kadar(() => d.al('teklif', id).asama === 'onay'); const t = d.al('teklif', id); assert.equal(t.sayim.kabul, 400); assert.equal(t.sayim.ret, 200);
  await a.yap('meclis.onay', { id, karar: 'iade', gerekce: 'Mali etkisi yeniden değerlendirilmeli.' }); await d.kadar(() => d.al('teklif', id).asama === 'oylama'); await b.yap('meclis.oy', { id, oy: 'kabul' }); await d.kadar(() => d.al('teklif', id).asama === 'kabul'); assert.ok(d.dizi('kanun').some(k => k.k === 'saglik' && k.aktif)); await d.kadar(() => d.al('ekonomi', 'ana').mod.saglik >= 5);
  // Bütçe kanunu
  const od = Object.fromEntries(BAKANLIKLAR.map(x => [x.k, o.S.al('bakanlik', x.k).odenek])); od.egitim *= 1.2; const bid = await a.yap('meclis.teklif', { tur: 'butce', odenek: od, gerekce: 'Eğitime daha fazla kaynak ayrılıyor.' }); await d.kadar(() => d.al('teklif', bid)?.asama === 'oylama'); await a.yap('meclis.grup', { id: bid, karar: 'kabul' }); await d.kadar(() => d.al('teklif', bid).asama === 'onay'); await a.yap('meclis.onay', { id: bid, karar: 'onay' }); assert.ok(Math.abs(o.S.al('bakanlik', 'egitim').odenek - od.egitim) < 0.2);
  // Muhalefetsiz ret: yeter sayı yoksa düşer
  M.koltuk = { [w.p1]: 150, [w.p2]: 450 }; const id2 = await b.yap('meclis.teklif', { tur: 'vergi', k: 'kdv', oran: 10, gerekce: 'Vergi yükünün azaltılması için.' }); await d.kadar(() => d.al('teklif', id2)?.asama === 'ret'); assert.match(d.al('teklif', id2).sonuc, /yeter sayısı/);
  await b.yap('meclis.onerge', { bakan: 'enerji', konu: 'Kesintiler', metin: 'Elektrik kesintileri neden arttı?' }); await a.yap('meclis.onergeYanit', { id: a.dizi('onerge')[0].id, metin: 'Şebeke yatırımları sürüyor.' }); await b.yap('meclis.komisyon', { k: 'plan' });
  const mb = await b.yap('secim.kucukBaslat', { tur: 'mb' }); await b.yap('secim.kucukAday', { id: mb }); await b.kadar(() => b.al('secim', mb).asama === 'oylama'); await b.yap('secim.oy', { id: mb, aday: b.uid }); await d.kadar(() => d.al('makam', 'mb')?.uid === b.uid); await w.son();
});

test('Aşama 5 — parti kuralları, miting, ikinci tur, parti içi seçim', async () => {
  const s = await sunucu({ gunMs: 300 }), o = s.oyun, [a, b, c, d] = await Promise.all(['Aday A', 'Aday B', 'Aday C', 'Seçmen D'].map((x, i) => new Istemci(s.port).kayit(x, i + 1)));
  const p = await a.yap('parti.kur', { ...PARTI, ad: 'Birinci Parti', kisa: 'BRN' }); await a.yap('parti.duzenle', { giris: 'acik' }); await d.yap('parti.basvur', { id: p }); await d.yap('parti.ayril'); o.bekleme.clear(); assert.match(await d.hata('parti.basvur', { id: p }), /gün daha beklemelisiniz/);
  o.S.al('oyuncu', d.uid).partiCikis = -100; o.bekleme.clear(); await d.yap('parti.basvur', { id: p }); await a.yap('parti.yardimci', { uid: d.uid });
  await a.yap('secim.partiAdayi', { uid: a.uid }); await b.yap('secim.aday'); await c.yap('secim.aday'); await a.yap('secim.vaat', { k: 'enflasyon' });
  await d.git('il:34'); const alan = await a.yap('parti.miting', { il: 34, baslik: 'İstanbul buluşması' }); assert.equal(alan, 'il:34'); await d.kadar(() => [...o.S.hepsi('miting')][0]?.katilan.length === 2); const ds = o.S.al('parti', p).destek[33]; await d.kadar(() => !d.dizi('miting').length); assert.ok(o.S.al('parti', p).destek[33] > ds);
  await a.kadar(() => o.genelSecim().asama === 'oylama'); const id = o.genelSecim().id; for (const [x, h] of [[a, a], [b, b], [c, c]]) await x.yap('secim.oy', { id, cb: h.uid, parti: p }); assert.match(await a.hata('secim.oy', { id, cb: a.uid, parti: p }), /zaten kullandınız/);
  assert.ok(!JSON.stringify(d.mesajlar.filter(m => m.t !== 'r')).includes('"cb":"' + b.uid), 'oy gizli kalmalı');
  await a.kadar(() => o.genelSecim()?.asama === 'ikinci', 10000); const iki = o.genelSecim().ikinciTur; await d.yap('secim.oy', { id, cb: iki[0] }); await seciminSonu(o, a); await bekle(300); assert.ok(iki.includes(d.al('makam', 'cb').uid)); assert.ok(d.al('secim', id).sonuc.cb2);
  const k = await a.yap('secim.kucukBaslat', { tur: 'parti' }); await d.yap('secim.kucukAday', { id: k, soz: 'Yenilik' }); await d.kadar(() => d.al('secim', k).asama === 'oylama'); await d.yap('secim.oy', { id: k, aday: d.uid }); assert.match(await b.hata('secim.oy', { id: k, aday: d.uid }), /oy hakkınız/); await d.kadar(() => d.al('parti', p).baskan === d.uid); [a, b, c, d].forEach(x => x.kapat()); await s.kapat();
});

test('Aşama 7 — olaylar: üretim, müdahale, büyüme', async () => {
  const w = await dunya({ gunMs: 150 }), { o, a, b, c, d } = w; await w.sec();
  for (const t in OLAYLAR) { const v = o.olayOlustur(t); assert.ok(v.neden && v.secenek.length === 3 && v.maliyet > 0 && v.bitis > o.gun, t); o.S.sil('olay', v.id); }
  await a.yap('makam.ata', { makam: 'bak:icisleri', uid: d.uid }); const v = o.olayOlustur('sel', 53); await d.kadar(() => d.al('olay', v.id)); assert.match(await b.hata('olay.mudahale', { id: v.id, sec: 0 }), /sorumlu bakan/); await b.yap('olay.gonullu', { id: v.id }); o.basariOrani = () => 1; const k = o.S.al('bakanlik', 'icisleri').kasa = 80; await d.yap('olay.mudahale', { id: v.id, sec: 0 }); assert.ok(o.S.al('bakanlik', 'icisleri').kasa < k); await c.kadar(() => c.al('olay', v.id).durum === 'cozuldu');
  const v2 = o.olayOlustur('elektrik', 34); await c.kadar(() => c.al('olay', v2.id)?.seviye === 2); await c.kadar(() => c.al('olay', v2.id)?.durum === 'basarisiz', 12000); await w.son();
});

test('Aşama 8 — diplomasi, sohbet, arkadaşlık, toplantı, yönetici', async () => {
  const w = await dunya({ gunMs: 150 }), { o, a, b, c, d } = w; await w.sec();
  assert.match(await d.hata('dis.gorusme', { k: 'DE', konu: 'Ticaret' }), /Dışişleri/); await a.yap('dis.gorusme', { k: 'AZ', konu: 'Enerji hatları' }); let r; for (let i = 0; i < 12 && r !== 'imza'; i++) { o.S.tablo('bekle').clear(); r = await a.yap('dis.antlasma', { k: 'AZ', tur: 'enerji' }); } assert.equal(r, 'imza'); const t = a.dizi('teklif').find(t => t.tur === 'antlasma'); o.S.al('meclis', 'ana').koltuk = { [w.p1]: 600 }; await a.yap('meclis.grup', { id: t.id, karar: 'kabul' }); await d.kadar(() => d.dizi('antlasma').some(x => x.durum === 'yururlukte'));
  await a.yap('sohbet.gonder', { kanal: 'genel', metin: 'Herkese <b>selam</b>' }); await d.kadar(() => d.mesajlar.some(m => m.t === 'mesaj' && m.m.metin.includes('selam'))); const dm = 'dm:' + [a.uid, d.uid].sort().join(':'); await a.yap('sohbet.gonder', { kanal: dm, metin: 'Özel not' }); assert.equal((await d.yap('sohbet.dmler'))[0].yeni, 1); assert.equal((await d.yap('sohbet.gecmis', { kanal: dm })).length, 1); assert.equal((await d.yap('sohbet.dmler'))[0].yeni, 0); assert.match(await c.hata('sohbet.gecmis', { kanal: dm }), /göremezsiniz/); assert.match(await d.hata('sohbet.gonder', { kanal: 'kabine', metin: 'x' }), /yazamazsınız/); assert.ok(!c.mesajlar.some(m => m.m?.metin === 'Özel not'));
  await a.yap('arkadas.ekle', { uid: d.uid }); await d.kadar(() => d.al('arkadas', d.uid)?.gelen.length); await d.yap('arkadas.ekle', { uid: a.uid }); assert.deepEqual(d.al('arkadas', d.uid).liste, [a.uid]);
  await a.yap('makam.ata', { makam: 'bak:tarim', uid: d.uid }); const m = await a.yap('toplanti.kur', { tur: 'kabine', baslik: 'Haftalık kabine' }); await d.kadar(() => d.al('toplanti', m)); assert.ok(!c.al('toplanti', m)); assert.match(await c.hata('toplanti.katil', { id: m }), /davetli/); assert.equal(await d.yap('toplanti.katil', { id: m }), 'kulliye'); await a.yap('toplanti.gundem', { id: m, metin: 'Sulama yatırımları artırılsın' }); await d.yap('toplanti.oy', { id: m, i: 0, oy: 'kabul' }); await a.yap('toplanti.karar', { id: m, i: 0 }); await a.yap('toplanti.ayril', { id: m }); await c.kadar(() => c.dizi('haber').some(h => h.metin.includes('Sulama yatırımları')));
  await d.git('kulliye'); d.yolla({ t: 'otur', i: 22 }); d.yolla({ t: 'k', x: 0, z: 10, r: 0, h: 1 }); assert.match(await d.hata('yonetici.durum'), /yöneticiler/); assert.match(await d.hata('hesap.yoneticiOl', { kod: 'x' }), /hatalı/); await bekle(3100); await d.yap('hesap.yoneticiOl', { kod: o.yoneticiKodu() }); assert.equal((await d.yap('yonetici.durum')).cevrimici, 4); await d.yap('yonetici.sustur', { uid: c.uid, dk: 5 }); assert.match(await c.hata('sohbet.gonder', { kanal: 'genel', metin: 'x' }), /kapalı/); await d.yap('yonetici.yasakla', { uid: c.uid, neden: 'Test yasağı' }); await a.kadar(() => !a.al('oyuncu', c.uid).cevrimici); assert.match((await c.post('giris', { ad: 'Cem Ufuk', parola: 'gizli-parola-1' })).hata, /yasak/); await w.son();
});

test('Veri bütünlüğü — 81 il, 600 vekil, 17 bakanlık', () => { assert.equal(ILLER.length, 81); assert.equal(ILLER.reduce((t, i) => t + i.vekil, 0), 600); assert.equal(BAKANLIKLAR.length, 17); for (const i of ILLER) for (const k of i.komsu) assert.ok(ILLER[k - 1].komsu.includes(i.p), `${i.ad}-${k}`); });
});
