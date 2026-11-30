import React from "react";
import { interpolate, random } from "remotion";
import { At, ease, Ground, H, Label, lin, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

const Storm: React.FC<{ x: number; y: number; p: number; t: number }> = ({ x, y, p, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 3) * 4}) scale(${p})`} opacity={Math.min(1, p * 1.5)}>
    <path d="M -50 0 Q -60 -30 -30 -34 Q -20 -60 10 -50 Q 40 -64 50 -34 Q 76 -28 64 0 Z" fill="rgba(255,255,255,0.35)" stroke="white" strokeWidth={3} />
    <path d="M 4 4 L -10 30 L 4 30 L -6 56" stroke="white" strokeWidth={4} fill="none" strokeLinejoin="round" />
  </g>
);

/* Arguing: both get defensive; even the winner breeds resentment. */
const Argue: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const L = 700;
  const R = 1220;
  const clash = ease(t, 8.2, 0.4);
  return (
    <Scene start={start} end={end} push={0.07}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={360} x2={1560} p={ease(t, 7.6, 0.7)} />
        <Person t={t} x={L} y={g - 2} scale={1.3} opacity={ease(t, 7.8)} tilt={clash * Math.sin(t * 14) * 3 * (1 - ease(t, 10.2, 0.3))} />
        <Person t={t + 1} x={R} y={g - 2} scale={1.3} opacity={ease(t, 7.9)} tilt={clash * Math.sin(t * 14 + 1) * 3} />
        <Bubble x={L + 120} y={g - 300} s={s(t, 8.15)} w={160} h={80}>
          <BubbleText size={40}>NO!</BubbleText>
        </Bubble>
        <Bubble x={R - 120} y={g - 300} s={s(t, 8.35)} w={190} h={80}>
          <BubbleText size={40}>WRONG!</BubbleText>
        </Bubble>
        <path d={`M ${L + 210} ${g - 300} l 40 -20 l -10 30 l 40 -16`} stroke="white" strokeWidth={5} fill="none" opacity={clash} />
        <Rays x={L} y={g - 95} p={ease(t, 10.3, 0.5)} t={t} r={80} />
        <Storm x={R} y={g - 200} p={s(t, 11.45)} t={t} />
      </svg>
      <At x={W / 2} y={190}>
        <Pill s={s(t, 8.2)}>ARGUMENTS MAKE PEOPLE DEFENSIVE</Pill>
      </At>
      <At x={L} y={g + 60}>
        <Label s={s(t, 10.3)} size={24}>
          YOU &quot;WIN&quot;
        </Label>
      </At>
      <At x={R} y={g + 60}>
        <Label s={s(t, 11.45)} size={24}>
          THEY RESENT YOU
        </Label>
      </At>
      <At x={W / 2} y={g + 170}>
        <Pill s={s(t, 12.7)}>SHOW THEM INSTEAD</Pill>
      </At>
    </Scene>
  );
};

const SX = 1250; // statue center
const BASE = 760; // statue feet (top of pedestal)
const K = 4.2; // statue scale
const NOSE: [number, number] = [SX + 16, BASE - 62 * K + 6];

/** Giant David as an outline figure on a pedestal, with scaffolding. */
const DavidSet: React.FC<{ t: number; mx: number; my: number; smile: number; dust: number; chisel: number }> = ({ t, mx, my, smile, dust, chisel }) => {
  const g = 860;
  const tap = chisel * Math.abs(Math.sin(t * 18)) * 12;
  return (
    <>
      <Ground y={g} x1={200} x2={1720} />
      <rect x={SX - 120} y={BASE} width={240} height={g - BASE} fill="none" stroke="white" strokeWidth={4} />
      <g transform={`translate(${SX} ${BASE}) scale(${K})`} style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.45))" }}>
        <circle cx={0} cy={-62} r={14} fill="none" stroke="white" strokeWidth={1.1} />
        <path d="M -18 0 L -18 -26 Q -18 -44 0 -44 Q 18 -44 18 -26 L 18 0 Z" fill="none" stroke="white" strokeWidth={1.1} />
        <path d="M 13 -64 L 17 -59 L 13 -58" fill="none" stroke="white" strokeWidth={1} />
      </g>
      {/* scaffold */}
      <g stroke="white" strokeWidth={4} opacity={0.6}>
        <line x1={1060} y1={g} x2={1060} y2={470} />
        <line x1={1160} y1={g} x2={1160} y2={470} />
        <line x1={1040} y1={560} x2={1180} y2={560} />
        <line x1={1040} y1={710} x2={1180} y2={710} />
      </g>
      <Person t={t} x={mx} y={my} scale={1.05} />
      {/* chisel */}
      <line x1={mx + 18} y1={my - 50} x2={NOSE[0] - 20 - tap} y2={NOSE[1] + 4} stroke="white" strokeWidth={5} strokeLinecap="round" opacity={chisel} />
      {chisel > 0.5 && Math.sin(t * 18) > 0.8
        ? [0, 1, 2].map((i) => <line key={i} x1={NOSE[0] - 14} y1={NOSE[1]} x2={NOSE[0] - 30 - i * 8} y2={NOSE[1] - 20 + i * 18} stroke="white" strokeWidth={3} />)
        : null}
      {/* falling dust */}
      {dust > 0
        ? Array.from({ length: 26 }).map((_, i) => {
            const d = Math.max(0, dust - random(`dd${i}`) * 0.3);
            return <circle key={i} cx={mx + 30 + random(`dx${i}`) * 40 - 20 + d * random(`dv${i}`) * 30} cy={my - 40 + d * (g - my + 40)} r={2 + random(`dr${i}`) * 3} fill="white" opacity={0.8 * (1 - d * 0.6)} />;
          })
        : null}
      {/* Soderini */}
      <Person t={t} x={560} y={g - 2} scale={1.3} />
      <path d={`M 551 ${g - 99} Q 560 ${g - 92 + 3 * smile} 569 ${g - 99}`} stroke="black" strokeWidth={3} fill="none" strokeLinecap="round" opacity={smile} />
    </>
  );
};

/* Florence 1504: Soderini says the nose is too big. */
const David: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  return (
    <Scene start={start} end={end} push={0.06} focus={[SX, 520]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={ease(t, 14.4, 0.8)}>
          <DavidSet t={t} mx={960} my={858} smile={0} dust={0} chisel={0} />
        </g>
        <line x1={575} y1={760} x2={NOSE[0] - 20} y2={NOSE[1] + 10} stroke="white" strokeWidth={3} strokeDasharray="6 10" strokeDashoffset={-t * 40} opacity={0.6 * ease(t, 22.6)} />
        <circle cx={NOSE[0]} cy={NOSE[1]} r={46 + Math.sin(t * 5) * 4} fill="none" stroke="white" strokeWidth={4} strokeDasharray="12 10" opacity={ease(t, 24.4)} />
        <Bubble x={660} y={560} s={s(t, 23.6)} w={480} h={90}>
          <BubbleText size={34}>THE NOSE IS TOO BIG.</BubbleText>
        </Bubble>
        <Shock x={NOSE[0]} y={NOSE[1]} t={t} at={24.4} r={120} />
      </svg>
      <At x={W / 2} y={140}>
        <Pill s={s(t, 14.85)}>FLORENCE · 1504</Pill>
      </At>
      <At x={SX} y={940} gap={6}>
        <Label s={s(t, 18.0)} size={24}>
          MICHELANGELO&apos;S DAVID
        </Label>
      </At>
      <At x={560} y={940} gap={6}>
        <Label s={s(t, 21.9)} size={24}>
          PIERO SODERINI
        </Label>
        <Label s={s(t, 22.3)} size={16} dim={0.6}>
          AS THE STORY GOES
        </Label>
      </At>
    </Scene>
  );
};

/* The fake chisel and the falling dust. */
const Trick: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const climb = ease(t, 29.2, 1.0);
  const mx = interpolate(climb, [0, 1], [960, 1110]);
  const my = interpolate(climb, [0, 1], [858, 558]) - Math.sin(climb * Math.PI) * 40;
  const chisel = ease(t, 32.4, 0.2) * (1 - ease(t, 34.4, 0.2));
  const dust = lin(t, 34.55, 36.2);
  return (
    <Scene start={start} end={end} push={0.06} focus={[1000, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <DavidSet t={t} mx={mx} my={my} smile={ease(t, 37.5, 0.4)} dust={dust} chisel={chisel} />
        <g opacity={ease(t, 30.6, 0.3) * (1 - ease(t, 32.3, 0.2))}>
          <circle cx={mx + 30} cy={my - 50} r={14} fill="white" opacity={0.7} />
        </g>
        <Bubble x={860} y={380} s={s(t, 36.2) * (1 - ease(t, 38.7, 0.3))} w={370} h={90}>
          <BubbleText size={34}>NOW LOOK AT IT.</BubbleText>
        </Bubble>
        <Bubble x={600} y={600} s={s(t, 38.95)} w={350} h={90}>
          <BubbleText size={34}>MUCH BETTER.</BubbleText>
        </Bubble>
        <Rays x={NOSE[0]} y={NOSE[1]} p={ease(t, 40.0, 0.5)} t={t} r={90} />
      </svg>
      <At x={W / 2} y={140}>
        <Pill s={s(t, 27.2)}>HE DIDN&apos;T ARGUE</Pill>
      </At>
      <At x={1110} y={960}>
        <Label s={s(t, 30.6)} size={22}>
          A HANDFUL OF MARBLE DUST
        </Label>
      </At>
      <At x={600} y={480}>
        <Label s={s(t, 40.05)} size={24}>
          &quot;YOU&apos;VE GIVEN IT LIFE.&quot;
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 7.5, 14.3, 26.7, 41.7, 47.7, 52.6, 57.5];

export const Law9: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.46, 24.4, 34.55, 43.9, 48.2, 53.25]}
    voiceover="law9-voiceover.mp3"
    scenes={[
      {
        name: "Title",
        render: (p) => (
          <LawTitle
            {...p}
            num={9}
            numAt={2.46}
            lines={[
              { text: "WIN THROUGH YOUR ACTIONS", at: 4.02, size: 88 },
              { text: "NEVER THROUGH ARGUMENT", at: 5.66, size: 88 },
            ]}
          />
        ),
      },
      { name: "Arguing", render: (p) => <Argue {...p} /> },
      { name: "David's nose", render: (p) => <David {...p} /> },
      { name: "Marble dust", render: (p) => <Trick {...p} /> },
      {
        name: "He won",
        render: (p) => (
          <Statement
            {...p}
            shockAt={43.9}
            lines={[
              { text: "THE NOSE NEVER CHANGED", at: 42.15, size: 84, dimAt: 43.8 },
              { text: "MICHELANGELO WON", at: 43.85, size: 120 },
              { text: "AND SODERINI LEFT HAPPY", at: 45.42, size: 70 },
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
              { text: "STOP ARGUING.", at: 48.17, size: 130 },
              { text: "DEMONSTRATE.", at: 49.73, size: 100 },
              { text: "LET YOUR ACTIONS SPEAK", at: 50.76, size: 70 },
            ]}
            sweepAt={51.2}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 10" titleAt={53.2} followAt={55.45} /> },
    ]}
  />
);

export const LAW9_SECONDS = CUTS[CUTS.length - 1];
