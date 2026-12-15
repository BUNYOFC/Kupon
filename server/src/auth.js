import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { HttpError } from './util.js';

export function signToken(role, id) {
  return jwt.sign({ role, sub: String(id) }, config.jwtSecret, { expiresIn: '30d' });
}

/** Express middleware: requires a bearer token of the given role, sets req.userId. */
export function requireRole(role) {
  return (req, _res, next) => {
    const header = req.get('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return next(new HttpError(401, 'Giriş yapmalısınız.'));
    try {
      const payload = jwt.verify(token, config.jwtSecret);
      if (payload.role !== role) throw new Error('wrong role');
      req.userId = Number(payload.sub);
      next();
    } catch {
      next(new HttpError(401, 'Oturum geçersiz veya süresi dolmuş.'));
    }
  };
}
