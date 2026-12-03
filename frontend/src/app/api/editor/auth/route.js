import { NextResponse } from "next/server";
import { verifyEditorPassword } from "@/lib/siteConfig.server";

export async function POST(request) {
  try {
    const { password } = (await request.json()) ?? {};
    if (!verifyEditorPassword(password)) {
      return NextResponse.json(
        { ok: false, error: "Incorrect password. Please enter the valid editor password." },
        { status: 401 }
      );
    }
    return NextResponse.json({
      ok: true,
      message: "Editor mode unlocked.",
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}

