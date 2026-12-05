import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyQr } from '@/lib/qr';

export const dynamic = 'force-dynamic';
const TZ = 'Asia/Makassar';
const BATAS = 0.5; // makin kecil makin ketat (0.4 ketat, 0.6 longgar)
const jarak = (a, b) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));
const err = (msg, status) => NextResponse.json({ error: msg }, { status });

export async function POST(req) {
  const { token, descriptor, slot, sig } = await req.json().catch(() => ({}));
  if (!token || !Array.isArray(descriptor) || descriptor.length !== 128) return err('Data tidak valid.', 400);
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return err('Server belum diatur (SUPABASE_SERVICE_ROLE_KEY).', 500);
  if (!verifyQr(token, slot, sig)) return err('QR absen sudah kedaluwarsa atau tidak valid. Scan ulang QR terbaru di layar TL.', 403);

  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const { data: pf } = await db.from('profil').select('owner_id').eq('absen_token', token).maybeSingle();
  if (!pf) return err('Link absen tidak berlaku.', 404);

  // Pencocokan dilakukan di server, hanya terhadap kru milik TL pemilik link
  const { data: kru } = await db.from('kru').select('id,nama,face').eq('owner_id', pf.owner_id).not('face', 'is', null);
  let best = null, bd = Infinity;
  for (const k of kru || []) { const d = jarak(descriptor, k.face); if (d < bd) { bd = d; best = k; } }
  if (!best || bd > BATAS) return err('Wajah tidak dikenali. Coba lagi, atau hubungi TL.', 401);

  const tanggal = new Date().toLocaleDateString('sv-SE', { timeZone: TZ });
  const { data: ada } = await db.from('absensi').select('status,jam_masuk').eq('kru_id', best.id).eq('tanggal', tanggal).maybeSingle();
  if (ada?.status === 'Hadir' && ada.jam_masuk) return NextResponse.json({ nama: best.nama, jam: ada.jam_masuk, sudah: true });

  const jam = new Date().toISOString();
  const { error } = await db.from('absensi').upsert(
    { owner_id: pf.owner_id, kru_id: best.id, tanggal, status: 'Hadir', jam_masuk: jam, metode: 'wajah' },
    { onConflict: 'kru_id,tanggal' });
  if (error) return err('Gagal menyimpan absen.', 500);
  return NextResponse.json({ nama: best.nama, jam });
}
