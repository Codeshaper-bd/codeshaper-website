/**
 * The partner application (/partner-program): its choices and its check, shared by the
 * form and /api/partner so the two never drift apart. No server-only imports:
 * the form uses the choices and programFromParam in the browser.
 *
 * An application becomes a CMS lead (reason "Partner application"); the CMS
 * needs no change for it.
 */
export const PARTNER_PROGRAMS = ["referral", "white-label", "team-extension"] as const;
export type PartnerProgram = (typeof PARTNER_PROGRAMS)[number];

export const PARTNER_KINDS = ["Individual", "Company", "Organization"] as const;
export type PartnerKind = (typeof PARTNER_KINDS)[number];

export const PARTNER_REASON = "Partner application";
export const PROGRAM_SERVICE: Record<PartnerProgram, string> = {
  referral: "Referral partner",
  "white-label": "White-label partner",
  "team-extension": "Team extension partner",
};

/** The ?type= link value; anything unknown means Referral. */
export function programFromParam(value: string | null | undefined): PartnerProgram {
  const v = (value ?? "").trim().toLowerCase();
  return PARTNER_PROGRAMS.find((p) => p === v) ?? "referral";
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

type Parsed = { ok: true; data: Record<string, string> } | { ok: false; error: string };
const fail = (error: string): Parsed => ({ ok: false, error });

export function parsePartnerApplication(body: unknown, pageUrl: string, newId: () => string): Parsed {
  if (!body || typeof body !== "object") return fail("Invalid request body.");
  const b = body as Record<string, unknown>;

  const name = text(b.name, 120);
  if (!name) return fail("Name is required.");
  const email = text(b.email, 255);
  if (!EMAIL.test(email)) return fail("A valid email is required.");
  const program = PARTNER_PROGRAMS.find((p) => p === b.program);
  const kind = PARTNER_KINDS.find((k) => k === b.kind);
  if (!program || !kind) return fail("Please choose a partner program.");
  const company = kind === "Individual" ? "" : text(b.company, 160);
  if (kind !== "Individual" && !company) return fail("Please add your company or organization.");
  const country = text(b.country, 80);
  if (!country) return fail("Please add your country.");
  const clients = text(b.clients, 4000);
  if (!clients) return fail("Tell us who your clients are.");
  if (b.consent !== true) return fail("Please agree so we can contact you.");
  const website = text(b.website, 300);

  const brief = [
    `Partner as: ${kind}`,
    `Country: ${country}`,
    website && `Website: ${website}`,
    `Clients and sectors: ${clients}`,
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 5000);

  const id = text(b.submission_id, 36);
  const data: Record<string, string> = {
    submission_id: UUID.test(id) ? id.toLowerCase() : newId(),
    name,
    email,
    reason: PARTNER_REASON,
    service: PROGRAM_SERVICE[program],
    brief,
  };
  if (company) data.company = company;
  if (pageUrl) data.page_url = pageUrl;
  return { ok: true, data };
}
