'use client';
import { useState } from 'react';
import Tabs from '@/components/Tabs';
import { useStore, next, uid, ROOM_STATUS, DAMAGE_STEPS } from '@/lib/store';

function RoomBoard() {
  const { s, set } = useStore();
  const klik = (id) => set('rooms', (l) => l.map((r) => (r.id === id ? { ...r, status: next(ROOM_STATUS, r.status) } : r)));
  return (
    <>
      <p className="empty" style={{ marginTop: 0 }}>Klik kamar untuk mengganti status: kotor, bersih, kosong, rusak.</p>
      <div className="board">{s.rooms.map((r) => (
        <button key={r.id} className={`room ${r.status}`} onClick={() => klik(r.id)}>{r.id}<small>{r.status}</small></button>
      ))}</div>
      <div className="legend">{ROOM_STATUS.map((x) => <span key={x}><span className={`chip ${x}`}>{x}</span></span>)}</div>
    </>
  );
}

function Kerusakan() {
  const { s, set } = useStore();
  const [f, setF] = useState({ kamar: '', jenis: '' });
  const tambah = () => {
    if (!f.kamar || !f.jenis.trim()) return;
    set('damages', (l) => [{ id: uid(), kamar: f.kamar, jenis: f.jenis.trim(), status: 'Dilaporkan' }, ...l]);
    set('rooms', (l) => l.map((r) => (r.id === f.kamar ? { ...r, status: 'rusak' } : r)));
    setF({ kamar: '', jenis: '' });
  };
  const maju = (d) => {
    const st = next(DAMAGE_STEPS, d.status);
    set('damages', (l) => l.map((x) => (x.id === d.id ? { ...x, status: st } : x)));
    if (st === 'Selesai') set('rooms', (l) => l.map((r) => (r.id === d.kamar ? { ...r, status: 'kotor' } : r)));
  };
  return (
    <>
      <div className="row">
        <label>Kamar<select value={f.kamar} onChange={(e) => setF({ ...f, kamar: e.target.value })}><option value="">Pilih</option>{s.rooms.map((r) => <option key={r.id}>{r.id}</option>)}</select></label>
        <label>Kerusakan<input value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value })} placeholder="AC mati, keran bocor..." /></label>
        <button className="btn main" onClick={tambah}>Catat kerusakan</button>
      </div>
      {s.damages.length === 0 ? <p className="empty">Belum ada kerusakan tercatat.</p> : (
        <table><thead><tr><th>Kamar</th><th>Kerusakan</th><th>Status</th><th></th></tr></thead>
          <tbody>{s.damages.map((d) => (
            <tr key={d.id}><td>{d.kamar}</td><td>{d.jenis}</td><td><span className={`chip ${d.status}`}>{d.status}</span></td>
              <td><button className="btn" onClick={() => maju(d)}>Ubah ke {next(DAMAGE_STEPS, d.status)}</button></td></tr>
          ))}</tbody></table>
      )}
    </>
  );
}

function Linen() {
  const { s } = useStore();
  const terisi = s.rooms.filter((r) => r.status !== 'kosong');
  return (
    <>
      <p className="empty" style={{ marginTop: 0 }}>Contoh aturan: ganti linen setiap 3 hari. Kamar bernomor ganjil digantikan hari ini.</p>
      <table><thead><tr><th>Kamar</th><th>Ganti linen hari ini</th></tr></thead>
        <tbody>{terisi.map((r, i) => <tr key={r.id}><td>{r.id}</td><td>{i % 2 === 0 ? <span className="chip kotor">Ganti</span> : 'Belum waktunya'}</td></tr>)}</tbody></table>
    </>
  );
}

export default function Page() {
  return <Tabs tabs={[{ label: 'Status kamar', content: <RoomBoard /> }, { label: 'Kerusakan', content: <Kerusakan /> }, { label: 'Jadwal linen', content: <Linen /> }]} />;
}
