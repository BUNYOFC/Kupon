// E-posta gönderimi (Resend HTTP API'si). Ayarlar yoksa null döner ve uygulama e-posta gerektiren işi açıkça reddeder.
export function mailerFromEnv({ RESEND_API_KEY: key, MAIL_FROM: from, PUBLIC_URL: url } = process.env) {
  if (!key || !from || !url) return null;
  return async ({ to, subject, text }) => {
    const res = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [to], subject, text }) });
    if (!res.ok) throw new Error(`e-posta gönderilemedi: ${res.status}`);
  };
}
