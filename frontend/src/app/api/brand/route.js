import { NextResponse } from "next/server";
import { readSiteConfig } from "@/lib/siteConfig.server";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await readSiteConfig();
  return NextResponse.json({
    ok: true,
    data,
  });
}
