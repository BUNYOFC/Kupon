import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, tokens } from '../api.js';

export default function BusinessAuth({ mode }) {
  const navigate = useNavigate();
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api(`/business/${isRegister ? 'register' : 'login'}`, { method: 'POST', body: form });
      tokens.set('business', res.token);
      navigate('/isletme');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page narrow">
      <Link to="/" className="back">← Kupon</Link>
      <h1>{isRegister ? 'İşletme kaydı' : 'İşletme girişi'}</h1>
      <form onSubmit={submit} className="stack">
        {isRegister && (
          <label>
            Kafe adı
            <input value={form.name} onChange={set('name')} required maxLength={80} />
          </label>
        )}
        <label>
          E-posta
          <input type="email" autoComplete="email" value={form.email} onChange={set('email')} required />
        </label>
        <label>
          Şifre
          <input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={isRegister ? 8 : undefined} value={form.password} onChange={set('password')} required />
        </label>
        <button disabled={busy}>{isRegister ? 'Kayıt ol' : 'Giriş yap'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p className="muted small">
        {isRegister ? (
          <>Zaten hesabınız var mı? <Link to="/isletme/giris">Giriş yapın</Link></>
        ) : (
          <>Hesabınız yok mu? <Link to="/isletme/kayit">Kayıt olun</Link></>
        )}
      </p>
    </main>
  );
}
