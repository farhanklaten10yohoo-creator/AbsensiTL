'use client';
import { useState } from 'react';
import Tabs from '@/components/Tabs';
import { useStore, next, uid, LAUNDRY_STEPS } from '@/lib/store';

function Cucian() {
  const { s, set } = useStore();
  const [f, setF] = useState({ kamar: '', jenis: 'Wearpack', qty: 1 });
  const tambah = () => {
    if (!f.kamar.trim()) return;
    set('laundry', (l) => [{ id: uid(), kamar: f.kamar.trim(), jenis: f.jenis, qty: Number(f.qty) || 1, status: 'Diterima' }, ...l]);
    setF({ ...f, kamar: '', qty: 1 });
  };
  const maju = (id) => set('laundry', (l) => l.map((x) => (x.id === id ? { ...x, status: next(LAUNDRY_STEPS, x.status) } : x)));
  return (
    <>
      <div className="row">
        <label>Kamar / nama<input value={f.kamar} onChange={(e) => setF({ ...f, kamar: e.target.value })} placeholder="A03 atau nama karyawan" /></label>
        <label>Jenis<select value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value })}>{['Wearpack', 'Baju harian', 'Linen'].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label>Jumlah (pcs)<input type="number" min="1" style={{ width: 90 }} value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} /></label>
        <button className="btn main" onClick={tambah}>Terima cucian</button>
      </div>
      {s.laundry.length === 0 ? <p className="empty">Belum ada cucian masuk hari ini.</p> : (
        <table><thead><tr><th>Kamar / nama</th><th>Jenis</th><th>Pcs</th><th>Status</th><th></th></tr></thead>
          <tbody>{s.laundry.map((l) => (
            <tr key={l.id}><td>{l.kamar}</td><td>{l.jenis}</td><td>{l.qty}</td>
              <td><span className={`chip ${l.status.split(' ')[0]}`}>{l.status}</span></td>
              <td>{l.status !== 'Selesai' && <button className="btn" onClick={() => maju(l.id)}>Lanjut: {next(LAUNDRY_STEPS, l.status)}</button>}</td></tr>
          ))}</tbody></table>
      )}
    </>
  );
}

function Komplain() {
  const { s, set } = useStore();
  const [f, setF] = useState({ kamar: '', catatan: '' });
  const tambah = () => {
    if (!f.catatan.trim()) return;
    set('complaints', (l) => [{ id: uid(), ...f, selesai: false }, ...l]);
    setF({ kamar: '', catatan: '' });
  };
  const toggle = (id) => set('complaints', (l) => l.map((c) => (c.id === id ? { ...c, selesai: !c.selesai } : c)));
  return (
    <>
      <div className="row">
        <label>Kamar / nama<input value={f.kamar} onChange={(e) => setF({ ...f, kamar: e.target.value })} /></label>
        <label>Keluhan<input style={{ width: 320 }} value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} placeholder="Baju hilang, luntur, belum kembali..." /></label>
        <button className="btn main" onClick={tambah}>Catat keluhan</button>
      </div>
      {s.complaints.length === 0 ? <p className="empty">Belum ada keluhan.</p> : (
        <table><tbody>{s.complaints.map((c) => (
          <tr key={c.id}><td>{c.kamar || '-'}</td><td>{c.catatan}</td>
            <td><label><input type="checkbox" checked={c.selesai} onChange={() => toggle(c.id)} /> Sudah ditindaklanjuti</label></td></tr>
        ))}</tbody></table>
      )}
    </>
  );
}

export default function Page() {
  return <Tabs tabs={[{ label: 'Cucian masuk & progres', content: <Cucian /> }, { label: 'Keluhan', content: <Komplain /> }]} />;
}
