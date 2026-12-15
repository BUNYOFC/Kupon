import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';

/** Reads QR codes from the camera and calls onCode with the decoded text. */
export default function QrScanner({ onCode, onClose }) {
  const videoRef = useRef(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stream;
    let frame;
    let stopped = false;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const tick = () => {
      if (stopped) return;
      const video = videoRef.current;
      if (video && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const result = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
        if (result?.data) {
          stopped = true;
          onCode(result.data);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        stream = s;
        if (stopped) return s.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = s;
        videoRef.current.play();
        frame = requestAnimationFrame(tick);
      })
      .catch(() => setError('Kameraya erişilemedi. Kodu elle girebilirsiniz.'));

    if (!navigator.mediaDevices) setError('Bu tarayıcı kamerayı desteklemiyor (HTTPS gerekir).');

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onCode]);

  return (
    <div className="scanner">
      {error ? <p className="error">{error}</p> : <video ref={videoRef} playsInline muted />}
      <button className="secondary" onClick={onClose}>Kapat</button>
    </div>
  );
}
