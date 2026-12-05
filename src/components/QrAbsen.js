'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { supabase } from '@/lib/supabase';

export default function QrAbsen() {
  const [img, setImg] = useState('');
  const [sisa, setSisa] = useState(0);
  const [step, setStep] = useState(30);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const expRef = useRef(0);

  const muat = useCallback(async () => {
    try {
      setErr('');
      const { data } = await supabase.auth.getSession();
      const jwt = data.session?.access_token;
      if (!jwt) { setErr('Sesi login tidak ditemukan.'); setLoading(false); return; }

      const r = await fetch('/api/qr', { headers: { Authorization: `Bearer ${jwt}` }, cache: 'no-store' });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(j.error || 'Gagal membuat QR absen.'); setLoading(false); return; }

      const url = `${window.location.origin}/absen/${j.token}?s=${j.slot}&k=${j.sig}`;
      const dataUrl = await QRCode.toDataURL(url, { width: 280, margin: 2, color: { dark: '#12232b', light: '#ffffff' } });
      setImg(dataUrl);
      setStep(j.step || 30);
      expRef.current = Date.now() + (j.remainingMs || 30000);
      setSisa(Math.max(1, Math.ceil((j.remainingMs || 30000) / 1000)));
    } catch {
      setErr('Gagal memuat QR absen. Periksa koneksi internet.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muat();
    const id = setInterval(() => {
      if (!expRef.current) return;
      const ms = expRef.current - Date.now();
      if (ms <= 0) {
        expRef.current = 0;
        muat();
      } else {
        setSisa(Math.ceil(ms / 1000));
      }
    }, 500);
    return () => clearInterval(id);
  }, [muat]);

  const persen = Math.min(100, Math.max(0, (sisa / step) * 100));

  return (
    <div className="qr-box">
      <p className="empty" style={{ margin: 0 }}>
        Tunjukkan QR ini ke kru di lokasi kerja. Kru scan lewat kamera HP masing-masing lalu lakukan scan wajah.
      </p>
      {err && <div className="warn" style={{ width: '100%' }}>{err}</div>}
      {loading && !img ? (
        <p className="empty">Membuat QR absen...</p>
      ) : img ? (
        <>
          <div className="qr-frame">
            <img src={img} alt="QR Absen Wajah Dinamis" width={260} height={260} />
          </div>
          <div className="qr-timer">
            <span>QR berganti otomatis dalam <strong>{sisa} detik</strong></span>
            <div className="qr-bar"><div style={{ width: `${persen}%` }} /></div>
          </div>
        </>
      ) : null}
      <button className="btn" onClick={muat}>Perbarui QR sekarang</button>
      <p className="empty" style={{ margin: 0, fontSize: 13 }}>
        Setiap QR hanya berlaku singkat sehingga kru tidak bisa absen memakai link lama dari luar lokasi.
      </p>
    </div>
  );
}
