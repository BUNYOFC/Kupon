// Deneme sürümünün örnek hesapları ve paylaşımları. Kişiler uydurmadır, fotoğraflar Unsplash'tendir.
const DAY = 864e5;
export function seed(landmarks) {
  const now = Date.now();
  const midnight = Math.floor((now + 3 * 36e5) / DAY) * DAY - 3 * 36e5; // İstanbul gece yarısı
  const at = (days, hour, minute) => midnight - days * DAY + (hour * 60 + minute) * 6e4;
  const user = (name, bio, avatar, days) => ({ name, bio, avatar: avatar && `img/${avatar}.jpg`, createdAt: now - days * DAY, sample: true, email: `${name.toLowerCase().replace(/[^a-z]/g, '')}@ornek.test` });
  const places = Object.fromEntries(landmarks.map((l, i) => [l.key, { id: i + 1, name: l.name, district: l.district, city: l.city, kind: 'landmark' }]));
  places.istiklal = { id: 91, name: 'İstiklal Caddesi', district: 'Beyoğlu', city: 'İstanbul', kind: 'osm' };
  places.vapur = { id: 92, name: 'Karaköy İskelesi', district: 'Beyoğlu', city: 'İstanbul', kind: 'osm' };
  const post = (id, u, place, photo, takenAt, likes, note, people = []) => ({ id, people, user: u, place: places[place] ? place : `landmark:${place}`, photo: `img/${photo}.jpg`, note, takenAt, tz: 'Europe/Istanbul', likes, credit: 'Unsplash' });
  const comment = (id, p, u, createdAt, body, likes = 0, parentId = null) => ({ id, post: p, user: u, createdAt, body, likes, parentId });
  return {
    me: null, next: 1000, seen: 0, blocks: [], muted: [], quiet: [], requests: [], asked: [], log: [], reports: [[1, 'post', 107, 'uygunsuz', 1], [2, 'comment', 5, 'diger', 2], [3, 'user', 'can.deniz', 'spam', 1]].map(([id, kind, target, reason, count]) => ({ id, kind, target, reasons: [reason], count, createdAt: now - id * 5 * 36e5 })), wishes: ['landmark:anitkabir', 'landmark:efes'], notes: [], places,
    users: {
      damga: { ...user('Damga', 'Damga’nın resmi hesabı', null, 240), official: true, admin: true, email: 'resmi@ornek.test' },
      elif_geziyor: user('Elif Aydın', 'Hafta sonları yoldayım. Sıradaki durak: Mardin', 'av-elif', 210),
      mert34: user('Mert Koç', 'İstanbul’u yürüyerek geziyorum', 'av-mert', 160),
      zeynepyolda: user('Zeynep Şahin', 'Vapur, simit, fotoğraf', 'av-zeynep', 95),
      'can.deniz': user('Can Deniz', '81 ilde 81 damga', null, 40),
      derya_gizli: { ...user('Derya', 'Örnek gizli hesap. Takip isteği gönder, birkaç saniyede onaylar.', null, 25), private: true },
    },
    follows: [['mert34', 'elif_geziyor'], ['zeynepyolda', 'elif_geziyor'], ['can.deniz', 'elif_geziyor'], ['elif_geziyor', 'mert34'], ['zeynepyolda', 'mert34'], ['mert34', 'zeynepyolda'], ['elif_geziyor', 'can.deniz']],
    posts: [
      post(109, 'elif_geziyor', 'kiz-kulesi', 'kiz-kulesi', at(1, 17, 58), 48, 'Salacak’ta hava kararmadan yetiştim. Çay da vardı, manzara da.', ['zeynepyolda', 'mert34']),
      post(108, 'mert34', 'istiklal', 'istiklal', at(1, 14, 22), 31, 'Tünel’den Taksim’e bir tur daha. @zeynepyolda bekletme!'),
      post(100, 'derya_gizli', 'vapur', 'vapur', at(2, 11, 8), 5, 'Yalnızca takipçilerim görüyor.'),
      post(107, 'can.deniz', 'goreme', 'goreme-balon', at(3, 7, 41), 76, 'Alarm 05.00’te çaldı, değdi.', ['elif_geziyor']),
      post(106, 'zeynepyolda', 'vapur', 'vapur', at(4, 16, 5), 27, 'Martılara simit borcum var.'),
      post(105, 'elif_geziyor', 'suleymaniye-camii', 'suleymaniye', at(6, 17, 34), 39, 'Galata Köprüsü’nden, gökyüzü pembeyken.'),
      post(104, 'mert34', 'galata-kulesi', 'galata', at(8, 16, 12), 52, 'Kuşların en sevdiği köşe.'),
      post(103, 'can.deniz', 'sultanahmet-camii', 'sultanahmet', at(11, 9, 26), 18, 'Sabah erken gelince meydan sana kalıyor.'),
      post(102, 'elif_geziyor', 'goreme', 'goreme-vadi', at(15, 7, 18), 64, 'Vadinin üstünden ilk uçuşum.'),
      post(101, 'zeynepyolda', 'sultanahmet-camii', 'sultanahmet-aksam', at(19, 17, 47), 45, 'Filtre yok, gerçekten bu renkti.'),
    ],
    tips: [
      { id: 1, place: places['landmark:kiz-kulesi'].id, user: 'elif_geziyor', stars: 5, best: 'gunbatimi', body: 'Salacak tarafından bak, kuyruğa girmeden aynı manzara.', createdAt: at(1, 19, 10) },
      { id: 2, place: places['landmark:goreme'].id, user: 'can.deniz', stars: 5, best: 'sabah', body: 'Balonlar için gün doğmadan tepede ol, yanına kalın bir şey al.', createdAt: at(3, 12, 0) },
      { id: 3, place: places['landmark:goreme'].id, user: 'elif_geziyor', stars: 4, best: 'sabah', body: 'Hafta içi çok daha sakin.', createdAt: at(14, 10, 0) },
      { id: 4, place: places['landmark:sultanahmet-camii'].id, user: 'zeynepyolda', stars: 5, best: 'gunbatimi', body: 'Namaz saatlerinde ziyarete kapanıyor, saatine bakıp gel.', createdAt: at(19, 21, 0) },
    ],
    comments: [
      comment(1, 109, 'mert34', at(1, 18, 20), 'Hangi kafeden çektin?', 2), comment(2, 109, 'elif_geziyor', at(1, 18, 31), '@mert34 kafe değil, merdivenler. Erken git!', 5, 1), comment(3, 109, 'zeynepyolda', at(1, 19, 2), 'Bu hafta ben de gidiyorum'),
      comment(4, 108, 'zeynepyolda', at(1, 14, 40), 'Geldim geldim, köşedeyim'), comment(5, 107, 'elif_geziyor', at(3, 9, 15), 'Hangi tepeden bu?'), comment(6, 107, 'can.deniz', at(3, 10, 2), '@elif_geziyor Kızılçukur tarafı', 3, 5),
      comment(7, 104, 'elif_geziyor', at(8, 18, 0), 'Işık çok iyi'), comment(8, 101, 'can.deniz', at(19, 20, 12), 'Listeye ekledim'),
    ],
  };
}
