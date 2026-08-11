import { NextRequest, NextResponse } from "next/server";
import { startRound } from "@/lib/reports";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { workerName, vehicleLabel, neighborhood } = body ?? {};

  if (!workerName || !vehicleLabel || !neighborhood) {
    return NextResponse.json(
      { error: "workerName, vehicleLabel, neighborhood مطلوبة" },
      { status: 400 }
    );
  }

  const round = await startRound({ workerName, vehicleLabel, neighborhood });
  return NextResponse.json({ round });
}
