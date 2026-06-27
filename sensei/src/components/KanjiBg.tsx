import { useRef } from "react";

const BG_KANJI = [
  "集中", "努力", "勉強", "目標", "成功", "忍耐",
  "挑戦", "継続", "勝利", "進歩", "自信", "克服"
];

export default function KanjiBg() {
  const items = useRef(
    Array.from({ length: 12 }, (_, i) => ({
      char: BG_KANJI[i % BG_KANJI.length],
      x: Math.random() * 88 + 2,
      y: Math.random() * 88 + 2,
      size: Math.random() * 32 + 16,
      dur: Math.random() * 20 + 12,
      delay: -(Math.random() * 20),
      op: (Math.random() * 0.04 + 0.015).toFixed(3),
    }))
  );

  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      {items.current.map((k, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${k.x}%`,
            top: `${k.y}%`,
            fontSize: k.size,
            color: "#a855f7",
            opacity: k.op,
            fontWeight: 900,
            fontFamily: "'Noto Sans JP', sans-serif",
            animation: `floatK ${k.dur}s ${k.delay}s ease-in-out infinite alternate`,
            userSelect: "none",
            lineHeight: 1,
          }}
        >
          {k.char}
        </span>
      ))}
    </div>
  );
}
