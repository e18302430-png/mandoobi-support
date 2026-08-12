import { NextRequest, NextResponse } from "next/server";
import { processFrame } from "@/lib/reports";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { roundId, image, mediaType, lat, lng, street } = body ?? {};

  if (!roundId || !image) {
    return NextResponse.json(
      { error: "roundId و image مطلوبان" },
      { status: 400 }
    );
  }

  const base64 = String(image).replace(/^data:image\/\w+;base64,/, "");

  try {
    const result = await processFrame({
      roundId,
      imageBase64: base64,
      mediaType: mediaType === "image/png" ? "image/png" : "image/jpeg",
      lat: typeof lat === "number" ? lat : null,
      lng: typeof lng === "number" ? lng : null,
      street: street ?? null,
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === "round_not_found") {
      return NextResponse.json({ error: "الجولة غير موجودة" }, { status: 404 });
    }
    console.error(err);
    return NextResponse.json({ error: "تعذر تحليل الإطار" }, { status: 500 });
  }
}
