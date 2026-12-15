import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QrCode({ value, size = 220 }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(value, { width: size, margin: 1, errorCorrectionLevel: 'M' }).then(setSrc);
  }, [value, size]);
  return src ? <img className="qr" src={src} width={size} height={size} alt={`QR: ${value}`} /> : null;
}
