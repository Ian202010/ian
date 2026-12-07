import React from "react";
import { C } from "./theme";

type Pt = [number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const ptsStr = (p: Pt[]) => p.map((q) => q.join(",")).join(" ");

const OUT = 7;

const Limb: React.FC<{ pts: Pt[]; w: number; color: string }> = ({ pts, w, color }) => (
  <>
    <polyline points={ptsStr(pts)} fill="none" stroke={C.ink} strokeWidth={w + OUT * 2} strokeLinecap="round" strokeLinejoin="round" />
    <polyline points={ptsStr(pts)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

export type Look = {
  skin: string;
  hair: string;
  hairStyle: "braid" | "ponytail" | "bun" | "cap" | "short";
  top: string; // shirt / sports top / hoodie
  sleeves?: boolean; // long sleeves (hoodie)
  shorts: [string, string];
  pants?: string; // long pants instead of shorts + bare legs
  gloves: string;
  gloveSize?: number;
  boots: string;
  capColor?: string;
  towel?: string;
  bag?: string;
  silhouette?: boolean;
};

export const AMANDA: Look = {
  skin: C.skinAmanda,
  hair: C.hair,
  hairStyle: "braid",
  top: C.red,
  shorts: [C.red, C.white],
  gloves: C.red,
  boots: C.white,
};

export const AMANDA_KID: Look = {
  skin: C.skinAmanda,
  hair: C.hair,
  hairStyle: "ponytail",
  top: "#8C8F96",
  sleeves: true,
  shorts: ["#151515", "#151515"],
  pants: "#151515",
  gloves: "#F4F1EA",
  gloveSize: 22,
  boots: "#F4F1EA",
};

export const CINDY: Look = {
  skin: "#B07148",
  hair: "#20140E",
  hairStyle: "bun",
  top: "#1B2A4A",
  sleeves: true,
  shorts: ["#2B2B33", "#2B2B33"],
  pants: "#2B2B33",
  gloves: "#B07148",
  gloveSize: 20,
  boots: "#EDEDED",
  bag: "#C0392B",
};

export const JORDAN: Look = {
  skin: "#9C6844",
  hair: "#1a1a1a",
  hairStyle: "cap",
  capColor: "#121212",
  top: "#1A1A1A",
  shorts: ["#1A1A1A", "#1A1A1A"],
  pants: "#1F1F1F",
  gloves: "#0E0E0E",
  gloveSize: 30,
  boots: "#2A2A2A",
  towel: "#EDEDED",
};

export const rival = (shorts: [string, string], skin = "#E0B08A", hair = "#6B3E1E"): Look => ({
  skin,
  hair,
  hairStyle: "bun",
  top: shorts[0],
  shorts,
  gloves: shorts[0] === "#FFFFFF" ? "#222" : shorts[0],
  boots: "#1A1A1A",
});

export const SHADOW: Look = {
  skin: "#141418",
  hair: "#0c0c0f",
  hairStyle: "short",
  top: "#141418",
  shorts: ["#141418", "#141418"],
  gloves: "#141418",
  boots: "#141418",
  silhouette: true,
};

export type Pose = {
  punch?: number; // 0..1 lead hand extension
  rear?: number; // 0..1 rear hand extension
  raise?: number; // 0..1 lead arm raised (victory)
  walk?: number; // walk cycle phase (radians), undefined = still
  bob?: number;
  sway?: number; // braid sway
  guard?: boolean; // force guard stance
};

export const Fighter: React.FC<{
  look: Look;
  pose?: Pose;
  height: number;
  flip?: boolean;
  belt?: boolean;
}> = ({ look, pose = {}, height, flip, belt }) => {
  const { punch = 0, rear = 0, raise = 0, walk, bob = 0, sway = 0 } = pose;
  const sil = look.silhouette;
  const ink = sil ? "#2b2b35" : C.ink;
  const legSwing = walk === undefined ? 0 : Math.sin(walk) * 40;
  const armSwing = walk === undefined ? 0 : Math.sin(walk) * 25;
  const guard = pose.guard ?? (walk === undefined && !look.pants);
  const by = bob;

  const legColor = look.pants ?? look.skin;
  const armColor = look.sleeves ? look.top : look.skin;
  const gs = look.gloveSize ?? 36;

  // legs
  const backLeg: Pt[] = walk === undefined
    ? [[-18, 470], [-50, 625], [-80, 772]]
    : [[-10, 470], [-10 - legSwing * 0.5, 625], [-10 - legSwing, 772]];
  const frontLeg: Pt[] = walk === undefined
    ? [[22, 470], [52, 625], [72, 772]]
    : [[10, 470], [10 + legSwing * 0.5, 625], [10 + legSwing, 772]];

  // arms
  const sRear: Pt = [-28, 272 + by];
  const sLead: Pt = [26, 272 + by];
  let rearArm: Pt[];
  let leadArm: Pt[];
  if (guard) {
    rearArm = [sRear, lerpPt([5, 360 + by], [70, 280 + by], rear), lerpPt([48, 238 + by], [190, 255 + by], rear)];
    const g0: Pt = [100, 245 + by];
    const e0: Pt = [82, 352 + by];
    const gP: Pt = [225, 250 + by];
    const eP: Pt = [125, 262 + by];
    const gR: Pt = [70, 20];
    const eR: Pt = [62, 150];
    if (raise > 0) {
      leadArm = [sLead, lerpPt(e0, eR, raise), lerpPt(g0, gR, raise)];
    } else {
      leadArm = [sLead, lerpPt(e0, eP, punch), lerpPt(g0, gP, punch)];
    }
  } else {
    rearArm = [sRear, [-35 - armSwing * 0.5, 360 + by], [-35 - armSwing, 440 + by]];
    leadArm = [sLead, [30 + armSwing * 0.5, 360 + by], [32 + armSwing, 440 + by]];
    if (raise > 0) {
      leadArm = [sLead, lerpPt([30, 360], [62, 150], raise), lerpPt([32, 440], [70, 20], raise)];
    }
  }

  const glove = (p: Pt, key: string) => (
    <g key={key}>
      <circle cx={p[0]} cy={p[1]} r={gs} fill={look.gloves} stroke={ink} strokeWidth={OUT} />
      {!look.pants && !sil ? (
        <ellipse cx={p[0] - gs * 0.25} cy={p[1] - gs * 0.35} rx={gs * 0.35} ry={gs * 0.2} fill="rgba(255,255,255,0.35)" />
      ) : null}
    </g>
  );

  const headY = 185 + by;
  const braidPts: Pt[] = Array.from({ length: 8 }, (_, i) => [
    -52 - i * 4 + Math.sin(sway + i * 0.5) * (i * 2.2),
    215 + by + i * 30,
  ]);

  return (
    <svg
      width={(height * 440) / 820}
      height={height}
      viewBox="-220 -20 440 820"
      style={{ transform: flip ? "scaleX(-1)" : undefined, overflow: "visible" }}
    >
      {/* braid behind body */}
      {look.hairStyle === "braid"
        ? braidPts.map((p, i) => (
            <ellipse key={i} cx={p[0]} cy={p[1]} rx={17 - i * 0.9} ry={20} fill={look.hair} stroke={ink} strokeWidth={5} />
          ))
        : null}
      {look.hairStyle === "ponytail" ? (
        <path d={`M -45 ${165 + by} Q -95 ${200 + by + Math.sin(sway) * 10} -80 ${265 + by}`} stroke={look.hair} strokeWidth={26} fill="none" strokeLinecap="round" />
      ) : null}
      <Limb pts={backLeg} w={42} color={legColor} />
      <rect x={backLeg[2][0] - 34} y={735} width={66} height={48} rx={18} fill={look.boots} stroke={ink} strokeWidth={OUT} />
      <Limb pts={rearArm} w={30} color={armColor} />
      {glove(rearArm[2], "rg")}
      {/* torso */}
      <rect x={-52} y={238 + by} width={104} height={215} rx={38} fill={look.sleeves || look.pants ? look.top : look.skin} stroke={ink} strokeWidth={OUT} />
      {!look.sleeves && !look.pants && !sil ? (
        <rect x={-50} y={262 + by} width={100} height={92} rx={26} fill={look.top} stroke={ink} strokeWidth={5} />
      ) : null}
      {look.towel ? (
        <>
          <rect x={-40} y={240 + by} width={24} height={110} rx={8} fill={look.towel} stroke={ink} strokeWidth={5} />
          <rect x={16} y={240 + by} width={24} height={110} rx={8} fill={look.towel} stroke={ink} strokeWidth={5} />
        </>
      ) : null}
      {look.bag ? (
        <>
          <line x1={-30} y1={250 + by} x2={60} y2={420 + by} stroke={ink} strokeWidth={12} />
          <rect x={20} y={400 + by} width={120} height={70} rx={20} fill={look.bag} stroke={ink} strokeWidth={OUT} />
        </>
      ) : null}
      {/* shorts / hips */}
      {look.pants ? (
        <rect x={-50} y={430 + by} width={100} height={70} rx={20} fill={look.pants} stroke={ink} strokeWidth={OUT} />
      ) : (
        <g>
          <path d={`M -58 ${430 + by} L 58 ${430 + by} L 72 ${560} L 6 ${560} L 0 ${520} L -6 ${560} L -72 ${560} Z`} fill={look.shorts[0]} stroke={ink} strokeWidth={OUT} strokeLinejoin="round" />
          <rect x={-58} y={428 + by} width={116} height={24} fill={look.shorts[1]} stroke={ink} strokeWidth={5} />
          <path d={`M 50 ${455 + by} L 64 ${556}`} stroke={look.shorts[1]} strokeWidth={10} />
        </g>
      )}
      <Limb pts={frontLeg} w={42} color={legColor} />
      <rect x={frontLeg[2][0] - 30} y={735} width={68} height={48} rx={18} fill={look.boots} stroke={ink} strokeWidth={OUT} />
      {/* neck + head */}
      <rect x={-16} y={205 + by} width={32} height={45} fill={look.skin} stroke={ink} strokeWidth={5} />
      <circle cx={6} cy={headY} r={56} fill={look.skin} stroke={ink} strokeWidth={OUT} />
      {/* hair */}
      {look.hairStyle === "cap" ? (
        <>
          <path d={`M -52 ${headY - 8} Q 6 ${headY - 92} 62 ${headY - 8} Z`} fill={look.capColor ?? "#111"} stroke={ink} strokeWidth={OUT} />
          <path d={`M 40 ${headY - 16} L 104 ${headY - 6} L 58 ${headY - 2} Z`} fill={look.capColor ?? "#111"} stroke={ink} strokeWidth={5} />
        </>
      ) : (
        <path
          d={`M -52 ${headY + 14} Q -60 ${headY - 70} 10 ${headY - 58} Q 58 ${headY - 52} 62 ${headY - 12} Q 30 ${headY - 34} 0 ${headY - 22} Q -20 ${headY - 6} -26 ${headY + 22} Z`}
          fill={look.hair}
          stroke={ink}
          strokeWidth={5}
        />
      )}
      {look.hairStyle === "bun" ? <circle cx={-44} cy={headY - 50} r={24} fill={look.hair} stroke={ink} strokeWidth={5} /> : null}
      {/* face */}
      {!sil ? (
        <g>
          <ellipse cx={36} cy={headY - 2} rx={7} ry={9} fill={C.ink} />
          <circle cx={38} cy={headY - 5} r={2.5} fill="#fff" />
          <path d={`M 22 ${headY - 20} L 50 ${headY - 14}`} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <path d={`M 58 ${headY + 2} L 66 ${headY + 18} L 56 ${headY + 20}`} fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M 36 ${headY + 34} L 52 ${headY + 32}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : null}
      {belt ? (
        <g transform={`rotate(-30 0 ${300 + by})`}>
          <rect x={-70} y={290 + by} width={140} height={34} rx={8} fill={C.gold} stroke={ink} strokeWidth={5} />
          <ellipse cx={0} cy={307 + by} rx={34} ry={28} fill="#F3C640" stroke={ink} strokeWidth={5} />
          <circle cx={0} cy={307 + by} r={9} fill={C.red} />
        </g>
      ) : null}
      <Limb pts={leadArm} w={30} color={armColor} />
      {glove(leadArm[2], "lg")}
    </svg>
  );
};

// Absolute positioner: places a fighter with feet at (x, y)
export const Place: React.FC<{
  x: number;
  y: number;
  height: number;
  rotate?: number;
  children: React.ReactNode;
  opacity?: number;
}> = ({ x, y, height, rotate = 0, children, opacity = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x - (height * 440) / 820 / 2,
      top: y - height,
      width: (height * 440) / 820,
      height,
      transform: `rotate(${rotate}deg)`,
      transformOrigin: "50% 96%",
      opacity,
    }}
  >
    {children}
  </div>
);
