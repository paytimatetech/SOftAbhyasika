import { z } from 'zod';

/**
 * Normalizes Indian mobile numbers to strict 10-digit +91 format (`+919820144521`).
 */
export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  return `+91${digits.slice(-10)}`;
}

const phoneSchema = z
  .string()
  .trim()
  .refine((val) => {
    const digits = val.replace(/\D/g, '');
    return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
  }, 'Enter a valid 10-digit Indian mobile number')
  .transform(normalizeIndianPhone);

const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password too long')
  .refine(
    (pw) => /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw),
    'Password must include uppercase, lowercase, and a number',
  );

/**
 * Self-registration explicitly restricts role to STUDENT or new-library OWNER.
 * STAFF accounts can ONLY be provisioned by an authenticated OWNER to block privilege escalation.
 */
export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2).max(80),
    phone: phoneSchema,
    email: z.string().trim().email().optional().or(z.literal('')),
    password: strongPasswordSchema,
    role: z.enum(['STUDENT', 'OWNER']).default('STUDENT'),
    branchCode: z.string().trim().min(2).max(20).optional(),
    libraryName: z.string().trim().min(3).max(100).optional(),
    libraryAddress: z.string().trim().min(5).max(200).optional(),
    ownerPin: z
      .string()
      .regex(/^\d{4}$/, 'Owner security PIN must be exactly 4 digits')
      .optional(),
    examGoal: z.string().trim().max(60).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'OWNER' && !data.libraryName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['libraryName'],
        message: 'Library name is required when creating a new Owner workspace',
      });
    }
    if (data.role === 'OWNER' && !data.ownerPin) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ownerPin'],
        message: '4-digit Owner security PIN is required for Owner accounts',
      });
    }
  });

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Phone or email is required').max(120),
  password: z.string().min(4, 'Password is required').max(72),
});

export const sendOtpSchema = z.object({
  phone: phoneSchema,
  purpose: z.enum(['LOGIN', 'RESET_PASSWORD']).default('LOGIN'),
});

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
  purpose: z.enum(['LOGIN', 'RESET_PASSWORD']).default('LOGIN'),
  newPassword: strongPasswordSchema.optional(),
});

export const changePinSchema = z.object({
  currentPassword: z.string().min(4).max(72),
  newPin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits'),
});
