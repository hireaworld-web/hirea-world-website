import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getPersistentDataDir, verifyEditorPassword } from "@/lib/siteConfig.server";

export const dynamic = "force-dynamic";

function inquiriesFile() {
  const dir = getPersistentDataDir() || (process.env.VERCEL ? "/tmp" : process.cwd());
  return path.join(dir, "quick-inquiries.json");
}

async function readAll() {
  try {
    const parsed = JSON.parse(await fs.readFile(inquiriesFile(), "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const clean = (v, max = 200) => String(v ?? "").trim().slice(0, max);

// TODO (email): when email is set up, send `inquiry` to the atelier inbox here.
async function notifyNewInquiry(_inquiry) {}

export async function POST(request) {
  try {
    const body = (await request.json()) ?? {};
    const name = clean(body.name, 100);
    const contact = clean(body.contact, 120);
    const answers = (Array.isArray(body.answers) ? body.answers : [])
      .slice(0, 10)
      .map((a) => ({ question: clean(a?.question), answer: clean(a?.answer) }));

    if (name.length < 2 || contact.length < 5 || answers.length === 0) {
      return NextResponse.json({ ok: false, error: "Please fill in your name and contact details." }, { status: 400 });
    }

    const inquiry = {
      id: `Q-${Date.now().toString(36).toUpperCase()}`,
      name,
      contact,
      answers,
      page: clean(body.page, 100),
      createdAt: new Date().toISOString(),
    };

    const all = await readAll();
    all.unshift(inquiry);
    const file = inquiriesFile();
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(all.slice(0, 5000), null, 2), "utf8");

    try {
      await notifyNewInquiry(inquiry);
    } catch {
      // email failure should not lose the inquiry
    }

    return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not send. Please try again." }, { status: 400 });
  }
}

// List submissions (editor password required): GET /api/quick-inquiry with header x-editor-password
export async function GET(request) {
  if (!verifyEditorPassword(request.headers.get("x-editor-password") || "")) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const all = await readAll();
  return NextResponse.json({ ok: true, count: all.length, data: all });
}
