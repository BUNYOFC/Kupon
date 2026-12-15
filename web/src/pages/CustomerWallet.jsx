import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, tokens } from '../api.js';
import QrCode from '../components/QrCode.jsx';
import StampGrid from '../components/StampGrid.jsx';

function PhoneLogin({ onLogin }) {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('phone');
  const [devCode, setDevCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setError('');
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const requestCode = (e) => {
    e.preventDefault();
    run(async () => {
      const res = await api('/customer/otp', { method: 'POST', body: { phone } });
      setDevCode(res.devCode || '');
      setStep('code');
    });
  };

  const verify = (e) => {
    e.preventDefault();
    run(async () => {
      const res = await api('/customer/verify', { method: 'POST', body: { phone, code } });
      tokens.set('customer', res.token);
      onLogin(res.customer);
    });
  };

  return (
    <main className="page narrow">
      <Link to="/" className="back">← Kupon</Link>
      <h1>Kartlarım</h1>
      <p className="muted">Telefon numaranla giriş yap; uygulama indirmene gerek yok.</p>
      {step === 'phone' ? (
        <form onSubmit={requestCode} className="stack">
          <label>
            Cep telefonu
            <input type="tel" inputMode="tel" autoComplete="tel" placeholder="05XX XXX XX XX"
              value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </label>
          <button disabled={busy}>Kod gönder</button>
        </form>
      ) : (
        <form onSubmit={verify} className="stack">
          <label>
            SMS ile gelen 6 haneli kod
            <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} required autoFocus />
          </label>
          {devCode && <p className="notice">Geliştirme modu: kodunuz <b>{devCode}</b></p>}
          <button disabled={busy || code.length !== 6}>Giriş yap</button>
          <button type="button" className="link" onClick={() => setStep('phone')}>Numarayı değiştir</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
    </main>
  );
}

export default function CustomerWallet() {
  const [customer, setCustomer] = useState(null);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(Boolean(tokens.get('customer')));
  const [name, setName] = useState('');

  const load = useCallback(async () => {
    try {
      const [me, list] = await Promise.all([
        api('/customer/me', { role: 'customer' }),
        api('/customer/cards', { role: 'customer' }),
      ]);
      setCustomer(me.customer);
      setCards(list.cards);
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!tokens.get('customer')) return;
    load();
    // Refresh when the user comes back to the tab, e.g. right after being stamped.
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    const timer = setInterval(load, 15000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(timer);
    };
  }, [customer?.code, load]);

  if (loading) return <main className="page narrow"><p className="muted">Yükleniyor…</p></main>;
  if (!customer) return <PhoneLogin onLogin={(c) => { setCustomer(c); load(); }} />;

  const saveName = async (e) => {
    e.preventDefault();
    const res = await api('/customer/me', { method: 'PATCH', role: 'customer', body: { name } });
    setCustomer(res.customer);
  };

  const rotate = async () => {
    if (!confirm('Yeni bir kart kodu oluşturulsun mu? Eski QR kod artık çalışmaz.')) return;
    const res = await api('/customer/me/rotate-code', { method: 'POST', role: 'customer' });
    setCustomer(res.customer);
  };

  const logout = () => {
    tokens.clear('customer');
    setCustomer(null);
    setCards([]);
  };

  return (
    <main className="page narrow">
      <header className="row between">
        <Link to="/" className="back">← Kupon</Link>
        <button className="link" onClick={logout}>Çıkış</button>
      </header>

      <section className="card center">
        <h2>{customer.name ? `Merhaba ${customer.name}` : 'Kartın'}</h2>
        <p className="muted small">Kasada bu kodu okut; damgan anında eklenir.</p>
        <QrCode value={customer.code} />
        <div className="code">{customer.code}</div>
        <button className="link small" onClick={rotate}>Kodu yenile</button>
      </section>

      {!customer.name && (
        <form onSubmit={saveName} className="row">
          <input placeholder="Adın (isteğe bağlı)" value={name} onChange={(e) => setName(e.target.value)} />
          <button disabled={!name.trim()}>Kaydet</button>
        </form>
      )}

      <h2>Damga kartlarım</h2>
      {cards.length === 0 && <p className="muted">Henüz damgan yok. İlk kahvende kodunu okutmayı unutma!</p>}
      {cards.map((c) => (
        <section key={c.business.id} className="card" style={{ borderTopColor: c.business.color }}>
          <div className="row between">
            <h3>{c.business.name}</h3>
            <span className="muted small">{c.stamps % c.business.stampsRequired}/{c.business.stampsRequired}</span>
          </div>
          <StampGrid stamps={c.stamps} required={c.business.stampsRequired} color={c.business.color} />
          {c.rewardsAvailable > 0 ? (
            <p className="reward-ready">🎉 {c.rewardsAvailable} ödülün hazır: {c.business.rewardText}</p>
          ) : (
            <p className="muted small">
              {c.business.stampsRequired - (c.stamps % c.business.stampsRequired)} damga sonra: {c.business.rewardText}
            </p>
          )}
        </section>
      ))}
    </main>
  );
}
