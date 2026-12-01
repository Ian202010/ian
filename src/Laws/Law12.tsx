import React from "react";
import { interpolate } from "remotion";
import { At, ease, Ground, H, Label, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

/** Stack of cash with a dollar sign. */
export const Cash: React.FC<{ x: number; y: number; scale?: number; opacity?: number; label?: string }> = ({ x, y, scale = 1, opacity = 1, label = "$" }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity} style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.6))" }}>
    {[0, 1, 2].map((i) => (
      <rect key={i} x={-75} y={-14 - i * 12} width={150} height={26} rx={4} fill="white" stroke="black" strokeWidth={2} />
    ))}
    <text x={0} y={-31} textAnchor="middle" fontSize={22} fontWeight={900} fill="black">
      {label}
    </text>
  </g>
);

/* One honest move: they drop their guard. */
const Trust: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const guard = 1 - ease(t, 12.45, 0.8);
  const trust = ease(t, 9.4, 2.4);
  return (
    <Scene start={start} end={end} push={0.07}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={360} x2={1560} p={ease(t, 8.5, 0.7)} />
        <Person t={t} x={700} y={g - 2} scale={1.3} opacity={ease(t, 8.6)} />
        <Person t={t + 1} x={1220} y={g - 2} scale={1.3} opacity={ease(t, 8.7)} />
        {/* raised guard */}
        <g transform={`translate(1150 ${g - 70 + (1 - guard) * 70}) rotate(${(1 - guard) * -70})`} opacity={ease(t, 8.8) * (0.3 + 0.7 * guard)}>
          <rect x={-14} y={-90} width={28} height={140} rx={8} fill="white" />
        </g>
        <g transform={`translate(${interpolate(ease(t, 9.1, 0.9), [0, 1], [760, 1060])} ${g - 120})`} opacity={ease(t, 9.0) * (1 - ease(t, 11.6, 0.4))}>
          <path d="M 0 18 C -40 -10 -24 -40 0 -22 C 24 -40 40 -10 0 18 Z" fill="white" style={{ filter: "drop-shadow(0 0 10px white)" }} />
        </g>
        {/* trust meter */}
        <g transform="translate(760 380)" opacity={ease(t, 9.3)}>
          <rect x={0} y={0} width={400} height={30} rx={15} fill="none" stroke="white" strokeWidth={3} />
          <rect x={6} y={6} width={388 * trust} height={18} rx={9} fill="white" style={{ filter: "drop-shadow(0 0 10px white)" }} />
        </g>
        <Rays x={1220} y={g - 90} p={ease(t, 12.6, 0.5) * 0.7} t={t} r={80} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 9.0)}>ONE HONEST MOVE</Pill>
      </At>
      <At x={960} y={340}>
        <Label s={s(t, 9.6)} size={22}>
          YEARS OF TRUST
        </Label>
      </At>
      <At x={W / 2} y={g + 80}>
        <Label s={s(t, 12.5)} size={28}>
          THEY DROP THEIR GUARD
        </Label>
      </At>
    </Scene>
  );
};

const LX = 620;
const CX = 1300;

/** Lustig (left) and Capone (right, top hat) on a shared floor. */
const Pair: React.FC<{ t: number; lustigRays?: number }> = ({ t, lustigRays = 0 }) => (
  <>
    <Ground y={800} x1={300} x2={1620} />
    <Rays x={LX} y={710} p={lustigRays} t={t} r={85} />
    <Person t={t} x={LX} y={798} scale={1.3} />
    <Person t={t} x={CX} y={798} scale={1.45} hat="tophat" />
  </>
);

/* The ask: $50,000, double it in two months. */
const Ask: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const fly = ease(t, 20.0, 1.0);
  return (
    <Scene start={start} end={end} push={0.06} focus={[960, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={ease(t, 15.6, 0.7)}>
          <Pair t={t} />
        </g>
        {t > 20.0 ? <Cash x={interpolate(fly, [0, 1], [CX - 90, LX + 110])} y={640 - Math.sin(fly * Math.PI) * 120} scale={1.1} label="$50,000" /> : null}
        <Bubble x={LX + 60} y={480} s={s(t, 23.2)} w={370} h={90}>
          <BubbleText size={34}>×2 IN 2 MONTHS</BubbleText>
        </Bubble>
      </svg>
      <At x={W / 2} y={150} gap={10}>
        <Pill s={s(t, 16.0)}>CHICAGO · 1920s</Pill>
        <Label s={s(t, 16.3)} size={18} dim={0.6}>
          AS THE STORY GOES
        </Label>
      </At>
      <At x={LX} y={870} gap={6}>
        <Label s={s(t, 18.0)} size={24}>
          VICTOR LUSTIG
        </Label>
        <Label s={s(t, 18.4)} size={16} dim={0.6}>
          CON MAN
        </Label>
      </At>
      <At x={CX} y={870}>
        <Label s={s(t, 19.2)} size={24}>
          AL CAPONE
        </Label>
      </At>
    </Scene>
  );
};

const Safe: React.FC<{ x: number; y: number; open: number; t: number }> = ({ x, y, open, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-110} y={-220} width={220} height={220} rx={12} fill="black" stroke="white" strokeWidth={5} />
    <g transform={`translate(-110 -220) scale(${1 - 0.85 * open} 1) translate(110 220)`}>
      <rect x={-96} y={-206} width={192} height={192} rx={8} fill="black" stroke="white" strokeWidth={3} />
      <circle cx={0} cy={-110} r={34} fill="none" stroke="white" strokeWidth={4} />
      <line x1={0} y1={-110} x2={0} y2={-136} stroke="white" strokeWidth={4} transform={`rotate(${t * 40} 0 -110)`} />
    </g>
  </g>
);

/* The money sits in a safe for two months, then goes back untouched. */
const Vault: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const into = ease(t, 26.2, 0.9);
  const open = ease(t, 26.0, 0.3) * (1 - ease(t, 27.3, 0.3)) + ease(t, 31.6, 0.3);
  const back = ease(t, 31.9, 1.0);
  const months = Math.round(interpolate(t, [30.4, 31.5], [0, 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <Scene start={start} end={end} push={0.06} focus={[960, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Pair t={t} />
        <Safe x={960} y={798} open={open} t={t} />
        {t < 27.3 ? <Cash x={interpolate(into, [0, 1], [LX + 110, 960])} y={interpolate(into, [0, 1], [640, 680])} scale={1 - 0.3 * into} label="$50,000" /> : null}
        {t > 31.9 ? <Cash x={interpolate(back, [0, 1], [960, CX - 90])} y={680 - Math.sin(back * Math.PI) * 140} scale={1.1} label="$50,000" /> : null}
        <Shock x={CX - 90} y={640} t={t} at={32.9} r={140} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 26.1)}>NEVER INVESTED A CENT</Pill>
      </At>
      <At x={960} y={430}>
        <div style={{ opacity: ease(t, 30.4, 0.3), fontSize: 72, fontWeight: 900, letterSpacing: "0.08em", textShadow: "0 0 20px rgba(255,255,255,0.6)", whiteSpace: "nowrap" }}>
          {months} / 2
        </div>
        <Label s={s(t, 30.5)} size={22}>
          MONTHS LATER
        </Label>
      </At>
      <At x={W / 2} y={960}>
        <Label s={s(t, 31.8)} size={30}>
          HE GAVE IT ALL BACK
        </Label>
      </At>
    </Scene>
  );
};

/* "The deal fell through" — Capone stunned — pays him $5,000. */
const Reward: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const pay = ease(t, 40.9, 1.0);
  return (
    <Scene start={start} end={end} push={0.07} focus={[960, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Pair t={t} lustigRays={ease(t, 41.9, 0.5)} />
        <Cash x={CX - 90} y={640} scale={1.1} label="$50,000" opacity={1 - ease(t, 40.7, 0.3) * 0.6} />
        <Bubble x={LX + 60} y={470} s={s(t, 33.55) * (1 - ease(t, 35.4, 0.2))} w={530} h={90}>
          <BubbleText size={32}>THE DEAL FELL THROUGH.</BubbleText>
        </Bubble>
        <Bubble x={LX + 60} y={470} s={s(t, 35.5) * (1 - ease(t, 38.9, 0.3))} w={530} h={90}>
          <BubbleText size={32}>BUT HERE&apos;S YOUR MONEY.</BubbleText>
        </Bubble>
        <text x={CX} y={560} textAnchor="middle" fill="white" fontSize={90} fontWeight={900} opacity={ease(t, 37.2, 0.2) * (1 - ease(t, 38.9, 0.3))} style={{ filter: "drop-shadow(0 0 12px white)" }}>
          !
        </text>
        <Shock x={CX} y={600} t={t} at={37.2} r={160} />
        <Bubble x={CX - 60} y={460} s={s(t, 39.05)} w={480} h={90}>
          <BubbleText size={32}>AN HONEST CON MAN?</BubbleText>
        </Bubble>
        {t > 40.9 ? <Cash x={interpolate(pay, [0, 1], [CX - 60, LX + 110])} y={650 - Math.sin(pay * Math.PI) * 140} scale={1.0} label="$5,000" /> : null}
      </svg>
      <At x={CX} y={880}>
        <Label s={s(t, 37.2)} size={26}>
          CAPONE WAS STUNNED
        </Label>
      </At>
      <At x={LX} y={880}>
        <Pill s={s(t, 41.4)}>+ $5,000</Pill>
      </At>
    </Scene>
  );
};

const CUTS = [0, 8.4, 15.4, 25.6, 33.2, 43.6, 50.6, 57.2, 62.5];

export const Law12: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.36, 12.45, 31.9, 37.2, 40.9, 46.1, 57.65]}
    voiceover="law12-voiceover.mp3"
    scenes={[
      {
        name: "Title",
        render: (p) => <LawTitle {...p} num={12} numAt={2.36} lines={[{ text: "USE SELECTIVE HONESTY", at: 4.03, size: 96 }, { text: "TO DISARM YOUR VICTIM", at: 5.8, size: 96 }]} />,
      },
      { name: "Trust", render: (p) => <Trust {...p} /> },
      { name: "The ask", render: (p) => <Ask {...p} /> },
      { name: "The safe", render: (p) => <Vault {...p} /> },
      { name: "The reward", render: (p) => <Reward {...p} /> },
      {
        name: "The plan",
        render: (p) => (
          <Statement
            {...p}
            shockAt={46.1}
            lines={[
              { text: "THAT WAS THE PLAN ALL ALONG", at: 43.89, size: 70, dimAt: 46.0 },
              { text: "ONE ACT OF HONESTY", at: 46.07, size: 110 },
              { text: "AND CAPONE PAID HIM FOR IT", at: 47.57, size: 70 },
            ]}
          />
        ),
      },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            lines={[
              { text: "BE GENEROUS", at: 50.96, size: 130 },
              { text: "AT THE RIGHT MOMENT", at: 51.8, size: 80 },
              { text: "ONE HONEST GESTURE OPENS EVERY DOOR", at: 53.66, size: 56 },
            ]}
            sweepAt={54.5}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 13" titleAt={57.6} followAt={60.0} /> },
    ]}
  />
);

export const LAW12_SECONDS = CUTS[CUTS.length - 1];
