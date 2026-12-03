import { NextResponse } from "next/server";
import { saveSiteConfigAndSync, verifyEditorPassword } from "@/lib/siteConfig.server";

export async function POST(request) {
  try {
    const { password, config, githubToken } = (await request.json()) ?? {};
    if (!verifyEditorPassword(password)) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!config || typeof config !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid site config payload" }, { status: 400 });
    }
    const result = await saveSiteConfigAndSync({ config, githubToken });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to save site configuration" },
      { status: 500 }
    );
  }
}

