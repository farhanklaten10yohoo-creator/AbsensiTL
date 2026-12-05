'use client';
import { useState } from 'react';
import Tabs from '@/components/Tabs';
import FaceCamera from '@/components/FaceCamera';
import { useStore, AREAS, TZ } from '@/lib/store';

const STATUS = ['Belum', 'Hadir', 'Sakit', 'Izin', 'Cuti'];
const jam = (iso) => (iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: TZ }) : '-');

function Absensi() {
  const { s, setStatus } = useStore();
  if (s.kru.length === 0) return <p className="empty">Belum ada kru. Tambahkan di tab Kru & wajah.</p>;
  return (
    <table>
      <thead><tr><th>Nama</th><th>Peran</th><th>Status hari ini</th><th>Jam masuk</th><th>Cara</th></tr></thead>
      <tbody>{s.kru.map((k) => (
        <tr key={k.id}>
          <td>{k.nama}</td><td>{k.peran}</td>
          <td>
            <select value={k.status} onChange={(e) => setStatus(k.id, e.target.value)}>{STATUS.map((x) => <option key={x}>{x}</option>)}</select>{' '}
            <span className={`chip ${k.status}`}>{k.status}</span>
          </td>
          <td>{jam(k.jam)}</td><td>{k.metode || '-'}</td>
        </tr>
      ))}</tbody>
    </table>
  );
}

function Plotting() {
  const { s, setArea } = useStore();
  const hadir = s.kru.filter((k) => k.status === 'Hadir');
  const kosong = AREAS.filter((a) => !hadir.some((k) => k.area === a));
  return (
    <>
      {kosong.length > 0
        ? <div className="warn">Belum ada petugas di: {kosong.join(', ')}. Cari backup atau bagi ulang.</div>
        : <div className="ok">Semua area sudah ada petugas.</div>}
      <table>
        <thead><tr><th>Kru hadir</th><th>Area tugas</th></tr></thead>
        <tbody>{hadir.map((k) => (
          <tr key={k.id}><td>{k.nama} <small>({k.peran})</small></td>
            <td><select value={k.area} onChange={(e) => setArea(k.id, e.target.value)}>
              <option value="">Pilih area</option>{AREAS.map((a) => <option key={a}>{a}</option>)}
            </select></td></tr>
        ))}</tbody>
      </table>
      {hadir.length === 0 && <p className="empty">Belum ada kru hadir. Isi absensi dulu.</p>}
    </>
  );
}

function P5M() {
  const { s, set } = useStore();
  const { topik, apd } = s.p5m;
  const toggle = (k) => set('p5m', (p) => ({ ...p, apd: { ...p.apd, [k]: !p.apd[k] } }));
  return (
    <>
      <label>Topik P5M hari ini<textarea rows={2} value={topik} onChange={(e) => set('p5m', (p) => ({ ...p, topik: e.target.value }))} placeholder="Contoh: bahaya terpeleset di area basah" /></label>
      <p>Kelengkapan APD kru:</p>
      {[['sepatu', 'Sepatu safety'], ['sarung', 'Sarung tangan'], ['masker', 'Masker']].map(([k, l]) => (
        <label key={k} style={{ display: 'block', marginBottom: 6 }}><input type="checkbox" checked={apd[k]} onChange={() => toggle(k)} /> {l} lengkap</label>
      ))}
    </>
  );
}

function KruWajah() {
  const { s, token, addKru, hapusKru, enrollFace } = useStore();
  const [f, setF] = useState({ nama: '', peran: 'Roomboy' });
  const [cam, setCam] = useState(null); // kru yang sedang didaftarkan wajahnya
  const [copied, setCopied] = useState(false);
  const link = typeof window !== 'undefined' && token ? `${window.location.origin}/absen/${token}` : '';

  const tambah = async () => { if (f.nama.trim()) { await addKru(f.nama.trim(), f.peran); setF({ ...f, nama: '' }); } };
  const salin = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {} };

  return (
    <>
      <div className="ok">
        Link absen wajah untuk kru (kirim ke HP kru, buka lewat HTTPS):
        <div className="row" style={{ margin: '6px 0 0' }}><code>{link}</code><button className="btn" onClick={salin}>{copied ? 'Tersalin' : 'Salin link'}</button></div>
      </div>
      <div className="row">
        <label>Nama kru<input value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} /></label>
        <label>Peran<select value={f.peran} onChange={(e) => setF({ ...f, peran: e.target.value })}>{['Roomboy', 'Laundryman', 'Cleaning'].map((x) => <option key={x}>{x}</option>)}</select></label>
        <button className="btn main" onClick={tambah}>Tambah kru</button>
      </div>
      {cam && (
        <div className="panel" style={{ marginBottom: 16 }}>
          <h3>Daftarkan wajah: {cam.nama}</h3>
          <FaceCamera tombol="Simpan wajah" onClose={() => setCam(null)}
            onCapture={async (d) => { await enrollFace(cam.id, d); setCam(null); return null; }} />
        </div>
      )}
      <table>
        <thead><tr><th>Nama</th><th>Peran</th><th>Wajah</th><th></th></tr></thead>
        <tbody>{s.kru.map((k) => (
          <tr key={k.id}><td>{k.nama}</td><td>{k.peran}</td>
            <td>{k.punyaWajah ? <span className="chip Hadir">Terdaftar</span> : <span className="chip kosong">Belum</span>}</td>
            <td><button className="btn" onClick={() => setCam(k)}>{k.punyaWajah ? 'Daftar ulang wajah' : 'Daftarkan wajah'}</button>{' '}
              <button className="btn" onClick={() => confirm(`Hapus ${k.nama}?`) && hapusKru(k.id)}>Hapus</button></td></tr>
        ))}</tbody>
      </table>
      <p className="empty">Yang disimpan hanya data numerik hasil pemindaian wajah, bukan foto. Minta persetujuan kru sebelum mendaftarkan wajah mereka.</p>
    </>
  );
}

export default function Page() {
  return <Tabs tabs={[
    { label: 'Absensi', content: <Absensi /> },
    { label: 'Plotting tugas', content: <Plotting /> },
    { label: 'P5M & APD', content: <P5M /> },
    { label: 'Kru & wajah', content: <KruWajah /> },
  ]} />;
}
