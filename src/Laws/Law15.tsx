import React from "react";
import { interpolate } from "remotion";
import { At, CrownShape, ease, Ground, H, Label, lin, Person, Pill, Rays, Scene, SeriesOutro, shakeAt, Shock, useSpring, useT, W } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

/* A wounded enemy, left a way back, returns. */
const Wounded: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const down = 1 - ease(t, 11.25, 0.6);
  const back = ease(t, 11.3, 1.0);
  const ex = interpolate(back, [0, 1], [1180, 1000]);
  return (
    <Scene start={start} end={end} push={0.07}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={360} x2={1560} p={ease(t, 6.6, 0.6)} />
        <Person t={t} x={700} y={g - 2} scale={1.35} opacity={ease(t, 6.8)} />
        <g opacity={ease(t, 7.0)}>
          <Person t={t + 1} x={ex} y={g - 2} scale={1.25} tilt={80 * down} dim={down > 0.5} walk={back > 0 && back < 1 ? 1 : 0} />
        </g>
        {/* the way back */}
        <path d={`M 1500 ${g - 4} Q 1340 ${g - 120} 1200 ${g - 10}`} stroke="white" strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-t * 40} fill="none" opacity={ease(t, 9.7, 0.4) * (1 - back)} />
        <g transform={`translate(${ex} ${g - 210 + Math.sin(t * 3) * 4})`} opacity={back}>
          <path d="M -46 0 Q -56 -28 -28 -32 Q -18 -56 10 -46 Q 38 -60 46 -32 Q 70 -26 60 0 Z" fill="rgba(255,255,255,0.3)" stroke="white" strokeWidth={3} />
          <path d="M 4 4 L -8 26 L 4 26 L -4 46" stroke="white" strokeWidth={4} fill="none" />
        </g>
        <Shock x={ex} y={g - 80} t={t} at={11.3} r={150} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 7.2)}>A WOUNDED ENEMY DOESN&apos;T FORGET</Pill>
      </At>
      <At x={1360} y={g + 60}>
        <Label s={s(t, 9.7)} size={22}>
          A WAY BACK…
        </Label>
      </At>
      <At x={1000} y={g + 130}>
        <Label s={s(t, 11.3)} size={28}>
          …AND THEY&apos;LL USE IT
        </Label>
      </At>
    </Scene>
  );
};

const XY = 640;
const LB = 1280;

/* 206 B.C.: the banquet. Liu Bang trapped; advisers say finish it; he slips away. */
const Banquet: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const escape = ease(t, 27.45, 1.3);
  const lx = interpolate(escape, [0, 1], [LB, 2050]);
  const trap = ease(t, 20.0, 0.6) * (1 - ease(t, 27.4, 0.4));
  return (
    <Scene start={start} end={end} push={0.06} focus={[960, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <rect x={760} y={g - 60} width={400} height={18} rx={6} fill="white" opacity={ease(t, 18.6)} />
        <Ground y={g} x1={300} x2={1640} p={ease(t, 13.2, 0.7)} />
        <Rays x={XY} y={g - 110} p={ease(t, 15.0, 0.5) * 0.8} t={t} r={100} />
        <Person t={t} x={XY} y={g - 2} scale={1.7} hat="crown" opacity={ease(t, 14.8)} />
        {[420, 520].map((x, i) => (
          <Person key={x} t={t + i} x={x} y={g - 2} scale={0.95} dim opacity={ease(t, 23.0 + i * 0.1)} />
        ))}
        <Bubble x={470} y={g - 230} s={s(t, 23.3) * (1 - ease(t, 27.0, 0.3))} w={240} h={84}>
          <BubbleText size={36}>FINISH IT!</BubbleText>
        </Bubble>
        <Bubble x={XY + 40} y={g - 330} s={s(t, 25.8) * (1 - ease(t, 28.5, 0.3))} w={130} h={84}>
          <BubbleText size={44}>…</BubbleText>
        </Bubble>
        <Person t={t + 2} x={lx} y={g - 2} scale={1.15} opacity={ease(t, 19.6)} walk={escape > 0 && escape < 1 ? 1.2 : 0} />
        <circle cx={LB} cy={g - 70} r={110} fill="none" stroke="white" strokeWidth={4} strokeDasharray="14 10" opacity={trap} transform={`rotate(${t * 25} ${LB} ${g - 70})`} />
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 13.2)}>CHINA · 206 B.C.</Pill>
      </At>
      <At x={XY} y={g + 60} gap={6}>
        <Label s={s(t, 15.0)} size={24}>
          XIANG YU
        </Label>
        <Label s={s(t, 15.6)} size={16} dim={0.6}>
          THE MOST POWERFUL MAN IN CHINA
        </Label>
      </At>
      <At x={LB} y={g + 60} gap={6}>
        <Label s={s(t, 19.7)} size={24} dim={1 - escape}>
          LIU BANG
        </Label>
        <Label s={s(t, 20.1)} size={16} dim={0.6 * (1 - escape)}>
          RIGHT IN HIS HANDS
        </Label>
      </At>
      <At x={W / 2} y={330}>
        <Label s={s(t, 27.5)} size={30}>
          HE SLIPPED AWAY
        </Label>
      </At>
    </Scene>
  );
};

/* Liu Bang rebuilds, defeats Xiang Yu, founds the Han dynasty. */
const Han: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const charge = ease(t, 31.8, 1.1);
  const fall = ease(t, 33.0, 0.6);
  const army = Array.from({ length: 10 }).map((_, i) => ({ x: 1260 + (i % 5) * 80, y: g - (Math.floor(i / 5) ? 40 : 0), at: 29.9 + i * 0.12 }));
  const years = Math.round(lin(t, 35.0, 37.6, 0, 400));
  return (
    <Scene start={start} end={end} push={0.06} focus={[900, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${shakeAt(t, 33.0, 12)} 0)`}>
          <Ground y={g} x1={240} x2={1700} />
          <Person t={t} x={XY} y={g - 2} scale={1.7} tilt={-90 * fall} opacity={1 - 0.65 * fall} />
          <g transform={`translate(${XY - fall * 140} ${g - 2 - 120 + fall * 140}) rotate(${-fall * 80}) scale(1.7) translate(0 90)`} opacity={1 - 0.3 * fall}>
            <CrownShape fill="white" />
          </g>
          {army.map((a, i) => (
            <Person key={i} t={t + i} x={a.x - charge * 380} y={a.y} scale={0.9} opacity={ease(t, a.at, 0.3)} walk={charge > 0 && charge < 1 ? 1 : 0} />
          ))}
          <Rays x={1180 - charge * 380} y={g - 100} p={ease(t, 34.4, 0.5)} t={t} r={90} />
          <Person t={t} x={1180 - charge * 380} y={g - 2} scale={1.35} hat={t > 34.4 ? "crown" : "none"} walk={charge > 0 && charge < 1 ? 1 : 0} />
          <Shock x={XY + 100} y={g - 80} t={t} at={33.0} r={260} />
        </g>
        {/* 400-year timeline */}
        <g transform="translate(560 300)" opacity={ease(t, 34.9)}>
          <rect x={0} y={0} width={800} height={26} rx={13} fill="none" stroke="white" strokeWidth={3} />
          <rect x={6} y={6} width={788 * lin(t, 35.0, 37.6)} height={14} rx={7} fill="white" style={{ filter: "drop-shadow(0 0 10px white)" }} />
        </g>
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 29.9)}>LIU BANG REBUILT HIS ARMY</Pill>
      </At>
      <At x={XY} y={g + 60}>
        <Label s={s(t, 33.0)} size={24}>
          XIANG YU DEFEATED
        </Label>
      </At>
      <At x={960} y={260}>
        <div style={{ opacity: ease(t, 34.9), fontSize: 40, fontWeight: 900, letterSpacing: "0.12em", whiteSpace: "nowrap", textShadow: "0 0 20px rgba(255,255,255,0.6)" }}>HAN DYNASTY · {years} YEARS</div>
      </At>
    </Scene>
  );
};

const CUTS = [0, 6.5, 12.6, 29.3, 38.3, 42.3, 48.5, 53.8];

export const Law15: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.45, 11.3, 27.45, 33.0, 47.3, 49.05]}
    voiceover="law15-voiceover.mp3"
    scenes={[
      { name: "Title", render: (p) => <LawTitle {...p} num={15} numAt={2.45} lines={[{ text: "CRUSH YOUR ENEMY", at: 4.31, size: 120 }, { text: "TOTALLY", at: 5.2, size: 140 }]} /> },
      { name: "Wounded enemy", render: (p) => <Wounded {...p} /> },
      { name: "The banquet", render: (p) => <Banquet {...p} /> },
      { name: "Han dynasty", render: (p) => <Han {...p} /> },
      {
        name: "Mercy",
        render: (p) => <Statement {...p} lines={[{ text: "ONE MOMENT OF MERCY", at: 38.83, size: 110 }, { text: "COST HIM EVERYTHING", at: 40.0, size: 90 }]} sweepAt={40.8} />,
      },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            pill={{ text: "THE LESSON", at: 42.72 }}
            shockAt={47.3}
            lines={[
              { text: "DON'T LEAVE IT HALF SOLVED", at: 43.83, size: 76 },
              { text: "FINISH WHAT YOU START", at: 45.95, size: 90 },
              { text: "COMPLETELY.", at: 47.25, size: 130 },
            ]}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 16" titleAt={49.0} followAt={51.45} /> },
    ]}
  />
);

export const LAW15_SECONDS = CUTS[CUTS.length - 1];
