import React from "react";
import { interpolate } from "remotion";
import { At, CrownShape, ease, Ground, H, Label, lin, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W, Words } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

/* Be needed: anyone replaceable eventually gets replaced. */
const Needed: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const spot = 760;
  const swap = ease(t, 9.9, 0.9);
  const pushed = ease(t, 10.6, 0.7);
  const line = [1180, 1320, 1460, 1600];
  return (
    <Scene start={start} end={end} push={0.07} focus={[spot, 620]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={300} x2={1700} p={ease(t, 6.4, 0.7)} />
        <rect x={spot - 70} y={g - 150} width={140} height={150} rx={10} fill="none" stroke="white" strokeWidth={3} strokeDasharray="10 8" opacity={ease(t, 6.6)} />
        <Rays x={spot - pushed * 360} y={g - 90} p={ease(t, 6.9, 0.5) * (1 - swap)} t={t} r={80} />
        <g opacity={1 - 0.8 * pushed}>
          <Person t={t} x={spot - pushed * 360} y={g - 2 + pushed * pushed * 60} scale={1.3} tilt={-pushed * 40} />
        </g>
        {line.map((x, i) => {
          const isNext = i === 0;
          const px = isNext ? interpolate(swap, [0, 1], [x, spot]) : x;
          return (
            <g key={x} opacity={ease(t, 8.2 + i * 0.1)}>
              <Person t={t + i} x={px} y={g - 2} scale={1.15} dim={!isNext || swap < 0.9} walk={isNext && swap > 0 && swap < 1 ? 1 : 0} />
            </g>
          );
        })}
        <Shock x={spot - 200} y={g - 60} t={t} at={10.7} r={180} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 6.8)}>BE NEEDED</Pill>
      </At>
      <At x={1390} y={g + 60}>
        <Label s={s(t, 8.25)} size={22}>
          IF THEY CAN REPLACE YOU…
        </Label>
      </At>
      <At x={W / 2} y={360}>
        <Words t={t} at={9.9} text="ONE DAY, THEY WILL." size={84} stagger={0.1} />
      </At>
    </Scene>
  );
};

const KX = 760;
const DAIS = 700;

const Throne: React.FC<{ t: number; crownLift: number; small?: number }> = ({ t, crownLift, small = 0 }) => (
  <>
    <Ground y={800} x1={260} x2={1660} />
    <path d={`M ${KX - 120} 800 V ${DAIS} H ${KX + 120} V 800`} stroke="white" strokeWidth={4} fill="none" />
    <Person t={t} x={KX} y={DAIS - 2} scale={1.45 - 0.25 * small} />
    <g transform={`translate(${KX} ${DAIS - 2 - crownLift * 110 + Math.sin(t * 3) * 6 * crownLift}) scale(${1.45 - 0.25 * small})`} opacity={1 - 0.4 * crownLift}>
      <CrownShape fill="white" />
    </g>
  </>
);

/* 1862: the king is ready to give up the crown. */
const Crisis: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const lift = ease(t, 14.4, 1.2);
  return (
    <Scene start={start} end={end} push={0.07} focus={[KX, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={ease(t, 11.8, 0.6)}>
          <Throne t={t} crownLift={lift} />
        </g>
        {[1180, 1320, 1460].map((x, i) => (
          <Bubble key={x} x={x} y={560} s={s(t, 13.7 + i * 0.25)} w={110} h={70}>
            <BubbleText size={40}>NO!</BubbleText>
          </Bubble>
        ))}
        {[1180, 1320, 1460].map((x, i) => (
          <Person key={`p${x}`} t={t + i} x={x} y={798} scale={1.0} dim opacity={ease(t, 13.6 + i * 0.1)} />
        ))}
      </svg>
      <At x={W / 2} y={160}>
        <Pill s={s(t, 12.1)}>PRUSSIA · 1862</Pill>
      </At>
      <At x={KX} y={870}>
        <Label s={s(t, 12.6)} size={24}>
          KING WILHELM I
        </Label>
      </At>
      <At x={1320} y={870}>
        <Label s={s(t, 13.7)} size={22}>
          PARLIAMENT
        </Label>
      </At>
      <At x={KX} y={330}>
        <Label s={s(t, 15.0)} size={26}>
          READY TO GIVE UP HIS CROWN
        </Label>
      </At>
    </Scene>
  );
};

/* Bismarck solves problem after problem until the king depends on him. */
const Bismarck: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const walk = ease(t, 17.8, 1.2);
  const bx = interpolate(walk, [0, 1], [1950, 1080]);
  const problems = [
    [560, 420],
    [700, 340],
    [860, 340],
    [1000, 420],
  ];
  const crownBack = 1 - ease(t, 21.2, 0.8);
  const link = ease(t, 22.5, 0.6);
  return (
    <Scene start={start} end={end} push={0.07} focus={[900, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Throne t={t} crownLift={crownBack} />
        <Person t={t} x={bx} y={798} scale={1.3} hat="helmet" walk={walk > 0 && walk < 1 ? 1 : 0} />
        {problems.map(([x, y], i) => {
          const solved = ease(t, 19.2 + i * 0.6, 0.3);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s(t, 17.9 + i * 0.12)})`}>
              <circle r={34} fill={solved > 0.5 ? "white" : "black"} stroke="white" strokeWidth={4} />
              {solved > 0.5 ? (
                <path d="M -14 0 L -4 11 L 15 -11" stroke="black" strokeWidth={6} fill="none" strokeLinecap="round" />
              ) : (
                <text x={0} y={13} textAnchor="middle" fill="white" fontSize={38} fontWeight={900}>
                  !
                </text>
              )}
            </g>
          );
        })}
        {/* dependency chain */}
        <g opacity={link}>
          {Array.from({ length: 6 }).map((_, i) => (
            <ellipse key={i} cx={KX + 70 + i * 44} cy={DAIS - 70 + i * 16 + Math.sin(t * 4 + i) * 3} rx={22} ry={12} fill="none" stroke="white" strokeWidth={5} transform={`rotate(${i % 2 ? 0 : 20} ${KX + 70 + i * 44} ${DAIS - 70 + i * 16})`} />
          ))}
        </g>
        <Rays x={1080} y={710} p={link} t={t} r={85} />
        <Shock x={920} y={680} t={t} at={22.5} r={220} />
      </svg>
      <At x={1080} y={870} gap={6}>
        <Label s={s(t, 18.4)} size={24}>
          OTTO VON BISMARCK
        </Label>
      </At>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 19.3)}>PROBLEM AFTER PROBLEM, SOLVED</Pill>
      </At>
      <At x={W / 2} y={970}>
        <Label s={s(t, 22.5)} size={28}>
          THE KING COULDN&apos;T RULE WITHOUT HIM
        </Label>
      </At>
    </Scene>
  );
};

/* "I resign." — "Wait!" — the king gives in, every time. */
const Resign: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const leave = ease(t, 26.9, 1.0) * (1 - ease(t, 29.9, 0.8));
  const bx = interpolate(leave, [0, 1], [1080, 1500]);
  const smallKing = ease(t, 28.6, 0.5);
  const times = Math.min(3, Math.floor(lin(t, 29.9, 30.9, 1, 4)));
  return (
    <Scene start={start} end={end} push={0.06} focus={[920, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Throne t={t} crownLift={0} small={smallKing} />
        <Rays x={bx} y={710} p={ease(t, 29.9, 0.5)} t={t} r={85} />
        <Person t={t} x={bx} y={798} scale={1.3} hat="helmet" walk={(t > 26.9 && t < 27.9) || (t > 29.9 && t < 30.7) ? 1 : 0} />
        <Bubble x={bx + 40} y={540} s={s(t, 26.6) * (1 - ease(t, 29.7, 0.3))} w={260} h={90}>
          <BubbleText size={40}>I RESIGN.</BubbleText>
        </Bubble>
        <Bubble x={KX - 30} y={430} s={s(t, 28.6) * (1 - ease(t, 30.4, 0.3))} w={200} h={90}>
          <BubbleText size={44}>WAIT!</BubbleText>
        </Bubble>
        <Shock x={bx} y={540} t={t} at={26.65} r={160} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 25.2)}>WHENEVER THEY DISAGREED</Pill>
      </At>
      <At x={W / 2} y={960}>
        <Words t={t} at={29.86} text="THE KING GAVE IN." size={70} stagger={0.1} />
      </At>
      <At x={1500} y={330}>
        <div style={{ opacity: ease(t, 30.0, 0.3), fontSize: 64, fontWeight: 900, letterSpacing: "0.06em", whiteSpace: "nowrap", textShadow: "0 0 20px rgba(255,255,255,0.6)" }}>EVERY TIME ×{times}</div>
      </At>
    </Scene>
  );
};

const CUTS = [0, 6.3, 11.7, 17.3, 24.8, 31.1, 35.8, 40.5];

export const Law11: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.29, 10.7, 22.5, 26.65, 31.5, 36.25]}
    voiceover="law11-voiceover.mp3"
    scenes={[
      {
        name: "Title",
        render: (p) => <LawTitle {...p} num={11} numAt={2.29} lines={[{ text: "KEEP PEOPLE", at: 3.95, size: 120 }, { text: "DEPENDENT ON YOU", at: 4.6, size: 110 }]} />,
      },
      { name: "Be needed", render: (p) => <Needed {...p} /> },
      { name: "Crisis 1862", render: (p) => <Crisis {...p} /> },
      { name: "Bismarck", render: (p) => <Bismarck {...p} /> },
      { name: "I resign", render: (p) => <Resign {...p} /> },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            shockAt={31.5}
            lines={[
              { text: "BECOME THE ONE", at: 31.44, size: 120 },
              { text: "THEY CAN'T DO WITHOUT", at: 32.3, size: 96 },
              { text: "AND YOUR POSITION IS SECURE", at: 33.82, size: 66 },
            ]}
            sweepAt={34.4}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 12" titleAt={36.2} followAt={37.7} /> },
    ]}
  />
);

export const LAW11_SECONDS = CUTS[CUTS.length - 1];
