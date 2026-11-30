import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily, glow, H, W } from "../OnePercent/kit";

export { fontFamily, glow, H, W };

/** Absolute voiceover time for the current frame of a scene starting at `start`. */
export const useT = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return start + frame / fps;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Spring 0→1 starting at absolute time t0. */
export const useSpring = () => {
  const { fps } = useVideoConfig();
  return (t: number, t0: number, damping = 13, mass = 0.8, stiffness = 140) =>
    t < t0 ? 0 : spring({ frame: (t - t0) * fps, fps, config: { damping, mass, stiffness } });
};

export const lin = (t: number, a: number, b: number, from = 0, to = 1) => interpolate(t, [a, b], [from, to], clamp);
export const ease = (t: number, a: number, d = 0.5) => {
  const x = lin(t, a, a + d);
  return 1 - Math.pow(1 - x, 3);
};

/** Pop-in style driven by a spring value (0→1, may overshoot). */
export const pop = (s: number, rise = 30): React.CSSProperties => ({
  opacity: Math.min(1, s * 1.4),
  transform: `translateY(${(1 - s) * rise}px) scale(${0.6 + 0.4 * s})`,
  filter: `blur(${Math.max(0, 1 - s) * 10}px)`,
});

/** Floating dust particles, deterministic per index. */
const Particles: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    {Array.from({ length: 70 }).map((_, i) => {
      const x0 = random(`px${i}`) * W;
      const y0 = random(`py${i}`) * H;
      const sp = 8 + random(`ps${i}`) * 22;
      const r = 0.8 + random(`pr${i}`) * 2.2;
      const y = (((y0 - t * sp) % H) + H) % H;
      const x = x0 + Math.sin(t * 0.4 + i) * 18;
      const tw = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * (1 + random(`pt${i}`) * 2) + i));
      return <circle key={i} cx={x} cy={y} r={r} fill="white" opacity={tw * 0.5} />;
    })}
  </svg>
);

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "screen", pointerEvents: "none" }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 12} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter="url(#grain)" />
    </svg>
  );
};

/**
 * Scene shell: background, particles, slow camera push, zoom-blur enter/exit, vignette, grain.
 * `focus` is the camera's push-in target (px) so the zoom drifts toward the action.
 */
export const Scene: React.FC<{
  start: number;
  end: number;
  push?: number;
  focus?: [number, number];
  children: React.ReactNode;
}> = ({ start, end, push = 0.06, focus = [W / 2, H / 2], children }) => {
  const t = useT(start);
  const inP = ease(t, start, 0.55);
  const outP = lin(t, end - 0.35, end);
  const cam = 1 + push * lin(t, start, end);
  const scale = cam * (1.1 - 0.1 * inP) * (1 + 0.08 * outP);
  const blur = (1 - inP) * 14 + outP * 12;
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily, color: "white", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 42%, #1d1d1d 0%, #090909 50%, #000 100%)",
          opacity: inP * (1 - outP),
        }}
      >
        <Particles t={t} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transformOrigin: `${focus[0]}px ${focus[1]}px`,
          transform: `scale(${scale})`,
          filter: `blur(${blur}px)`,
          opacity: inP * (1 - outP),
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.75) 100%)" }} />
      <Grain />
    </AbsoluteFill>
  );
};

/** Headline that springs in word by word. */
export const Words: React.FC<{
  t: number;
  at: number;
  text: string;
  size?: number;
  stagger?: number;
  dim?: number;
  style?: React.CSSProperties;
}> = ({ t, at, text, size = 120, stagger = 0.09, dim = 1, style }) => {
  const s = useSpring();
  return (
    <div style={{ display: "flex", gap: size * 0.32, justifyContent: "center", flexWrap: "nowrap", ...style }}>
      {text.split(" ").map((w, i) => {
        const v = s(t, at + i * stagger, 12);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontSize: size,
              fontWeight: 900,
              letterSpacing: "0.07em",
              textShadow: glow,
              whiteSpace: "nowrap",
              opacity: Math.min(1, v * 1.5) * dim,
              transform: `translateY(${(1 - v) * size * 0.5}px) rotateX(${(1 - v) * 70}deg)`,
              filter: `blur(${Math.max(0, 1 - v) * 12}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Pill: React.FC<{ s: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, children, style }) => (
  <div
    style={{
      ...pop(s),
      background: "white",
      color: "black",
      borderRadius: 999,
      padding: "12px 30px",
      fontSize: 28,
      fontWeight: 900,
      letterSpacing: "0.14em",
      boxShadow: "0 0 30px rgba(255,255,255,0.35)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Label: React.FC<{ s: number; children: React.ReactNode; size?: number; dim?: number; style?: React.CSSProperties }> = ({
  s,
  children,
  size = 26,
  dim = 1,
  style,
}) => (
  <div style={{ ...pop(s, 16), fontSize: size, fontWeight: 800, letterSpacing: "0.26em", textShadow: glow, whiteSpace: "nowrap", ...style, opacity: Math.min(1, s * 1.4) * dim }}>
    {children}
  </div>
);

/** Centered absolutely positioned stack. */
export const At: React.FC<{ x: number; y: number; gap?: number; children: React.ReactNode }> = ({ x, y, gap = 18, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center", gap }}>
    {children}
  </div>
);

export type Hat = "none" | "crown" | "tophat";

/** Animated person. (x, y) = feet. `walk` > 0 adds a step bob; `tilt` rotates around the feet. */
export const Person: React.FC<{
  x: number;
  y: number;
  t: number;
  scale?: number;
  opacity?: number;
  walk?: number;
  tilt?: number;
  hat?: Hat;
  hatLift?: number;
  dim?: boolean;
}> = ({ x, y, t, scale = 1, opacity = 1, walk = 0, tilt = 0, hat = "none", hatLift = 0, dim = false }) => {
  const bob = walk ? Math.abs(Math.sin(t * 9)) * -8 * walk : Math.sin(t * 2.2) * 1.5;
  const fill = dim ? "rgba(255,255,255,0.35)" : "white";
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`} opacity={opacity}>
      <g transform={`translate(0 ${bob})`} style={{ filter: dim ? undefined : "drop-shadow(0 0 8px rgba(255,255,255,0.55))" }}>
        <circle cx={0} cy={-62} r={14} fill={fill} />
        <path d="M -18 0 L -18 -26 Q -18 -44 0 -44 Q 18 -44 18 -26 L 18 0 Z" fill={fill} />
        {hat === "crown" ? <CrownShape y={-hatLift} fill={fill} /> : null}
        {hat === "tophat" ? (
          <g transform={`translate(0 ${-hatLift})`}>
            <rect x={-20} y={-80} width={40} height={5} rx={2} fill={fill} />
            <rect x={-12} y={-108} width={24} height={30} rx={2} fill={fill} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

export const CrownShape: React.FC<{ x?: number; y?: number; fill?: string; scale?: number }> = ({ x = 0, y = 0, fill = "white", scale = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${scale})`} d="M -17 -79 L -17 -98 L -8.5 -88 L 0 -102 L 8.5 -88 L 17 -98 L 17 -79 Z" fill={fill} />
);

/** Expanding ring, e.g. for impacts. */
export const Shock: React.FC<{ x: number; y: number; t: number; at: number; r?: number }> = ({ x, y, t, at, r = 160 }) => {
  const p = lin(t, at, at + 0.8);
  if (p <= 0 || p >= 1) return null;
  return <circle cx={x} cy={y} r={20 + r * (1 - Math.pow(1 - p, 3))} fill="none" stroke="white" strokeWidth={4 * (1 - p)} opacity={1 - p} />;
};

export const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

/** Horizontal light sweep: a soft diagonal band crossing the frame. */
export const Sweep: React.FC<{ t: number; at: number; width?: number; height?: number }> = ({ t, at }) => {
  const p = lin(t, at, at + 1.0);
  if (p <= 0 || p >= 1) return null;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          top: -200,
          bottom: -200,
          left: -400 + p * (W + 800),
          width: 260,
          transform: "rotate(14deg)",
          background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 50%, rgba(255,255,255,0) 100%)",
        }}
      />
    </div>
  );
};
