import crypto from 'crypto';

export const QR_STEP_SEC = 30; // QR berganti otomatis tiap 30 detik
export const QR_GRACE_SLOTS = 2; // Masih diterima s.d. 2 slot sebelumnya (~60-90 detik) agar kru sempat scan wajah

const secret = () => process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const currentSlot = (now = Date.now()) => Math.floor(now / (QR_STEP_SEC * 1000));

export const signQr = (token, slot) =>
  crypto.createHmac('sha256', secret()).update(`${token}:${slot}`).digest('hex').slice(0, 16);

export const verifyQr = (token, slotInput, sig) => {
  if (!secret() || !token || typeof sig !== 'string' || sig.length !== 16) return false;
  const slot = Number(slotInput);
  if (!Number.isInteger(slot)) return false;
  const nowSlot = currentSlot();
  if (slot > nowSlot || nowSlot - slot > QR_GRACE_SLOTS) return false;
  const expected = signQr(token, slot);
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(sig, 'utf8'));
  } catch {
    return false;
  }
};
