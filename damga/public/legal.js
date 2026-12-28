// Yasal metinler. TASLAKTIR: yayından önce OWNER doldurulmalı ve metinler bir hukukçuya okutulmalıdır.
export const OWNER = { name: '', address: '', email: '' };
const who = OWNER.name || '[işletenin adı ya da unvanı]';
const mail = OWNER.email || '[iletişim e-postası]';
const address = OWNER.address || '[açık adres]';
export const draft = !(OWNER.name && OWNER.address && OWNER.email);
export const UPDATED = '28 Aralık 2026';

/** tür: [başlık, bölümler ([başlık, paragraf ya da maddeler]), kısa özet] */
export const LEGAL = {
  kvkk: ['KVKK aydınlatma metni', [
    ['Veri sorumlusu', `Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu’nun 10. maddesi gereğince ${who} (${address}) tarafından hazırlanmıştır.`],
    ['Hangi verileri işliyoruz?', [
      'Hesap: kullanıcı adı, hesabına bağladığın e-posta, şifrenin geri çevrilemeyen özeti; istersen ad, profil fotoğrafı ve hakkında yazısı.',
      'Paylaşımlar: fotoğraf, açıklama, mekanın adı ve bulunduğu yer, çekim tarihi ve saati, birlikte gittiğin kişiler; mekanlara verdiğin puan ve ipuçları.',
      'Etkileşimler: takip, beğeni, yorum, kaydetme, gidilecekler listesi, takip istekleri, sessize alma, engelleme ve şikâyetler (yazdığın açıklamayla birlikte); arkadaşlarına gönderdiğin damgalar; bize bildirdiğin sorunlar, yer yanlışlıkları ve o an kullandığın tarayıcı ile ekran bilgisi; hesabına verilen uyarı ve askı kayıtları; yöneticilerin hesabın hakkında yaptığı işlemler.',
      'Konum: fotoğraf çekerken, yalnızca mekanı bulmak için. Koordinatların hesabınla birlikte kaydedilmez; paylaştığın mekanın adı kaydedilir. Yeri yanlış seçtiysen düzeltebilesin diye, o anda yakınında bulunan yerlerin adları (uzaklıkları olmadan) 24 saat saklanır, sonra silinir. “Yakınımda” özelliği konumunu yalnızca telefonunda kullanır.',
      'Teknik veriler: oturum çerezi, bildirimlere izin verirsen cihazının bildirim adresi, kötüye kullanımı önlemek için kısa süre bellekte tutulan IP adresi.',
    ]],
    ['Neden ve hangi sebebe dayanarak?', [
      'Hesabını açmak, paylaşımlarını göstermek ve uygulamayı çalıştırmak: sözleşmenin kurulması ve ifası (m. 5/2-c).',
      'Hesap güvenliği, kötüye kullanımın önlenmesi ve şikâyetlerin incelenmesi: meşru menfaat (m. 5/2-f).',
      'Yetkili makamların taleplerini karşılamak: hukuki yükümlülük (m. 5/2-ç).',
      'Kamera, konum ve bildirim: yalnızca cihazında izin verirsen. İzni cihaz ayarlarından her zaman geri alabilirsin.',
    ]],
    ['Kimlere aktarılır?', [
      'Paylaşımların ve profilin uygulamanın diğer üyelerine görünür. Hesabını gizlersen paylaşımlarını yalnızca onayladığın takipçiler ve o damgaya eklediğin kişiler görür; adın, profil fotoğrafın ve hakkında yazın herkese görünmeye devam eder.',
      'Yayınlanmasını ertelediğin damgayı, zamanı gelene kadar yalnızca sen görürsün. Saatini gizlersen diğer üyelere yalnızca tarih gösterilir.',
      'Kendi damganı “Paylaş” ile gönderirsen herkese açık bir bağlantı oluşur: bağlantıyı alan herkes, üye olmasa da o fotoğrafı, açıklamasını, mekanını, tarihini ve adını görür. Bağlantıyı damganın menüsünden kapatabilirsin.',
      'Mekan adını bulmak için yaklaşık 10 metreye yuvarlanan koordinat, kimliğin olmadan OpenStreetMap adres servisine (yurt dışı) gönderilir. Aynı noktayı yeniden sormamak için bu yuvarlanmış nokta ve gelen adres, kime ait olduğu yazılmadan en fazla 90 gün saklanır.',
      'E-posta doğrulama ve şifre yenileme için e-posta adresin e-posta hizmet sağlayıcımıza (yurt dışı) iletilir.',
      'Bildirimlere izin verdiysen içerik, şifrelenmiş olarak tarayıcının bildirim servisinden (Google, Apple, Mozilla ya da Microsoft; yurt dışı) geçer.',
      'Yöneticilerimiz, şikâyetleri incelemek ve kuralları uygulamak için profilini, üyelik bilgilerini, e-postanın gizlenmiş hâlini (a***@ornek.com), şikâyet edilen içerikleri ve bildirdiğin sorunları görebilir.',
      'Verilerin barındırma hizmeti aldığımız şirketin sunucularında saklanır. Verilerini satmayız, reklam için kullanmayız.',
    ]],
    ['Ne kadar saklanır?', 'Verilerin hesabın açık olduğu sürece saklanır. Ayarlar’dan hesabını sildiğinde profilin, fotoğrafların, yorumların ve beğenilerin silinir. Oturumlar 60 gün kullanılmazsa kapanır; şifre yenileme bağlantıları 1 saat, e-posta doğrulama bağlantıları 3 gün geçerlidir. Kurallara aykırılık nedeniyle kapatılan hesabın e-postasının geri çevrilemeyen özeti, yeniden hesap açılmasını önlemek için 1 yıl tutulur. Yöneticilerin yaptığı işlemlerin kaydı (kullanıcı adı, işlem ve nedeni) 1 yıl saklanır. Güvenlik yedeklerinde silinen veritabanı kayıtları en fazla 7, fotoğraflar en fazla 30 gün daha kalır. Kanunun saklamamızı zorunlu kıldığı kayıtlar bu sürelerin dışındadır.'],
    ['Çerezler ve telefonunda duranlar', 'Yalnızca oturumunu açık tutan zorunlu bir çerez kullanılır. Reklam ya da izleme çerezi yoktur. Tema seçimin, son aramaların, yarım kalan taslağın ve internet beklerken gönderilemeyen damgaların yalnızca kendi cihazında durur; çıkış yapınca taslak ve bekleyenler silinir.'],
    ['Hakların', `Kanun’un 11. maddesine göre verilerinin işlenip işlenmediğini öğrenme, bilgi isteme, aktarıldığı kişileri bilme, düzeltilmesini ya da silinmesini isteme, bu işlemlerin aktarılan kişilere bildirilmesini isteme, otomatik analiz sonucu aleyhine çıkan sonuca itiraz etme ve zararının giderilmesini isteme hakların vardır. Verilerinin bir kopyasını Ayarlar’dan indirebilirsin. Başvurunu ${mail} adresine gönderebilirsin; en geç 30 gün içinde yanıtlanır. Yanıtı yetersiz bulursan Kişisel Verileri Koruma Kurulu’na şikâyette bulunabilirsin.`],
  ], [
    'Konumun yalnızca çektiğin yeri bulmak için kullanılır, hesabınla birlikte kaydedilmez.',
    'Verilerin satılmaz, reklam için kullanılmaz.',
    'Hesabını sildiğinde fotoğrafların ve yorumların da silinir.',
  ]],
  kosullar: ['Kullanım koşulları', [
    ['Taraflar', `Damga, ${who} tarafından işletilir. Hesap açarak bu koşulları kabul edersin.`],
    ['Hesabın', ['Uygulamayı kullanmak için en az 13 yaşında olmalısın. 18 yaşından küçüksen velinin izni gerekir.', 'Paylaşım ve yorum yapmak için hesabına bir e-posta bağlaman gerekir. Bir e-posta yalnızca bir hesaba bağlanabilir.', 'Şifreni kimseyle paylaşma; hesabından yapılan işlemlerden sen sorumlusun.', 'Başkasının yerine geçen ya da yanıltıcı hesap açılamaz.']],
    ['Paylaştıkların', ['Fotoğrafların ve yazıların senindir. Bunları uygulamada göstermemiz, küçültmemiz ve saklamamız için bize ücretsiz ve sınırlı bir izin verirsin; içeriği sildiğinde bu izin biter.', 'Yalnızca kendi çektiğin fotoğrafları paylaş. Tanınabilir kişileri paylaşırken izinlerini al.', 'Fotoğraf çekmenin yasak olduğu yerlerde, özellikle askeri bölgelerde çekim yapma.']],
    ['Yasak olanlar', ['Taciz, tehdit, nefret söylemi, ayrımcılık', 'Çıplaklık, şiddet, yasa dışı içerik', 'Başkasının özel hayatını, ev adresini ya da kimlik bilgilerini yayınlamak', 'İstenmeyen reklam, sahte etkileşim, otomatik araçlarla kullanım']],
    ['Kurala uyulmazsa', 'Şikâyet edilen içerik incelenir. Üç ya da daha çok kişinin şikâyet ettiği içerik, inceleme bitene kadar gizlenebilir. Koşullara aykırı içerik kaldırılabilir; hesabın uyarılabilir, 1 ile 30 gün arasında askıya alınabilir ya da kapatılabilir. Karar sana uygulama içinden bildirilir; yanlış olduğunu düşünüyorsan bize yazabilirsin.'],
    ['Mekan bilgileri', 'Mekan adları ve tanıtımlar açık kaynaklardan (Wikidata, Vikipedi, OpenStreetMap) gelir ve hatalı olabilir. Gezerken kendi güvenliğini ve yerel kuralları gözet.'],
    ['Sorumluluk', 'Uygulama ücretsiz ve olduğu gibi sunulur; kesintisiz çalışacağı garanti edilmez. Bu madde, tüketici olarak kanundan doğan haklarını sınırlamaz.'],
    ['Hesabı kapatmak', 'Hesabını istediğin zaman Ayarlar’dan silebilirsin.'],
    ['Değişiklik ve uyuşmazlık', `Koşullar değişirse uygulamada duyurulur. Türk hukuku uygulanır. Sorularını ${mail} adresine yazabilirsin.`],
  ], [
    'Fotoğrafların senindir, istediğin zaman silebilirsin.',
    'Taciz, nefret ve başkasının özel hayatını paylaşmak yasaktır.',
    'Uygulamayı kullanmak için en az 13 yaşında olmalısın.',
  ]],
};
