import { PrismaClient } from '@prisma/client';
import { env } from '../config/env.js';

/**
 * Ensures Prisma disables server-side prepared statements when connecting through
 * PgBouncer / Supabase Transaction Pooler (port 6543), preventing Postgres error 26000
 * ("prepared statement does not exist") and 42P05 ("already exists").
 */
function buildPrismaDatabaseUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const isTxPooler =
      parsed.port === '6543' || parsed.hostname.includes('pooler.supabase.com');
    if (isTxPooler && !parsed.searchParams.has('pgbouncer')) {
      parsed.searchParams.set('pgbouncer', 'true');
    }
    if (parsed.hostname.includes('pooler.supabase.com') && !parsed.searchParams.has('sslmode')) {
      parsed.searchParams.set('sslmode', 'require');
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: buildPrismaDatabaseUrl(env.DATABASE_URL),
      },
    },
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
