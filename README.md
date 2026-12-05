# TL Camp & Laundry

## Setup (sekali)
1. Supabase > SQL Editor: jalankan isi `supabase/schema.sql`.
2. Supabase > Authentication > Providers > Email: matikan "Confirm email".
3. Supabase > Authentication > Users > Add user: email `username@tl.local` + password, centang Auto Confirm.
   Di halaman login, user cukup mengetik `username`. (Domain bisa diganti di `src/lib/supabase.js`.)
4. Salin `.env.local.example` jadi `.env.local`, isi 3 nilainya (Project Settings > API).
5. `npm install` lalu `npm run dev`.

## Absen wajah
- TL: menu Absensi & Plotting > Kru & wajah. Tambah kru, lalu Daftarkan wajah (kamera laptop atau HP).
- Kru: buka link absen milik TL (ada di tab yang sama) di HP masing-masing, tekan Absen sekarang.
- Kamera di HP hanya jalan lewat HTTPS. Untuk dipakai di HP, deploy (misalnya Vercel) dan isi 3 env di sana.
  http://localhost hanya berfungsi di komputer yang sama.
