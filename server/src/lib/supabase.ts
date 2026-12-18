import { createClient, type SupabaseClient, type User as SupabaseAuthUser } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

function isRealSupabaseValue(val: string): boolean {
  if (!val) return false;
  const lower = val.toLowerCase();
  return !lower.includes('your_project_ref') && !lower.includes('your_supabase_');
}

export const isSupabaseConfigured =
  isRealSupabaseValue(env.SUPABASE_URL) &&
  (isRealSupabaseValue(env.SUPABASE_SERVICE_ROLE_KEY) ||
    isRealSupabaseValue(env.SUPABASE_ANON_KEY));

export const isSupabaseAdminConfigured =
  isRealSupabaseValue(env.SUPABASE_URL) &&
  isRealSupabaseValue(env.SUPABASE_SERVICE_ROLE_KEY);

const activeKey = isRealSupabaseValue(env.SUPABASE_SERVICE_ROLE_KEY)
  ? env.SUPABASE_SERVICE_ROLE_KEY
  : env.SUPABASE_ANON_KEY;

export const supabaseServerClient: SupabaseClient | null = isSupabaseConfigured
  ? createClient(env.SUPABASE_URL, activeKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    })
  : null;

/**
 * Cryptographically & authoritatively verifies a Supabase Access JWT against Supabase Auth.
 */
export async function verifySupabaseAccessToken(
  token: string,
): Promise<SupabaseAuthUser> {
  if (!supabaseServerClient) {
    throw new AppError(
      503,
      'SUPABASE_NOT_CONFIGURED',
      'Supabase Auth is not configured on backend. Set SUPABASE_URL and SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY) in server/.env.',
    );
  }

  const { data, error } = await supabaseServerClient.auth.getUser(token);
  if (error || !data.user) {
    throw new AppError(
      401,
      'INVALID_TOKEN',
      error?.message || 'Supabase session token is invalid or expired',
    );
  }
  return data.user;
}

/**
 * Best-effort admin provisioning in Supabase Auth when Staff/Owner creates an account internally.
 */
export async function provisionSupabaseAuthUser(payload: {
  email?: string | null;
  phone?: string | null;
  password?: string;
  fullName: string;
  role: 'OWNER' | 'STAFF' | 'STUDENT';
}): Promise<string | null> {
  if (!supabaseServerClient || !isSupabaseAdminConfigured) {
    return null;
  }

  try {
    const { data, error } = await supabaseServerClient.auth.admin.createUser({
      email: payload.email || undefined,
      phone: payload.phone || undefined,
      password: payload.password,
      email_confirm: Boolean(payload.email),
      phone_confirm: Boolean(payload.phone),
      user_metadata: {
        full_name: payload.fullName,
        requested_role: payload.role,
      },
    });
    if (error || !data.user) {
      return null;
    }
    return data.user.id;
  } catch {
    return null;
  }
}
