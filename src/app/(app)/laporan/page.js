'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';

export default function Laporan() {
  const { s, reset } = useStore();
  const [catatan, setCatatan] = useState('');
  const [copied, setCopied] = useState(false);

  const tgl = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const hitung = (st) => s.kru.filter((k) => k.status === st).length;
  const kamar = (st) => s.rooms.filter((r) => r.status === st).length;
  const plot = s.kru.filter((k) => k.status === 'Hadir' && k.area).map((k) => `- ${k.nama}: ${k.area}`).join('\n') || '- belum diplot';
  const menipis = s.stock.filter((x) => x.jumlah <= x.min).map((x) => x.nama).join(', ') || 'tidak ada';

  const teks = `LAPORAN HARIAN TL CAMP & LAUNDRY
${tgl}

Kehadiran: ${hitung('Hadir')}/${s.kru.length} (sakit ${hitung('Sakit')}, izin ${hitung('Izin')}, cuti ${hitung('Cuti')}, belum absen ${hitung('Belum')})
APD lengkap: ${Object.values(s.p5m.apd).every(Boolean) ? 'ya' : 'belum semua'}
P5M: ${s.p5m.topik || '-'}

Plotting:
${plot}

Kamar: bersih ${kamar('bersih')}, belum dibersihkan ${kamar('kotor')}, kosong ${kamar('kosong')}, rusak ${kamar('rusak')}
Kerusakan belum selesai: ${s.damages.filter((d) => d.status !== 'Selesai').length}
Laundry: ${s.laundry.filter((l) => l.status === 'Selesai').length} selesai dari ${s.laundry.length} order
Keluhan laundry terbuka: ${s.complaints.filter((c) => !c.selesai).length}
Stok menipis: ${menipis}
${catatan ? `\nCatatan: ${catatan}` : ''}`;

  const salin = async () => {
    try { await navigator.clipboard.writeText(teks); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  return (
    <section className="panel">
      <div className="row noprint">
        <button className="btn main" onClick={salin}>{copied ? 'Tersalin' : 'Salin untuk WhatsApp'}</button>
        <button className="btn" onClick={() => window.print()}>Cetak / simpan PDF</button>
        <button className="btn" onClick={() => confirm('Kembalikan kamar, laundry, stok, dan P5M ke data awal?') && reset()}>Kosongkan data modul</button>
      </div>
      <label className="noprint">Catatan tambahan<textarea rows={2} value={catatan} onChange={(e) => setCatatan(e.target.value)} /></label>
      <pre className="report">{teks}</pre>
    </section>
  );
}
