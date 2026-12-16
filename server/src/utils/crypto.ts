import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  scrypt,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

const SCRYPT_KEYLEN = 64;

/**
 * Hashes a password or 4-digit security PIN using Node scrypt + random 16-byte salt.
 */
export async function hashSecret(plain: string, pepper = ''): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scryptAsync(`${plain}${pepper}`, salt, SCRYPT_KEYLEN)) as Buffer;
  return `${salt}:${derived.toString('hex')}`;
}

/**
 * Verifies a plaintext password/PIN against a stored `salt:hash` string in constant time.
 */
export async function verifySecret(
  plain: string,
  stored: string,
  pepper = '',
): Promise<boolean> {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const expectedBuffer = Buffer.from(keyHex, 'hex');
  const derived = (await scryptAsync(`${plain}${pepper}`, salt, SCRYPT_KEYLEN)) as Buffer;

  if (expectedBuffer.length !== derived.length) return false;
  return timingSafeEqual(expectedBuffer, derived);
}

/**
 * Deterministic SHA-256 hex hash for high-entropy tokens and expiring OTPs.
 */
export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/**
 * Constant-time string hash comparison for OTP & token verification.
 */
export function timingSafeHashEquals(aHex: string, bHex: string): boolean {
  const bufA = Buffer.from(aHex, 'hex');
  const bufB = Buffer.from(bHex, 'hex');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Generates a cryptographically secure 6-digit OTP using CSPRNG.
 */
export function generateNumericOtp(): string {
  return String(randomInt(100000, 1000000));
}

/**
 * Generates an HMAC-SHA256 signature for short-lived QR gate passes or webhooks.
 */
export function signHmacPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}
