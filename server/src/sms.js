import { config } from './config.js';

/**
 * Sends the login code by SMS. Only a dev mode exists so far: the code is logged
 * and returned to the client. Plug a real provider (Netgsm, İleti Merkezi, Twilio...)
 * in here before going live.
 * @returns {Promise<{devCode?: string}>}
 */
export async function sendLoginCode(phone, code) {
  if (config.smsMode === 'dev') {
    console.log(`[sms:dev] ${phone} için giriş kodu: ${code}`);
    return { devCode: code };
  }
  throw new Error(`SMS_MODE="${config.smsMode}" için bir SMS sağlayıcısı yapılandırılmadı.`);
}
