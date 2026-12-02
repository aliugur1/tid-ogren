// Original geometric hand character (not an icon set, not Duolingo's owl).
export function Mascot({ size = 96 }: { size?: number }) {
  const stroke = { stroke: "var(--ink)", strokeWidth: 3, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="TİD Öğren maskotu, gülen bir el karakteri">
      <g fill="var(--primary)" {...stroke}>
        <rect x="24" y="14" width="12" height="44" rx="6" />
        <rect x="38" y="7" width="12" height="50" rx="6" />
        <rect x="52" y="9" width="12" height="48" rx="6" />
        <rect x="66" y="17" width="12" height="42" rx="6" />
        <rect x="7" y="50" width="13" height="32" rx="6.5" transform="rotate(-28 13 66)" />
        <rect x="20" y="42" width="60" height="46" rx="20" />
      </g>
      <circle cx="40" cy="62" r="5" fill="#fff" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="60" cy="62" r="5" fill="#fff" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="41" cy="63" r="2.2" fill="var(--ink)" />
      <circle cx="61" cy="63" r="2.2" fill="var(--ink)" />
      <path d="M43 74 Q50 81 57 74" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
