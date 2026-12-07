import React from "react";
import { useCurrentFrame } from "remotion";
import { C, ci, fontFamily } from "./theme";

type Word = { text: string; key: boolean };

// Words inside [brackets] are keywords (yellow).
export const parse = (text: string): Word[] => {
  const out: Word[] = [];
  let inKey = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let t = raw;
    let startsKey = false;
    if (t.startsWith("[")) {
      inKey = true;
      startsKey = true;
      t = t.slice(1);
    }
    let endsKey = false;
    const close = t.indexOf("]");
    if (close >= 0) {
      endsKey = true;
      t = t.slice(0, close) + t.slice(close + 1);
    }
    out.push({ text: t, key: inKey || startsKey });
    if (endsKey) inKey = false;
  }
  return out;
};

const strokeStyle = (key: boolean, size: number): React.CSSProperties => ({
  WebkitTextStroke: `${Math.round(size * 0.16)}px ${key ? C.darkRed : C.red}`,
  paintOrder: "stroke fill",
  textShadow: `0 ${Math.round(size * 0.07)}px 0 rgba(0,0,0,0.85)`,
});

export const Caption: React.FC<{
  text: string;
  size?: number;
  top?: number;
  start?: number;
  framesPerWord?: number;
  // "karaoke": words appear one by one, read words dim to dark gold.
  // "full": all words visible from frame 0, a highlight sweeps over them.
  // "static": all visible, no animation (loop card).
  mode?: "karaoke" | "full" | "static";
  center?: boolean;
}> = ({
  text,
  size = 92,
  top = 150,
  start = 3,
  framesPerWord = 8,
  mode = "karaoke",
  center = false,
}) => {
  const frame = useCurrentFrame();
  const words = parse(text);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: center ? 0 : top,
        bottom: center ? 0 : undefined,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "center",
        fontFamily,
        fontSize: size,
        lineHeight: 1.12,
        textTransform: "uppercase",
        textAlign: "center",
        letterSpacing: 1,
      }}
    >
      {words.map((w, i) => {
        const t0 = start + i * framesPerWord;
        const active = frame >= t0 && frame < t0 + framesPerWord;
        const read = frame >= t0 + framesPerWord;
        let opacity = 1;
        let scale = 1;
        let color = w.key ? C.yellow : C.white;
        if (mode === "karaoke") {
          opacity = ci(frame, [t0, t0 + 2], [0, 1]);
          scale = ci(frame, [t0, t0 + 2, t0 + 4], [0.7, 1.12, 1]);
          if (read && !w.key) color = C.goldDark;
          if (active) color = w.key ? "#FFF27A" : C.white;
        } else if (mode === "full") {
          scale = active ? ci(frame, [t0, t0 + 2, t0 + 4], [1, 1.12, 1.04]) : 1;
          if (active) color = w.key ? "#FFF27A" : C.yellow;
        }
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              margin: `0 ${size * 0.13}px`,
              color,
              opacity,
              transform: `scale(${scale})`,
              ...strokeStyle(w.key, size),
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

export const wordCount = (text: string) => parse(text).length;
