import React from "react";
import { interpolate } from "remotion";
import { At, ease, Ground, H, Label, lin, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W, Words } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

const Shield: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} style={{ filter: "drop-shadow(0 0 14px rgba(255,255,255,0.7))" }}>
    <path d="M 0 -70 L 60 -48 L 56 10 Q 46 54 0 76 Q -46 54 -56 10 L -60 -48 Z" fill="white" />
    <path d="M0 -30 L9 -8 L33 -8 L14 6 L21 30 L0 16 L-21 30 L-14 6 L-33 -8 L-9 -8 Z" fill="black" />
  </g>
);

/* Your reputation enters the room before you. */
const Rep: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const door = 1100;
  const shieldIn = ease(t, 7.7, 1.4);
  const youIn = ease(t, 9.4, 1.3);
  return (
    <Scene start={start} end={end} push={0.07} focus={[1100, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={300} x2={1700} p={ease(t, 7.0, 0.7)} />
        <path d={`M ${door - 90} ${g} V ${g - 300} H ${door + 90} V ${g}`} stroke="white" strokeWidth={5} fill="none" opacity={ease(t, 7.2)} />
        {[1300, 1440, 1580].map((x, i) => (
          <g key={x} opacity={ease(t, 7.4 + i * 0.1)}>
            <Person t={t + i} x={x} y={g - 2} scale={0.95} dim={t < 8.6} />
          </g>
        ))}
        <Shield x={interpolate(shieldIn, [0, 1], [700, door + 230])} y={g - 300 - Math.sin(t * 2) * 8} scale={0.9 + 0.2 * ease(t, 12.1, 0.5)} />
        <Rays x={door + 230} y={g - 300} p={ease(t, 12.1, 0.5)} t={t} r={110} />
        <Person t={t} x={interpolate(youIn, [0, 1], [560, door])} y={g - 2} scale={1.3} walk={youIn > 0 && youIn < 1 ? 1 : 0} opacity={ease(t, 7.6)} />
      </svg>
      <At x={W / 2} y={160}>
        <Pill s={s(t, 7.6)}>YOUR REPUTATION ENTERS FIRST</Pill>
      </At>
      <At x={door + 230} y={g - 500}>
        <Label s={s(t, 8.2)} size={22}>
          REPUTATION
        </Label>
      </At>
      <At x={W / 2} y={g + 80}>
        <Label s={s(t, 12.15)} size={30}>
          BUILD IT RIGHT, AND IT WINS BATTLES FOR YOU
        </Label>
      </At>
    </Scene>
  );
};

const WALL_X = 1180;
const WALL_TOP = 560;

const City: React.FC<{ t: number; gateOpen: number }> = ({ t, gateOpen }) => {
  const g = 860;
  let d = `M ${WALL_X} ${g} V ${WALL_TOP}`;
  for (let x = WALL_X; x < 1760; x += 60) d += ` H ${x + 30} V ${WALL_TOP - 30} H ${x + 60} V ${WALL_TOP}`;
  return (
    <>
      <path d={d} stroke="white" strokeWidth={5} fill="none" strokeLinejoin="round" />
      {/* gate doors */}
      <path d={`M 1260 ${g} V 720 Q 1330 660 1400 720 V ${g}`} stroke="white" strokeWidth={4} fill="black" />
      <rect x={1262} y={720} width={68 * (1 - gateOpen)} height={g - 720} fill="white" opacity={0.85} />
      <rect x={1398 - 68 * (1 - gateOpen)} y={720} width={68 * (1 - gateOpen)} height={g - 720} fill="white" opacity={0.85} />
      {/* Zhuge Liang and a handful of soldiers on the wall */}
      <Person t={t} x={1560} y={WALL_TOP - 2} scale={1.1} />
      {[1640, 1700].map((x, i) => (
        <Person key={x} t={t + i} x={x} y={WALL_TOP - 2} scale={0.7} dim />
      ))}
    </>
  );
};

const ARMY = Array.from({ length: 24 }).map((_, i) => ({ c: i % 6, r: Math.floor(i / 6) }));

const Army: React.FC<{ t: number; x0: number; walking: boolean }> = ({ t, x0, walking }) => (
  <>
    {ARMY.map(({ c, r }, i) => (
      <Person key={i} t={t + i * 0.3} x={x0 + c * 80 + r * 20} y={700 + r * 50} scale={0.65} dim walk={walking ? 0.8 : 0} />
    ))}
  </>
);

/* The empty fort: trapped, then the gates open and he plays music. */
const Siege: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const march = ease(t, 21.8, 2.2);
  const gate = ease(t, 25.9, 0.9);
  return (
    <Scene start={start} end={end} push={0.06} focus={[1300, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={860} x1={60} x2={1860} p={ease(t, 14.1, 0.8)} />
        <g opacity={ease(t, 14.6)}>
          <City t={t} gateOpen={gate} />
        </g>
        <g opacity={lin(t, 21.7, 22.0)}>
          <Army t={t} x0={interpolate(march, [0, 1], [-560, 140])} walking={march > 0 && march < 1} />
        </g>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const p = ((t - 28.8 - i * 0.45) % 2.7) / 2.7;
          if (t < 28.8 + i * 0.45) return null;
          return (
            <text key={i} x={1600 + Math.sin(p * 6 + i) * 30} y={WALL_TOP - 120 - p * 220} fill="white" fontSize={44} fontWeight={900} opacity={(1 - p) * 0.9} textAnchor="middle">
              ♪
            </text>
          );
        })}
      </svg>
      <At x={W / 2} y={140}>
        <Pill s={s(t, 14.6)}>THE THREE KINGDOMS · CHINA</Pill>
      </At>
      <At x={1560} y={WALL_TOP - 200} gap={6}>
        <Label s={s(t, 16.9)} size={24}>
          ZHUGE LIANG
        </Label>
        <Label s={s(t, 18.6)} size={18} dim={0.6}>
          ONLY A HANDFUL OF SOLDIERS
        </Label>
      </At>
      <At x={500} y={560}>
        <Label s={s(t, 22.4)} size={28}>
          A HUGE ARMY
        </Label>
      </At>
      <At x={1330} y={930}>
        <Label s={s(t, 26.0)} size={22}>
          GATES OPEN
        </Label>
      </At>
      <At x={W / 2} y={260}>
        <Label s={s(t, 28.8)} size={30}>
          …AND CALMLY PLAYED MUSIC
        </Label>
      </At>
    </Scene>
  );
};

/* The general suspects a trap and retreats. */
const Retreat: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const back = ease(t, 36.6, 1.4);
  const ax = interpolate(back, [0, 1], [140, -900]);
  return (
    <Scene start={start} end={end} push={0.07} focus={[700, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={860} x1={60} x2={1860} />
        <City t={t} gateOpen={1} />
        <Army t={t} x0={ax} walking={back > 0 && back < 1} />
        <Person t={t} x={ax + 560} y={690} scale={1.05} hat="helmet" walk={back > 0 && back < 1 ? 1 : 0} />
        <Bubble x={ax + 640} y={480} s={s(t, 31.2) * (1 - ease(t, 34.6, 0.25))} w={220} h={80}>
          <BubbleText size={32}>A TRAP?</BubbleText>
        </Bubble>
        <Bubble x={ax + 640} y={480} s={s(t, 34.75)} w={260} h={90}>
          <BubbleText size={36}>AMBUSH!</BubbleText>
        </Bubble>
        <Shock x={ax + 640} y={480} t={t} at={34.8} r={160} />
      </svg>
      <At x={700} y={300}>
        <Label s={s(t, 31.3)} size={24}>
          THE GENERAL KNEW HIS REPUTATION
        </Label>
      </At>
      <At x={W / 2} y={960}>
        <Words t={t} at={36.6} text="HE RETREATED." size={70} />
      </At>
    </Scene>
  );
};

const CUTS = [0, 7.0, 14.0, 30.7, 37.8, 41.1, 46.0, 51.0];

export const Law5: React.FC<{ handle: string; voiceover?: string }> = ({ handle, voiceover = "law5-voiceover.mp3" }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.55, 21.85, 25.95, 34.8, 38.25, 46.45]}
    voiceover={voiceover}
    scenes={[
      {
        name: "Title",
        render: (p) => (
          <LawTitle {...p} num={5} numAt={2.53} lines={[{ text: "GUARD YOUR REPUTATION", at: 4.16, size: 96 }, { text: "WITH YOUR LIFE", at: 5.0, size: 96 }]} />
        ),
      },
      { name: "Reputation enters first", render: (p) => <Rep {...p} /> },
      { name: "The empty fort", render: (p) => <Siege {...p} /> },
      { name: "Retreat", render: (p) => <Retreat {...p} /> },
      {
        name: "What an army couldn't",
        render: (p) => (
          <Statement {...p} shockAt={38.25} lines={[{ text: "A REPUTATION DID WHAT", at: 38.18, size: 96 }, { text: "AN ARMY COULDN'T", at: 39.3, size: 120 }]} sweepAt={40.0} />
        ),
      },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            lines={[
              { text: "PROTECT YOUR NAME", at: 41.5, size: 120 },
              { text: "NEVER LET IT SLIP", at: 43.0, size: 70 },
              { text: "AND IT WILL FIGHT FOR YOU", at: 44.44, size: 70 },
            ]}
            sweepAt={44.9}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 6" titleAt={46.4} followAt={48.75} /> },
    ]}
  />
);

export const LAW5_SECONDS = CUTS[CUTS.length - 1];
