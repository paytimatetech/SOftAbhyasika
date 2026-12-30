import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1024).max(65535).default(4000),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .refine(
      (val) => val.startsWith('postgresql://') || val.startsWith('postgres://'),
      'DATABASE_URL must be a valid PostgreSQL connection string',
    ),
  CORS_ORIGIN: z
    .string()
    .min(1, 'CORS_ORIGIN is required')
    .transform((raw) =>
      raw
        .split(',')
        .map((origin) => origin.trim().replace(/^["']|["']$/g, '').replace(/\/+$/, ''))
        .filter(Boolean),
    ),
  JWT_ACCESS_SECRET: z
    .string()
    .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters long'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters long'),
  QR_HMAC_SECRET: z
    .string()
    .min(32, 'QR_HMAC_SECRET must be at least 32 characters long'),
  OWNER_PIN_PEPPER: z
    .string()
    .min(16, 'OWNER_PIN_PEPPER must be at least 16 characters long'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  SUPABASE_URL: z.string().trim().optional().default(''),
  SUPABASE_PUBLISHABLE_KEY: z.string().trim().optional().default(''),
  SUPABASE_SECRET_KEY: z.string().trim().optional().default(''),
  SUPABASE_JWKS_URL: z.string().trim().optional().default(''),
  SUPABASE_ANON_KEY: z.string().trim().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().trim().optional().default(''),
  // Temporary toggle: bypasses Supabase email verification via admin.createUser.
  // Currently defaults to true (email verification OFF) everywhere until email is configured.
  // Set AUTO_CONFIRM_REGISTER=false (or change default back to env.NODE_ENV !== 'production') to re-enable.
  AUTO_CONFIRM_REGISTER: z.enum(['true', 'false']).optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment configuration:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

export const isAutoConfirmRegisterEnabled =
  env.AUTO_CONFIRM_REGISTER !== undefined
    ? env.AUTO_CONFIRM_REGISTER === 'true'
    : true;
