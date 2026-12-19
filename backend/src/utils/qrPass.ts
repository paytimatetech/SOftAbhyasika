import crypto from 'node:crypto';
import { env } from '../config/env.js';

export interface QrPassPayload {
  v: 1;
  code: string;
  branchId: string;
  iat: number; // unix seconds
  exp: number; // unix seconds
}

const PREFIX = 'AMSQR1';
const DEFAULT_TTL_SECONDS = 300; // 5 minutes rotating pass

function computeSignature(bodyB64: string): string {
  return crypto
    .createHmac('sha256', env.QR_HMAC_SECRET)
    .update(`${PREFIX}.${bodyB64}`)
    .digest('base64url');
}

/**
 * Generates an HMAC-SHA256 signed, expiring QR attendance token bound to a student & branch.
 */
export function signStudentQrPass(input: {
  studentCode: string;
  branchId: string;
  ttlSeconds?: number;
}): { token: string; expiresAtIso: string; ttlSeconds: number } {
  const nowSec = Math.floor(Date.now() / 1000);
  const ttl = input.ttlSeconds ?? DEFAULT_TTL_SECONDS;
  const payload: QrPassPayload = {
    v: 1,
    code: input.studentCode,
    branchId: input.branchId,
    iat: nowSec,
    exp: nowSec + ttl,
  };
  const bodyB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = computeSignature(bodyB64);
  return {
    token: `${PREFIX}.${bodyB64}.${sig}`,
    expiresAtIso: new Date((nowSec + ttl) * 1000).toISOString(),
    ttlSeconds: ttl,
  };
}

/**
 * Cryptographically verifies a signed `AMSQR1.*` attendance QR pass using timing-safe comparison.
 */
export function verifyStudentQrPass(token: string):
  | { valid: true; payload: QrPassPayload }
  | { valid: false; reason: 'MALFORMED' | 'INVALID_SIGNATURE' | 'EXPIRED' } {
  const parts = token.trim().split('.');
  if (parts.length !== 3 || parts[0] !== PREFIX) {
    return { valid: false, reason: 'MALFORMED' };
  }
  const [, bodyB64, providedSig] = parts;
  if (!bodyB64 || !providedSig) {
    return { valid: false, reason: 'MALFORMED' };
  }

  const expectedSig = computeSignature(bodyB64);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false, reason: 'INVALID_SIGNATURE' };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(bodyB64, 'base64url').toString('utf8'),
    ) as QrPassPayload;
    if (
      parsed.v !== 1 ||
      typeof parsed.code !== 'string' ||
      typeof parsed.branchId !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return { valid: false, reason: 'MALFORMED' };
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (parsed.exp < nowSec) {
      return { valid: false, reason: 'EXPIRED' };
    }
    return { valid: true, payload: parsed };
  } catch {
    return { valid: false, reason: 'MALFORMED' };
  }
}

export function isSignedQrToken(raw: string): boolean {
  return raw.trim().startsWith(`${PREFIX}.`);
}
