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

const optionalPhoneSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (val) => {
      if (!val) return true;
      const digits = val.replace(/\D/g, '');
      return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
    },
    'Enter a valid 10-digit Indian mobile number',
  )
  .transform((val) => (val ? normalizeIndianPhone(val) : undefined));

/**
 * Syncs an authenticated Supabase user into PostgreSQL (`STUDENT` or new-branch `OWNER` only).
 * `STAFF` accounts can only be provisioned internally by an OWNER to prevent privilege escalation.
 */
export const supabaseSyncSchema = z
  .object({
    fullName: z.string().trim().min(2).max(80).optional(),
    phone: optionalPhoneSchema,
    role: z.enum(['STUDENT', 'OWNER']).optional().default('STUDENT'),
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
    if (data.role === 'OWNER' && data.libraryName && data.libraryName.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['libraryName'],
        message: 'Library name must be at least 3 characters',
      });
    }
  });

export const changePinSchema = z.object({
  currentPin: z
    .string()
    .regex(/^\d{4}$/, 'Current PIN must be 4 digits')
    .optional(),
  newPin: z.string().regex(/^\d{4}$/, 'New PIN must be exactly 4 digits'),
});
