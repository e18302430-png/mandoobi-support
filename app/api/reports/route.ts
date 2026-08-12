import { NextRequest, NextResponse } from "next/server";
import { listReports } from "@/lib/reports";

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status") ?? "pending";
  const reports = await listReports(status);
  return NextResponse.json({ reports });
}
