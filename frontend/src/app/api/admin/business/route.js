import { NextResponse } from "next/server";
import { BusinessInputError, changeBusiness, readBusiness } from "@/lib/business.server";
import { verifyEditorPassword } from "@/lib/siteConfig.server";

export const dynamic = "force-dynamic";

// POST only: the password travels in the body, never in a URL.
export async function POST(request) {
  let body;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
  if (!verifyEditorPassword(body.password)) {
    await new Promise((resolve) => setTimeout(resolve, 600)); // slows down password guessing
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const data = body.action === "list" ? await readBusiness() : await changeBusiness(body);
    return NextResponse.json({ ok: true, data }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof BusinessInputError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
    }
    console.error("[hiréa business]", err);
    return NextResponse.json({ ok: false, error: "Could not read or save the records on the server." }, { status: 500 });
  }
}
