interface AchievementBurstProps {
  show: boolean;
  score: number;
}

export default function AchievementBurst({ show, score }: AchievementBurstProps) {
  if (!show) return null;
  const msg =
    score === 3
      ? "🔥 完璧！\nPerfect Score!"
      : score === 2
      ? "✅ 良い！\nGood Job!"
      : "💪 継続！\nKeep Going!";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(7, 7, 13, 0.9)",
        animation: "burstFade 2.4s ease forwards",
      }}
    >
      <div style={{ textAlign: "center", animation: "burstScale 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards" }}>
        <div
          style={{
            fontSize: 72,
            marginBottom: 12,
            fontFamily: "'Noto Sans JP', sans-serif",
            color: "#c084fc",
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "0.05em",
          }}
        >
          達成 (Done)
        </div>
        <div style={{ color: "#f8fafc", fontSize: 24, fontWeight: 700, whiteSpace: "pre-line", lineHeight: 1.5 }}>
          {msg}
        </div>
      </div>
    </div>
  );
}
