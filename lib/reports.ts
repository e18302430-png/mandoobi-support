import { getPool, ensureSchema, newId } from "./db";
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
  status: string;
  reviewed_at: string | null;
  reviewer: string | null;
  source: string;
  notes: string | null;
  worker_name?: string;
  vehicle_label?: string;
}

export async function startRound(input: {
  workerName: string;
  vehicleLabel: string;
  neighborhood: string;
}): Promise<RoundRow> {
  await ensureSchema();
  const pool = getPool();
  const id = newId("R");
  const startedAt = new Date().toISOString();
  await pool.query(
    `INSERT INTO rounds (id, worker_name, vehicle_label, neighborhood, started_at, frames_captured)
     VALUES ($1, $2, $3, $4, $5, 0)`,
    [id, input.workerName, input.vehicleLabel, input.neighborhood, startedAt]
  );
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

export async function endRound(id: string): Promise<void> {
  await ensureSchema();
  const pool = getPool();
  await pool.query(`UPDATE rounds SET ended_at = $1 WHERE id = $2`, [
    new Date().toISOString(),
    id,
  ]);
}

export async function getRound(id: string): Promise<RoundRow | undefined> {
  await ensureSchema();
  const pool = getPool();
  const res = await pool.query(`SELECT * FROM rounds WHERE id = $1`, [id]);
  return res.rows[0] as RoundRow | undefined;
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
  await ensureSchema();
  const pool = getPool();
  const round = await getRound(input.roundId);
  if (!round) throw new Error("round_not_found");

  await pool.query(
    `UPDATE rounds SET frames_captured = frames_captured + 1 WHERE id = $1`,
    [input.roundId]
  );

  const result = await detectViolation(input.imageBase64, input.mediaType);

  if (!result.violationFound) {
    return { violation: false, demo: isDemoMode() };
  }

  const cutoff = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
  const dup = await pool.query(
    `SELECT id FROM reports
     WHERE round_id = $1 AND domain_code = $2 AND issue_label = $3 AND created_at > $4
     ORDER BY created_at DESC LIMIT 1`,
    [input.roundId, result.domainCode, result.issueLabel, cutoff]
  );

  if ((dup.rowCount ?? 0) > 0) {
    return { violation: false, demo: isDemoMode() };
  }

  const id = newId(
    round.vehicle_label.replace(/[^A-Za-z0-9]/g, "").slice(0, 6) || "DMM"
  );
  const createdAt = new Date().toISOString();
  const imageBuffer = Buffer.from(input.imageBase64, "base64");

  await pool.query(
    `INSERT INTO reports (
      id, round_id, created_at, domain_code, domain_label, issue_label, severity,
      confidence, lat, lng, neighborhood, street, image, status, source, notes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'pending', $14, $15)`,
    [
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
      imageBuffer,
      isDemoMode() ? "demo" : "ai",
      result.notes,
    ]
  );

  const report = await getReport(id);
  return { violation: true, report, demo: isDemoMode() };
}

export async function listReports(status?: string): Promise<ReportRow[]> {
  await ensureSchema();
  const pool = getPool();
  const query = `
    SELECT r.id, r.round_id, r.created_at, r.domain_code, r.domain_label, r.issue_label,
           r.severity, r.confidence, r.lat, r.lng, r.neighborhood, r.street, r.status,
           r.reviewed_at, r.reviewer, r.source, r.notes, ro.worker_name, ro.vehicle_label
    FROM reports r JOIN rounds ro ON ro.id = r.round_id
    ${status && status !== "all" ? "WHERE r.status = $1" : ""}
    ORDER BY r.created_at DESC
    LIMIT 200
  `;
  const res =
    status && status !== "all"
      ? await pool.query(query, [status])
      : await pool.query(query);
  return res.rows as ReportRow[];
}

export async function reviewReport(
  id: string,
  status: "approved" | "rejected",
  reviewer: string
): Promise<ReportRow | undefined> {
  await ensureSchema();
  const pool = getPool();
  await pool.query(
    `UPDATE reports SET status = $1, reviewed_at = $2, reviewer = $3 WHERE id = $4`,
    [status, new Date().toISOString(), reviewer, id]
  );
  return getReport(id);
}

export async function getReport(id: string): Promise<ReportRow | undefined> {
  await ensureSchema();
  const pool = getPool();
  const res = await pool.query(
    `SELECT id, round_id, created_at, domain_code, domain_label, issue_label, severity,
            confidence, lat, lng, neighborhood, street, status, reviewed_at, reviewer,
            source, notes
     FROM reports WHERE id = $1`,
    [id]
  );
  return res.rows[0] as ReportRow | undefined;
}

export async function getReportImage(
  id: string
): Promise<Buffer | undefined> {
  await ensureSchema();
  const pool = getPool();
  const res = await pool.query(`SELECT image FROM reports WHERE id = $1`, [id]);
  return res.rows[0]?.image as Buffer | undefined;
}
