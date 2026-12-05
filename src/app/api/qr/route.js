import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { QR_STEP_SEC, currentSlot, signQr } from '@/lib/qr';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: 'Server belum diatur.' }, { status: 500 });
  }
  const auth = req.headers.get('authorization') || '';
  const jwt = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!jwt) return NextResponse.json({ error: 'Harus login terlebih dahulu.' }, { status: 401 });

  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  const { data: { user }, error: uErr } = await db.auth.getUser(jwt);
  if (uErr || !user) return NextResponse.json({ error: 'Sesi login tidak valid.' }, { status: 401 });

  let { data: pf } = await db.from('profil').select('absen_token').eq('owner_id', user.id).maybeSingle();
  if (!pf) {
    const ins = await db.from('profil').insert({ owner_id: user.id }).select('absen_token').single();
    pf = ins.data;
  }
  if (!pf?.absen_token) return NextResponse.json({ error: 'Token profil tidak ditemukan.' }, { status: 500 });

  const now = Date.now();
  const slot = currentSlot(now);
  const sig = signQr(pf.absen_token, slot);
  const remainingMs = (slot + 1) * QR_STEP_SEC * 1000 - now;

  return NextResponse.json({
    token: pf.absen_token,
    slot,
    sig,
    step: QR_STEP_SEC,
    remainingMs,
  });
}
