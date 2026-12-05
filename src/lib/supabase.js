import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Supabase Auth memakai email, jadi username diubah menjadi email di belakang layar.
export const EMAIL_DOMAIN = 'tl.local';
export const toEmail = (username) => `${username.trim().toLowerCase()}@${EMAIL_DOMAIN}`;

export const supabase = url && key
  ? createClient(url, key, {
      auth: {
        storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
