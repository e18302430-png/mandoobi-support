import { NextRequest, NextResponse } from "next/server";
import { getReportImage } from "@/lib/reports";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const image = await getReportImage(id);
  if (!image) {
    return NextResponse.json({ error: "الصورة غير موجودة" }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=86400",
    },
  });
}
