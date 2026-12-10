import { NextResponse } from "next/server";
import { readSiteConfig } from "@/lib/siteConfig.server";
import { filterCollection, getCollectionCategories, getCollectionItems } from "@/lib/collection";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const all = getCollectionItems(await readSiteConfig());
  const items = filterCollection(all, {
    category: searchParams.get("category") || "All",
    search: searchParams.get("search") || "",
    featured: searchParams.get("featured") === "true",
  });

  return NextResponse.json({
    ok: true,
    count: items.length,
    categories: getCollectionCategories(all),
    data: items,
  });
}
