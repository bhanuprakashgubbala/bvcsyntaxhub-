import { PrismaClient } from '@prisma/client';

/**
 * Resolves the PostgreSQL connection string for Prisma Client runtime.
 *
 * - On Netlify production (NETLIFY=true): strictly requires a valid PostgreSQL
 *   connection string in DATABASE_URL (Supabase Transaction Pooler, port 6543,
 *   with ?pgbouncer=true&sslmode=require). Fails closed if missing or SQLite.
 * - Locally: uses DATABASE_URL (PostgreSQL) from .env.local. Fails clearly if
 *   missing or pointing to a SQLite file URL, since Prisma Client is now
 *   generated for PostgreSQL.
 */
function resolveDatabaseUrl() {
  const url = process.env.DATABASE_URL;

  if (!url || !url.trim()) {
    throw new Error(
      '[DATABASE CONFIGURATION ERROR] DATABASE_URL is missing. ' +
      'Set DATABASE_URL to your Supabase PostgreSQL Transaction Pooler URI ' +
      '(port 6543, ?pgbouncer=true&sslmode=require).'
    );
  }

  const trimmed = url.trim().replace(/^["']|["']$/g, '');

  if (trimmed.startsWith('file:')) {
    throw new Error(
      '[DATABASE CONFIGURATION ERROR] SQLite file URL detected in DATABASE_URL, ' +
      'but this application is configured for PostgreSQL (Supabase).'
    );
  }

  if (!trimmed.startsWith('postgresql://') && !trimmed.startsWith('postgres://')) {
    throw new Error(
      '[DATABASE CONFIGURATION ERROR] DATABASE_URL must start with postgresql:// or postgres://.'
    );
  }

  return trimmed;
}

const globalForPrisma = globalThis;

function createPrismaClient() {
  const dbUrl = resolveDatabaseUrl();
  return new PrismaClient({
    datasources: {
      db: {
        url: dbUrl,
      },
    },
  });
}

// Single Prisma client instance reused across invocations
export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}

export default db;
