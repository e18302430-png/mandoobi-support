import path from "node:path";
import fs from "node:fs";
import { getDb, newId, CAPTURES_DIR } from "./db";
import { detectViolation, isDemoMode } from "./detection";

export interface RoundRow {
  id: string;
  worker_name: string;
  vehicle_label: string;
  neighborhood: string;
  started_at: string;
  ended_at: string | null;
  frames_captured: number;
}

export interface ReportRow {
  id: string;
  round_id: string;
  created_at: string;
  domain_code: number;
  domain_label: string;
  issue_label: string;
  severity: string;
  confidence: number;
  lat: number | null;
  lng: number | null;
  neighborhood: string;
  street: string | null;
  image_path: string;
  status: string;
  reviewed_at: string | null;
  reviewer: string | null;
  source: string;
  notes: string | null;
  worker_name?: string;
  vehicle_label?: string;
}

export function startRound(input: {
  workerName: string;
  vehicleLabel: string;
  neighborhood: string;
}): RoundRow {
  const db = getDb();
  const id = newId("R");
  const startedAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO rounds (id, worker_name, vehicle_label, neighborhood, started_at, frames_captured)
     VALUES (?, ?, ?, ?, ?, 0)`
  ).run(id, input.workerName, input.vehicleLabel, input.neighborhood, startedAt);
  return {
    id,
    worker_name: input.workerName,
    vehicle_label: input.vehicleLabel,
    neighborhood: input.neighborhood,
    started_at: startedAt,
    ended_at: null,
    frames_captured: 0,
  };
}

export function endRound(id: string): void {
  const db = getDb();
  db.prepare(`UPDATE rounds SET ended_at = ? WHERE id = ?`).run(
    new Date().toISOString(),
    id
  );
}

export function getRound(id: string): RoundRow | undefined {
  const db = getDb();
  return db.prepare(`SELECT * FROM rounds WHERE id = ?`).get(id) as
    | RoundRow
    | undefined;
}

const DUPLICATE_WINDOW_MS = 8000;

export async function processFrame(input: {
  roundId: string;
  imageBase64: string;
  mediaType: "image/jpeg" | "image/png";
  lat: number | null;
  lng: number | null;
  street: string | null;
}): Promise<{ violation: boolean; report?: ReportRow; demo: boolean }> {
  const db = getDb();
  const round = getRound(input.roundId);
  if (!round) throw new Error("round_not_found");

  db.prepare(
    `UPDATE rounds SET frames_captured = frames_captured + 1 WHERE id = ?`
  ).run(input.roundId);

  const result = await detectViolation(input.imageBase64, input.mediaType);

  if (!result.violationFound) {
    return { violation: false, demo: isDemoMode() };
  }

  const cutoff = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
  const dup = db
    .prepare(
      `SELECT id FROM reports
       WHERE round_id = ? AND domain_code = ? AND issue_label = ? AND created_at > ?
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(input.roundId, result.domainCode, result.issueLabel, cutoff);

  if (dup) {
    return { violation: false, demo: isDemoMode() };
  }

  const id = newId(round.vehicle_label.replace(/[^A-Za-z0-9]/g, "").slice(0, 6) || "DMM");
  const createdAt = new Date().toISOString();
  const imageFileName = `${id}.jpg`;
  fs.writeFileSync(
    path.join(CAPTURES_DIR, imageFileName),
    Buffer.from(input.imageBase64, "base64")
  );

  db.prepare(
    `INSERT INTO reports (
      id, round_id, created_at, domain_code, domain_label, issue_label, severity,
      confidence, lat, lng, neighborhood, street, image_path, status, source, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`
  ).run(
    id,
    input.roundId,
    createdAt,
    result.domainCode,
    result.domainLabel,
    result.issueLabel,
    result.severity,
    result.confidence,
    input.lat,
    input.lng,
    round.neighborhood,
    input.street,
    imageFileName,
    isDemoMode() ? "demo" : "ai",
    result.notes
  );

  const report = db.prepare(`SELECT * FROM reports WHERE id = ?`).get(id) as unknown as ReportRow;
  return { violation: true, report, demo: isDemoMode() };
}

export function listReports(status?: string): ReportRow[] {
  const db = getDb();
  const query = `
    SELECT r.*, ro.worker_name, ro.vehicle_label
    FROM reports r JOIN rounds ro ON ro.id = r.round_id
    ${status && status !== "all" ? "WHERE r.status = ?" : ""}
    ORDER BY r.created_at DESC
    LIMIT 200
  `;
  const rows =
    status && status !== "all"
      ? db.prepare(query).all(status)
      : db.prepare(query).all();
  return rows as unknown as ReportRow[];
}

export function reviewReport(
  id: string,
  status: "approved" | "rejected",
  reviewer: string
): ReportRow | undefined {
  const db = getDb();
  db.prepare(
    `UPDATE reports SET status = ?, reviewed_at = ?, reviewer = ? WHERE id = ?`
  ).run(status, new Date().toISOString(), reviewer, id);
  return db.prepare(`SELECT * FROM reports WHERE id = ?`).get(id) as unknown as
    | ReportRow
    | undefined;
}

export function getReport(id: string): ReportRow | undefined {
  const db = getDb();
  return db.prepare(`SELECT * FROM reports WHERE id = ?`).get(id) as unknown as
    | ReportRow
    | undefined;
}
