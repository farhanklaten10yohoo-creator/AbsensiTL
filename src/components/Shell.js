'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { StoreProvider } from '@/lib/store';
import { supabase } from '@/lib/supabase';

export const NAV = [
  ['/dashboard', 'D', 'Dashboard'],
  ['/absensi', 'A', 'Absensi & Plotting'],
  ['/camp', 'C', 'Camp & Housekeeping'],
  ['/laundry', 'L', 'Laundry'],
  ['/stok', 'S', 'Stok'],
  ['/laporan', 'R', 'Laporan Harian'],
];

export default function Shell({ children }) {
  const [open, setOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(undefined); // undefined = belum dicek
  const path = usePathname();
  const router = useRouter();

  const toggleMenu = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setMobileOpen((v) => !v);
    } else {
      setOpen((v) => !v);
    }
  };

  useEffect(() => {
    if (!supabase) { setUser(null); return; }
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace('/login'); else setUser(data.session.user);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, sess) => { if (!sess) router.replace('/login'); });
    return () => sub.subscription.unsubscribe();
  }, [router]);

  if (user === null) return <div className="content"><div className="warn">Supabase belum diatur. Isi <code>.env.local</code> lalu jalankan ulang <code>npm run dev</code>.</div></div>;
  if (!user) return <div className="content">Memeriksa login...</div>;

  const current = NAV.find(([href]) => path.startsWith(href));
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const keluar = async () => { await supabase.auth.signOut(); router.replace('/login'); };

  return (
    <StoreProvider user={user}>
      <div className={`app ${open ? '' : 'collapsed'} ${mobileOpen ? 'drawer-open' : ''}`}>
        {mobileOpen && <div className="backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />}
        <aside>
          <div className="brand"><b>TL</b><span>Camp & Laundry</span></div>
          <nav>
            {NAV.map(([href, ico, label]) => (
              <Link key={href} href={href} title={label} className={path.startsWith(href) ? 'on' : ''} onClick={() => setMobileOpen(false)}>
                <i>{ico}</i><span>{label}</span>
              </Link>
            ))}
          </nav>
        </aside>
        <main>
          <header>
            <button
              className="ghost icon-btn"
              onClick={toggleMenu}
              aria-label={open ? 'Sembunyikan menu' : 'Tampilkan menu'}
              title="Menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <h1>{current ? current[2] : ''}</h1>
            <time suppressHydrationWarning>{today}</time>
            <span>{user.email.split('@')[0]}</span>
            <button className="ghost" onClick={keluar}>Keluar</button>
          </header>
          <div className="content">{children}</div>
        </main>
      </div>
    </StoreProvider>
  );
}
