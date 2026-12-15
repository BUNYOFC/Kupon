import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <main className="page narrow center">
      <div className="logo">☕</div>
      <h1>Kupon</h1>
      <p className="muted">Kafeler için dijital damga kartı. Kâğıt kart yok, kaybolan damga yok.</p>
      <div className="stack">
        <Link className="button" to="/kartim">Kartlarım (Müşteri)</Link>
        <Link className="button secondary" to="/isletme">İşletme Paneli</Link>
      </div>
      <p className="muted small">
        İşletmeniz yok mu? <Link to="/isletme/kayit">Ücretsiz kayıt olun</Link>
      </p>
    </main>
  );
}
