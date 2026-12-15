import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home.jsx';
import CustomerWallet from './pages/CustomerWallet.jsx';
import BusinessAuth from './pages/BusinessAuth.jsx';
import BusinessDashboard from './pages/BusinessDashboard.jsx';
import BusinessPublic from './pages/BusinessPublic.jsx';
import './styles.css';

function NotFound() {
  return (
    <main className="page narrow">
      <h1>Sayfa bulunamadı</h1>
      <Link to="/">Ana sayfaya dön</Link>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/kartim" element={<CustomerWallet />} />
        <Route path="/isletme/giris" element={<BusinessAuth mode="login" />} />
        <Route path="/isletme/kayit" element={<BusinessAuth mode="register" />} />
        <Route path="/isletme" element={<BusinessDashboard />} />
        <Route path="/k/:slug" element={<BusinessPublic />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
