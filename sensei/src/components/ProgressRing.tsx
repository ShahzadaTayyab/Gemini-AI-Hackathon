interface ProgressRingProps {
  pct: number;
  accent: string;
}

export default function ProgressRing({ pct, accent }: ProgressRingProps) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  return (
    <svg width="56" height="56" style={{ transform: "rotate(-90deg)" }}>
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="3"
      />
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        stroke={accent}
        strokeWidth="3"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct / 100)}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
    </svg>
  );
}
