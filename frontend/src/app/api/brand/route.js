import { NextResponse } from "next/server";
import { FALLBACK_BRAND_CONTENT } from "@/lib/fallbackData";

export async function GET() {
  return NextResponse.json({
    ok: true,
    data: FALLBACK_BRAND_CONTENT,
  });
}
