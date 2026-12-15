import crypto from 'node:crypto';

const isProd = process.env.NODE_ENV === 'production';

if (isProd && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET üretim ortamında zorunludur.');
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  dbPath: process.env.DB_PATH || './kupon.db',
  // Without a configured secret, tokens are only valid for this process's lifetime.
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  smsMode: process.env.SMS_MODE || (isProd ? 'disabled' : 'dev'),
  otpTtlMs: 5 * 60 * 1000,
  otpMaxAttempts: 5,
  otpResendMs: 60 * 1000,
};
