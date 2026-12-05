'use client';
import { useState } from 'react';
import Tabs from '@/components/Tabs';
import { useStore, uid } from '@/lib/store';

function Daftar() {
  const { s, set } = useStore();
  const ubah = (id, d) => set('stock', (l) => l.map((x) => (x.id === id ? { ...x, jumlah: Math.max(0, x.jumlah + d) } : x)));
  return (
    <table>
      <thead><tr><th>Barang</th><th>Stok</th><th>Batas aman</th><th>Catat</th></tr></thead>
      <tbody>{s.stock.map((x) => (
        <tr key={x.id}>
          <td>{x.nama}</td>
          <td>{x.jumlah} {x.satuan} {x.jumlah <= x.min && <span className="chip rusak">Menipis</span>}</td>
          <td>{x.min}</td>
          <td><button className="btn" onClick={() => ubah(x.id, -1)}>Pakai 1</button>{' '}<button className="btn" onClick={() => ubah(x.id, 10)}>Tambah 10</button></td>
        </tr>
      ))}</tbody>
    </table>
  );
}

function Tambah() {
  const { set } = useStore();
  const [f, setF] = useState({ nama: '', satuan: 'pcs', jumlah: 0, min: 5 });
  const simpan = () => {
    if (!f.nama.trim()) return;
    set('stock', (l) => [...l, { id: uid(), ...f, nama: f.nama.trim(), jumlah: Number(f.jumlah), min: Number(f.min) }]);
    setF({ nama: '', satuan: 'pcs', jumlah: 0, min: 5 });
  };
  return (
    <div className="row">
      <label>Nama barang<input value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} /></label>
      <label>Satuan<input style={{ width: 90 }} value={f.satuan} onChange={(e) => setF({ ...f, satuan: e.target.value })} /></label>
      <label>Stok awal<input type="number" style={{ width: 90 }} value={f.jumlah} onChange={(e) => setF({ ...f, jumlah: e.target.value })} /></label>
      <label>Batas aman<input type="number" style={{ width: 90 }} value={f.min} onChange={(e) => setF({ ...f, min: e.target.value })} /></label>
      <button className="btn main" onClick={simpan}>Simpan barang</button>
    </div>
  );
}

export default function Page() {
  return <Tabs tabs={[{ label: 'Daftar stok', content: <Daftar /> }, { label: 'Barang baru', content: <Tambah /> }]} />;
}
