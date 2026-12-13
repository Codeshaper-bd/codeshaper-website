import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { submit, text, tooMany } from "@/lib/intake";
import { refuseJsonPost } from "@/lib/requestGuard";
import { cleanPageUrl } from "@/lib/pageUrl";
import { parsePartnerApplication } from "@/lib/partnerApplication";

export const runtime = "nodejs";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** Partner application (/partner-program). The CMS saves it as a lead and emails the team (see lib/intake). */
export async function POST(request: Request) {
  // first, so a refused request uses up nobody's allowance
  const refused = refuseJsonPost(request);
  if (refused) return refused;
  if (tooMany(request, "partner")) return fail("Too many messages in a short time. Please try again in ten minutes.", 429);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body.");
  }

  // hidden field: people never see it, bots fill it in. Its name means nothing on purpose: this form has a real
  // company field, and browser autofill could fill a company-like trap and silently drop a real application.
  if (body && typeof body === "object" && text((body as Record<string, unknown>).hp_note, 10)) return NextResponse.json({ ok: true });

  // never the query: it may hold something the visitor typed
  const parsed = parsePartnerApplication(body, cleanPageUrl(request.headers.get("referer")), randomUUID);
  if (!parsed.ok) return fail(parsed.error);

  const result = await submit({ kind: "leads", data: parsed.data });
  if (result === "invalid") return fail("Please check your email address and try again.");
  if (result === "failed") return fail("We could not receive that just now. Please try again in a few minutes.", 503);
  return NextResponse.json({ ok: true });
}
