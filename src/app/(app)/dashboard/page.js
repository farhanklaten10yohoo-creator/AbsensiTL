'use client';
import Link from 'next/link';
import { useStore, AREAS, LAUNDRY_STEPS } from '@/lib/store';

export default function Dashboard() {
  const { s } = useStore();
  const hadir = s.kru.filter((k) => k.status === 'Hadir');
  const berjalan = (n) => s.rooms.filter((r) => r.status === n).length;
  const huniAktif = s.rooms.filter((r) => r.status !== 'kosong').length;
  const bersih = berjalan('bersih');
  const laundrySelesai = s.laundry.filter((l) => l.status === 'Selesai').length;
  const menipis = s.stock.filter((x) => x.jumlah <= x.min);
  const areaKosong = AREAS.filter((a) => !hadir.some((k) => k.area === a));
  const rusakBuka = s.damages.filter((d) => d.status !== 'Selesai').length;

  return (
    <>
      <div className="stats">
        <div className="stat"><strong>{hadir.length}/{s.kru.length}</strong><span>Kru hadir hari ini</span></div>
        <div className="stat"><strong>{bersih}/{huniAktif}</strong><span>Kamar terisi sudah bersih</span></div>
        <div className="stat"><strong>{laundrySelesai}/{s.laundry.length}</strong><span>Cucian selesai</span></div>
        <div className={`stat ${rusakBuka ? 'bad' : ''}`}><strong>{rusakBuka}</strong><span>Kerusakan belum selesai</span></div>
      </div>
      <div className="two">
        <section className="panel">
          <h3>Perlu ditindaklanjuti</h3>
          {areaKosong.length > 0 && <div className="warn">Area belum ada petugas: {areaKosong.join(', ')}. <Link href="/absensi">Atur plotting</Link></div>}
          {menipis.length > 0 && <div className="warn">Stok menipis: {menipis.map((x) => x.nama).join(', ')}. <Link href="/stok">Lihat stok</Link></div>}
          {areaKosong.length === 0 && menipis.length === 0 && <div className="ok">Semua area punya petugas dan stok aman.</div>}
        </section>
        <section className="panel">
          <h3>Progres laundry</h3>
          {s.laundry.length === 0 ? <p className="empty">Belum ada cucian masuk. <Link href="/laundry">Catat cucian</Link></p> : (
            <table><tbody>{LAUNDRY_STEPS.map((st) => (
              <tr key={st}><td>{st}</td><td>{s.laundry.filter((l) => l.status === st).length} order</td></tr>
            ))}</tbody></table>
          )}
        </section>
      </div>
    </>
  );
}
