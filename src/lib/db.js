import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

/**
 * Resolves the database connection URL using an explicit, fail-closed policy:
 * 
 * 1. Netlify Production Runtime (NETLIFY=true):
 *    - Strictly requires a valid PostgreSQL connection string in DATABASE_URL.
 *    - Never silently falls back to SQLite in production.
 *    - Hard fails if DATABASE_URL is missing, invalid, or starts with 'file:'.
 * 
 * 2. Remote Staging Override (Local machine connecting to staging PostgreSQL):
 *    - Strictly requires BOTH `APP_ENV=staging` AND `ALLOW_STAGING_DB=true`.
 *    - Validates that the staging connection string is not a production database.
 * 
 * 3. Local Development (Default):
 *    - Strictly binds to local offline SQLite (file:./prisma/dev.db).
 *    - Hard blocks if any remote PostgreSQL DATABASE_URL is present without explicit staging flags,
 *      preventing any accidental local connection to a production database.
 */
function resolveDatabaseUrl() {
  const isNetlify = process.env.NETLIFY === 'true';
  const isStagingAuthorized = (
    process.env.APP_ENV === 'staging' && 
    process.env.ALLOW_STAGING_DB === 'true'
  );

  // -------------------------------------------------------------------------
  // 1. NETLIFY PRODUCTION RUNTIME (FAIL-CLOSED)
  // -------------------------------------------------------------------------
  if (isNetlify) {
    const prodUrl = process.env.DATABASE_URL;

    if (!prodUrl || (!prodUrl.startsWith('postgresql://') && !prodUrl.startsWith('postgres://'))) {
      throw new Error(
        "[FATAL CONFIGURATION ERROR] Netlify production requires a valid PostgreSQL connection string in DATABASE_URL. " +
        "Fallback to SQLite in production is strictly disabled to prevent ephemeral data loss."
      );
    }

    if (prodUrl.startsWith('file:')) {
      throw new Error(
        "[SECURITY VIOLATION] SQLite file URL detected in Netlify production! " +
        "Production runtime requires persistent PostgreSQL storage."
      );
    }

    return prodUrl;
  }

  // -------------------------------------------------------------------------
  // 2. REMOTE STAGING OVERRIDE (EXPLICIT DUAL OPT-IN ONLY)
  // -------------------------------------------------------------------------
  if (isStagingAuthorized) {
    const stagingUrl = process.env.STAGING_DATABASE_URL || process.env.DATABASE_URL;

    if (!stagingUrl || (!stagingUrl.startsWith('postgresql://') && !stagingUrl.startsWith('postgres://'))) {
      throw new Error(
        "[STAGING CONFIGURATION ERROR] Remote staging requires a valid PostgreSQL connection string in STAGING_DATABASE_URL."
      );
    }

    // Safety guard: prevent pointing staging to a production database URL
    if (stagingUrl.toLowerCase().includes('prod') && !stagingUrl.toLowerCase().includes('staging')) {
      throw new Error(
        "[CRITICAL SECURITY BLOCK] The staging URL appears to reference a production database! Connection rejected."
      );
    }

    console.warn("⚠️  [NOTICE] Connected to remote PostgreSQL STAGING database.");
    return stagingUrl;
  }

  // -------------------------------------------------------------------------
  // 3. LOCAL DEVELOPMENT (DEFAULT) - STRICT OFFLINE SQLITE
  // -------------------------------------------------------------------------
  const rawUrl = process.env.DATABASE_URL;
  if (rawUrl && (rawUrl.startsWith('postgresql://') || rawUrl.startsWith('postgres://'))) {
    throw new Error(
      "[SECURITY SHIELD TRIGGERED] A remote PostgreSQL DATABASE_URL was detected during local execution, " +
      "but local development is strictly restricted to local SQLite (file:./prisma/dev.db) to protect remote databases.\n" +
      "-> To develop locally with SQLite (default): Remove or unset DATABASE_URL.\n" +
      "-> To connect to remote staging intentionally: Set BOTH APP_ENV=staging and ALLOW_STAGING_DB=true with STAGING_DATABASE_URL."
    );
  }

  const baseDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();

  // Resolve local SQLite dev.db path across workspace locations
  const candidates = [
    path.join(process.cwd(), 'prisma', 'dev.db'),
    path.join(process.cwd(), 'CODEX_SYSTEM', 'codex-system', 'prisma', 'dev.db'),
    path.join(baseDir, '..', '..', 'prisma', 'dev.db'),
    path.join(baseDir, '..', 'prisma', 'dev.db'),
    path.join(baseDir, 'prisma', 'dev.db')
  ];

  let localDb = null;
  for (const c of candidates) {
    try {
      if (c && fs.existsSync(/*turbopackIgnore: true*/ c)) {
        localDb = c;
        break;
      }
    } catch {}
  }

  if (!localDb) {
    localDb = path.resolve(process.cwd(), 'prisma', 'dev.db');
  }

  return `file:${localDb.replace(/\\/g, '/')}`;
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

// Single correct Prisma client initialization
export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}

export default db;
