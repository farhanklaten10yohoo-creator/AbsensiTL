'use client';
import { useEffect, useRef, useState } from 'react';
import { loadFace, capture } from '@/lib/face';

// onCapture(descriptor) boleh mengembalikan teks pesan untuk ditampilkan di bawah kamera.
export default function FaceCamera({ tombol = 'Ambil wajah', onCapture, onClose }) {
  const vid = useRef(null);
  const [pesan, setPesan] = useState('Menyiapkan kamera...');
  const [sibuk, setSibuk] = useState(true);

  useEffect(() => {
    let stream, mati = false;
    (async () => {
      try {
        await loadFace();
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false });
        if (mati) { stream.getTracks().forEach((t) => t.stop()); return; }
        vid.current.srcObject = stream;
        await vid.current.play();
        setPesan('Hadapkan wajah ke kamera, lalu tekan tombol.');
        setSibuk(false);
      } catch (e) {
        setPesan(`Kamera tidak bisa dibuka (${e.message || e}). Di HP, kamera hanya jalan lewat HTTPS dan harus diizinkan.`);
      }
    })();
    return () => { mati = true; stream?.getTracks().forEach((t) => t.stop()); };
  }, []);

  const ambil = async () => {
    setSibuk(true); setPesan('Memindai wajah...');
    const d = await capture(vid.current);
    if (!d) { setPesan('Wajah tidak terbaca. Pastikan wajah terang, tanpa masker, dan menghadap kamera.'); setSibuk(false); return; }
    const hasil = await onCapture(d);
    setPesan(hasil || '');
    setSibuk(false);
  };

  return (
    <div className="cam">
      <video ref={vid} playsInline muted />
      <p>{pesan}</p>
      <div className="row">
        <button className="btn main" disabled={sibuk} onClick={ambil}>{tombol}</button>
        {onClose && <button className="btn" onClick={onClose}>Tutup</button>}
      </div>
    </div>
  );
}
