import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { businessRouter, publicBusiness } from './routes/business.js';
import { customerRouter } from './routes/customer.js';
import { HttpError } from './util.js';

const webDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web/dist');

export function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/business', businessRouter(db));
  app.use('/api/customer', customerRouter(db));

  app.get('/api/public/businesses/:slug', (req, res) => {
    const b = db.prepare('SELECT * FROM businesses WHERE slug = ?').get(req.params.slug);
    if (!b) throw new HttpError(404, 'İşletme bulunamadı.');
    res.json({ business: publicBusiness(b) });
  });

  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Bulunamadı.')));

  // In production the API also serves the built React app.
  if (fs.existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get('/{*path}', (_req, res) => res.sendFile(path.join(webDist, 'index.html')));
  }

  app.use((err, _req, res, _next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Geçersiz JSON.' });
    console.error(err);
    res.status(500).json({ error: 'Beklenmeyen bir hata oluştu.' });
  });

  return app;
}
