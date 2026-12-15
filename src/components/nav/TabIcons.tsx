/**
 * Two-tone tab bar icons (owner, 15 Dec 2026): an outline in the text colour
 * over a soft brand-violet fill. The active tab's fill is stronger.
 */
type P = { on?: boolean };

const Svg = ({ on, children }: P & { children: React.ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    width={22}
    height={22}
    fill="none"
    stroke="currentColor"
    strokeWidth={on ? 2 : 1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    className={`[--tone:#6d5df6] ${on ? "[--tone-o:0.45]" : "[--tone-o:0.22]"}`}
  >
    {children}
  </svg>
);
const tone = { fill: "var(--tone)", fillOpacity: "var(--tone-o)" as unknown as number, stroke: "none" };

export function ServicesIcon({ on }: P) {
  return (
    <Svg on={on}>
      <path d="M12 3.2 20.8 7.6 12 12 3.2 7.6Z" style={tone} />
      <path d="M12 3.2 20.8 7.6 12 12 3.2 7.6Z" />
      <path d="m3.2 12 8.8 4.4 8.8-4.4" />
      <path d="m3.2 16.4 8.8 4.4 8.8-4.4" />
    </Svg>
  );
}

export function WorkIcon({ on }: P) {
  return (
    <Svg on={on}>
      <rect x="3" y="7" width="18" height="13" rx="2.6" style={tone} />
      <rect x="3" y="7" width="18" height="13" rx="2.6" />
      <path d="M9 7V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6V7" />
      <path d="M3 12.5c5.8 2.2 12.2 2.2 18 0" />
      <path d="M12 13.6v1.4" />
    </Svg>
  );
}

export function BlogIcon({ on }: P) {
  return (
    <Svg on={on}>
      <rect x="4" y="3.5" width="13" height="17" rx="2.2" style={tone} />
      <path d="M17 8h2a1 1 0 0 1 1 1v9.2a2.3 2.3 0 0 1-2.3 2.3H6.3A2.3 2.3 0 0 1 4 18.2V5.7a2.2 2.2 0 0 1 2.2-2.2h8.6A2.2 2.2 0 0 1 17 5.7v12.5a2.3 2.3 0 0 0 2.3 2.3" />
      <path d="M7.5 8h6M7.5 11.5h6M7.5 15h3.5" />
    </Svg>
  );
}

export function MenuIcon({ on }: P) {
  return (
    <Svg on={on}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" style={tone} />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" style={tone} />
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </Svg>
  );
}

export function ContactIcon({ on }: P) {
  return (
    <Svg on={on}>
      <path d="M4.5 5h15A1.5 1.5 0 0 1 21 6.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.2 3.2a.5.5 0 0 1-.8-.4V17h-.5A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5Z" style={tone} />
      <path d="M4.5 5h15A1.5 1.5 0 0 1 21 6.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.2 3.2a.5.5 0 0 1-.8-.4V17h-.5A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5Z" />
      <path d="M8 10h8M8 13h5" />
    </Svg>
  );
}
