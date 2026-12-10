import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getUploadDirs } from "@/lib/siteConfig.server";

export const dynamic = "force-dynamic";

const MIME_MAP = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export async function GET(_request, { params }) {
  const { filename } = await params;
  const safe = path.basename(String(filename || ""));
  for (const dir of getUploadDirs()) {
    const filePath = path.join(dir, safe);
    let data;
    try {
      data = await fs.readFile(filePath);
    } catch {
      continue;
    }
    const ext = path.extname(filePath).toLowerCase();
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": MIME_MAP[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }
  return NextResponse.json({ ok: false, error: "Image not found" }, { status: 404 });
}

