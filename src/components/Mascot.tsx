// Original geometric hand character (not an icon set, not Duolingo's owl).
export type Mood = "happy" | "sad" | "cheer";

const LABEL: Record<Mood, string> = {
  happy: "TİD Öğren maskotu, gülen bir el karakteri",
  sad: "TİD Öğren maskotu, üzgün bir el karakteri",
  cheer: "TİD Öğren maskotu, sevinen bir el karakteri",
};

export function Mascot({ size = 96, mood = "happy" }: { size?: number; mood?: Mood }) {
  const stroke = { stroke: "var(--ink)", strokeWidth: 3, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={LABEL[mood]} data-mood={mood} className={`mascot mascot-${mood}`}>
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
      <path d={mood === "sad" ? "M43 79 Q50 72 57 79" : mood === "cheer" ? "M42 73 Q50 85 58 73" : "M43 74 Q50 81 57 74"} fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
