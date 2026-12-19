import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

function isRealSupabaseValue(val: string): boolean {
  if (!val) return false;
  const lower = val.toLowerCase();
  return !lower.includes('your_project_ref') && !lower.includes('your_supabase_');
}

export const isSupabaseFrontendConfigured =
  isRealSupabaseValue(supabaseUrl) && isRealSupabaseValue(supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseFrontendConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
