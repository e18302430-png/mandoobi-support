import { Pool } from "pg";
import crypto from "node:crypto";

declare global {
  var __nabdPool: Pool | undefined;
  var __nabdSchemaReady: Promise<void> | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL غير مُعرَّف. أنشئ قاعدة بيانات Postgres مجانية (مثل Neon) واضبط المتغير."
    );
  }
  const isLocal = /localhost|127\.0\.0\.1/.test(connectionString);
  return new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 3,
  });
}

export function getPool(): Pool {
  if (!global.__nabdPool) {
    global.__nabdPool = createPool();
  }
  return global.__nabdPool;
}

async function initSchema(): Promise<void> {
  const pool = getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS rounds (
      id TEXT PRIMARY KEY,
      worker_name TEXT NOT NULL,
      vehicle_label TEXT NOT NULL,
      neighborhood TEXT NOT NULL,
      started_at TIMESTAMPTZ NOT NULL,
      ended_at TIMESTAMPTZ,
      frames_captured INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      round_id TEXT NOT NULL REFERENCES rounds(id),
      created_at TIMESTAMPTZ NOT NULL,
      domain_code INTEGER NOT NULL,
      domain_label TEXT NOT NULL,
      issue_label TEXT NOT NULL,
      severity TEXT NOT NULL,
      confidence INTEGER NOT NULL,
      lat DOUBLE PRECISION,
      lng DOUBLE PRECISION,
      neighborhood TEXT NOT NULL,
      street TEXT,
      image BYTEA NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      reviewed_at TIMESTAMPTZ,
      reviewer TEXT,
      source TEXT NOT NULL,
      notes TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
    CREATE INDEX IF NOT EXISTS idx_reports_round ON reports(round_id);
  `);
}

// Ensures the schema exists before the first query on this server instance.
// Cheap to re-check (idempotent CREATE ... IF NOT EXISTS) and memoized per
// process so later calls are a no-op await.
export function ensureSchema(): Promise<void> {
  if (!global.__nabdSchemaReady) {
    global.__nabdSchemaReady = initSchema();
  }
  return global.__nabdSchemaReady;
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
