import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Fonts are bundled in public/fonts so renders work without network access.
export const fontFamily = "Montserrat";
for (const weight of ["600", "800", "900"]) {
  loadFont({ family: fontFamily, url: staticFile(`fonts/montserrat-latin-${weight}-normal.woff2`), weight });
}

export const W = 1920;
export const H = 1080;
export const glow =
  "0 0 14px rgba(255,255,255,0.65), 0 0 38px rgba(255,255,255,0.35), 0 0 80px rgba(255,255,255,0.15)";

/** Absolute time (seconds, on the voiceover clock) for the current frame of a scene that starts at `start`. */
export const useT = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return start + frame / fps;
};

/** 0 → 1 eased ramp between t0 and t0 + d. */
export const ramp = (t: number, t0: number, d = 0.45) =>
  interpolate(t, [t0, t0 + d], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

/** Fade/rise-in style for an element appearing at time t0. */
export const enter = (t: number, t0: number, rise = 24): React.CSSProperties => {
  const p = ramp(t, t0);
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * rise}px) scale(${0.94 + 0.06 * p})`,
    filter: `blur(${(1 - p) * 8}px)`,
  };
};

/** Scene exit fade over the last `d` seconds before `end`. */
export const exitOpacity = (t: number, end: number, d = 0.3) =>
  interpolate(t, [end - d, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const Stage: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(circle at 50% 45%, #1a1a1a 0%, #070707 55%, #000 100%)",
      fontFamily,
      color: "white",
    }}
  >
    <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

export const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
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

export const Caption: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "0.26em", textShadow: glow, whiteSpace: "nowrap", ...style }}>
    {children}
  </div>
);

export const Big: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({
  children,
  size = 150,
  style,
}) => (
  <div
    style={{
      fontSize: size,
      fontWeight: 900,
      letterSpacing: "0.08em",
      textShadow: glow,
      lineHeight: 1.05,
      textAlign: "center",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Positioned centered block (x, y are the center point in px). */
export const At: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x,
  y,
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: "translate(-50%, -50%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      ...style,
    }}
  >
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>{children}</div>
  </div>
);

/** Minimal person icon; (x, y) is where the feet touch the ground. */
export const Figure: React.FC<{ x: number; y: number; opacity?: number; scale?: number }> = ({
  x,
  y,
  opacity = 1,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity} style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,0.5))" }}>
    <circle cx={0} cy={-62} r={14} fill="white" />
    <path d="M -18 0 L -18 -26 Q -18 -44 0 -44 Q 18 -44 18 -26 L 18 0 Z" fill="white" />
  </g>
);

export const CrossOut: React.FC<{ p: number; size: number }> = ({ p, size }) => (
  <svg width={size} height={size} style={{ position: "absolute", inset: 0, margin: "auto" }} viewBox="0 0 100 100">
    <line x1={10} y1={10} x2={90} y2={90} stroke="white" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p * 2)} />
    <line x1={90} y1={10} x2={10} y2={90} stroke="white" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, p * 2 - 1)} />
  </svg>
);
