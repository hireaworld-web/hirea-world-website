import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATA_FILE = path.join(process.env.VERCEL ? "/tmp" : process.cwd(), "hirea-newsletter.json");

export async function POST(request) {
  try {
    const { email } = (await request.json()) ?? {};
    if (!email || !EMAIL_RE.test(String(email).trim())) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const normalized = String(email).trim().toLowerCase();
    let list = [];
    try {
      const raw = await fs.readFile(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }

    const existing = list.find((item) => item.email === normalized);
    if (existing) {
      return NextResponse.json({
        ok: true,
        message: "You are already on the hiréa atelier journal list.",
        data: existing,
      });
    }

    const subscriber = {
      id: `SUB-${Date.now()}`,
      email: normalized,
      subscribedAt: new Date().toISOString(),
    };
    list.unshift(subscriber);
    await fs.writeFile(DATA_FILE, JSON.stringify(list, null, 2), "utf8");

    return NextResponse.json(
      {
        ok: true,
        message: "Welcome to hiréa WORLD. You are subscribed to private previews and studio notes.",
        data: subscriber,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload" }, { status: 400 });
  }
}
