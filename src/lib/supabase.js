import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://wgixftnxzoyopkexazhv.supabase.co';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_UoB0qkFcetQmuGFUJRKbcQ_CnzkInTh';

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
