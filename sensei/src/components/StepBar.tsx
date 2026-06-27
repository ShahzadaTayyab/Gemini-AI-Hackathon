interface StepBarProps {
  step: number;
}

export default function StepBar({ step }: StepBarProps) {
  // step: 0=onboard 1=lesson 2=quiz 3=result
  const steps = ["目標 (Goal)", "学習 (Learn)", "クイズ (Quiz)", "完了 (Done)"];

  return (
    <div style={{ display: "flex", alignItems: "center", width: "100%", marginBottom: 32 }}>
      {steps.map((s, i) => {
        const done = i < step;
        const active = i === step;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", flex: i < 3 ? 1 : "auto" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: done
                    ? "#7c3aed"
                    : active
                    ? "rgba(124,58,237,0.2)"
                    : "rgba(255,255,255,0.04)",
                  border: active
                    ? "2px solid #7c3aed"
                    : done
                    ? "2px solid #7c3aed"
                    : "2px solid rgba(255,255,255,0.08)",
                  fontSize: 12,
                  fontWeight: 800,
                  color: done || active ? "#f1f5f9" : "#475569",
                  transition: "all 0.3s ease",
                  boxShadow: active ? "0 0 12px rgba(124,58,237,0.4)" : "none",
                }}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                style={{
                  fontSize: 10,
                  color: active ? "#a5b4fc" : done ? "#64748b" : "#334155",
                  fontWeight: active || done ? 600 : 400,
                  fontFamily: "'Noto Sans JP', sans-serif",
                  letterSpacing: "0.02em",
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                {s}
              </span>
            </div>
            {i < 3 && (
              <div
                style={{
                  flex: 1,
                  height: 2,
                  background: done ? "#7c3aed" : "rgba(255,255,255,0.05)",
                  margin: "0 8px",
                  marginBottom: 20,
                  transition: "background 0.3s ease",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
