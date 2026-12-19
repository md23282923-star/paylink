import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://wgixftnxzoyopkexazhv.supabase.co';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_UoB0qkFcetQmuGFUJRKbcQ_CnzkInTh';

export const DEFERRED_REF_URL = `${SUPABASE_URL}/functions/v1/deferred-ref`;
export const APK_DOWNLOAD_URL =
  'https://github.com/md23282923-star/paylink/releases/download/latest/PayLink.apk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export function phoneToAuthEmail(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  return `${digits || '01700000000'}@paylink.site`;
}

export async function savePendingReferral(refCode) {
  const clean = String(refCode || '').replace(/\D/g, '');
  if (!clean) return;
  try {
    await fetch(DEFERRED_REF_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refCode: clean }),
    });
  } catch {
    // Ignore network failures
  }
}

export async function claimPendingReferral() {
  try {
    const res = await fetch(DEFERRED_REF_URL, { method: 'GET' });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.refCode ? String(data.refCode) : null;
  } catch {
    return null;
  }
}
