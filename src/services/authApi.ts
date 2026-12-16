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

export interface AuthResponsePayload {
  success: true;
  accessToken: string;
  user: BackendUserDto;
}

/**
 * In-memory Access JWT storage (never persisted to localStorage to mitigate XSS theft).
 */
let accessTokenMemory: string | null = null;

export function getAccessToken(): string | null {
  return accessTokenMemory;
}

export function setAccessToken(token: string | null): void {
  accessTokenMemory = token;
}

export function mapBackendRoleToFrontend(
  role: BackendUserDto['role'],
): AuthRoleId {
  if (role === 'OWNER') return 'owner';
  if (role === 'STAFF') return 'staff';
  return 'student';
}

export function branchLabelToCode(branchLabel: string): string {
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
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (accessTokenMemory) {
    headers.set('Authorization', `Bearer ${accessTokenMemory}`);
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

  if (res.status === 401 && retryOnAuth && !path.startsWith('/auth/')) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return requestJson<T>(path, options, false);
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

export async function loginWithPassword(
  identifier: string,
  password: string,
): Promise<AuthResponsePayload> {
  const data = await requestJson<AuthResponsePayload>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    },
    false,
  );
  setAccessToken(data.accessToken);
  return data;
}

export async function registerAccount(payload: {
  fullName: string;
  phone: string;
  email?: string;
  password: string;
  role: 'STUDENT' | 'OWNER';
  branchCode?: string;
  libraryName?: string;
  libraryAddress?: string;
  ownerPin?: string;
}): Promise<AuthResponsePayload> {
  const data = await requestJson<AuthResponsePayload>(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    false,
  );
  setAccessToken(data.accessToken);
  return data;
}

export async function sendOtpCode(
  phone: string,
  purpose: 'LOGIN' | 'RESET_PASSWORD',
): Promise<{ success: boolean; message: string; devOtpPreview?: string }> {
  return requestJson('/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ phone, purpose }),
  }, false);
}

export async function verifyOtpLogin(payload: {
  phone: string;
  otp: string;
  purpose: 'LOGIN' | 'RESET_PASSWORD';
  newPassword?: string;
}): Promise<AuthResponsePayload> {
  const data = await requestJson<AuthResponsePayload>(
    '/auth/verify-otp',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    false,
  );
  setAccessToken(data.accessToken);
  return data;
}

export async function refreshAccessToken(): Promise<boolean> {
  try {
    const res = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) {
      setAccessToken(null);
      return false;
    }
    const data = (await res.json()) as { accessToken?: string };
    if (!data.accessToken) {
      setAccessToken(null);
      return false;
    }
    setAccessToken(data.accessToken);
    return true;
  } catch {
    setAccessToken(null);
    return false;
  }
}

export async function restoreAuthenticatedUser(): Promise<BackendUserDto | null> {
  if (!accessTokenMemory) {
    const ok = await refreshAccessToken();
    if (!ok) return null;
  }
  try {
    const data = await requestJson<{ success: true; user: BackendUserDto }>(
      '/auth/me',
      { method: 'GET' },
      false,
    );
    return data.user;
  } catch {
    setAccessToken(null);
    return null;
  }
}

export async function logoutSession(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Ignore network failures on client cleanup
  } finally {
    setAccessToken(null);
  }
}
