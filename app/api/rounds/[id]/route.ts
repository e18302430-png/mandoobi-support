import { NextRequest, NextResponse } from "next/server";
import { endRound, getRound } from "@/lib/reports";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const round = await getRound(id);
  if (!round) {
    return NextResponse.json({ error: "الجولة غير موجودة" }, { status: 404 });
  }
  await endRound(id);
  return NextResponse.json({ round: await getRound(id) });
}
