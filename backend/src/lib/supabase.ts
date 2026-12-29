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

export interface ProvisionSupabaseResult {
  uid: string | null;
  mode: 'admin' | 'signup_email' | 'none';
  error?: string;
}

/**
 * Provisions a user in Supabase Auth and returns the real result/error (never silently swallows failures).
 * - Uses `auth.admin.createUser` (instant confirmed login) when `SUPABASE_SECRET_KEY` is configured.
 * - Falls back to `auth.signUp` (sends real email verification link) when only the publishable key is configured.
 */
export async function provisionSupabaseAuthUserDetailed(payload: {
  email?: string | null;
  phone?: string | null;
  password?: string;
  fullName: string;
  role: 'OWNER' | 'STAFF' | 'STUDENT';
  /** When true, skips the `auth.signUp` email-verification fallback if admin key is missing. */
  skipEmailSignupFallback?: boolean;
}): Promise<ProvisionSupabaseResult> {
  if (!supabaseServerClient) {
    return {
      uid: null,
      mode: 'none',
      error: 'Supabase Auth client is not configured on backend',
    };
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
        return {
          uid: null,
          mode: 'admin',
          error: error?.message || 'Supabase admin user creation failed',
        };
      }
      return { uid: data.user.id, mode: 'admin' };
    } catch (err) {
      return {
        uid: null,
        mode: 'admin',
        error: err instanceof Error ? err.message : 'Supabase admin request failed',
      };
    }
  }

  if (payload.skipEmailSignupFallback) {
    return {
      uid: null,
      mode: 'none',
      error:
        'Email verification fallback is temporarily disabled. Configure SUPABASE_SECRET_KEY on backend to auto-confirm staff login.',
    };
  }

  // Publishable-key fallback: register user via Supabase Auth signUp (requires email confirmation click)
  if (!payload.email) {
    return {
      uid: null,
      mode: 'none',
      error: 'Email address is required to create a Supabase login',
    };
  }
  if (!payload.password || payload.password.length < 8) {
    return {
      uid: null,
      mode: 'none',
      error: 'Password must be at least 8 characters',
    };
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
      return {
        uid: null,
        mode: 'signup_email',
        error: error?.message || 'Supabase signUp failed',
      };
    }
    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        uid: null,
        mode: 'signup_email',
        error:
          'This email is already registered in Supabase Auth. Use a different email or reset the existing password.',
      };
    }
    return { uid: data.user.id, mode: 'signup_email' };
  } catch (err) {
    return {
      uid: null,
      mode: 'signup_email',
      error: err instanceof Error ? err.message : 'Supabase signUp request failed',
    };
  }
}

/**
 * Backward-compatible wrapper returning only the Supabase user ID or null.
 */
export async function provisionSupabaseAuthUser(payload: {
  email?: string | null;
  phone?: string | null;
  password?: string;
  fullName: string;
  role: 'OWNER' | 'STAFF' | 'STUDENT';
}): Promise<string | null> {
  const result = await provisionSupabaseAuthUserDetailed(payload);
  return result.uid;
}
