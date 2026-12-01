import React from "react";
import { interpolate } from "remotion";
import { At, ease, Ground, H, Label, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

/* Asking for mercy gets a shrug; showing the gain moves mountains. */
const Gain: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const gift = ease(t, 13.3, 0.9);
  const lift = ease(t, 14.8, 1.0);
  return (
    <Scene start={start} end={end} push={0.06}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={300} x2={1620} p={ease(t, 10.3, 0.6)} />
        <Person t={t} x={600} y={g - 2} scale={1.3} opacity={ease(t, 10.4)} />
        <Person t={t + 1} x={1060} y={g - 2} scale={1.3} opacity={ease(t, 10.5)} dim={gift < 0.9} />
        <Bubble x={660} y={g - 300} s={s(t, 10.85) * (1 - ease(t, 13.1, 0.2))} w={220} h={86}>
          <BubbleText size={38}>PLEASE?</BubbleText>
        </Bubble>
        <Bubble x={1060} y={g - 300} s={s(t, 11.6) * (1 - ease(t, 13.1, 0.2))} w={130} h={86}>
          <BubbleText size={44}>…</BubbleText>
        </Bubble>
        {/* the gain: a glowing plus that flies to them */}
        <g transform={`translate(${interpolate(gift, [0, 1], [660, 1000])} ${g - 160 - Math.sin(gift * Math.PI) * 80})`} opacity={ease(t, 13.25) * (1 - ease(t, 14.3, 0.3))}>
          <circle r={36} fill="white" style={{ filter: "drop-shadow(0 0 14px white)" }} />
          <path d="M -16 0 H 16 M 0 -16 V 16" stroke="black" strokeWidth={7} strokeLinecap="round" />
        </g>
        <Rays x={1060} y={g - 90} p={ease(t, 14.2, 0.5)} t={t} r={80} />
        {/* the mountain they move */}
        <g transform={`translate(1400 ${g - lift * 120})`} opacity={ease(t, 14.8, 0.4)}>
          <path d="M -150 0 L -40 -170 L 10 -100 L 60 -190 L 170 0 Z" fill="none" stroke="white" strokeWidth={5} strokeLinejoin="round" />
          <path d="M -40 -170 L -18 -136 L -56 -146 Z M 60 -190 L 86 -146 L 44 -150 Z" fill="white" />
        </g>
      </svg>
      <At x={W / 2} y={170}>
        <div style={{ position: "relative", height: 70, width: 1000, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 1 - ease(t, 13.2, 0.3) }}>
            <Pill s={s(t, 10.9)}>KINDNESS RARELY WORKS</Pill>
          </div>
          <div style={{ position: "absolute" }}>
            <Pill s={s(t, 13.3)}>SHOW THEM WHAT THEY GAIN</Pill>
          </div>
        </div>
      </At>
      <At x={1400} y={g + 60}>
        <Label s={s(t, 14.9)} size={24}>
          THEY&apos;LL MOVE MOUNTAINS
        </Label>
      </At>
    </Scene>
  );
};

const CORCYRA: [number, number] = [460, 470];
const CORINTH: [number, number] = [980, 790];
const ATHENS: [number, number] = [1430, 560];

const City: React.FC<{ p: [number, number]; s: number; label: string; glow?: number }> = ({ p, s, label, glow = 0 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={Math.min(1, s * 1.5)}>
    <ellipse rx={120} ry={70} fill="none" stroke="white" strokeWidth={4} style={{ filter: glow ? "drop-shadow(0 0 16px white)" : undefined }} />
    <path d="M -30 10 V -20 L 0 -40 L 30 -20 V 10 Z" fill="white" />
    <text y={44} textAnchor="middle" fill="white" fontSize={24} fontWeight={900} letterSpacing="0.2em">
      {label}
    </text>
  </g>
);

const Ship: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 3 + x) * 4})`}>
    <path d="M -18 0 L 18 0 L 12 9 L -12 9 Z" fill="white" />
    <path d="M 0 0 V -22 L 13 -4 Z" fill="white" opacity={0.8} />
  </g>
);

/** Path point along a quadratic arc from a to b. */
const arc = (a: [number, number], b: [number, number], p: number, bend = -140): [number, number] => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2 + bend;
  const x = (1 - p) * (1 - p) * a[0] + 2 * (1 - p) * p * mx + p * p * b[0];
  const y = (1 - p) * (1 - p) * a[1] + 2 * (1 - p) * p * my + p * p * b[1];
  return [x, y];
};

/* 433 B.C.: Corcyra vs Corinth, both send envoys to Athens; Corcyra offers its navy. */
const Greece: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const env1 = ease(t, 24.4, 1.6);
  const env2 = ease(t, 26.95, 1.6);
  const fleetOn = ease(t, 35.0, 0.8);
  const toAthens = ease(t, 40.15, 1.4);
  const ships = Array.from({ length: 12 }).map((_, i) => [CORCYRA[0] - 170 + (i % 6) * 66, CORCYRA[1] + 120 + Math.floor(i / 6) * 50] as [number, number]);
  const e1 = arc(CORCYRA, ATHENS, env1);
  const e2 = arc(CORINTH, ATHENS, env2, 40);
  return (
    <Scene start={start} end={end} push={0.05} focus={[960, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {/* sea waves */}
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={`M ${200 + i * 260} ${330 + (i % 2) * 520} q 20 -12 40 0 t 40 0`} stroke="rgba(255,255,255,0.2)" strokeWidth={3} fill="none" opacity={ease(t, 16.8)} />
        ))}
        <City p={CORCYRA} s={s(t, 19.1)} label="CORCYRA" glow={ease(t, 42.6, 0.5)} />
        <City p={CORINTH} s={s(t, 19.6)} label="CORINTH" />
        <City p={ATHENS} s={s(t, 22.5)} label="ATHENS" />
        {/* war */}
        <g transform="translate(720 640)" opacity={ease(t, 20.0, 0.4)}>
          <path d="M -40 -40 L 40 40 M 40 -40 L -40 40" stroke="white" strokeWidth={8} strokeLinecap="round" />
        </g>
        <Shock x={720} y={640} t={t} at={20.0} r={120} />
        {/* envoys */}
        <path d={`M ${CORCYRA[0]} ${CORCYRA[1]} Q ${(CORCYRA[0] + ATHENS[0]) / 2} ${(CORCYRA[1] + ATHENS[1]) / 2 - 140} ${ATHENS[0]} ${ATHENS[1]}`} stroke="white" strokeWidth={3} strokeDasharray="8 10" fill="none" opacity={0.5 * ease(t, 24.4)} />
        {t > 24.4 ? <circle cx={e1[0]} cy={e1[1]} r={12} fill="white" style={{ filter: "drop-shadow(0 0 10px white)" }} /> : null}
        <path d={`M ${CORINTH[0]} ${CORINTH[1]} Q ${(CORINTH[0] + ATHENS[0]) / 2} ${(CORINTH[1] + ATHENS[1]) / 2 + 40} ${ATHENS[0]} ${ATHENS[1]}`} stroke="white" strokeWidth={3} strokeDasharray="8 10" fill="none" opacity={0.5 * ease(t, 26.95)} />
        {t > 26.95 ? <circle cx={e2[0]} cy={e2[1]} r={12} fill="white" opacity={0.7} /> : null}
        <Bubble x={1330} y={910} s={s(t, 28.95) * (1 - ease(t, 33.0, 0.3))} w={480} h={84}>
          <BubbleText size={28}>REMEMBER OUR FAVORS?</BubbleText>
        </Bubble>
        {/* Corcyra's fleet */}
        {ships.map(([x, y], i) => (
          <g key={i} opacity={fleetOn * ease(t, 35.0 + i * 0.05, 0.3)}>
            <Ship x={x + toAthens * 560} y={y - toAthens * 40} t={t} />
          </g>
        ))}
        <Bubble x={CORCYRA[0] + 40} y={CORCYRA[1] - 170} s={s(t, 38.55)} w={300} h={84}>
          <BubbleText size={32}>SIDE WITH US</BubbleText>
        </Bubble>
        <Rays x={ATHENS[0]} y={ATHENS[1]} p={ease(t, 41.0, 0.6) * 0.6} t={t} r={150} />
      </svg>
      <At x={W / 2} y={140}>
        <Pill s={s(t, 17.3)}>433 B.C. · GREECE</Pill>
      </At>
      <At x={720} y={720}>
        <Label s={s(t, 20.0)} size={22} dim={1 - ease(t, 34.9, 0.4)}>
          WAR
        </Label>
      </At>
      <At x={ATHENS[0]} y={ATHENS[1] - 130}>
        <Label s={s(t, 22.6)} size={22}>
          A POWERFUL ALLY?
        </Label>
      </At>
      <At x={CORCYRA[0]} y={CORCYRA[1] + 250}>
        <Label s={s(t, 36.5)} size={20}>
          ONE OF GREECE&apos;S BIGGEST NAVIES
        </Label>
      </At>
      <At x={W / 2} y={980}>
        <Label s={s(t, 40.2)} size={28}>
          AND THAT FLEET WORKS FOR YOU
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 10.2, 16.7, 42.2, 47.5, 52.4, 57.6];

export const Law13: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.3, 20.0, 35.0, 45.8, 51.0, 52.9]}
    voiceover="law13-voiceover.mp3"
    scenes={[
      {
        name: "Title",
        render: (p) => (
          <LawTitle
            {...p}
            num={13}
            numAt={2.3}
            lines={[
              { text: "WHEN ASKING FOR HELP", at: 4.03, size: 76 },
              { text: "APPEAL TO SELF-INTEREST", at: 5.43, size: 96 },
              { text: "NEVER TO MERCY OR GRATITUDE", at: 7.76, size: 58 },
            ]}
          />
        ),
      },
      { name: "Show the gain", render: (p) => <Gain {...p} /> },
      { name: "Corcyra and Athens", render: (p) => <Greece {...p} /> },
      {
        name: "Verdict",
        render: (p) => (
          <Statement
            {...p}
            shockAt={45.8}
            lines={[
              { text: "ATHENS CHOSE CORCYRA", at: 42.58, size: 90, dimAt: 44.3 },
              { text: "GRATITUDE LOST.", at: 44.44, size: 90, dimAt: 45.7 },
              { text: "SELF-INTEREST WON.", at: 45.74, size: 120 },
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
              { text: "WHEN YOU NEED HELP", at: 47.92, size: 76 },
              { text: "DON'T TALK ABOUT YOUR NEEDS", at: 49.3, size: 76, dimAt: 50.9 },
              { text: "TALK ABOUT THEIRS.", at: 50.95, size: 120 },
            ]}
            sweepAt={51.5}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 14" titleAt={52.85} followAt={55.4} /> },
    ]}
  />
);

export const LAW13_SECONDS = CUTS[CUTS.length - 1];
