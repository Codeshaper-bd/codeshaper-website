import styles from "./ai.module.css";

export type OrbState = "idle" | "listening" | "processing" | "speaking" | "muted" | "error";

/** The voice, as a small sphere in the brand violet. Its size follows the loudness being heard or played. */
export default function Orb({ state, level }: { state: OrbState; level: number }) {
  const swell = state === "listening" || state === "speaking" ? level : 0;
  return (
    <div aria-hidden data-orb data-state={state} data-level={swell.toFixed(2)} className={styles.orb}>
      <span className={styles.ring} style={{ scale: String(1 + swell * 0.28), opacity: 0.25 + swell * 0.5 }} />
      <span className={styles.sphere} style={{ scale: String(1 + swell * 0.12) }}>
        <span className={styles.cloud} />
        <span className={styles.cloud} />
        <span className={styles.cloud} />
        <span className={styles.shine} />
      </span>
    </div>
  );
}
