interface XPBarProps {
  xp: number;
  accent: string;
}

export default function XPBar({ xp, accent }: XPBarProps) {
  const level = Math.floor(xp / 50) + 1;
  const pct = ((xp % 50) / 50) * 100;

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: 12,
        padding: "14px 18px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, alignItems: "center" }}>
        <span style={{ color: "#fbbf24", fontSize: 13, fontWeight: 700, letterSpacing: "0.03em" }}>
          ⚡ {xp} XP
        </span>
        <span style={{ color: "#94a3b8", fontSize: 12, fontWeight: 500, fontFamily: "'Noto Sans JP', sans-serif" }}>
          Lv.{level} 学習者 (Learner)
        </span>
      </div>
      <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 99, height: 6, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            borderRadius: 99,
            width: `${pct}%`,
            background: `linear-gradient(90deg, #16a34a, ${accent})`,
            transition: "width 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)",
            boxShadow: `0 0 10px ${accent}`,
          }}
        />
      </div>
    </div>
  );
}
