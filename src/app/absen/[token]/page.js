'use client';
import { Suspense, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import FaceCamera from '@/components/FaceCamera';

// Halaman untuk kru di HP masing-masing. Akses wajib lewat scan QR dinamis di layar TL.
function AbsenWajahInner() {
  const { token } = useParams();
  const q = useSearchParams();
  const slot = q.get('s');
  const sig = q.get('k');
  const [hasil, setHasil] = useState(null);

  const kirim = async (descriptor) => {
    const r = await fetch('/api/absen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, descriptor, slot, sig }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return j.error || 'Gagal mengirim absen. Coba lagi.';
    setHasil(j);
    return null;
  };
  const jam = (iso) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' });

  const qrValid = Boolean(slot && sig);

  return (
    <div className="solo">
      <div className="panel">
        <h2>Absen masuk</h2>
        {!qrValid ? (
          <div className="warn" style={{ marginBottom: 0 }}>
            Link absen tidak valid. Silakan scan <strong>QR Absen terbaru</strong> di layar TL.
          </div>
        ) : hasil ? (
          <div className="ok" style={{ marginBottom: 0 }}>
            <strong>{hasil.nama}</strong>, {hasil.sudah ? 'kamu sudah absen' : 'absen masuk tercatat'} pukul {jam(hasil.jam)}.
          </div>
        ) : (
          <FaceCamera tombol="Absen sekarang" onCapture={kirim} />
        )}
      </div>
    </div>
  );
}

export default function AbsenWajah() {
  return (
    <Suspense fallback={<div className="solo"><div className="panel">Memuat halaman absen...</div></div>}>
      <AbsenWajahInner />
    </Suspense>
  );
}
