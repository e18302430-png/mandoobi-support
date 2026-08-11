import { NextRequest, NextResponse } from "next/server";
import { getReport, reviewReport } from "@/lib/reports";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const { status, reviewer } = body ?? {};

  if (status !== "approved" && status !== "rejected") {
    return NextResponse.json({ error: "حالة غير صالحة" }, { status: 400 });
  }
  if (!(await getReport(id))) {
    return NextResponse.json({ error: "البلاغ غير موجود" }, { status: 404 });
  }

  const report = await reviewReport(id, status, reviewer || "ضابط الارتباط");
  return NextResponse.json({ report });
}
