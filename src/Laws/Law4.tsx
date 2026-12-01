import React from "react";
import { interpolate } from "remotion";
import { At, ease, Ground, H, Label, lin, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W, Words } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

/* The more you talk, the less you're worth. */
const Talk: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const grow = ease(t, 7.4, 3.2);
  const lines = Math.floor(lin(t, 7.6, 12.0, 0, 9));
  const worth = 1 - grow;
  return (
    <Scene start={start} end={end} push={0.07} focus={[860, 520]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={360} x2={1560} p={ease(t, 6.7, 0.7)} />
        <Person t={t} x={560} y={g - 2} scale={1.3} opacity={ease(t, 6.9)} />
        <g transform={`translate(${760 + grow * 140} ${460 - grow * 60}) scale(${s(t, 7.3) * (0.6 + 0.9 * grow)})`} opacity={Math.min(1, s(t, 7.3) * 1.5)}>
          <rect x={-170} y={-110} width={340} height={220} rx={50} fill="black" stroke="white" strokeWidth={4} />
          <path d="M -120 108 L -160 160 L -70 108" fill="black" stroke="white" strokeWidth={4} strokeLinejoin="round" />
          {Array.from({ length: lines }).map((_, i) => (
            <line key={i} x1={-130} y1={-80 + i * 20} x2={-130 + 120 + ((i * 53) % 140)} y2={-80 + i * 20} stroke="white" strokeWidth={6} strokeLinecap="round" opacity={0.85} />
          ))}
        </g>
        {/* worth meter */}
        <g transform="translate(1440 420)" opacity={ease(t, 8.4)}>
          <rect x={0} y={0} width={40} height={300} rx={20} fill="none" stroke="white" strokeWidth={3} />
          <rect x={7} y={293 - 286 * worth} width={26} height={286 * worth} rx={13} fill="white" style={{ filter: "drop-shadow(0 0 10px white)" }} />
        </g>
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 7.3)}>THE MORE YOU TALK…</Pill>
      </At>
      <At x={1460} y={370}>
        <Label s={s(t, 8.5)} size={22}>
          YOUR WORTH
        </Label>
      </At>
      <At x={560} y={g + 60}>
        <Label s={s(t, 8.5)} size={24}>
          …THE MORE COMMON YOU SOUND
        </Label>
      </At>
      <At x={W / 2} y={g + 150}>
        <Label s={s(t, 10.4)} size={30}>
          AND THE MORE LIKELY TO SAY SOMETHING FOOLISH
        </Label>
      </At>
    </Scene>
  );
};

const CROWD = [1040, 1180, 1320, 1460, 1600];

/* Coriolanus: loved, then talks himself into exile. */
const Coriolanus: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const support = ease(t, 17.1, 1.0) * (1 - ease(t, 24.9, 1.6));
  const turn = ease(t, 24.9, 1.2);
  const exile = ease(t, 27.1, 1.1);
  const hx = interpolate(exile, [0, 1], [520, -200]);
  return (
    <Scene start={start} end={end} push={0.06} focus={[860, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={240} x2={1700} p={ease(t, 13.2, 0.8)} />
        <Rays x={hx} y={g - 95} p={ease(t, 14.0, 0.6) * (1 - turn)} t={t} r={80} />
        <Person t={t} x={hx} y={g - 2} scale={1.4} walk={exile > 0 && exile < 1 ? 1 : 0} opacity={ease(t, 13.7)} />
        {CROWD.map((x, i) => (
          <g key={x} opacity={ease(t, 15.0 + i * 0.1) * (1 - 0.6 * turn)}>
            <Person t={t + i} x={x + turn * 80} y={g - 2} scale={0.95} dim={turn > 0.5} />
          </g>
        ))}
        {/* support meter above crowd */}
        <g transform="translate(1040 420)" opacity={ease(t, 17.0)}>
          <rect x={0} y={0} width={560} height={34} rx={17} fill="none" stroke="white" strokeWidth={3} />
          <rect x={6} y={6} width={548 * support} height={22} rx={11} fill="white" style={{ filter: "drop-shadow(0 0 10px white)" }} />
        </g>
        <Bubble x={hx + 220} y={g - 290} s={s(t, 20.2) * (1 - exile)} w={240} h={80}>
          <BubbleText size={30}>BLAH BLAH</BubbleText>
        </Bubble>
        <Bubble x={hx + 250} y={g - 420} s={s(t, 22.2) * (1 - exile)} w={250} h={80}>
          <BubbleText size={30}>LECTURES</BubbleText>
        </Bubble>
        <Bubble x={hx + 180} y={g - 540} s={s(t, 23.45) * (1 - exile)} w={240} h={80}>
          <BubbleText size={30}>INSULTS</BubbleText>
        </Bubble>
        <Shock x={520} y={g - 60} t={t} at={27.1} r={240} />
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 13.65)}>ANCIENT ROME</Pill>
      </At>
      <At x={520} y={g + 60} gap={6}>
        <Label s={s(t, 14.0)} size={24} dim={1 - exile}>
          CORIOLANUS
        </Label>
        <Label s={s(t, 14.6)} size={18} dim={0.6 * (1 - exile)}>
          WAR HERO
        </Label>
      </At>
      <At x={1320} y={380}>
        <Label s={s(t, 17.1)} size={22}>
          PUBLIC SUPPORT
        </Label>
      </At>
      <At x={1320} y={g + 60}>
        <Label s={s(t, 15.2)} size={22}>
          THE PEOPLE
        </Label>
      </At>
      <At x={760} y={g + 150}>
        <Words t={t} at={27.1} text="EXILED." size={90} />
      </At>
    </Scene>
  );
};

const COURT = [520, 700, 1220, 1400];

/* Louis XIV: "I shall see." */
const Louis: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const asks = ["A FAVOR?", "A TITLE?", "MONEY?", "A POST?"];
  const answer = s(t, 35.72, 9, 0.9, 170);
  return (
    <Scene start={start} end={end} push={0.07} focus={[960, 520]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={320} x2={1600} p={ease(t, 29.2, 0.7)} />
        <path d={`M 880 ${g} V ${g - 70} H 1040 V ${g}`} stroke="white" strokeWidth={4} fill="none" opacity={ease(t, 29.4)} />
        <Person t={t} x={960} y={g - 72} scale={1.5} hat="crown" opacity={ease(t, 29.6)} />
        {COURT.map((x, i) => (
          <g key={x} opacity={ease(t, 30.6 + i * 0.12)}>
            <Person t={t + i} x={x} y={g - 2} scale={1.0} dim />
          </g>
        ))}
        {COURT.map((x, i) => (
          <Bubble key={`b${x}`} x={x} y={g - 190} s={s(t, 32.2 + i * 0.35) * (1 - ease(t, 35.6, 0.3))} w={190} h={70}>
            <BubbleText size={26}>{asks[i]}</BubbleText>
          </Bubble>
        ))}
        <Rays x={960} y={g - 360} p={ease(t, 35.8, 0.5)} t={t} r={150} />
        <Bubble x={960} y={g - 360} s={answer} w={520} h={120}>
          <BubbleText size={52}>I SHALL SEE.</BubbleText>
        </Bubble>
        <Shock x={960} y={g - 360} t={t} at={35.75} r={300} />
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 29.55)}>KING LOUIS XIV</Pill>
      </At>
      <At x={960} y={g + 60}>
        <Label s={s(t, 30.2)} size={22}>
          THE OPPOSITE
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 6.6, 13.1, 29.1, 37.0, 41.0, 46.9, 51.9];

export const Law4: React.FC<{ handle: string; voiceover?: string }> = ({ handle, voiceover = "law4-voiceover.mp3" }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.3, 27.1, 35.75, 41.4, 47.35]}
    voiceover={voiceover}
    scenes={[
      {
        name: "Title",
        render: (p) => (
          <LawTitle {...p} num={4} numAt={2.3} lines={[{ text: "ALWAYS SAY LESS", at: 3.86 }, { text: "THAN NECESSARY", at: 4.6 }]} />
        ),
      },
      { name: "The more you talk", render: (p) => <Talk {...p} /> },
      { name: "Coriolanus", render: (p) => <Coriolanus {...p} /> },
      { name: "I shall see", render: (p) => <Louis {...p} /> },
      {
        name: "Nervous",
        render: (p) => (
          <Statement {...p} lines={[{ text: "NOBODY KNEW WHAT HE WAS THINKING", at: 37.42, size: 72, dimAt: 39.4 }, { text: "AND THAT MADE THEM NERVOUS", at: 39.48, size: 86 }]} />
        ),
      },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            shockAt={41.4}
            lines={[
              { text: "SPEAK LESS.", at: 41.36, size: 150 },
              { text: "LET SILENCE DO THE WORK", at: 42.83, size: 70 },
              { text: "THEY'LL FILL IT WITH THEIR OWN FEARS", at: 44.52, size: 56 },
            ]}
            sweepAt={45.4}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 5" titleAt={47.3} followAt={49.55} /> },
    ]}
  />
);

export const LAW4_SECONDS = CUTS[CUTS.length - 1];
