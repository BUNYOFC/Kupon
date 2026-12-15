import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import StampGrid from '../components/StampGrid.jsx';

/** Public page a café can link or print as a QR at the counter. */
export default function BusinessPublic() {
  const { slug } = useParams();
  const [business, setBusiness] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/public/businesses/${slug}`).then((r) => setBusiness(r.business)).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <main className="page narrow"><p className="error">{error}</p></main>;
  if (!business) return <main className="page narrow"><p className="muted">Yükleniyor…</p></main>;

  return (
    <main className="page narrow center">
      <h1 style={{ color: business.color }}>{business.name}</h1>
      <p>
        Her alışverişte bir damga. <b>{business.stampsRequired}</b> damgada: <b>{business.rewardText}</b>
      </p>
      <StampGrid stamps={0} required={business.stampsRequired} color={business.color} />
      <Link className="button" to="/kartim" style={{ background: business.color }}>Kartımı aç</Link>
    </main>
  );
}
