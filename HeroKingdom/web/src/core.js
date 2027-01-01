// Game rules for the web version: same behaviour as client/Assets/HeroKingdom/Core. No browser APIs here.

export const MAX_BALANCE = 999_999_999_999;
export const VOLUME_STEPS = 10;
export const FPS_OPTIONS = [30, 60];
export const LANGUAGES = ['tr', 'en'];
export const TIERS = ['Low', 'Medium', 'High'];
export const FEATURE_PHASE = {
  Heroes: 2, Inventory: 2, Battle: 3, Quests: 4, DailyReward: 4, BattlePass: 4, Chests: 4, Events: 4, Shop: 5, Friends: 6, Arena: 6
};

const ok = value => ({ ok: true, value });
const fail = error => ({ ok: false, error });
const copy = value => JSON.parse(JSON.stringify(value));

export const heroPower = h => h.Attack * 4 + h.Defense * 3 + Math.floor(h.Health / 4);
export const xpToNext = level => (level < 1 || level >= 100 ? 0 : 100 + 40 * (level - 1) + 6 * (level - 1) ** 2);

export function levelFromXp(total) {
  let level = 1, xp = Math.max(0, total);
  while (level < 100 && xp >= xpToNext(level)) xp -= xpToNext(level++);
  return { level, xp: level >= 100 ? 0 : xp };
}

export function normalizeName(raw) {
  if (typeof raw !== 'string') return null;
  const name = raw.trim().normalize('NFC').replace(/ +/g, ' ');
  return name.length >= 3 && name.length <= 16 && /^[\p{L}\p{Nd}_ ]+$/u.test(name) ? name : null;
}

/** Applies all changes or none, each transaction id at most once, and never below zero. */
export function applyTransaction(wallet, id, reason, changes, now) {
  if (!id || !changes.length) return fail('InvalidRequest');
  if (wallet.ledger.some(e => e.id === id)) return ok(false);
  const next = { ...wallet.balances };
  for (const [currency, delta] of changes) {
    if (!Number.isSafeInteger(delta) || delta === 0 || Math.abs(delta) > MAX_BALANCE) return fail('InvalidRequest');
    next[currency] = (next[currency] || 0) + delta;
    if (next[currency] < 0) return fail('InsufficientFunds');
    if (next[currency] > MAX_BALANCE) return fail('InvalidRequest');
  }
  wallet.balances = next;
  for (const [currency, delta] of changes) wallet.ledger.push({ id, currency, delta, reason, utc: now });
  return ok(true);
}

/** Saves JSON in a storage object such as localStorage; keeps working in memory when storage is not available. */
export class Store {
  constructor(storage) { this.storage = storage; this.memory = {}; }
  load(key) {
    try {
      const text = this.storage.getItem('hk.' + key);
      if (text) return JSON.parse(text);
    } catch { /* blocked or damaged: use memory */ }
    return this.memory[key] ? JSON.parse(this.memory[key]) : null;
  }
  save(key, value) {
    this.memory[key] = JSON.stringify(value);
    try { this.storage.setItem('hk.' + key, this.memory[key]); } catch { /* kept in memory for this visit */ }
  }
}

/**
 * Stand-in for the real server. It follows the server's rules, but its data sits in the player's own browser,
 * so it does not protect against cheating. Calls are async because the real one will be.
 */
export class TestBackend {
  constructor(store, starterIds, now = () => new Date().toISOString(), newId = () => crypto.randomUUID()) {
    Object.assign(this, { store, starterIds, now, newId, account: null });
  }

  async login() {
    this.account = this.store.load('account');
    if (!this.account?.id) {
      const id = this.newId(), sent = this.now();
      this.account = {
        id, name: 'Hero_' + id.replace(/-/g, '').slice(0, 6), xp: 0, battles: 0, wins: 0, hero: this.starterIds[0],
        owned: [...this.starterIds], created: sent, wallet: { balances: {}, ledger: [] },
        inbox: [
          { id: 'welcome', text: 'inbox.welcome', sent, rewards: [['gold', 1000], ['diamond', 50]], read: false, claimed: false },
          { id: 'dev_status', text: 'inbox.dev', sent, rewards: [], read: false, claimed: false }
        ]
      };
      this.store.save('account', this.account);
    }
    return ok(this.snapshot());
  }

  async rename(raw) {
    return this.change(a => {
      const name = normalizeName(raw);
      if (!name) return 'InvalidName';
      a.name = name;
    });
  }

  async selectHero(id) {
    return this.change(a => {
      if (!a.owned.includes(id)) return 'HeroNotOwned';
      a.hero = id;
    });
  }

  async markRead() { return this.change(a => { a.inbox.forEach(m => { m.read = true; }); }); }

  async claim(id) {
    return this.change(a => {
      const m = a.inbox.find(x => x.id === id);
      if (!m) return 'UnknownMessage';
      if (!m.rewards.length) return 'NothingToClaim';
      if (m.claimed) return 'AlreadyClaimed';
      const paid = applyTransaction(a.wallet, 'inbox:' + id, 'inbox_reward', m.rewards, this.now());
      if (!paid.ok) return paid.error;
      m.claimed = m.read = true;
    });
  }

  change(edit) {
    if (!this.account) return fail('NotLoggedIn');
    const next = copy(this.account);
    const error = edit(next);
    if (error) return fail(error);
    this.account = next;
    this.store.save('account', next);
    return ok(this.snapshot());
  }

  /** A copy, so the client cannot edit the "server" state. */
  snapshot() {
    const { wallet, ...a } = copy(this.account);
    return {
      ...a, ...levelFromXp(a.xp), gold: wallet.balances.gold || 0, diamond: wallet.balances.diamond || 0,
      pending: a.inbox.filter(m => !m.read || (m.rewards.length && !m.claimed)).length
    };
  }
}

export function cleanSettings(s, defaults) {
  const step = (v, d) => (Number.isInteger(v) ? Math.min(VOLUME_STEPS, Math.max(0, v)) : d);
  const pick = (v, list, d) => (list.includes(v) ? v : d);
  s = s || {};
  return {
    music: step(s.music, defaults.music), sfx: step(s.sfx, defaults.sfx), quality: pick(s.quality, TIERS, defaults.quality),
    fps: pick(s.fps, FPS_OPTIONS, defaults.fps), language: pick(s.language, LANGUAGES, defaults.language)
  };
}

export const formatText = (text, ...args) => text.replace(/\{(\d)\}/g, (_, i) => args[i]);

export function compact(value, language) {
  if (value < 10_000) return value.toLocaleString(language);
  const [unit, suffix] = value < 1e6 ? [1e3, 'K'] : value < 1e9 ? [1e6, 'M'] : [1e9, 'B'];
  return (Math.floor(value / (unit / 10)) / 10).toLocaleString(language) + suffix;
}
