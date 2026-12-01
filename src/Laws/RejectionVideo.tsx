import React from "react";
import { interpolate, random } from "remotion";
import { At, ease, Ground, H, Label, lin, Person, Pill, Rays, Scene, SeriesOutro, shakeAt, Shock, useSpring, useT, W, Words } from "../Law2/kit2";
import { CrossOut } from "../OnePercent/kit";
import { LawShell, SP, Statement } from "./common";

/** Rubber stamp text that slams in (scale from big to 1) with a slight tilt. */
const Stamp: React.FC<{ t: number; at: number; text: string; x: number; y: number; size?: number; tilt?: number; filled?: boolean }> = ({ t, at, text, x, y, size = 120, tilt = -10, filled = false }) => {
  const p = ease(t, at, 0.25);
  if (t < at) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${2.2 - 1.2 * p})`} opacity={Math.min(1, p * 2)}>
      <rect x={-size * 1.1} y={-size * 0.62} width={size * 2.2} height={size * 1.24} rx={14} fill={filled ? "white" : "none"} stroke="white" strokeWidth={8} style={{ filter: "drop-shadow(0 0 16px rgba(255,255,255,0.6))" }} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontSize={size} fontWeight={900} letterSpacing="0.08em" fill={filled ? "black" : "white"}>
        {text}
      </text>
    </g>
  );
};

/* Rejection hurts — like physical pain. */
const Hurts: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const pain = ease(t, 2.5, 0.6);
  return (
    <Scene start={start} end={end} push={0.07} focus={[800, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${shakeAt(t, 0.35, 12)} 0)`}>
          <Ground y={g} x1={360} x2={1560} p={ease(t, 0, 0.5)} />
          <Person t={t} x={640} y={g - 2} scale={1.4} tilt={-8 * ease(t, 0.35, 0.3)} />
          <Stamp t={t} at={0.15} text="NO" x={640} y={g - 300} size={110} />
        </g>
        {/* brain */}
        <g transform="translate(1260 560)" opacity={ease(t, 2.1)}>
          <path d="M -120 20 C -150 -60 -80 -130 -10 -110 C 30 -150 120 -120 120 -50 C 160 -20 150 60 90 70 C 60 110 -40 110 -70 70 C -130 80 -150 50 -120 20 Z" fill="none" stroke="white" strokeWidth={6} />
          <path d="M -60 -60 Q -20 -30 -50 10 M 20 -80 Q 50 -40 20 0 Q 0 30 40 60" stroke="white" strokeWidth={4} fill="none" opacity={0.7} />
          <circle cx={10} cy={-10} r={30 + 10 * Math.sin(t * 8)} fill="white" opacity={0.75 * pain} style={{ filter: "drop-shadow(0 0 30px white)" }} />
        </g>
        <Rays x={1270} y={550} p={pain} t={t} r={150} />
      </svg>
      <At x={W / 2} y={170}>
        <Words t={t} at={0.05} text="REJECTION HURTS." size={100} />
      </At>
      <At x={1260} y={880}>
        <Label s={s(t, 2.6)} size={22}>
          BRAIN SCANS SUGGEST:
        </Label>
        <Label s={s(t, 3.2)} size={22}>
          LIKE PHYSICAL PAIN
        </Label>
      </At>
    </Scene>
  );
};

const ACTIONS = [
  { label: "ASK", at: 8.2, cross: 8.7 },
  { label: "APPLY", at: 9.0, cross: 9.6 },
  { label: "SEND THE MESSAGE", at: 10.4, cross: 11.0 },
];

const ActionIcon: React.FC<{ i: number }> = ({ i }) => {
  if (i === 0) return <path d="M -10 30 V -30 Q -10 -44 2 -44 Q 14 -44 14 -30 V 0 M 14 -8 Q 14 -22 26 -22 Q 38 -22 38 -8 V 20 Q 38 40 14 44 H -6 Q -30 40 -34 16 L -40 -4" stroke="white" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  if (i === 1)
    return (
      <g>
        <rect x={-34} y={-44} width={68} height={88} rx={6} fill="none" stroke="white" strokeWidth={6} />
        {[-22, -6, 10, 26].map((y) => (
          <line key={y} x1={-20} y1={y} x2={20} y2={y} stroke="white" strokeWidth={5} />
        ))}
      </g>
    );
  return <path d="M -44 0 L 44 -36 L 20 40 L 2 12 Z M 2 12 L 44 -36" stroke="white" strokeWidth={6} fill="none" strokeLinejoin="round" />;
};

/* So we avoid it: don't ask, don't apply, don't send. */
const Avoid: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  return (
    <Scene start={start} end={end} push={0.06}>
      <At x={W / 2} y={190}>
        <Pill s={s(t, 6.9)}>SO WE AVOID IT</Pill>
      </At>
      <At x={W / 2} y={H / 2 + 40}>
        <div style={{ display: "flex", gap: 60 }}>
          {ACTIONS.map((a, i) => {
            const p = s(t, a.at);
            return (
              <div key={a.label} style={{ position: "relative", width: 380, height: 300, border: "3px solid white", borderRadius: 20, opacity: Math.min(1, p * 1.5), transform: `scale(${0.6 + 0.4 * p})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, boxShadow: "0 0 24px rgba(255,255,255,0.25)" }}>
                <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ opacity: 1 - 0.55 * ease(t, a.cross, 0.3) }}>
                  <ActionIcon i={i} />
                </svg>
                <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: "0.16em", whiteSpace: "nowrap", opacity: 1 - 0.55 * ease(t, a.cross, 0.3) }}>{a.label}</div>
                <div style={{ position: "absolute", inset: 0 }}>
                  <CrossOut p={ease(t, a.cross, 0.4)} size={220} />
                </div>
              </div>
            );
          })}
        </div>
      </At>
    </Scene>
  );
};

/* A no is information, not a verdict. */
const Info: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const morph = ease(t, 15.1, 0.5);
  return (
    <Scene start={start} end={end} push={0.07}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <text x={W / 2} y={560} textAnchor="middle" fontSize={300} fontWeight={900} fill="none" stroke="white" strokeWidth={6} opacity={ease(t, 12.6) * (1 - morph)} transform={`translate(0 ${morph * 40})`}>
          NO
        </text>
        <g transform={`translate(${W / 2} 470) scale(${s(t, 15.15, 9)})`} opacity={morph} style={{ filter: "drop-shadow(0 0 20px white)" }}>
          <circle r={130} fill="none" stroke="white" strokeWidth={10} />
          <circle cy={-62} r={16} fill="white" />
          <rect x={-14} y={-30} width={28} height={110} rx={10} fill="white" />
        </g>
        <Shock x={W / 2} y={470} t={t} at={15.15} r={300} />
      </svg>
      <At x={W / 2} y={150}>
        <Label s={s(t, 12.6)} size={32}>
          WHAT REJECTION REALLY IS…
        </Label>
      </At>
      <At x={W / 2} y={720}>
        <Words t={t} at={15.12} text="INFORMATION." size={100} />
      </At>
      <At x={W / 2} y={880}>
        <Label s={s(t, 16.45)} size={32}>
          NOT A VERDICT ON WHO YOU ARE
        </Label>
      </At>
    </Scene>
  );
};

/* Twelve rejection letters. */
const Rowling: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const count = Math.max(0, Math.min(12, Math.floor(lin(t, 19.2, 23.0, 0, 12.99))));
  return (
    <Scene start={start} end={end} push={0.06} focus={[1100, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {/* manuscript */}
        <g transform="translate(400 600)" opacity={ease(t, 18.7)}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-110 + i * 6} y={-150 - i * 6} width={220} height={300} rx={6} fill="black" stroke="white" strokeWidth={4} />
          ))}
          {[-80, -50, -20, 10, 40, 70].map((y) => (
            <line key={y} x1={-60} y1={y - 20} x2={70} y2={y - 20} stroke="white" strokeWidth={4} opacity={0.6} />
          ))}
        </g>
        {Array.from({ length: 12 }).map((_, i) => {
          const at = 19.2 + i * (3.8 / 12);
          const p = ease(t, at, 0.25);
          if (t < at) return null;
          const col = i % 4;
          const row = Math.floor(i / 4);
          const x = 820 + col * 260;
          const y = 360 + row * 200;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${-12 + random(`r${i}`) * 24}) scale(${1.8 - 0.8 * p})`} opacity={Math.min(1, p * 2)}>
              <rect x={-110} y={-40} width={220} height={80} rx={8} fill="none" stroke="white" strokeWidth={5} />
              <text x={0} y={14} textAnchor="middle" fontSize={34} fontWeight={900} letterSpacing="0.12em" fill="white">
                REJECTED
              </text>
            </g>
          );
        })}
        <Shock x={1210} y={560} t={t} at={23.65} r={420} />
      </svg>
      <At x={W / 2} y={140}>
        <Pill s={s(t, 19.0)}>J.K. ROWLING · HARRY POTTER</Pill>
      </At>
      <At x={400} y={850}>
        <div style={{ fontSize: 80, fontWeight: 900, letterSpacing: "0.06em", opacity: ease(t, 19.2), textShadow: "0 0 20px rgba(255,255,255,0.6)", whiteSpace: "nowrap" }}>{count} / 12</div>
        <Label s={s(t, 19.3)} size={22}>
          PUBLISHERS SAID NO
        </Label>
      </At>
      <At x={1210} y={970}>
        <Words t={t} at={23.64} text="TWELVE." size={90} />
      </At>
    </Scene>
  );
};

/* The thirteenth said yes. */
const Yes: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const books = Array.from({ length: 9 }).map((_, i) => i);
  return (
    <Scene start={start} end={end} push={0.07} focus={[960, 500]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Rays x={W / 2} y={400} p={ease(t, 25.2, 0.5)} t={t} r={170} />
        <Stamp t={t} at={25.09} text="YES" x={W / 2} y={380} size={120} tilt={-6} filled />
        <Shock x={W / 2} y={380} t={t} at={25.12} r={360} />
        {/* growing shelf of books */}
        <line x1={500} y1={900} x2={1420} y2={900} stroke="white" strokeWidth={5} opacity={ease(t, 27.0)} />
        {books.map((i) => {
          const p = s(t, 27.3 + i * 0.25, 10);
          const h = 120 + (i % 3) * 30;
          return <rect key={i} x={540 + i * 96} y={898 - h * p} width={70} height={Math.max(0, h * p)} rx={6} fill="white" opacity={0.9 - (i % 2) * 0.2} style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.5))" }} />;
        })}
      </svg>
      <At x={W / 2} y={90}>
        <Label s={s(t, 25.1)} size={32}>
          THE THIRTEENTH SAID
        </Label>
      </At>
      <At x={W / 2} y={970}>
        <Label s={s(t, 27.3)} size={26}>
          ONE OF THE BEST-SELLING SERIES IN HISTORY
        </Label>
      </At>
    </Scene>
  );
};

/* Doors close one by one; the right one opens. */
const Doors: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 820;
  const xs = [460, 710, 960, 1210, 1460];
  const open = ease(t, 33.95, 0.6);
  const walk = ease(t, 34.3, 1.0);
  return (
    <Scene start={start} end={end} push={0.07} focus={[1460, 620]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={300} x2={1640} />
        <path d={`M 1400 ${g - 2} L 1520 ${g - 2} L 1700 ${g + 200} L 1220 ${g + 200} Z`} fill="white" opacity={0.18 * open} />
        {xs.map((x, i) => {
          const last = i === xs.length - 1;
          const close = last ? 0 : ease(t, 31.2 + i * 0.45, 0.3);
          const w = last ? 150 * (1 - 0.85 * open) : 150;
          return (
            <g key={x} opacity={ease(t, 30.7 + i * 0.06)}>
              <rect x={x - 80} y={g - 280} width={160} height={280} fill={last ? `rgba(255,255,255,${0.9 * open})` : "none"} stroke="white" strokeWidth={4} style={{ filter: last && open > 0 ? "drop-shadow(0 0 30px white)" : undefined }} />
              {/* the door leaf */}
              <rect x={x - 75} y={g - 275} width={Math.max(0, w)} height={270} fill={last ? "black" : close > 0.5 ? "rgba(255,255,255,0.25)" : "black"} stroke="white" strokeWidth={2} opacity={last ? 1 - open * 0.9 : 1} />
              {!last ? (
                <g opacity={close}>
                  <line x1={x - 30} y1={g - 170} x2={x + 30} y2={g - 110} stroke="white" strokeWidth={6} />
                  <line x1={x + 30} y1={g - 170} x2={x - 30} y2={g - 110} stroke="white" strokeWidth={6} />
                </g>
              ) : null}
            </g>
          );
        })}
        <Person t={t} x={interpolate(walk, [0, 1], [300, 1460])} y={g - 2} scale={1.15} walk={walk > 0 && walk < 1 ? 1 : 0} opacity={ease(t, 30.8)} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 31.15)}>EVERY NO IS JUST ONE DOOR CLOSING</Pill>
      </At>
      <At x={1460} y={g + 70}>
        <Label s={s(t, 33.95)} size={26}>
          …SO YOU CAN FIND THE RIGHT ONE
        </Label>
      </At>
    </Scene>
  );
};

/* Count attempts, not losses. */
const Attempts: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 820;
  const swap = ease(t, 38.55, 0.4);
  const n = Math.floor(lin(t, 38.6, 42.4, 0, 24));
  const prog = lin(t, 40.35, 42.4);
  const px = 360 + prog * 1100;
  return (
    <Scene start={start} end={end} push={0.06}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={300} x2={1620} p={ease(t, 35.6, 0.6)} />
        {/* tally marks */}
        {Array.from({ length: n }).map((_, i) => {
          const grp = Math.floor(i / 5);
          const k = i % 5;
          const gx = 380 + grp * 120;
          return k < 4 ? <line key={i} x1={gx + k * 18} y1={540} x2={gx + k * 18} y2={620} stroke="white" strokeWidth={6} strokeLinecap="round" /> : <line key={i} x1={gx - 8} y1={600} x2={gx + 62} y2={560} stroke="white" strokeWidth={6} strokeLinecap="round" />;
        })}
        {/* the goal */}
        <g transform={`translate(1560 ${g - 150})`} opacity={ease(t, 40.3)}>
          <line x1={0} y1={150} x2={0} y2={0} stroke="white" strokeWidth={5} />
          <path d="M 0 0 L 90 22 L 0 44 Z" fill="white" style={{ filter: "drop-shadow(0 0 12px white)" }} />
        </g>
        <Rays x={1560} y={g - 120} p={ease(t, 42.0, 0.4)} t={t} r={80} />
        <Person t={t} x={px} y={g - 2} scale={1.15} walk={prog > 0 && prog < 1 ? 1 : 0} opacity={ease(t, 35.7)} />
      </svg>
      <At x={W / 2} y={240}>
        <div style={{ position: "relative", height: 130, width: 1300, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 1 - swap, textDecoration: t > 37.2 ? "line-through" : "none" }}>
            <Words t={t} at={35.9} text="LOSSES" size={110} />
          </div>
          <div style={{ position: "absolute" }}>
            <Words t={t} at={38.55} text={`ATTEMPTS`} size={110} />
          </div>
        </div>
      </At>
      <At x={W / 2} y={700}>
        <div style={{ opacity: ease(t, 38.6), fontSize: 46, fontWeight: 900, letterSpacing: "0.12em", whiteSpace: "nowrap", textShadow: "0 0 20px rgba(255,255,255,0.6)" }}>× {n}</div>
      </At>
      <At x={W / 2} y={g + 80}>
        <Label s={s(t, 40.4)} size={28}>
          THE MORE YOU COLLECT, THE CLOSER YOU GET
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 6.4, 12.1, 18.5, 24.7, 30.6, 35.5, 42.9, 47.3, 51.0];

export const RejectionVideo: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[0.15, 15.12, 23.65, 25.1, 33.95, 45.95]}
    voiceover="rejection-voiceover.mp3"
    scenes={[
      { name: "It hurts", render: (p) => <Hurts {...p} /> },
      { name: "We avoid it", render: (p) => <Avoid {...p} /> },
      { name: "Information", render: (p) => <Info {...p} /> },
      { name: "Twelve rejections", render: (p) => <Rowling {...p} /> },
      { name: "The thirteenth", render: (p) => <Yes {...p} /> },
      { name: "Doors", render: (p) => <Doors {...p} /> },
      { name: "Attempts", render: (p) => <Attempts {...p} /> },
      {
        name: "Part of the road",
        render: (p) => (
          <Statement {...p} shockAt={45.95} lines={[{ text: "REJECTION ISN'T THE OPPOSITE OF SUCCESS", at: 43.26, size: 64 }, { text: "IT'S PART OF THE ROAD.", at: 45.91, size: 110 }]} sweepAt={46.3} />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} titleAt={47.6} followAt={47.6} /> },
    ]}
  />
);

export const REJECTION_SECONDS = CUTS[CUTS.length - 1];
