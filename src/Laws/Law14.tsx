import React from "react";
import { interpolate } from "remotion";
import { At, ease, Ground, H, Hat, Label, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

const Doc: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <g transform={`translate(${x} ${y})`} opacity={o} style={{ filter: "drop-shadow(0 0 8px white)" }}>
    <rect x={-20} y={-26} width={40} height={52} rx={4} fill="white" />
    {[-12, -2, 8].map((ly) => (
      <line key={ly} x1={-12} y1={ly} x2={12} y2={ly} stroke="black" strokeWidth={3} />
    ))}
  </g>
);

/* Friendly chat → information flows to you. */
const Info: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  return (
    <Scene start={start} end={end} push={0.07}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={400} x2={1520} p={ease(t, 7.2, 0.6)} />
        <Person t={t} x={760} y={g - 2} scale={1.3} opacity={ease(t, 7.3)} />
        <Person t={t + 1} x={1160} y={g - 2} scale={1.3} opacity={ease(t, 7.4)} />
        <Bubble x={1180} y={g - 280} s={s(t, 9.8)} w={200} h={80}>
          <BubbleText size={36}>BLAH…</BubbleText>
        </Bubble>
        {[0, 1, 2, 3, 4].map((i) => {
          const p = ((t - 10.2 - i * 0.55) % 2.6) / 2.6;
          if (t < 10.2 + i * 0.55) return null;
          return <Doc key={i} x={interpolate(p, [0, 1], [1120, 790])} y={g - 230 - Math.sin(p * Math.PI) * 90} o={Math.sin(p * Math.PI)} />;
        })}
        <Rays x={760} y={g - 90} p={ease(t, 11.0, 0.6) * 0.7} t={t} r={80} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 7.75)}>INFORMATION IS POWER</Pill>
      </At>
      <At x={W / 2} y={g + 80}>
        <Label s={s(t, 10.4)} size={26}>
          FROM PEOPLE WHO THINK YOU&apos;RE JUST BEING FRIENDLY
        </Label>
      </At>
    </Scene>
  );
};

const RULERS: { hat: Hat; label: string; at: number }[] = [
  { hat: "crown", label: "KINGS", at: 14.6 },
  { hat: "none", label: "REVOLUTIONARIES", at: 16.0 },
  { hat: "bicorne", label: "NAPOLEON", at: 17.6 },
];

/* Talleyrand outlasts every regime. */
const Survivor: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  return (
    <Scene start={start} end={end} push={0.07} focus={[960, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={300} x2={1620} p={ease(t, 13.9, 0.7)} />
        <Rays x={960} y={g - 95} p={ease(t, 19.65, 0.5)} t={t} r={90} />
        <Person t={t} x={960} y={g - 2} scale={1.4} opacity={ease(t, 14.1)} />
        {RULERS.map((r, i) => {
          const x = [520, 1330, 1610][i];
          const fall = ease(t, r.at + 1.2, 0.6);
          return (
            <g key={r.label} opacity={ease(t, r.at, 0.4) * (1 - 0.75 * fall)}>
              <Person t={t + i} x={x} y={g - 2} scale={1.25} hat={r.hat} tilt={(i === 0 ? -1 : 1) * fall * 80} />
            </g>
          );
        })}
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 14.1)}>CHARLES-MAURICE DE TALLEYRAND</Pill>
      </At>
      <At x={960} y={g + 60}>
        <Label s={s(t, 14.5)} size={24}>
          FRENCH DIPLOMAT
        </Label>
      </At>
      {RULERS.map((r, i) => (
        <At key={r.label} x={[520, 1330, 1610][i]} y={g + 60 + (i === 2 ? 40 : 0)}>
          <Label s={s(t, r.at + 0.1)} size={20} dim={1 - 0.6 * ease(t, r.at + 1.2, 0.6)}>
            {r.label}
          </Label>
        </At>
      ))}
      <At x={W / 2} y={330}>
        <Label s={s(t, 19.65)} size={32}>
          HE SURVIVED THEM ALL
        </Label>
      </At>
    </Scene>
  );
};

const SEATS = [560, 760, 1160, 1360];

/* Dinner: casual questions, careless answers, the puzzle assembles. */
const Dinner: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 760;
  const listen = ease(t, 27.7, 0.5);
  const pieces = [
    [-26, -26],
    [26, -26],
    [-26, 26],
    [26, 26],
  ];
  return (
    <Scene start={start} end={end} push={0.06} focus={[960, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {/* table */}
        <rect x={420} y={g} width={1080} height={22} rx={8} fill="white" opacity={ease(t, 21.3)} />
        <line x1={480} y1={g + 22} x2={480} y2={g + 140} stroke="white" strokeWidth={6} opacity={ease(t, 21.3)} />
        <line x1={1440} y1={g + 22} x2={1440} y2={g + 140} stroke="white" strokeWidth={6} opacity={ease(t, 21.3)} />
        {SEATS.map((x, i) => (
          <g key={x} opacity={ease(t, 21.5 + i * 0.08)}>
            <Person t={t + i} x={x} y={g - 2} scale={1.05} dim />
            <path d={`M ${x + 30} ${g - 40} l 10 -40 h 16 l 10 40 z`} fill="none" stroke="white" strokeWidth={3} opacity={0.7} />
          </g>
        ))}
        <Person t={t} x={960} y={g - 2} scale={1.25} opacity={ease(t, 21.4)} />
        {/* listening waves */}
        {[0, 1, 2].map((i) => {
          const p = (((t - 27.7) * 0.8 + i / 3) % 1 + 1) % 1;
          return <circle key={i} cx={960} cy={g - 80} r={40 + p * 160} fill="none" stroke="white" strokeWidth={3 * (1 - p)} opacity={listen * (1 - p)} />;
        })}
        <Bubble x={960} y={g - 310} s={s(t, 29.5) * (1 - ease(t, 32.8, 0.3))} w={390} h={84}>
          <BubbleText size={32}>SO… WHAT&apos;S NEW?</BubbleText>
        </Bubble>
        <Bubble x={1360} y={g - 260} s={s(t, 31.3) * (1 - ease(t, 32.9, 0.3))} w={410} h={84}>
          <BubbleText size={30}>WELL, BETWEEN US…</BubbleText>
        </Bubble>
        {/* puzzle pieces fly in and assemble above Talleyrand */}
        {pieces.map(([dx, dy], i) => {
          const p = ease(t, 33.1 + i * 0.6, 0.8);
          const from = SEATS[i];
          return (
            <rect
              key={i}
              x={interpolate(p, [0, 1], [from, 960 + dx]) - 24}
              y={interpolate(p, [0, 1], [g - 120, g - 330 + dy]) - 24 - Math.sin(p * Math.PI) * 60}
              width={48}
              height={48}
              rx={6}
              fill="white"
              opacity={ease(t, 33.1 + i * 0.6, 0.2)}
              style={{ filter: "drop-shadow(0 0 10px white)" }}
            />
          );
        })}
        <Shock x={960} y={g - 330} t={t} at={36.1} r={150} />
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 21.5)}>HIS SECRET WEAPON: CONVERSATION</Pill>
      </At>
      <At x={960} y={g + 70}>
        <Label s={s(t, 24.2)} size={22}>
          CHARMING · RELAXED · ALWAYS LISTENING
        </Label>
      </At>
      <At x={W / 2} y={g + 180}>
        <Label s={s(t, 36.1)} size={28}>
          HE KNEW THEIR PLANS BEFORE THEY ACTED
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 7.1, 13.8, 21.1, 37.4, 41.6, 47.4, 52.6];

export const Law14: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.28, 19.65, 36.1, 40.1, 47.85]}
    voiceover="law14-voiceover.mp3"
    scenes={[
      { name: "Title", render: (p) => <LawTitle {...p} num={14} numAt={2.28} lines={[{ text: "POSE AS A FRIEND", at: 4.02, size: 110 }, { text: "WORK AS A SPY", at: 5.41, size: 110 }]} /> },
      { name: "Information", render: (p) => <Info {...p} /> },
      { name: "Talleyrand", render: (p) => <Survivor {...p} /> },
      { name: "Dinner", render: (p) => <Dinner {...p} /> },
      {
        name: "Briefing a spy",
        render: (p) => (
          <Statement {...p} shockAt={40.1} lines={[{ text: "THEY THOUGHT THEY WERE CHATTING WITH A FRIEND", at: 37.71, size: 56, dimAt: 40.0 }, { text: "THEY WERE BRIEFING A SPY.", at: 40.09, size: 100 }]} />
        ),
      },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            lines={[
              { text: "LISTEN MORE THAN YOU TALK", at: 41.92, size: 86 },
              { text: "ASK THE EASY QUESTIONS", at: 43.88, size: 70 },
              { text: "LET PEOPLE REVEAL THEMSELVES", at: 45.49, size: 70 },
            ]}
            sweepAt={46.2}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 15" titleAt={47.8} followAt={50.35} /> },
    ]}
  />
);

export const LAW14_SECONDS = CUTS[CUTS.length - 1];
