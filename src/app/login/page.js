'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, toEmail } from '@/lib/supabase';

export default function Login() {
  const router = useRouter();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const masuk = async (e) => {
    e.preventDefault();
    if (!supabase) { setErr('Supabase belum diatur. Isi .env.local dulu.'); return; }
    setBusy(true); setErr('');
    const { error } = await supabase.auth.signInWithPassword({ email: toEmail(u), password: p });
    setBusy(false);
    if (error) setErr('Username atau password salah.'); else router.replace('/dashboard');
  };

  return (
    <div className="solo">
      <form className="panel" onSubmit={masuk}>
        <div className="brand dark"><b>TL</b><span>Camp & Laundry</span></div>
        <h2>Masuk</h2>
        <label>Username<input value={u} onChange={(e) => setU(e.target.value)} autoCapitalize="none" autoComplete="username" required /></label>
        <label>Password<input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" required /></label>
        {err && <div className="warn">{err}</div>}
        <button className="btn main" disabled={busy}>{busy ? 'Memeriksa...' : 'Masuk'}</button>
      </form>
    </div>
  );
}
