import { NextResponse } from "next/server";
import { FALLBACK_COLLECTION } from "@/lib/fallbackData";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const featured = searchParams.get("featured");

  let items = [...FALLBACK_COLLECTION];

  if (category && category.toLowerCase() !== "all") {
    const cat = category.toLowerCase();
    items = items.filter((item) => item.category.toLowerCase() === cat);
  }

  if (featured === "true") {
    items = items.filter((item) => item.featured);
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.fabric.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }

  const categories = ["All", ...new Set(FALLBACK_COLLECTION.map((i) => i.category))];

  return NextResponse.json({
    ok: true,
    count: items.length,
    categories,
    data: items,
  });
}
