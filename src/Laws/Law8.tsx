import React from "react";
import { interpolate } from "remotion";
import { At, ease, Ground, H, Label, Person, Pill, Rays, Scene, SeriesOutro, shakeAt, Shock, useSpring, useT, W, Words } from "../Law2/kit2";
import { LawShell, LawTitle, SP, Statement } from "./common";

/* Chase them onto their ground vs. let them come to yours. */
const Control: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const chase = ease(t, 7.1, 1.4) * (1 - ease(t, 10.3, 0.7));
  const come = ease(t, 10.5, 1.4);
  const you = interpolate(chase, [0, 1], [620, 1120]);
  const them = interpolate(come, [0, 1], [1300, 800]);
  return (
    <Scene start={start} end={end} push={0.06}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={300} x2={1620} p={ease(t, 6.5, 0.7)} />
        <rect x={340} y={g - 260} width={560} height={260} rx={10} fill="none" stroke="white" strokeWidth={3} strokeDasharray="12 10" opacity={0.25 + 0.6 * ease(t, 10.5, 0.5)} />
        <rect x={1020} y={g - 260} width={560} height={260} rx={10} fill="none" stroke="white" strokeWidth={3} strokeDasharray="12 10" opacity={0.25 + 0.6 * chase} />
        <Person t={t} x={you} y={g - 2} scale={1.25} walk={(t > 7.1 && t < 8.5) || (t > 10.3 && t < 11.0) ? 1 : 0} opacity={ease(t, 6.7)} />
        <Person t={t + 1} x={them} y={g - 2} scale={1.25} walk={come > 0 && come < 1 ? 1 : 0} opacity={ease(t, 6.9)} dim />
        <Rays x={620} y={g - 85} p={ease(t, 11.9, 0.5)} t={t} r={80} />
      </svg>
      <At x={620} y={g + 50}>
        <Label s={s(t, 6.8)} size={22}>
          YOUR GROUND
        </Label>
      </At>
      <At x={1300} y={g + 50}>
        <Label s={s(t, 6.9)} size={22}>
          THEIR GROUND
        </Label>
      </At>
      <At x={W / 2} y={220}>
        <div style={{ position: "relative", height: 70, width: 900, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 1 - ease(t, 10.3, 0.3) }}>
            <Pill s={s(t, 7.2)}>YOU PLAY ON THEIR TERMS</Pill>
          </div>
          <div style={{ position: "absolute" }}>
            <Pill s={s(t, 11.9)}>YOU CONTROL THE GAME</Pill>
          </div>
        </div>
      </At>
    </Scene>
  );
};

const Block: React.FC<{ x: number; y: number; label: string; filled: boolean; opacity?: number; weak?: number; scale?: number }> = ({ x, y, label, filled, opacity = 1, weak = 0, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale * (1 - 0.35 * weak)})`} opacity={opacity}>
    <rect x={-90} y={-36} width={180} height={72} rx={8} fill={filled ? "white" : "black"} stroke="white" strokeWidth={4} strokeDasharray={weak > 0.5 ? "10 8" : undefined} opacity={filled ? 1 - 0.5 * weak : 1} style={{ filter: filled ? "drop-shadow(0 0 12px rgba(255,255,255,0.5))" : undefined }} />
    <text x={0} y={10} textAnchor="middle" fontSize={26} fontWeight={900} letterSpacing="0.12em" fill={filled ? "black" : "white"}>
      {label}
    </text>
  </g>
);

const HILL: [number, number] = [1000, 520];

/* Austerlitz battle map: give up the heights, bait the flank, strike the center. */
const Battle: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const withdraw = ease(t, 22.3, 1.0);
  const weak = ease(t, 23.9, 0.8);
  const bait = ease(t, 28.35, 1.4);
  const strike = ease(t, 32.5, 0.9);
  const split = ease(t, 33.3, 1.0);
  const shake = shakeAt(t, 32.6, 12);
  const fx = interpolate(withdraw, [0, 1], [HILL[0], 640]);
  const centerX = interpolate(strike, [0, 1], [fx, 1250]);
  const a1 = { x: 1420, y: interpolate(split, [0, 1], [340, 220]) };
  const a2 = { x: interpolate(bait, [0, 1], [1460, 1120]), y: interpolate(bait, [0, 1], [520, 760]) + split * 80 };
  const a3 = { x: interpolate(bait, [0, 1], [1420, 1060]), y: interpolate(bait, [0, 1], [700, 880]) + split * 40 };
  return (
    <Scene start={start} end={end} push={0.05} focus={[1000, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${shake} 0)`}>
          {/* the Pratzen Heights */}
          {[260, 190, 120, 55].map((r, i) => (
            <ellipse key={r} cx={HILL[0]} cy={HILL[1]} rx={r} ry={r * 0.55} fill="none" stroke="white" strokeWidth={2.5} opacity={(0.18 + i * 0.08) * ease(t, 14.2 + i * 0.12)} />
          ))}
          <Block x={720} y={860} label="FRANCE" filled weak={weak} opacity={ease(t, 15.2)} />
          <Block x={a1.x} y={a1.y} label="RUSSIA" filled={false} opacity={ease(t, 16.0)} />
          <Block x={a2.x} y={a2.y} label="AUSTRIA" filled={false} opacity={ease(t, 16.3)} />
          <Block x={a3.x} y={a3.y} label="ALLIES" filled={false} opacity={ease(t, 16.6)} />
          {/* allied arrow toward the bait */}
          <path d={`M 1380 640 Q 1100 720 880 840`} stroke="white" strokeWidth={5} fill="none" strokeDasharray="14 12" strokeDashoffset={-t * 60} opacity={ease(t, 28.4) * (1 - strike)} />
          {/* the open center */}
          <circle cx={HILL[0]} cy={HILL[1]} r={150 + Math.sin(t * 5) * 8} fill="none" stroke="white" strokeWidth={4} strokeDasharray="14 12" opacity={ease(t, 29.9) * (1 - strike)} />
          {/* Napoleon's strike */}
          <path d={`M 560 ${HILL[1]} L ${interpolate(strike, [0, 1], [560, 1290])} ${HILL[1]}`} stroke="white" strokeWidth={14} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} style={{ filter: "drop-shadow(0 0 16px white)" }} />
          <path d={`M ${interpolate(strike, [0, 1], [560, 1290])} ${HILL[1]} l -40 -34 M ${interpolate(strike, [0, 1], [560, 1290])} ${HILL[1]} l -40 34`} stroke="white" strokeWidth={14} strokeLinecap="round" opacity={strike > 0.1 ? 1 : 0} />
          <Block x={centerX} y={HILL[1]} label="FRANCE" filled opacity={ease(t, 15.0)} />
          <Shock x={HILL[0]} y={HILL[1]} t={t} at={32.6} r={320} />
          <Rays x={1250} y={HILL[1]} p={ease(t, 35.9, 0.5)} t={t} r={130} />
        </g>
      </svg>
      <At x={W / 2} y={120}>
        <Pill s={s(t, 14.1)}>AUSTERLITZ · 1805</Pill>
      </At>
      <At x={HILL[0]} y={HILL[1] - 175}>
        <Label s={s(t, 20.6)} size={20} dim={0.7 * (1 - strike)}>
          THE HIGH GROUND
        </Label>
      </At>
      <At x={640} y={HILL[1] - 90}>
        <Label s={s(t, 22.3)} size={20} dim={1 - strike}>
          NAPOLEON PULLS BACK
        </Label>
      </At>
      <At x={720} y={940}>
        <Label s={s(t, 23.95)} size={20} dim={1 - strike}>
          A &quot;WEAK&quot; RIGHT FLANK
        </Label>
      </At>
      <At x={1140} y={980}>
        <Label s={s(t, 26.6)} size={24} dim={1 - strike}>
          THEY TOOK THE BAIT
        </Label>
      </At>
      <At x={HILL[0]} y={HILL[1] + 190}>
        <Label s={s(t, 29.85)} size={22} dim={1 - strike}>
          CENTER WIDE OPEN
        </Label>
      </At>
      <At x={W / 2} y={340}>
        <Words t={t} at={35.88} text="HIS GREATEST VICTORY" size={80} stagger={0.1} />
      </At>
    </Scene>
  );
};

const CUTS = [0, 6.4, 13.5, 38.0, 43.0, 47.9];

export const Law8: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.35, 26.6, 32.6, 38.45, 43.5]}
    voiceover="law8-voiceover.mp3"
    scenes={[
      {
        name: "Title",
        render: (p) => <LawTitle {...p} num={8} numAt={2.35} lines={[{ text: "MAKE OTHER PEOPLE", at: 3.97, size: 100 }, { text: "COME TO YOU", at: 4.7, size: 120 }]} />,
      },
      { name: "Their terms vs yours", render: (p) => <Control {...p} /> },
      { name: "Austerlitz", render: (p) => <Battle {...p} /> },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            shockAt={38.45}
            lines={[
              { text: "SET THE BAIT.", at: 38.41, size: 140 },
              { text: "LET THEM COME TO YOU", at: 39.84, size: 76 },
              { text: "ON GROUND YOU'VE CHOSEN", at: 41.15, size: 76 },
            ]}
            sweepAt={41.8}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 9" titleAt={43.5} followAt={45.75} /> },
    ]}
  />
);

export const LAW8_SECONDS = CUTS[CUTS.length - 1];
