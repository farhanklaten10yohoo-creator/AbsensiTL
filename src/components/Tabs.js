'use client';
import { useState } from 'react';

// tabs = [{ label: 'Absensi', content: <Komponen /> }, ...]
export default function Tabs({ tabs }) {
  const [i, setI] = useState(0);
  return (
    <>
      <div className="tabs" role="tablist">
        {tabs.map((t, n) => (
          <button key={t.label} role="tab" aria-selected={n === i} className={n === i ? 'on' : ''} onClick={() => setI(n)}>
            {t.label}
          </button>
        ))}
      </div>
      <section className="panel">{tabs[i].content}</section>
    </>
  );
}
