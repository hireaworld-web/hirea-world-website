import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { verifyEditorPassword } from "@/lib/siteConfig.server";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATA_FILE = path.join(process.env.VERCEL ? "/tmp" : process.cwd(), "hirea-inquiries.json");

async function readInquiries() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// List submissions (editor password required, header x-editor-password)
export async function GET(request) {
  if (!verifyEditorPassword(request.headers.get("x-editor-password") || "")) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const inquiries = await readInquiries();
  return NextResponse.json({
    ok: true,
    count: inquiries.length,
    data: inquiries,
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, phone, inquiryType, preferredDate, message } = body ?? {};
    const errors = {};

    if (!name || String(name).trim().length < 2) {
      errors.name = "Please enter your full name (minimum 2 characters).";
    }
    if (!email || !EMAIL_RE.test(String(email).trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!message || String(message).trim().length < 10) {
      errors.message = "Please share a message of at least 10 characters.";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ ok: false, error: "Validation failed", errors }, { status: 400 });
    }

    const inquiry = {
      id: `HIR-${Math.floor(100000 + Math.random() * 900000)}`,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : "",
      inquiryType: inquiryType ? String(inquiryType).trim() : "Private Atelier Appointment",
      preferredDate: preferredDate ? String(preferredDate).trim() : "",
      message: String(message).trim(),
      status: "received",
      createdAt: new Date().toISOString(),
    };

    const inquiries = await readInquiries();
    inquiries.unshift(inquiry);
    await fs.writeFile(DATA_FILE, JSON.stringify(inquiries, null, 2), "utf8");

    return NextResponse.json(
      {
        ok: true,
        message:
          "Thank you for reaching out to hiréa. Our atelier team will respond within 24 hours.",
        data: inquiry,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload" }, { status: 400 });
  }
}
