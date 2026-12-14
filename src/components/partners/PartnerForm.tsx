"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { PARTNER_KINDS, PARTNER_PROGRAMS, PROGRAM_SERVICE, programFromParam, type PartnerKind, type PartnerProgram } from "@/lib/partnerApplication";

// same fields as the contact form (components/sections/ContactForm)
const inputCls =
  "w-full rounded-control border border-[#0b0f19]/[0.12] bg-white px-3.5 py-2.5 font-urbanist text-[14.5px] text-ink shadow-[0_1px_1px_rgba(11,15,25,0.04),0_2px_5px_-2px_rgba(11,15,25,0.06)] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8fa0] hover:border-[#0b0f19]/[0.2] focus:border-[#615fff] focus:shadow-[0_0_0_3px_rgba(97,95,255,0.2),0_1px_1px_rgba(11,15,25,0.04)] focus-visible:outline-none!";
const labelCls = "mb-1.5 block font-urbanist text-[13px] font-medium text-ink-mid";
const optional = <span className="font-medium text-ink-faint">(optional)</span>;

function Segmented<T extends string>({ label, options, value, onChange, names }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void; names?: Record<string, string> }) {
  return (
    <fieldset>
      <legend className={labelCls}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className={`cursor-pointer rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${value === o ? "border-ink bg-ink text-white" : "border-hairline-strong bg-white text-ink-mid hover:border-ink-faint"}`}>
            <input type="radio" name={label} value={o} checked={value === o} onChange={() => onChange(o)} className="sr-only" />
            {names?.[o] ?? o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function PartnerForm({ replyText }: { replyText: string }) {
  const params = useSearchParams();
  const [program, setProgram] = useState<PartnerProgram>(() => programFromParam(params.get("type")));
  const [kind, setKind] = useState<PartnerKind>("Individual");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  // one id per application, reused on retry, so a retry never makes a second lead
  const submissionId = useRef<string | null>(null);

  // a program card's link (?type=…#apply) switches the form while the page stays open
  useEffect(() => setProgram(programFromParam(params.get("type"))), [params]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const form = new FormData(e.currentTarget);
    submissionId.current ??= crypto.randomUUID();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/partner", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          submission_id: submissionId.current,
          program,
          kind,
          name: form.get("name"),
          email: form.get("email"),
          company: kind === "Individual" ? "" : form.get("company"),
          country: form.get("country"),
          website: form.get("website"),
          clients: form.get("brief"),
          consent: form.get("consent") === "on",
          hp_note: form.get("hp_note"),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setState("done");
        return;
      }
      setError(data.error ?? "We could not receive that just now. Please try again in a few minutes.");
    } catch {
      setError("We could not receive that just now. Please check your connection and try again.");
    }
    setState("idle");
  }

  if (state === "done")
    return (
      <div className="flex min-h-72 flex-col items-center justify-center text-center" role="status">
        <p className="font-urbanist text-2xl font-bold text-ink">Thanks, application received.</p>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-dim">We&apos;ll reply {replyText} to book your fit call.</p>
      </div>
    );

  const orgLabel = kind === "Organization" ? "Organization" : "Company";
  return (
    <form action="/contact/continue" method="post" onSubmit={onSubmit} className="space-y-5" aria-label="Partner application">
      <input name="hp_note" type="text" tabIndex={-1} autoComplete="new-password" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />
      <Segmented label="Partner program" options={PARTNER_PROGRAMS} value={program} onChange={setProgram} names={{ referral: "Referral", "white-label": "White-label", "team-extension": "Team extension" }} />
      <Segmented label="Partner as" options={PARTNER_KINDS} value={kind} onChange={setKind} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelCls}>Name</span>
          <input required name="name" type="text" autoComplete="name" maxLength={120} placeholder="Your name" className={inputCls} />
        </label>
        <label className="block">
          <span className={labelCls}>Work email</span>
          <input required name="email" type="email" autoComplete="email" maxLength={255} placeholder="you@company.com" className={inputCls} />
        </label>
        {kind !== "Individual" && (
          <label className="block">
            <span className={labelCls}>{orgLabel}</span>
            <input required name="company" type="text" autoComplete="organization" maxLength={160} placeholder={`${orgLabel} name`} className={inputCls} />
          </label>
        )}
        <label className="block">
          <span className={labelCls}>Country</span>
          <input required name="country" type="text" autoComplete="country-name" maxLength={80} placeholder="Where you are based" className={inputCls} />
        </label>
        <label className={`block ${kind === "Individual" ? "" : "sm:col-span-2"}`}>
          <span className={labelCls}>Website or LinkedIn {optional}</span>
          <input name="website" type="text" inputMode="url" maxLength={300} placeholder="https://" className={inputCls} />
        </label>
      </div>
      <label className="block">
        <span className={labelCls}>Who are your clients, and which sectors?</span>
        <textarea required name="brief" rows={4} maxLength={4000} placeholder="For example: seed-stage fintech founders in the UK" className={`${inputCls} resize-none`} />
      </label>
      <label className="flex items-start gap-3 text-[13px] leading-relaxed text-ink-mid">
        <input required name="consent" type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[#615fff]" />
        CodeShaper may contact me about the partner program and an NDA.
      </label>
      {error && (
        <p className="font-urbanist text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className="w-full rounded-full bg-[#0b0f19] px-7 py-3 font-urbanist text-[14px] font-semibold text-white transition-colors hover:bg-[#1f2433] disabled:opacity-60">
        {state === "sending" ? "Sending…" : `Apply as ${PROGRAM_SERVICE[program].toLowerCase()}`}
      </button>
    </form>
  );
}
