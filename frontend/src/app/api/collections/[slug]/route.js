import { NextResponse } from "next/server";
import { readSiteConfig } from "@/lib/siteConfig.server";
import { getCollectionItems } from "@/lib/collection";

export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const { slug } = await params;
  const item = getCollectionItems(await readSiteConfig()).find((entry) => entry.slug === slug);
  if (!item) {
    return NextResponse.json(
      { ok: false, error: "Piece not found in the hiréa collection." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, data: item });
}
