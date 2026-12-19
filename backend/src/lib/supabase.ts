import { verifyCredentials } from '@supabase/server/core';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

function isRealSupabaseValue(val: string): boolean {
  if (!val) return false;
  const lower = val.toLowerCase();
  return (
    !lower.includes('your_project_ref') &&
    !lower.includes('your_supabase_') &&
    !val.includes('••') &&
    !val.includes('...')
  );
}

const supabaseUrl = isRealSupabaseValue(env.SUPABASE_URL) ? env.SUPABASE_URL : '';
const publishableKey = isRealSupabaseValue(env.SUPABASE_PUBLISHABLE_KEY)
  ? env.SUPABASE_PUBLISHABLE_KEY
  : isRealSupabaseValue(env.SUPABASE_ANON_KEY)
    ? env.SUPABASE_ANON_KEY
    : '';
const secretKey = isRealSupabaseValue(env.SUPABASE_SECRET_KEY)
  ? env.SUPABASE_SECRET_KEY
  : isRealSupabaseValue(env.SUPABASE_SERVICE_ROLE_KEY)
    ? env.SUPABASE_SERVICE_ROLE_KEY
    : '';
const jwksUrlStr = isRealSupabaseValue(env.SUPABASE_JWKS_URL)
  ? env.SUPABASE_JWKS_URL
  : supabaseUrl
    ? `${supabaseUrl.replace(/\/+$/, '')}/auth/v1/.well-known/jwks.json`
    : '';

export const isSupabaseConfigured = Boolean(supabaseUrl && (jwksUrlStr || publishableKey || secretKey));
export const isSupabaseAdminConfigured = Boolean(supabaseUrl && secretKey);

const activeApiKey = secretKey || publishableKey;

export const supabaseServerClient: SupabaseClient | null =
  supabaseUrl && activeApiKey
    ? createClient(supabaseUrl, activeApiKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
          detectSessionInUrl: false,
        },
      })
    : null;

export interface VerifiedSupabaseIdentity {
  id: string;
  email?: string;
  phone?: string;
  user_metadata: Record<string, unknown>;
}

/**
 * Cryptographically verifies a Supabase Access JWT via `@supabase/server/core` (JWKS)
 * and falls back to `supabase.auth.getUser(token)` if needed.
 */
export async function verifySupabaseAccessToken(
  token: string,
): Promise<VerifiedSupabaseIdentity> {
  if (!isSupabaseConfigured) {
    throw new AppError(
      503,
      'SUPABASE_NOT_CONFIGURED',
      'Supabase Auth is not configured. Set SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and SUPABASE_JWKS_URL in server/.env.',
    );
  }

  if (jwksUrlStr) {
    const jwks = new URL(jwksUrlStr);
    const { data, error } = await verifyCredentials(
      { token, apikey: null },
      {
        auth: 'user',
        audience: 'authenticated',
        issuer: `${supabaseUrl.replace(/\/+$/, '')}/auth/v1`,
        env: {
          url: supabaseUrl,
          publishableKeys: publishableKey ? { default: publishableKey } : {},
          secretKeys: secretKey ? { default: secretKey } : {},
          jwks,
        },
      },
    );

    if (error || !data?.userClaims?.id) {
      throw new AppError(
        401,
        'INVALID_TOKEN',
        error?.message || 'Supabase JWT verification failed',
      );
    }

    const rawPhone =
      typeof data.jwtClaims?.phone === 'string' && data.jwtClaims.phone
        ? data.jwtClaims.phone
        : undefined;

    return {
      id: data.userClaims.id,
      email: data.userClaims.email,
      phone: rawPhone,
      user_metadata: data.userClaims.userMetadata ?? {},
    };
  }

  if (!supabaseServerClient) {
    throw new AppError(
      503,
      'SUPABASE_NOT_CONFIGURED',
      'Supabase Auth client is unavailable on backend.',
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

  return {
    id: data.user.id,
    email: data.user.email,
    phone: data.user.phone,
    user_metadata: (data.user.user_metadata ?? {}) as Record<string, unknown>,
  };
}

/**
 * Provisions a user in Supabase Auth:
 * - Uses `auth.admin.createUser` (instant confirmed login) when `SUPABASE_SECRET_KEY` is configured.
 * - Falls back to `auth.signUp` (sends real email verification link) when only the publishable key is configured.
 */
export async function provisionSupabaseAuthUser(payload: {
  email?: string | null;
  phone?: string | null;
  password?: string;
  fullName: string;
  role: 'OWNER' | 'STAFF' | 'STUDENT';
}): Promise<string | null> {
  if (!supabaseServerClient) {
    return null;
  }

  if (isSupabaseAdminConfigured) {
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

  // Publishable-key fallback: register user via Supabase Auth signUp (requires email confirmation click)
  if (!payload.email || !payload.password || payload.password.length < 8) {
    return null;
  }

  try {
    const { data, error } = await supabaseServerClient.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: {
          full_name: payload.fullName,
          phone: payload.phone ?? undefined,
          requested_role: payload.role,
        },
      },
    });
    if (error || !data.user?.id) {
      return null;
    }
    return data.user.id;
  } catch {
    return null;
  }
}
