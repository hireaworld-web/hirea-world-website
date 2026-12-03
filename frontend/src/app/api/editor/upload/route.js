import { NextResponse } from "next/server";
import { saveUploadedImage, verifyEditorPassword } from "@/lib/siteConfig.server";

export async function POST(request) {
  try {
    const { password, filename, dataUrl, githubToken } = (await request.json()) ?? {};
    if (!verifyEditorPassword(password)) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const result = await saveUploadedImage({ filename, dataUrl, githubToken });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to upload image" },
      { status: 400 }
    );
  }
}
