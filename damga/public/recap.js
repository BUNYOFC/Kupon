// Yıl özetinin hesabı. Sunucu ve deneme sürümü aynı kodu kullanır.
const part = (t, tz, o) => Number(new Intl.DateTimeFormat('en', { timeZone: tz, ...o }).format(t));
const yearOf = (r) => part(r.takenAt, r.tz, { year: 'numeric' });

/** rows: bir kişinin damgaları { id, takenAt, tz, likes, place: { id, name, city, kind } } */
export const recapYears = (rows) => [...new Set(rows.map(yearOf))].sort((a, b) => b - a);

export function recap(rows, year) {
  const mine = rows.filter((r) => yearOf(r) === year).sort((a, b) => a.takenAt - b.takenAt);
  if (!mine.length) return null;
  const cities = (list) => [...new Set(list.map((r) => r.place.city).filter(Boolean))];
  const before = new Set(cities(rows.filter((r) => yearOf(r) < year)));
  const places = new Map();
  for (const r of mine) {
    const p = places.get(r.place.id) ?? { ...r.place, posts: 0, firstAt: r.takenAt, tz: r.tz };
    p.posts++;
    places.set(p.id, p);
  }
  const months = Array(12).fill(0);
  for (const r of mine) months[part(r.takenAt, r.tz, { month: 'numeric' }) - 1]++;
  const list = [...places.values()];
  const provinces = cities(mine);
  return {
    year, posts: mine.length, places: list, provinces, newProvinces: provinces.filter((c) => !before.has(c)), months,
    likes: mine.reduce((n, r) => n + r.likes, 0),
    favorite: list.reduce((a, b) => (b.posts > a.posts ? b : a)),
    bestId: mine.reduce((a, b) => (b.likes > a.likes ? b : a)).id,
  };
}
