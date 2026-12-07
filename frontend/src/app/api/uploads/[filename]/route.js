import fsSync from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MIME_MAP = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function resolveUploadFile(filename) {
  const safe = path.basename(String(filename || ""));
  const cwd = process.cwd();
  const frontendDir = fsSync.existsSync(path.join(cwd, "frontend", "public"))
    ? path.join(cwd, "frontend")
    : cwd;
  return path.join(frontendDir, "public", "uploads", safe);
}

export async function GET(_request, { params }) {
  const { filename } = await params;
  const filePath = resolveUploadFile(filename);
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": MIME_MAP[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Image not found" }, { status: 404 });
  }
}

