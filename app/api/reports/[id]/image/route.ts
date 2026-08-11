import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { getReport } from "@/lib/reports";
import { CAPTURES_DIR } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const report = getReport(id);
  if (!report) {
    return NextResponse.json({ error: "البلاغ غير موجود" }, { status: 404 });
  }
  const filePath = path.join(CAPTURES_DIR, report.image_path);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "الصورة غير موجودة" }, { status: 404 });
  }
  const data = fs.readFileSync(filePath);
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=86400",
    },
  });
}
