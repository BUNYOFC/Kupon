import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api, tokens } from '../api.js';
import QrScanner from '../components/QrScanner.jsx';
import QrCode from '../components/QrCode.jsx';
import StampGrid from '../components/StampGrid.jsx';

const role = 'business';

function StampDesk({ business, onChange }) {
  const [code, setCode] = useState('');
  const [found, setFound] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const lookup = useCallback(async (raw) => {
    const clean = raw.trim().toUpperCase();
    setScanning(false);
    setError('');
    setMessage('');
    setCode(clean);
    if (!clean) return;
    try {
      setFound(await api(`/business/customers/${encodeURIComponent(clean)}`, { role }));
    } catch (e) {
      setFound(null);
      setError(e.message);
    }
  }, []);

  const act = async (path, body, text) => {
    setBusy(true);
    setError('');
    try {
      const res = await api(`/business/${path}`, { method: 'POST', role, body: { code: found.customer.code, ...body } });
      setFound({ ...found, card: res.card });
      setMessage(text);
      onChange();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFound(null);
    setCode('');
    setMessage('');
    setError('');
  };

  return (
    <section className="card">
      <h2>Damga ver</h2>
      {scanning ? (
        <QrScanner onCode={lookup} onClose={() => setScanning(false)} />
      ) : !found ? (
        <div className="stack">
          <button onClick={() => setScanning(true)}>📷 Müşteri QR kodunu okut</button>
          <form className="row" onSubmit={(e) => { e.preventDefault(); lookup(code); }}>
            <input placeholder="veya kart kodunu yaz" value={code} maxLength={8}
              onChange={(e) => setCode(e.target.value.toUpperCase())} />
            <button className="secondary" disabled={!code.trim()}>Bul</button>
          </form>
        </div>
      ) : (
        <div className="stack">
          <div className="row between">
            <div>
              <b>{found.customer.name || 'İsimsiz müşteri'}</b>
              <div className="muted small">{found.customer.phone} · {found.customer.code}</div>
            </div>
            <button className="link" onClick={reset}>Yeni müşteri</button>
          </div>
          <StampGrid stamps={found.card.stamps} required={business.stampsRequired} color={business.color} />
          <div className="row">
            <button disabled={busy} onClick={() => act('stamp', { count: 1 }, '1 damga eklendi ✔')}>+1 damga</button>
            <button disabled={busy} className="secondary" onClick={() => act('stamp', { count: 2 }, '2 damga eklendi ✔')}>+2</button>
          </div>
          {found.card.rewardsAvailable > 0 && (
            <button disabled={busy} className="reward-button"
              onClick={() => confirm(`"${business.rewardText}" ödülü verilsin mi?`) && act('redeem', {}, 'Ödül verildi 🎁')}>
              🎁 Ödülü kullan ({found.card.rewardsAvailable} hazır)
            </button>
          )}
        </div>
      )}
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
    </section>
  );
}

function Settings({ business, onSaved }) {
  const [form, setForm] = useState({
    name: business.name,
    stampsRequired: business.stampsRequired,
    rewardText: business.rewardText,
    color: business.color,
  });
  const [status, setStatus] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    try {
      const res = await api('/business/me', {
        method: 'PATCH', role, body: { ...form, stampsRequired: Number(form.stampsRequired) },
      });
      onSaved(res.business);
      setStatus('Kaydedildi ✔');
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <section className="card">
      <h2>Sadakat programı</h2>
      <form onSubmit={save} className="stack">
        <label>Kafe adı<input value={form.name} onChange={set('name')} required maxLength={80} /></label>
        <label>
          Ödül için gereken damga
          <input type="number" min={2} max={30} value={form.stampsRequired} onChange={set('stampsRequired')} required />
        </label>
        <label>Ödül<input value={form.rewardText} onChange={set('rewardText')} required maxLength={120} /></label>
        <label className="row">Kart rengi <input type="color" value={form.color} onChange={set('color')} /></label>
        <button>Kaydet</button>
        {status && <p className="muted small">{status}</p>}
      </form>
    </section>
  );
}

export default function BusinessDashboard() {
  const [business, setBusiness] = useState(null);
  const [stats, setStats] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [tab, setTab] = useState('desk');
  const [loggedOut, setLoggedOut] = useState(!tokens.get(role));

  const refresh = useCallback(() => {
    api('/business/stats', { role }).then((r) => setStats(r.stats)).catch(() => {});
    api('/business/customers', { role }).then((r) => setCustomers(r.customers)).catch(() => {});
  }, []);

  useEffect(() => {
    if (loggedOut) return;
    api('/business/me', { role })
      .then((r) => setBusiness(r.business))
      .catch(() => setLoggedOut(true));
    refresh();
  }, [loggedOut, refresh]);

  if (loggedOut) return <Navigate to="/isletme/giris" replace />;
  if (!business) return <main className="page"><p className="muted">Yükleniyor…</p></main>;

  const publicUrl = `${window.location.origin}/k/${business.slug}`;

  return (
    <main className="page">
      <header className="row between">
        <h1 style={{ color: business.color }}>{business.name}</h1>
        <button className="link" onClick={() => { tokens.clear(role); setLoggedOut(true); }}>Çıkış</button>
      </header>

      {stats && (
        <div className="stats">
          <div><b>{stats.stampsToday}</b><span>bugün damga</span></div>
          <div><b>{stats.customers}</b><span>müşteri</span></div>
          <div><b>{stats.stamps}</b><span>toplam damga</span></div>
          <div><b>{stats.redeems}</b><span>verilen ödül</span></div>
        </div>
      )}

      <nav className="tabs">
        {[['desk', 'Kasa'], ['customers', 'Müşteriler'], ['settings', 'Ayarlar']].map(([key, label]) => (
          <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </nav>

      {tab === 'desk' && <StampDesk business={business} onChange={refresh} />}

      {tab === 'customers' && (
        <section className="card">
          <h2>Müşteriler</h2>
          {customers.length === 0 ? (
            <p className="muted">Henüz müşteri yok.</p>
          ) : (
            <table>
              <thead><tr><th>Müşteri</th><th>Damga</th><th>Ödül</th><th>Son ziyaret</th></tr></thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.code}>
                    <td>{c.name || c.phone}<div className="muted small">{c.code}</div></td>
                    <td>{c.card.stamps % business.stampsRequired}/{business.stampsRequired}</td>
                    <td>{c.card.rewardsRedeemed}{c.card.rewardsAvailable > 0 && ' · 🎁'}</td>
                    <td className="small">{new Date(`${c.card.updatedAt}Z`).toLocaleString('tr-TR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {tab === 'settings' && (
        <>
          <Settings business={business} onSaved={setBusiness} />
          <section className="card center">
            <h2>Kasa için QR</h2>
            <p className="muted small">Yazdırıp kasaya koyun; müşteriler okutunca programınızı görüp kartlarını açar.</p>
            <QrCode value={publicUrl} size={180} />
            <p className="small"><Link to={`/k/${business.slug}`}>{publicUrl}</Link></p>
          </section>
        </>
      )}
    </main>
  );
}
