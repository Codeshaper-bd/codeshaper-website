/**
 * A button label with a shorter wording on phones, so two hero buttons fit
 * side by side on one line each (owner, 15 Dec 2026). Unknown labels show as-is.
 */
const SHORT: Record<string, string> = {
  "Get free consultancy": "Free consultation",
  "See success stories": "Success stories",
  "Explore Success Stories": "Success stories",
  "See all services": "All services",
  "Talk about your industry": "Talk to us",
  "Find your industry": "Your industry",
  "Book a 30-minute call": "Book a call",
  "See how it works": "How it works",
  "See the SaaS playbook": "SaaS playbook",
};

/** Patterns for families of labels, e.g. every "Talk about your …" industry button. */
const RULES: [RegExp, string][] = [[/^Talk about your .+/, "Talk to us"]];

export default function PhoneLabel({ children }: { children: string }) {
  const short = SHORT[children] ?? RULES.find(([re]) => re.test(children))?.[1];
  if (!short) return <>{children}</>;
  return (
    <>
      <span className="whitespace-nowrap sm:hidden">{short}</span>
      <span className="max-sm:hidden">{children}</span>
    </>
  );
}
