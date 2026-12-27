// Telefonda duran damgalar: yarım kalan taslak ve internet bekleyenler. Fotoğraflar büyük olduğu için IndexedDB kullanılır;
// tarayıcı izin vermezse sayfa açık kaldıkça bellekte tutulur.
const memory = new Map();
let opening;
const database = () => {
  opening ??= new Promise((ok, no) => {
    const r = indexedDB.open('damga', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('damgalar', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
  });
  return opening;
};
async function run(mode, fn, fallback) {
  try {
    const db = await database();
    return await new Promise((ok, no) => {
      const tx = db.transaction('damgalar', mode); const r = fn(tx.objectStore('damgalar'));
      tx.oncomplete = () => ok(r.result); tx.onerror = tx.onabort = () => no(tx.error);
    });
  } catch { return fallback(); }
}
const put = (item) => run('readwrite', (s) => s.put(item), () => { memory.set(item.id, item); });
const remove = (id) => run('readwrite', (s) => s.delete(id), () => {}).then(() => { memory.delete(id); });
const all = async () => [...(await run('readonly', (s) => s.getAll(), () => [])), ...memory.values()];
const WEEK = 7 * 864e5; // daha eskisini sunucu da kabul etmez
const draftId = (user) => `taslak:${user}`;

export const outbox = {
  /** Gönderilmeyi bekleyenler, eskiden yeniye. */
  list: async (user) => (await all()).filter((x) => x.user === user && x.id !== draftId(user)).sort((a, b) => a.takenAt - b.takenAt),
  add: (user, item) => put({ ...item, user, id: item.client, error: null }),
  update: put, remove,
  saveDraft: (user, d) => put({ ...d, user, id: draftId(user) }),
  dropDraft: (user) => remove(draftId(user)),
  async draft(user) {
    const d = (await all()).find((x) => x.id === draftId(user));
    if (!d || d.takenAt > Date.now() - WEEK) return d ?? null;
    await remove(d.id); return null;
  },
  /** Çıkış yapınca ya da hesap silinince telefonda bir şey kalmaz. */
  clear: async (user) => { for (const x of await all()) if (x.user === user) await remove(x.id); },
};
