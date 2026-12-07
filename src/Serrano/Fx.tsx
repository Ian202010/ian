import React from "react";
import { useCurrentFrame } from "remotion";
import { C, ci, easeOut, fontFamily, pop } from "./theme";

const star = (n: number, r1: number, r2: number) =>
  Array.from({ length: n * 2 })
    .map((_, i) => {
      const r = i % 2 === 0 ? r1 : r2;
      const a = (i / (n * 2)) * Math.PI * 2;
      return `${Math.cos(a) * r},${Math.sin(a) * r}`;
    })
    .join(" ");

export const Impact: React.FC<{ x: number; y: number; at: number; size?: number; hold?: number }> = ({ x, y, at, size = 1, hold = 12 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + hold + 6) return null;
  const sc = ci(f, [at, at + 3, at + 6], [0.2, 1.25, 1]) * size;
  const op = ci(f, [at + hold, at + hold + 6], [1, 0]);
  return (
    <svg width={500} height={500} viewBox="-250 -250 500 500" style={{ position: "absolute", left: x - 250, top: y - 250, opacity: op, transform: `scale(${sc}) rotate(${(f - at) * 2}deg)` }}>
      <polygon points={star(12, 230, 110)} fill={C.yellow} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
      <polygon points={star(12, 140, 70)} fill={C.red} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <circle r={36} fill="#fff" />
    </svg>
  );
};

// Speed triangles radiating backwards from a punch point, pointing to `dir` (1 = right)
export const SpeedLines: React.FC<{ x: number; y: number; from: number; to: number; dir?: 1 | -1 }> = ({ x, y, from, to, dir = 1 }) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const op = ci(f, [from, from + 2, to - 3, to], [0, 1, 1, 0]);
  return (
    <svg width={700} height={400} viewBox="-700 -200 700 400" style={{ position: "absolute", left: dir === 1 ? x - 700 : x, top: y - 200, opacity: op, transform: dir === 1 ? undefined : "scaleX(-1)" }}>
      {[-150, -95, -45, 0, 45, 95, 150].map((dy, i) => (
        <polygon key={i} points={`0,${dy * 0.3} ${-420 - (i % 3) * 120},${dy - 12} ${-420 - (i % 3) * 120},${dy + 12}`} fill={i % 2 ? C.white : C.yellow} stroke={C.ink} strokeWidth={4} />
      ))}
    </svg>
  );
};

// Comic tag/label inside the scene
export const Tag: React.FC<{ text: string; x: number; y: number; at: number; hot?: boolean; size?: number; rot?: number }> = ({ text, x, y, at, hot, size = 64, rot = -3 }) => {
  const f = useCurrentFrame();
  const sc = pop(f, at, 8);
  if (f < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`,
        background: hot ? C.yellow : C.white,
        color: C.ink,
        fontFamily,
        fontSize: size,
        lineHeight: 1,
        padding: `${size * 0.22}px ${size * 0.35}px`,
        border: `${Math.max(6, size * 0.1)}px solid ${C.ink}`,
        boxShadow: `${size * 0.12}px ${size * 0.12}px 0 ${C.ink}`,
        whiteSpace: "nowrap",
        textTransform: "uppercase",
      }}
    >
      {text}
    </div>
  );
};

export const NumCircle: React.FC<{ n: number; x: number; y: number; at: number; r?: number }> = ({ n, x, y, at, r = 95 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const sc = pop(f, at, 9);
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        background: C.red,
        border: `10px solid ${C.ink}`,
        boxShadow: `0 0 0 8px ${C.white}, 10px 10px 0 8px ${C.ink}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: C.white,
        fontFamily,
        fontSize: r * 1.25,
        transform: `scale(${sc})`,
      }}
    >
      {n}
    </div>
  );
};

export const StatBar: React.FC<{ label: string; x: number; y: number; w: number; segs: number; filled: number; at: number; perSeg?: number; color?: string; flash?: boolean }> = ({ label, x, y, w, segs, filled, at, perSeg = 6, color = C.yellow, flash }) => {
  const f = useCurrentFrame();
  const gap = 8;
  const sw = (w - gap * (segs + 1)) / segs;
  const on = Math.max(0, Math.min(filled, Math.floor((f - at) / perSeg) + 1));
  const blink = flash && on >= segs && Math.floor(f / 4) % 2 === 0;
  if (f < at - 6) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: ci(f, [at - 6, at], [0, 1]) }}>
      <div style={{ fontFamily, color: C.white, fontSize: 54, marginBottom: 10, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke fill" }}>{label}</div>
      <div style={{ display: "flex", gap, padding: gap, background: "#0d0d14", border: `8px solid ${C.ink}`, outline: `4px solid ${C.white}` }}>
        {Array.from({ length: segs }).map((_, i) => (
          <div key={i} style={{ width: sw, height: 64, background: i < on ? (blink ? C.red : color) : "#2a2a36", boxShadow: i < on ? `0 0 18px ${blink ? C.red : color}` : undefined }} />
        ))}
      </div>
    </div>
  );
};

export const Belt: React.FC<{ w?: number; lit?: number }> = ({ w = 130, lit = 1 }) => (
  <svg width={w} height={w * 0.62} viewBox="-100 -62 200 124" style={{ filter: `brightness(${0.35 + lit * 0.65}) drop-shadow(0 0 ${lit * 18}px rgba(255,212,0,${lit * 0.8}))` }}>
    <rect x={-98} y={-26} width={196} height={52} rx={14} fill="#9c7410" stroke={C.ink} strokeWidth={6} />
    <rect x={-92} y={-12} width={184} height={8} fill="#c99a1c" />
    <rect x={-82} y={-22} width={34} height={44} rx={6} fill={C.gold} stroke={C.ink} strokeWidth={4} />
    <rect x={48} y={-22} width={34} height={44} rx={6} fill={C.gold} stroke={C.ink} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={50} ry={56} fill="#F3C640" stroke={C.ink} strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={34} ry={40} fill={C.gold} stroke="#8a6508" strokeWidth={4} />
    <circle cx={0} cy={0} r={13} fill={C.red} stroke={C.ink} strokeWidth={3} />
  </svg>
);

export const BeltRow: React.FC<{ y: number; startAt: number; every: number; w?: number; x?: number; width?: number }> = ({ y, startAt, every, w = 130, x = 40, width = 1000 }) => {
  const f = useCurrentFrame();
  const step = width / 7;
  return (
    <>
      {Array.from({ length: 7 }).map((_, i) => {
        const t = startAt + i * every;
        const lit = ci(f, [t, t + 4], [0, 1]);
        const sc = ci(f, [t, t + 3, t + 7], [1, 1.25, 1]);
        return (
          <div key={i} style={{ position: "absolute", left: x + step * i + step / 2 - w / 2, top: y, transform: `scale(${sc})` }}>
            <Belt w={w} lit={lit} />
          </div>
        );
      })}
    </>
  );
};

// Arrow drawn on the floor, path in screen coords
export const FloorArrow: React.FC<{ d: string; at: number; dur?: number; color?: string; len?: number }> = ({ d, at, dur = 12, color = C.yellow, len = 900 }) => {
  const f = useCurrentFrame();
  const p = ci(f, [at, at + dur], [0, 1], easeOut);
  if (f < at) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <marker id={`ah${at}${color}`} markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0,0 L4,2 L0,4 Z" fill={color} stroke={C.ink} strokeWidth={0.6} />
        </marker>
      </defs>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={34} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      <path d={d} fill="none" stroke={color} strokeWidth={20} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} markerEnd={p > 0.95 ? `url(#ah${at}${color})` : undefined} />
    </svg>
  );
};

export const Flash: React.FC<{ at: number; dur?: number; color?: string }> = ({ at, dur = 4, color = "#fff" }) => {
  const f = useCurrentFrame();
  const op = ci(f, [at, at + 1, at + dur], [0, 0.85, 0]);
  if (op <= 0) return null;
  return <div style={{ position: "absolute", inset: 0, background: color, opacity: op }} />;
};

export const Confetti: React.FC<{ at: number; n?: number }> = ({ at, n = 60 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const t = f - at;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const x = ((i * 137) % 1080) + Math.sin(t / 8 + i) * 30;
        const y = -40 + t * (9 + (i % 5) * 2.5) - (i % 7) * 60;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, background: i % 3 ? C.gold : C.yellow, transform: `rotate(${t * 9 + i * 40}deg)`, border: `2px solid ${C.ink}` }} />;
      })}
    </>
  );
};
