// Web Push: RFC 8291 (şifreleme) ve RFC 8292 (VAPID). Dış bağımlılık gerekmez.
import fs from 'node:fs';
import { createCipheriv, createECDH, createPrivateKey, generateKeyPairSync, hkdfSync, randomBytes, sign } from 'node:crypto';

const b64 = (b) => Buffer.from(b).toString('base64url');
const bytes = (s) => Buffer.from(s, 'base64url');

/** Metni yalnızca o cihazın açabileceği biçimde şifreler (aes128gcm). */
export function encrypt(text, { p256dh, auth }, { salt = randomBytes(16), privateKey } = {}) {
  const ecdh = createECDH('prime256v1');
  if (privateKey) ecdh.setPrivateKey(privateKey); else ecdh.generateKeys();
  const own = ecdh.getPublicKey();
  const theirs = bytes(p256dh);
  const ikm = hkdfSync('sha256', ecdh.computeSecret(theirs), bytes(auth), Buffer.concat([Buffer.from('WebPush: info\0'), theirs, own]), 32);
  const derive = (info, n) => Buffer.from(hkdfSync('sha256', ikm, salt, Buffer.from(`Content-Encoding: ${info}\0`), n));
  const cipher = createCipheriv('aes-128-gcm', derive('aes128gcm', 16), derive('nonce', 12));
  const head = Buffer.alloc(5); head.writeUInt32BE(4096); head[4] = own.length;
  return Buffer.concat([salt, head, own, cipher.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
}

// Sunucu yalnızca tarayıcıların bilinen bildirim servislerine istek atar; adres kullanıcıdan gelir.
const SERVICES = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;
export function validSubscription(s) {
  try {
    const u = new URL(s.endpoint);
    return u.protocol === 'https:' && !u.port && !u.username && SERVICES.test(u.hostname) && s.endpoint.length < 1000
      && bytes(s.keys.p256dh).length === 65 && bytes(s.keys.p256dh)[0] === 4 && bytes(s.keys.auth).length === 16;
  } catch { return false; }
}

/** Sunucunun kimlik anahtarı ilk açılışta üretilir; dosya silinirse bütün cihazların yeniden izin vermesi gerekir. */
function loadKeys(file) {
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' })), { mode: 0o600 });
  const jwk = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { key: createPrivateKey({ key: jwk, format: 'jwk' }), publicKey: b64(Buffer.concat([Buffer.from([4]), bytes(jwk.x), bytes(jwk.y)])) };
}
export function createPush(file, contact) {
  const { key, publicKey } = loadKeys(file);
  return {
    publicKey,
    /** @returns {Promise<boolean>} false: abonelik artık geçersiz, silinmeli */
    async send({ endpoint, p256dh, auth }, message) {
      const part = (o) => b64(JSON.stringify(o));
      const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contact })}`;
      const jwt = `${unsigned}.${b64(sign('sha256', Buffer.from(unsigned), { key, dsaEncoding: 'ieee-p1363' }))}`;
      const res = await fetch(endpoint, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000), body: encrypt(JSON.stringify(message), { p256dh, auth }),
        headers: { Authorization: `vapid t=${jwt}, k=${publicKey}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400' } });
      if (!res.ok && ![404, 410].includes(res.status)) throw new Error(`bildirim servisi ${res.status}`);
      return res.ok;
    },
  };
}
