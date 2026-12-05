'use client';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import FaceCamera from '@/components/FaceCamera';

// Halaman untuk kru di HP masing-masing. Tidak perlu login: akses lewat link berisi token milik TL.
export default function AbsenWajah() {
  const { token } = useParams();
  const [hasil, setHasil] = useState(null);

  const kirim = async (descriptor) => {
    const r = await fetch('/api/absen', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, descriptor }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return j.error || 'Gagal mengirim absen. Coba lagi.';
    setHasil(j);
    return null;
  };
  const jam = (iso) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' });

  return (
    <div className="solo">
      <div className="panel">
        <h2>Absen masuk</h2>
        {hasil ? (
          <div className="ok">
            <strong>{hasil.nama}</strong>, {hasil.sudah ? 'kamu sudah absen' : 'absen masuk tercatat'} pukul {jam(hasil.jam)}.
          </div>
        ) : (
          <FaceCamera tombol="Absen sekarang" onCapture={kirim} />
        )}
      </div>
    </div>
  );
}
