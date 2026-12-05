'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';

export const TZ = 'Asia/Makassar'; // WITA, sesuaikan kalau site di zona lain
export const todayStr = () => new Date().toLocaleDateString('sv-SE', { timeZone: TZ });
export const AREAS = ['Blok A (Kamar 1-10)', 'Blok B (Kamar 11-20)', 'Toilet Umum & Koridor', 'Ruang Santai', 'Area Laundry'];
export const LAUNDRY_STEPS = ['Diterima', 'Dicuci', 'Setrika', 'Siap Antar', 'Selesai'];
export const ROOM_STATUS = ['kotor', 'bersih', 'kosong', 'rusak'];
export const DAMAGE_STEPS = ['Dilaporkan', 'Proses', 'Selesai'];
export const uid = () => Math.random().toString(36).slice(2, 9);
export const next = (steps, cur) => steps[(steps.indexOf(cur) + 1) % steps.length];

// Data awal modul lain. Daftar kamar dan stok ini contoh, sesuaikan dengan site.
const blank = () => ({
  rooms: Array.from({ length: 20 }, (_, i) => ({
    id: `${i < 10 ? 'A' : 'B'}${String((i % 10) + 1).padStart(2, '0')}`,
    status: i % 5 === 0 ? 'kosong' : 'kotor',
  })),
  damages: [], laundry: [], complaints: [],
  stock: [
    { id: uid(), nama: 'Deterjen', satuan: 'liter', jumlah: 40, min: 15 },
    { id: uid(), nama: 'Pewangi', satuan: 'liter', jumlah: 12, min: 10 },
    { id: uid(), nama: 'Karbol', satuan: 'liter', jumlah: 8, min: 10 },
    { id: uid(), nama: 'Sabun mandi', satuan: 'pcs', jumlah: 90, min: 40 },
    { id: uid(), nama: 'Tisu', satuan: 'pak', jumlah: 25, min: 10 },
  ],
  p5m: { topik: '', apd: { sepatu: false, sarung: false, masker: false } },
});
const JSON_KEYS = ['rooms', 'damages', 'laundry', 'complaints', 'stock', 'p5m'];

const Ctx = createContext(null);

export function StoreProvider({ user, children }) {
  const [s, setS] = useState({ ...blank(), kru: [] });
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState('');
  const [err, setErr] = useState('');
  const loaded = useRef(false);

  // kru + absensi hari ini (tabel Supabase)
  const loadKru = useCallback(async () => {
    const [k, a] = await Promise.all([
      supabase.from('kru').select('id,nama,peran,face').order('nama'),
      supabase.from('absensi').select('kru_id,status,area,jam_masuk,metode').eq('tanggal', todayStr()),
    ]);
    if (k.error || a.error) throw k.error || a.error;
    const byKru = new Map(a.data.map((x) => [x.kru_id, x]));
    const kru = k.data.map((x) => {
      const r = byKru.get(x.id);
      return { id: x.id, nama: x.nama, peran: x.peran, punyaWajah: !!x.face, status: r?.status || 'Belum', area: r?.area || '', jam: r?.jam_masuk || null, metode: r?.metode || '' };
    });
    setS((p) => ({ ...p, kru }));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        let { data: pf } = await supabase.from('profil').select('absen_token').maybeSingle();
        if (!pf) pf = (await supabase.from('profil').insert({}).select('absen_token').single()).data;
        setToken(pf?.absen_token || '');
        const { data: st } = await supabase.from('app_state').select('data').maybeSingle();
        if (st?.data && Object.keys(st.data).length) setS((p) => ({ ...p, ...st.data }));
        await loadKru();
        loaded.current = true;
        setReady(true);
      } catch (e) { setErr(e.message || String(e)); }
    })();
  }, [loadKru]);

  // Simpan data modul lain ke Supabase (tertunda 0,8 detik setelah perubahan terakhir)
  useEffect(() => {
    if (!loaded.current) return;
    const t = setTimeout(async () => {
      const data = {}; JSON_KEYS.forEach((k) => (data[k] = s[k]));
      const { error } = await supabase.from('app_state').upsert({ owner_id: user.id, data, updated_at: new Date().toISOString() });
      if (error) setErr(error.message);
    }, 800);
    return () => clearTimeout(t);
  }, [s.rooms, s.damages, s.laundry, s.complaints, s.stock, s.p5m, user.id]);

  const set = (k, v) => setS((p) => ({ ...p, [k]: typeof v === 'function' ? v(p[k]) : v }));
  const reset = () => setS((p) => ({ ...p, ...blank() }));

  const run = async (q) => { const { error } = await q; if (error) setErr(error.message); await loadKru(); };
  const upAbs = (kruId, patch) => run(supabase.from('absensi').upsert({ owner_id: user.id, kru_id: kruId, tanggal: todayStr(), ...patch }, { onConflict: 'kru_id,tanggal' }));

  const actions = {
    setStatus: (id, status) => upAbs(id, status === 'Hadir'
      ? { status, metode: 'manual', jam_masuk: new Date().toISOString() }
      : { status, area: null, jam_masuk: null, metode: 'manual' }),
    setArea: (id, area) => upAbs(id, { area: area || null }),
    addKru: (nama, peran) => run(supabase.from('kru').insert({ owner_id: user.id, nama, peran })),
    hapusKru: (id) => run(supabase.from('kru').delete().eq('id', id)),
    enrollFace: (id, face) => run(supabase.from('kru').update({ face }).eq('id', id)),
  };

  if (!ready) return <div className="content">{err ? <div className="warn">Gagal memuat data: {err}</div> : 'Memuat data...'}</div>;
  return <Ctx.Provider value={{ s, set, reset, token, err, setErr, user, ...actions }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
