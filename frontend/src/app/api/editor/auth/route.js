import { NextResponse } from "next/server";
import { isEditorPasswordSet, verifyEditorPassword } from "@/lib/siteConfig.server";

export async function POST(request) {
  try {
    const { password } = (await request.json()) ?? {};
    if (!isEditorPasswordSet()) {
      return NextResponse.json(
        { ok: false, error: "No password is set on the server yet. Add EDITOR_PASSWORD in the hosting settings." },
        { status: 503 }
      );
    }
    if (!verifyEditorPassword(password)) {
      await new Promise((resolve) => setTimeout(resolve, 600)); // slows down password guessing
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

