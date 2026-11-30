import React from "react";
import { interpolate, random } from "remotion";
import { At, ease, Ground, H, Label, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W, Words } from "../Law2/kit2";
import { Bubble, BubbleText, Flag } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

/* Invisible in the crowd → nobody follows → then a spotlight. */
const Invisible: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const spot = ease(t, 11.9, 0.6);
  const grid = Array.from({ length: 21 }).map((_, i) => ({ x: 420 + (i % 7) * 180, y: 520 + Math.floor(i / 7) * 150 }));
  const you = 10;
  return (
    <Scene start={start} end={end} push={0.08} focus={[grid[you].x, grid[you].y]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="l6spot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity={0.05} />
            <stop offset="1" stopColor="white" stopOpacity={0.35} />
          </linearGradient>
        </defs>
        <path d={`M ${grid[you].x - 30} 0 L ${grid[you].x + 30} 0 L ${grid[you].x + 120} ${grid[you].y + 10} L ${grid[you].x - 120} ${grid[you].y + 10} Z`} fill="url(#l6spot)" opacity={spot} />
        {grid.map((p, i) => (
          <g key={i} opacity={ease(t, 6.6 + (i % 7) * 0.04 + Math.floor(i / 7) * 0.06)}>
            <Person t={t + i} x={p.x} y={p.y} scale={0.85} dim={i !== you || spot < 0.5} />
          </g>
        ))}
        <circle cx={grid[you].x} cy={grid[you].y - 40} r={70} fill="none" stroke="white" strokeWidth={3} strokeDasharray="8 10" opacity={ease(t, 8.8) * (1 - spot)} />
        <Rays x={grid[you].x} y={grid[you].y - 55} p={spot} t={t} r={70} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 7.1)}>IF NOBODY NOTICES YOU…</Pill>
      </At>
      <At x={W / 2} y={300}>
        <Label s={s(t, 8.8)} size={28}>
          …NOBODY FOLLOWS YOU
        </Label>
      </At>
      <At x={W / 2} y={1000}>
        <Label s={s(t, 10.5)} size={30}>
          BEING INVISIBLE IS THE REAL DANGER
        </Label>
      </At>
    </Scene>
  );
};

/** Monkey-and-fish "mermaid" drawn inside a glass case. */
const Mermaid: React.FC<{ x: number; y: number; p: number; t: number }> = ({ x, y, p, t }) => (
  <g transform={`translate(${x} ${y}) scale(${p})`} opacity={Math.min(1, p * 1.5)} style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.6))" }}>
    <circle cx={-60} cy={-40} r={34} fill="white" />
    <circle cx={-90} cy={-64} r={12} fill="white" />
    <circle cx={-30} cy={-64} r={12} fill="white" />
    <circle cx={-72} cy={-44} r={5} fill="black" />
    <circle cx={-48} cy={-44} r={5} fill="black" />
    <path d={`M -60 -6 Q 30 ${-10 + Math.sin(t * 3) * 6} 90 20 L 130 -10 L 120 40 L 90 30 Q 20 40 -60 20 Z`} fill="white" />
    {[-20, 10, 40].map((sx) => (
      <line key={sx} x1={sx} y1={-14} x2={sx} y2={28} stroke="black" strokeWidth={3} strokeDasharray="5 5" />
    ))}
  </g>
);

const Paper: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,0.5))" }}>
    <rect x={-70} y={-50} width={140} height={100} fill="white" />
    <text x={0} y={-14} textAnchor="middle" fontSize={24} fontWeight={900} fill="black">
      EXTRA!
    </text>
    {[6, 20, 34].map((ly) => (
      <line key={ly} x1={-54} y1={ly} x2={54} y2={ly} stroke="black" strokeWidth={4} />
    ))}
  </g>
);

/* The Feejee Mermaid: reveal, argument, newspapers, queue. */
const Exhibit: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 820;
  const curtain = ease(t, 15.4, 0.8);
  const queue = ease(t, 25.6, 1.6);
  return (
    <Scene start={start} end={end} push={0.06} focus={[900, 520]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={220} x2={1700} p={ease(t, 13.4, 0.7)} />
        <Person t={t} x={380} y={g - 2} scale={1.4} hat="tophat" opacity={ease(t, 14.4)} />
        {/* glass case on a stand */}
        <g opacity={ease(t, 14.0)}>
          <rect x={720} y={g - 120} width={360} height={120} fill="none" stroke="white" strokeWidth={4} />
          <rect x={700} y={g - 420} width={400} height={300} rx={8} fill="none" stroke="white" strokeWidth={4} />
          <line x1={730} y1={g - 400} x2={790} y2={g - 340} stroke="white" strokeWidth={3} opacity={0.4} />
        </g>
        <Mermaid x={920} y={g - 260} p={s(t, 15.6, 11)} t={t} />
        <rect x={704} y={g - 416} width={392} height={292 * (1 - curtain)} fill="white" opacity={0.9 * ease(t, 14.0)} />
        <Shock x={900} y={g - 270} t={t} at={15.5} r={260} />
        {[1300, 1460].map((x, i) => (
          <Bubble key={x} x={x} y={g - 220} s={s(t, 22.0 + i * 0.5)} w={170} h={80}>
            <BubbleText size={34}>{i ? "FAKE!" : "REAL?"}</BubbleText>
          </Bubble>
        ))}
        {[1300, 1460].map((x, i) => (
          <Person key={`p${x}`} t={t + i} x={x} y={g - 2} scale={1.0} dim opacity={ease(t, 21.9)} />
        ))}
        {[0, 1, 2].map((i) => {
          const p = s(t, 24.2 + i * 0.25, 11);
          return (
            <g key={i} opacity={Math.min(1, p * 1.5)}>
              <Paper x={interpolate(Math.min(1, p), [0, 1], [2100, 1250 + i * 160])} y={330 + i * 30} rot={-8 + i * 8} />
            </g>
          );
        })}
        {Array.from({ length: 7 }).map((_, i) => (
          <Person key={`q${i}`} t={t + i * 0.4} x={interpolate(queue, [0, 1], [2000 + i * 120, 1140 + i * 90])} y={g - 2} scale={0.8} dim walk={queue > 0 && queue < 1 ? 1 : 0} />
        ))}
      </svg>
      <At x={W / 2} y={140}>
        <Pill s={s(t, 13.8)}>1842 · NEW YORK</Pill>
      </At>
      <At x={380} y={g + 60}>
        <Label s={s(t, 15.25)} size={24}>
          P.T. BARNUM
        </Label>
      </At>
      <At x={900} y={g + 60} gap={6}>
        <Label s={s(t, 15.9)} size={24}>
          THE &quot;FEEJEE MERMAID&quot;
        </Label>
        <Label s={s(t, 18.3)} size={18} dim={0.7}>
          A MONKEY STITCHED TO A FISH TAIL
        </Label>
      </At>
      <At x={1480} y={g + 60}>
        <Label s={s(t, 25.7)} size={22}>
          CROWDS LINED UP
        </Label>
      </At>
    </Scene>
  );
};

/* Barnum's American Museum lights up. */
const Museum: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const g = 860;
  return (
    <Scene start={start} end={end} push={0.07} focus={[960, 520]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={260} x2={1660} />
        <rect x={560} y={g - 420} width={800} height={420} fill="none" stroke="white" strokeWidth={5} opacity={ease(t, 27.8)} />
        <rect x={600} y={g - 400} width={720} height={70} fill="white" opacity={ease(t, 28.2)} />
        <text x={960} y={g - 352} textAnchor="middle" fontSize={34} fontWeight={900} letterSpacing="0.14em" fill="black" opacity={ease(t, 28.3)}>
          BARNUM&apos;S MUSEUM
        </text>
        {Array.from({ length: 12 }).map((_, i) => {
          const on = 0.35 + 0.65 * Math.abs(Math.sin(t * 4 + random(`w${i}`) * 6));
          return <rect key={i} x={620 + (i % 6) * 115} y={g - 300 + Math.floor(i / 6) * 120} width={60} height={80} rx={6} fill="white" opacity={on * ease(t, 28.4 + i * 0.04)} />;
        })}
        {[600, 960, 1320].map((x) => (
          <Flag key={x} x={x} y={g - 420} t={t} h={110} opacity={ease(t, 28.6)} />
        ))}
        <g opacity={0.35}>
          <Rays x={960} y={g - 200} p={ease(t, 28.2, 0.6)} t={t} r={330} />
        </g>
      </svg>
      <At x={W / 2} y={150}>
        <Words t={t} at={28.1} text="ONE OF AMERICA'S MOST FAMOUS ATTRACTIONS" size={56} stagger={0.07} />
      </At>
    </Scene>
  );
};

const CUTS = [0, 6.5, 13.3, 27.7, 32.3, 36.8, 42.4, 47.3];

export const Law6: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.35, 11.9, 15.5, 28.1, 37.15, 42.85]}
    voiceover="law6-voiceover.mp3"
    scenes={[
      { name: "Title", render: (p) => <LawTitle {...p} num={6} numAt={2.35} lines={[{ text: "COURT ATTENTION", at: 3.96, size: 120 }, { text: "AT ALL COSTS", at: 4.8, size: 120 }]} /> },
      { name: "Invisible", render: (p) => <Invisible {...p} /> },
      { name: "Feejee Mermaid", render: (p) => <Exhibit {...p} /> },
      { name: "The museum", render: (p) => <Museum {...p} /> },
      {
        name: "The secret",
        render: (p) => (
          <Statement {...p} pill={{ text: "HIS SECRET", at: 32.64 }} lines={[{ text: "MYSTERY + SPECTACLE", at: 34.11, size: 110 }, { text: "PULL PEOPLE IN", at: 35.2, size: 80 }]} sweepAt={35.6} />
        ),
      },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            shockAt={37.15}
            lines={[
              { text: "STAND OUT.", at: 37.12, size: 150 },
              { text: "BE TALKED ABOUT", at: 38.32, size: 76 },
              { text: "THE CROWD FOLLOWS ATTENTION", at: 39.64, size: 70 },
            ]}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 7" titleAt={42.8} followAt={45.25} /> },
    ]}
  />
);

export const LAW6_SECONDS = CUTS[CUTS.length - 1];
