/**
 * A partner term the owner sets (lib/partnerContent PARTNER_OWNER_INPUTS).
 * Unknown → a visibly labelled placeholder, never an invented number.
 */
export default function OwnerInput({ value, unit }: { value: number | null; unit: string }) {
  if (value != null) return <>{`${value} ${unit}`}</>;
  return (
    <span title="Owner to confirm" className="whitespace-nowrap rounded-md border border-dashed border-amber-500 bg-amber-50 px-1.5 py-px text-[0.85em] font-semibold text-amber-800">
      [X] {unit}
    </span>
  );
}
