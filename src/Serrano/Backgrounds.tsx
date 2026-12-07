import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, H, W } from "./theme";

export const Stadium: React.FC<{ dim?: number }> = ({ dim = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <defs>
          <radialGradient id="stg" cx="50%" cy="38%" r="75%">
            <stop offset="0%" stopColor="#3a2410" />
            <stop offset="45%" stopColor="#160f12" />
            <stop offset="100%" stopColor={C.bg} />
          </radialGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.amber} stopOpacity={0.55} />
            <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#stg)" />
        {[-260, 0, 260, 520, 780, 1040, 1300].map((x, i) => {
          const sw = Math.sin(frame / 40 + i) * 40;
          return (
            <polygon
              key={i}
              points={`${x - 20},-20 ${x + 20},-20 ${x + 260 + sw},${H * 0.75} ${x - 260 + sw},${H * 0.75}`}
              fill="url(#beam)"
              opacity={0.28}
            />
          );
        })}
        {Array.from({ length: 70 }).map((_, i) => (
          <circle
            key={i}
            cx={random(`bx${i}`) * W}
            cy={random(`by${i}`) * H * 0.55}
            r={2 + random(`br${i}`) * 7}
            fill={C.amber}
            opacity={0.12 + 0.25 * Math.abs(Math.sin(frame / 12 + i))}
          />
        ))}
      </svg>
      <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${dim})` }} />
    </AbsoluteFill>
  );
};

// Ring seen from the side. Back ropes behind fighters; call <FrontRopes/> after the fighters.
export const RingBack: React.FC<{ floorY?: number }> = ({ floorY = 1560 }) => (
  <AbsoluteFill>
    <Stadium />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="spot" cx="50%" cy="0%" r="100%">
          <stop offset="0%" stopColor="#fff4dc" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#fff4dc" stopOpacity={0} />
        </radialGradient>
      </defs>
      <polygon points={`380,0 700,0 1080,${floorY} 0,${floorY}`} fill="url(#spot)" />
      {/* posts */}
      <rect x={40} y={floorY - 640} width={34} height={640} fill="#d8d8d8" stroke={C.ink} strokeWidth={6} />
      <rect x={1006} y={floorY - 640} width={34} height={640} fill="#d8d8d8" stroke={C.ink} strokeWidth={6} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={56} x2={1024} y1={floorY - 560 + i * 120} y2={floorY - 560 + i * 120} stroke={i % 2 === 0 ? C.red : C.blue} strokeWidth={14} strokeLinecap="round" />
      ))}
      {/* canvas */}
      <polygon points={`0,${floorY - 30} ${W},${floorY - 30} ${W},${H} 0,${H}`} fill="#13254f" />
      <rect x={0} y={floorY + 60} width={W} height={H} fill="#0b0f1a" />
      <rect x={0} y={floorY + 40} width={W} height={30} fill={C.blue} stroke={C.ink} strokeWidth={6} />
    </svg>
  </AbsoluteFill>
);

export const FrontRopes: React.FC<{ floorY?: number }> = ({ floorY = 1560 }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
    {[0, 1].map((i) => (
      <line key={i} x1={-20} x2={W + 20} y1={floorY - 180 + i * 110} y2={floorY - 180 + i * 110} stroke={i === 0 ? C.blue : C.red} strokeWidth={22} strokeLinecap="round" opacity={0.95} />
    ))}
  </svg>
);

export const Gym: React.FC<{ dark?: boolean; floorY?: number }> = ({ dark, floorY = 1560 }) => {
  const frame = useCurrentFrame();
  const swing = Math.sin(frame / 18) * 6;
  const flicker = random(`fl${Math.floor(frame / 3)}`) > 0.93 ? 0.4 : 1;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1b1512" }}>
      <svg width={W} height={H}>
        <defs>
          <radialGradient id="bulb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd27a" stopOpacity={0.75} />
            <stop offset="100%" stopColor="#ffd27a" stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* brick wall */}
        {Array.from({ length: 30 }).map((_, r) =>
          Array.from({ length: 8 }).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * 150 - (r % 2) * 75} y={300 + r * 50} width={144} height={44} fill={random(`b${r}${c}`) > 0.5 ? "#3a2721" : "#33221d"} />
          )),
        )}
        {/* low ceiling beam */}
        <rect x={0} y={250} width={W} height={70} fill="#120d0b" stroke={C.ink} strokeWidth={6} />
        {/* small window */}
        <rect x={720} y={760} width={240} height={180} fill="#0c1730" stroke={C.ink} strokeWidth={10} />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={750 + i * 45} cy={820 + (i % 2) * 50} r={6} fill="#ffcf6b" opacity={0.8} />
        ))}
        <line x1={840} y1={760} x2={840} y2={940} stroke={C.ink} strokeWidth={8} />
        {/* scratched mirror */}
        <rect x={90} y={720} width={380} height={560} fill="#2a3540" stroke={C.ink} strokeWidth={10} opacity={0.9} />
        <line x1={140} y1={760} x2={260} y2={900} stroke="#8aa0b0" strokeWidth={3} opacity={0.6} />
        <line x1={360} y1={1000} x2={440} y2={1120} stroke="#8aa0b0" strokeWidth={3} opacity={0.6} />
        {/* floor */}
        <rect x={0} y={floorY} width={W} height={H - floorY} fill="#4a3424" />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1={i * 150} y1={floorY} x2={i * 150 - 80} y2={H} stroke="#2d1f15" strokeWidth={5} />
        ))}
        {/* hanging bulb */}
        <g transform={`rotate(${swing} 540 320)`}>
          <line x1={540} y1={320} x2={540} y2={560} stroke={C.ink} strokeWidth={6} />
          <circle cx={540} cy={580} r={260} fill="url(#bulb)" opacity={flicker} />
          <circle cx={540} cy={580} r={26} fill="#ffe7a8" stroke={C.ink} strokeWidth={6} opacity={flicker} />
        </g>
      </svg>
      {dark ? (
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.85) 80%)" }} />
      ) : null}
    </AbsoluteFill>
  );
};

export const HeavyBag: React.FC<{ x: number; top: number; angle: number }> = ({ x, top, angle }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
    <g transform={`rotate(${angle} ${x} ${top})`}>
      <line x1={x} y1={top - 200} x2={x} y2={top} stroke="#777" strokeWidth={8} />
      <rect x={x - 80} y={top} width={160} height={460} rx={60} fill="#7a1d14" stroke={C.ink} strokeWidth={8} />
      <rect x={x - 80} y={top + 120} width={160} height={36} fill="#b9b2a0" stroke={C.ink} strokeWidth={5} opacity={0.9} />
      <rect x={x - 60} y={top + 300} width={70} height={60} fill="#b9b2a0" stroke={C.ink} strokeWidth={5} transform={`rotate(12 ${x} ${top + 330})`} />
    </g>
  </svg>
);

export const Brooklyn: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#060814" />
            <stop offset="100%" stopColor="#1b1430" />
          </linearGradient>
          <radialGradient id="lamp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff9a3c" stopOpacity={0.7} />
            <stop offset="100%" stopColor="#ff9a3c" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="wet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a1a24" />
            <stop offset="100%" stopColor="#0a0a10" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#sky)" />
        {[
          [0, 520, 360],
          [340, 380, 300],
          [620, 600, 480],
        ].map(([x, y, w], b) => (
          <g key={b}>
            <rect x={x} y={y} width={w} height={1500 - y} fill={b % 2 ? "#4a2a22" : "#3c231d"} stroke={C.ink} strokeWidth={6} />
            {Array.from({ length: Math.floor((1400 - y) / 120) }).map((_, r) =>
              Array.from({ length: Math.floor(w / 100) }).map((__, c) => (
                <rect key={`${r}${c}`} x={x + 25 + c * 100} y={y + 40 + r * 120} width={50} height={70} fill={random(`w${b}${r}${c}`) > 0.6 ? "#ffcf6b" : "#141420"} stroke={C.ink} strokeWidth={3} />
              )),
            )}
            {/* fire escape */}
            <path
              d={`M ${x + w * 0.3} ${y + 160} l ${w * 0.4} 0 l -${w * 0.4} 120 l ${w * 0.4} 0 l -${w * 0.4} 120 l ${w * 0.4} 0`}
              fill="none"
              stroke="#0d0d0d"
              strokeWidth={7}
            />
          </g>
        ))}
        <rect x={0} y={1500} width={W} height={420} fill="url(#wet)" />
        {[180, 880].map((x, i) => (
          <g key={i}>
            <rect x={x - 8} y={1060} width={16} height={440} fill="#111" />
            <circle cx={x} cy={1060} r={180} fill="url(#lamp)" opacity={0.85 + Math.sin(frame / 7 + i) * 0.1} />
            <circle cx={x} cy={1060} r={22} fill="#ffbf6b" stroke={C.ink} strokeWidth={5} />
            <rect x={x - 30} y={1520} width={60} height={360} fill="#ff9a3c" opacity={0.18} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const Arena: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c" }}>
      <svg width={W} height={H}>
        <defs>
          <linearGradient id="cube" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
          </linearGradient>
        </defs>
        {Array.from({ length: 14 }).map((_, row) => {
          const ry = 520 + row * 70;
          const rx = 300 + row * 75;
          return Array.from({ length: 30 + row * 4 }).map((__, i) => {
            const a = (i / (30 + row * 4)) * Math.PI * 2;
            const tw = Math.abs(Math.sin(frame / 9 + i * 1.7 + row));
            return (
              <circle
                key={`${row}-${i}`}
                cx={540 + Math.cos(a) * rx}
                cy={1150 + Math.sin(a) * (ry - 400) * 0.6}
                r={3 + row * 0.25}
                fill={random(`c${row}${i}`) > 0.85 ? C.amber : "#e8eeff"}
                opacity={0.25 + tw * 0.75}
              />
            );
          });
        })}
        <polygon points="430,0 650,0 760,1200 320,1200" fill="url(#cube)" />
        {/* the ring */}
        <polygon points="380,1150 700,1150 780,1260 300,1260" fill="#1a3a8a" stroke={C.ink} strokeWidth={5} />
        <line x1={380} y1={1120} x2={700} y2={1120} stroke={C.red} strokeWidth={6} />
        <line x1={300} y1={1230} x2={780} y2={1230} stroke={C.blue} strokeWidth={8} />
        <rect x={300} y={1260} width={480} height={50} fill="#0d1a3a" />
      </svg>
    </AbsoluteFill>
  );
};
