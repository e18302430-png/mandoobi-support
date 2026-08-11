import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "nabd.sqlite");
export const CAPTURES_DIR = path.join(DATA_DIR, "captures");

fs.mkdirSync(CAPTURES_DIR, { recursive: true });

declare global {
  var __nabdDb: DatabaseSync | undefined;
}

function openDb(): DatabaseSync {
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS rounds (
      id TEXT PRIMARY KEY,
      worker_name TEXT NOT NULL,
      vehicle_label TEXT NOT NULL,
      neighborhood TEXT NOT NULL,
      started_at TEXT NOT NULL,
      ended_at TEXT,
      frames_captured INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      round_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      domain_code INTEGER NOT NULL,
      domain_label TEXT NOT NULL,
      issue_label TEXT NOT NULL,
      severity TEXT NOT NULL,
      confidence REAL NOT NULL,
      lat REAL,
      lng REAL,
      neighborhood TEXT NOT NULL,
      street TEXT,
      image_path TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      reviewed_at TEXT,
      reviewer TEXT,
      source TEXT NOT NULL,
      notes TEXT,
      FOREIGN KEY (round_id) REFERENCES rounds(id)
    );

    CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
    CREATE INDEX IF NOT EXISTS idx_reports_round ON reports(round_id);
  `);
  return db;
}

export function getDb(): DatabaseSync {
  if (!global.__nabdDb) {
    global.__nabdDb = openDb();
  }
  return global.__nabdDb;
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
