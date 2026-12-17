/**
 * Story page sections alternate white floating cards and the light page
 * background. The page decides which each section gets (sections are
 * optional per industry), so the rhythm never breaks.
 */
export function surface(card: boolean) {
  return {
    outer: card ? "p-3 sm:p-4" : "",
    inner: card ? "rounded-section bg-canvas py-14 lg:py-24" : "py-16 lg:py-24",
    /** a panel that sits one step off the section's background */
    raised: card ? "bg-light-surface" : "bg-white",
  };
}
