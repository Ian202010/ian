import React from "react";
import { AbsoluteFill, random } from "remotion";
import { CrownShape, fontFamily, Person } from "../Law2/kit2";

export type AvatarVariant = "crowned" | "number" | "summit";

const S = 1080;
const C = S / 2;
const glowFilter = "drop-shadow(0 0 18px rgba(255,255,255,0.65)) drop-shadow(0 0 60px rgba(255,255,255,0.3))";

const RaysRing: React.FC<{ x: number; y: number; r1: number; r2: number; n?: number; w?: number }> = ({ x, y, r1, r2, n = 24, w = 9 }) => (
  <g transform={`translate(${x} ${y})`} style={{ filter: glowFilter }}>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const long = i % 2 === 0 ? 1 : 0.72;
      return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2 * long} y2={Math.sin(a) * r2 * long} stroke="white" strokeWidth={w} strokeLinecap="round" />;
    })}
  </g>
);

const Dust: React.FC = () => (
  <>
    {Array.from({ length: 60 }).map((_, i) => {
      const a = random(`a${i}`) * Math.PI * 2;
      const d = 120 + random(`d${i}`) * 360;
      return <circle key={i} cx={C + Math.cos(a) * d} cy={C + Math.sin(a) * d} r={1.5 + random(`r${i}`) * 3} fill="white" opacity={0.15 + random(`o${i}`) * 0.35} />;
    })}
  </>
);

/** Square profile picture in the series style. Content stays inside the circle TikTok crops to. */
export const Avatar: React.FC<{ variant: AvatarVariant }> = ({ variant }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #2a2a2a 0%, #0c0c0c 45%, #000 75%)", fontFamily }}>
    <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ position: "absolute" }}>
      <Dust />
      {variant === "crowned" ? (
        <>
          <RaysRing x={C} y={C - 10} r1={250} r2={400} />
          <circle cx={C} cy={C - 10} r={220} fill="none" stroke="white" strokeWidth={5} opacity={0.35} />
          <g style={{ filter: glowFilter }}>
            <Person t={0} x={C} y={C + 250} scale={4.6} hat="crown" />
          </g>
        </>
      ) : null}
      {variant === "number" ? (
        <>
          <RaysRing x={C} y={C} r1={330} r2={450} n={32} w={7} />
          <g style={{ filter: glowFilter }}>
            <CrownShape x={C} y={C + 95} scale={3.8} fill="white" />
          </g>
          <text x={C} y={C + 190} textAnchor="middle" fill="white" fontSize={360} fontWeight={900} letterSpacing="0.02em" style={{ filter: glowFilter }}>
            48
          </text>
        </>
      ) : null}
      {variant === "summit" ? (
        <g transform="translate(-60 20)">
          <path d={`M 170 820 h 120 v -95 h 120 v -95 h 120 v -95 h 120 v -95 h 270`} stroke="white" strokeWidth={14} fill="none" strokeLinejoin="round" style={{ filter: glowFilter }} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M ${215 + i * 120} ${790 - i * 95} l 14 14 l 28 -32`} stroke="white" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} />
          ))}
          <RaysRing x={790} y={330} r1={150} r2={220} n={18} w={7} />
          <g style={{ filter: glowFilter }}>
            <Person t={0} x={790} y={438} scale={3.1} hat="crown" />
          </g>
        </g>
      ) : null}
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 60%, rgba(0,0,0,0.6) 100%)" }} />
  </AbsoluteFill>
);
