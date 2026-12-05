import './globals.css';

export const metadata = { title: 'TL Camp & Laundry', description: 'Absensi, plotting, camp, laundry, stok, dan laporan harian' };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
