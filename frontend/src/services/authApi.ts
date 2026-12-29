import { isSupabaseFrontendConfigured, supabase } from '../lib/supabase';
import type { AuthRoleId } from '../types/dashboard';

export interface BackendUserDto {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  role: 'OWNER' | 'STAFF' | 'STUDENT';
  branchId: string;
  twoFactorEnabled: boolean;
  branch: {
    id: string;
    code: string;
    name: string;
  } | null;
  studentProfile: {
    id: string;
    studentCode: string;
    status: string;
  } | null;
}

const PENDING_SIGNUP_META_KEY = 'ams_pending_supabase_profile';

export { isSupabaseFrontendConfigured };

export async function getAccessToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export function mapBackendRoleToFrontend(
  role: BackendUserDto['role'],
): AuthRoleId {
  if (role === 'OWNER') return 'owner';
  if (role === 'STAFF') return 'staff';
  return 'student';
}

export interface PublicBranchOption {
  id: string;
  code: string;
  name: string;
  address: string;
  openingHours: string;
}

export async function fetchPublicBranches(): Promise<PublicBranchOption[]> {
  const res = await fetch('/api/auth/branches', { method: 'GET' });
  if (!res.ok) return [];
  const data = (await res.json()) as { success?: boolean; branches?: PublicBranchOption[] };
  return Array.isArray(data.branches) ? data.branches : [];
}

export function branchLabelToCode(branchLabel: string): string {
  const codeMatch = /\b(BR-\d{2,})\b/i.exec(branchLabel);
  if (codeMatch) return codeMatch[1].toUpperCase();
  const lower = branchLabel.toLowerCase();
  if (lower.includes('fc')) return 'BR-02';
  if (lower.includes('kothrud')) return 'BR-03';
  return 'BR-01';
}

class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function parseErrorResponse(res: Response): Promise<ApiError> {
  try {
    const data = (await res.json()) as {
      error?: {
        code?: string;
        message?: string;
        details?: Record<string, string[] | undefined>;
      };
    };
    const code = data?.error?.code ?? 'REQUEST_FAILED';
    let message = data?.error?.message ?? `Request failed (${res.status})`;

    const fieldErrors = data?.error?.details;
    if (fieldErrors && typeof fieldErrors === 'object') {
      const firstIssue = Object.values(fieldErrors).flat().find(Boolean);
      if (firstIssue) message = firstIssue;
    }

    return new ApiError(res.status, code, message);
  } catch {
    return new ApiError(res.status, 'NETWORK_ERROR', `Server error (${res.status})`);
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  retryOnAuth = true,
  explicitToken?: string,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  const token = explicitToken ?? (await getAccessToken());
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      0,
      'SERVER_UNREACHABLE',
      'Backend server is offline. Start PostgreSQL & server (`npm run dev` in server/).',
    );
  }

  if (res.status === 401 && retryOnAuth && supabase) {
    const { data, error } = await supabase.auth.refreshSession();
    if (!error && data.session?.access_token) {
      return requestJson<T>(path, options, false, data.session.access_token);
    }
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as T;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  return requestJson<T>(path, options, true);
}

function assertSupabaseReady() {
  if (!supabase || !isSupabaseFrontendConfigured) {
    throw new Error(
      'Supabase Auth is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in `.env`.',
    );
  }
  return supabase;
}

function readPendingSignupMeta(): Record<string, unknown> {
  try {
    const raw = window.sessionStorage.getItem(PENDING_SIGNUP_META_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function clearPendingSignupMeta() {
  try {
    window.sessionStorage.removeItem(PENDING_SIGNUP_META_KEY);
  } catch {
    // Ignore storage failure
  }
}

async function resolveOrSyncBackendProfile(
  accessToken: string,
  syncPayload?: Record<string, unknown>,
): Promise<BackendUserDto> {
  try {
    const me = await requestJson<{ success: true; user: BackendUserDto }>(
      '/auth/me',
      { method: 'GET' },
      false,
      accessToken,
    );
    clearPendingSignupMeta();
    return me.user;
  } catch (err) {
    if (err instanceof ApiError && err.code === 'PROFILE_NOT_SYNCED') {
      const pendingMeta = readPendingSignupMeta();
      const synced = await requestJson<{ success: true; user: BackendUserDto }>(
        '/auth/supabase/sync',
        {
          method: 'POST',
          body: JSON.stringify({ ...pendingMeta, ...(syncPayload ?? {}) }),
        },
        false,
        accessToken,
      );
      clearPendingSignupMeta();
      return synced.user;
    }
    throw err;
  }
}

export async function loginWithSupabaseEmail(
  email: string,
  password: string,
): Promise<BackendUserDto> {
  const client = assertSupabaseReady();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.session?.access_token) {
    throw new Error(error?.message || 'Invalid Supabase login credentials');
  }

  return resolveOrSyncBackendProfile(data.session.access_token);
}

export async function sendSupabasePhoneOtp(phone10Digits: string): Promise<void> {
  const client = assertSupabaseReady();
  const e164 = `+91${phone10Digits.replace(/\D/g, '').slice(-10)}`;
  const { error } = await client.auth.signInWithOtp({
    phone: e164,
  });
  if (error) {
    throw new Error(error.message || 'Failed to send Supabase SMS OTP');
  }
}

export async function verifySupabasePhoneOtp(
  phone10Digits: string,
  otpCode: string,
): Promise<BackendUserDto> {
  const client = assertSupabaseReady();
  const e164 = `+91${phone10Digits.replace(/\D/g, '').slice(-10)}`;
  const { data, error } = await client.auth.verifyOtp({
    phone: e164,
    token: otpCode.trim(),
    type: 'sms',
  });

  if (error || !data.session?.access_token) {
    throw new Error(error?.message || 'Invalid or expired OTP code');
  }

  return resolveOrSyncBackendProfile(data.session.access_token, {
    phone: e164,
    role: 'STUDENT',
  });
}

export async function registerWithSupabase(payload: {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  role: 'STUDENT' | 'OWNER';
  branchCode?: string;
  libraryName?: string;
  libraryAddress?: string;
  ownerPin?: string;
}): Promise<{ needsEmailVerification: boolean; user?: BackendUserDto; message?: string }> {
  const client = assertSupabaseReady();

  const syncMeta: Record<string, unknown> = {
    fullName: payload.fullName,
    phone: payload.phone,
    role: payload.role,
    branchCode: payload.branchCode,
    libraryName: payload.libraryName,
    libraryAddress: payload.libraryAddress,
    ownerPin: payload.ownerPin,
  };

  try {
    window.sessionStorage.setItem(PENDING_SIGNUP_META_KEY, JSON.stringify(syncMeta));
  } catch {
    // Ignore storage failure
  }

  // Try backend auto-confirm registration first (testing bypass when AUTO_CONFIRM_REGISTER is enabled).
  // Falls back transparently to Supabase email-verification signup when disabled on backend.
  try {
    const directRes = await requestJson<{ success: true; user: BackendUserDto }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({
          ...syncMeta,
          email: payload.email.trim(),
          password: payload.password,
        }),
      },
      false,
    );
    const { data: signInData, error: signInErr } = await client.auth.signInWithPassword({
      email: payload.email.trim(),
      password: payload.password,
    });
    if (signInErr || !signInData.session?.access_token) {
      throw new Error(
        signInErr?.message ||
          'Account created! Please sign in with your email and password.',
      );
    }
    clearPendingSignupMeta();
    return {
      needsEmailVerification: false,
      user: directRes.user,
    };
  } catch (err) {
    const canFallbackToEmailSignup =
      err instanceof ApiError &&
      (err.code === 'AUTO_CONFIRM_DISABLED' ||
        err.code === 'SUPABASE_ADMIN_NOT_CONFIGURED' ||
        err.status === 404);
    if (!canFallbackToEmailSignup) {
      throw err;
    }
  }

  const { data, error } = await client.auth.signUp({
    email: payload.email.trim(),
    password: payload.password,
    options: {
      data: {
        full_name: payload.fullName,
        phone: payload.phone,
        requested_role: payload.role,
        ...(payload.role === 'OWNER'
          ? {
              library_name: payload.libraryName,
              library_address: payload.libraryAddress,
            }
          : payload.branchCode
            ? {
                branch_code: payload.branchCode,
              }
            : {}),
      },
    },
  });

  if (error) {
    throw new Error(error.message || 'Supabase registration failed');
  }

  // Supabase anti-enumeration returns an empty identities array when email already exists in Auth.
  if (
    data.user &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    throw new Error(
      'This email is already registered in Supabase Auth. Sign in with your existing password, click Forgot password to reset it, or use a new email address.',
    );
  }

  if (!data.session?.access_token) {
    return {
      needsEmailVerification: true,
      message: `Verification link sent to ${payload.email.trim()}. Open your email inbox, confirm your account, and then Sign In.`,
    };
  }

  const synced = await requestJson<{ success: true; user: BackendUserDto }>(
    '/auth/supabase/sync',
    {
      method: 'POST',
      body: JSON.stringify(syncMeta),
    },
    false,
    data.session.access_token,
  );
  clearPendingSignupMeta();
  return {
    needsEmailVerification: false,
    user: synced.user,
  };
}

export async function resendSupabaseVerificationEmail(
  email: string,
): Promise<void> {
  const client = assertSupabaseReady();
  const { error } = await client.auth.resend({
    type: 'signup',
    email: email.trim(),
  });
  if (error) {
    throw new Error(error.message || 'Unable to resend verification email');
  }
}

export async function sendSupabasePasswordReset(email: string): Promise<void> {
  const client = assertSupabaseReady();
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: window.location.origin,
  });
  if (error) {
    throw new Error(error.message || 'Unable to send password reset email');
  }
}

export async function restoreAuthenticatedUser(): Promise<BackendUserDto | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return null;

  try {
    return await resolveOrSyncBackendProfile(token);
  } catch {
    return null;
  }
}

export async function logoutSession(): Promise<void> {
  try {
    const token = await getAccessToken();
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  } catch {
    // Ignore backend audit failure on client cleanup
  } finally {
    if (supabase) {
      await supabase.auth.signOut();
    }
  }
}
