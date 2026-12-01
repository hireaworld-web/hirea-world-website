import { NextResponse } from "next/server";
import { FALLBACK_COLLECTION } from "@/lib/fallbackData";

export async function GET(_request, { params }) {
  const { slug } = await params;
  const item = FALLBACK_COLLECTION.find((entry) => entry.slug === slug);
  if (!item) {
    return NextResponse.json(
      { ok: false, error: "Piece not found in the hiréa collection." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, data: item });
}
