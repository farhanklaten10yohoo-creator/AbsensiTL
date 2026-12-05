-- Jalankan sekali di Supabase > SQL Editor.
-- Kalau sebelumnya sudah menjalankan schema lama, hapus dulu:
-- drop table if exists kru, absensi, p5m, kamar, kerusakan, laundry, komplain_laundry, stok cascade;

-- Tiap user (TL) punya data sendiri. Semua tabel memakai owner_id = id user yang login.

-- Satu baris per user: token untuk link absen wajah milik TL tersebut
create table profil (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  absen_token text not null unique default replace(gen_random_uuid()::text, '-', '')
);

-- Data modul lain (kamar, kerusakan, laundry, keluhan, stok, P5M) disimpan sebagai satu dokumen per user
create table app_state (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Daftar kru. face = 128 angka hasil pemindaian wajah (bukan foto)
create table kru (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nama text not null,
  peran text not null default 'Roomboy',
  face jsonb,
  dibuat timestamptz not null default now()
);

-- Absensi harian, satu baris per kru per tanggal
create table absensi (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kru_id uuid not null references kru(id) on delete cascade,
  tanggal date not null,
  status text not null default 'Hadir',   -- Hadir | Sakit | Izin | Cuti
  area text,                               -- hasil plotting
  jam_masuk timestamptz,
  metode text not null default 'manual',   -- manual | wajah
  unique (kru_id, tanggal)
);

-- RLS: user hanya bisa melihat dan mengubah barisnya sendiri
do $$
declare t text;
begin
  for t in select unnest(array['profil','app_state','kru','absensi']) loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "milik_sendiri_%s" on %I for all to authenticated
                    using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()))', t, t);
  end loop;
end $$;
