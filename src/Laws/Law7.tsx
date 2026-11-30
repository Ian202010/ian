import React from "react";
import { interpolate } from "remotion";
import { At, ease, Ground, H, Label, lin, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W, Words } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

const Gear: React.FC<{ x: number; y: number; r: number; t: number; dir?: number; opacity?: number }> = ({ x, y, r, t, dir = 1, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${t * 60 * dir})`} opacity={opacity}>
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={-r * 0.16} y={-r * 1.25} width={r * 0.32} height={r * 0.4} fill="white" transform={`rotate(${i * 45})`} />
    ))}
    <circle r={r} fill="white" />
    <circle r={r * 0.4} fill="black" />
  </g>
);

/* Your energy is limited; other people's skill multiplies it. */
const Multiply: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const drain = ease(t, 9.0, 1.8);
  const helpers = [520, 760, 1160, 1400];
  const mult = Math.round(lin(t, 13.1, 14.4, 1, 5));
  return (
    <Scene start={start} end={end} push={0.07}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={360} x2={1560} p={ease(t, 8.3, 0.7)} />
        <Person t={t} x={960} y={g - 2} scale={1.4} opacity={ease(t, 8.5)} />
        {/* energy battery */}
        <g transform="translate(900 470)" opacity={ease(t, 8.9) * (1 - ease(t, 11.3, 0.3))}>
          <rect x={0} y={0} width={120} height={56} rx={10} fill="none" stroke="white" strokeWidth={4} />
          <rect x={120} y={18} width={10} height={20} fill="white" />
          <rect x={8} y={8} width={104 * (1 - drain * 0.8)} height={40} rx={5} fill="white" />
        </g>
        {helpers.map((x, i) => (
          <g key={x} transform={`translate(0 ${(1 - Math.min(1, s(t, 11.4 + i * 0.15))) * 60})`} opacity={Math.min(1, s(t, 11.4 + i * 0.15) * 1.5)}>
            <Person t={t + i} x={x} y={g - 2} scale={1.05} />
            <Gear x={x} y={g - 200} r={22} t={t} dir={i % 2 ? -1 : 1} />
          </g>
        ))}
        <Rays x={960} y={g - 95} p={ease(t, 13.1, 0.5)} t={t} r={90} />
        <Shock x={960} y={g - 95} t={t} at={13.1} r={260} />
      </svg>
      <At x={W / 2} y={160}>
        <Pill s={s(t, 8.9)}>YOUR TIME AND ENERGY ARE LIMITED</Pill>
      </At>
      <At x={W / 2} y={g + 60}>
        <Label s={s(t, 11.4)} size={26}>
          USE OTHER PEOPLE&apos;S SKILL
        </Label>
      </At>
      <At x={W / 2} y={330}>
        <div style={{ opacity: ease(t, 13.1), fontSize: 120, fontWeight: 900, textShadow: "0 0 30px rgba(255,255,255,0.7)" }}>POWER ×{mult}</div>
      </At>
    </Scene>
  );
};

/** Generator: ring with a lightning bolt that lights up when `on` is 1. */
const Generator: React.FC<{ x: number; y: number; on: number; t: number }> = ({ x, y, on, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={70} fill="none" stroke="white" strokeWidth={5} />
    <g transform={`rotate(${t * 40 * on})`}>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={0} y1={-50} x2={0} y2={-66} stroke="white" strokeWidth={6} transform={`rotate(${i * 90})`} />
      ))}
    </g>
    <path d="M 8 -40 L -22 6 L -2 6 L -10 40 L 22 -6 L 2 -6 Z" fill="white" opacity={0.3 + 0.7 * on} style={{ filter: on > 0.5 ? "drop-shadow(0 0 16px white)" : undefined }} />
  </g>
);

const EX = 560;

/* Tesla joins Edison and fixes the generators. */
const Deal: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const walk = ease(t, 16.6, 1.5);
  const tx = interpolate(walk, [0, 1], [1900, 1220]);
  const on = ease(t, 27.65, 0.4);
  return (
    <Scene start={start} end={end} push={0.07} focus={[900, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={260} x2={1660} p={ease(t, 15.3, 0.7)} />
        <Person t={t} x={EX} y={g - 2} scale={1.35} opacity={ease(t, 15.9)} />
        <Person t={t} x={tx} y={g - 2} scale={1.25} walk={walk > 0 && walk < 1 ? 1 : 0} opacity={lin(t, 16.6, 16.9)} />
        <Bubble x={EX + 60} y={g - 300} s={s(t, 23.2)} w={280} h={100}>
          <BubbleText size={48}>$50,000</BubbleText>
        </Bubble>
        <g opacity={ease(t, 24.6)}>
          <Generator x={900} y={g - 90} on={on} t={t} />
        </g>
        <Rays x={900} y={g - 90} p={on} t={t} r={110} />
        <Shock x={900} y={g - 90} t={t} at={27.7} r={200} />
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 15.85)}>1884 · NEW YORK</Pill>
      </At>
      <At x={EX} y={g + 60}>
        <Label s={s(t, 19.0)} size={24}>
          THOMAS EDISON
        </Label>
      </At>
      <At x={1220} y={g + 60}>
        <Label s={s(t, 18.0)} size={24}>
          NIKOLA TESLA
        </Label>
      </At>
      <At x={EX + 60} y={g - 410}>
        <Label s={s(t, 21.85)} size={18} dim={0.7}>
          ACCORDING TO TESLA
        </Label>
      </At>
      <At x={980} y={g - 290}>
        <Label s={s(t, 27.7)} size={24}>
          TESLA DELIVERED
        </Label>
      </At>
    </Scene>
  );
};

/* Edison laughs it off; Tesla quits; the credit stays with Edison. */
const Laugh: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const leave = ease(t, 34.85, 1.4);
  const tx = interpolate(leave, [0, 1], [1220, 2000]);
  const credit = ease(t, 36.0, 0.9);
  return (
    <Scene start={start} end={end} push={0.06} focus={[760, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={260} x2={1660} />
        <Generator x={900} y={g - 90} on={1} t={t} />
        <Rays x={EX} y={g - 100} p={credit} t={t} r={100} />
        <Person t={t} x={EX} y={g - 2} scale={1.35} tilt={t > 30.9 && t < 32.2 ? Math.sin(t * 25) * 4 : 0} />
        <Person t={t} x={tx} y={g - 2} scale={1.25} walk={leave > 0 && leave < 1 ? 1 : 0} />
        <Bubble x={1220} y={g - 290} s={s(t, 29.6) * (1 - leave)} w={240} h={90}>
          <BubbleText size={34}>MY $50K?</BubbleText>
        </Bubble>
        <Bubble x={EX + 40} y={g - 300} s={s(t, 30.95) * (1 - ease(t, 33.8, 0.3))} w={200} h={90}>
          <BubbleText size={40}>HA HA</BubbleText>
        </Bubble>
      </svg>
      <At x={W / 2} y={200}>
        <div style={{ opacity: 1 - ease(t, 35.9, 0.3) }}>
          <Words t={t} at={32.34} text="“YOU DON'T UNDERSTAND OUR AMERICAN HUMOR.”" size={50} stagger={0.07} />
        </div>
      </At>
      <At x={1500} y={g + 60}>
        <Label s={s(t, 34.85)} size={24}>
          TESLA QUIT
        </Label>
      </At>
      <At x={EX} y={g - 330}>
        <Pill s={s(t, 36.05)}>THE CREDIT</Pill>
      </At>
      <At x={EX} y={g + 60}>
        <Label s={s(t, 36.2)} size={24}>
          STAYED WITH EDISON
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 8.2, 15.2, 29.0, 38.2, 44.2, 49.7, 54.6];

export const Law7: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.35, 13.1, 27.7, 36.0, 41.9, 50.2]}
    voiceover="law7-voiceover.mp3"
    scenes={[
      {
        name: "Title",
        render: (p) => (
          <LawTitle
            {...p}
            num={7}
            numAt={2.35}
            lines={[
              { text: "GET OTHERS TO DO THE WORK", at: 3.98, size: 84 },
              { text: "BUT ALWAYS TAKE THE CREDIT", at: 6.14, size: 84 },
            ]}
          />
        ),
      },
      { name: "Multiply", render: (p) => <Multiply {...p} /> },
      { name: "Tesla and Edison", render: (p) => <Deal {...p} /> },
      { name: "American humor", render: (p) => <Laugh {...p} /> },
      {
        name: "His own time",
        render: (p) => (
          <Statement
            {...p}
            shockAt={41.9}
            lines={[
              { text: "TODAY WE SEE IT DIFFERENTLY", at: 38.62, size: 70, dimAt: 40.5 },
              { text: "BUT IN HIS OWN TIME", at: 40.59, size: 70, dimAt: 41.85 },
              { text: "EDISON'S NAME SHONE", at: 41.88, size: 120 },
            ]}
            sweepAt={42.6}
          />
        ),
      },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            pill={{ text: "THE LESSON", at: 44.55 }}
            lines={[
              { text: "USE OTHERS' TALENTS", at: 45.63, size: 100 },
              { text: "PUT YOUR NAME ON THE RESULT", at: 47.16, size: 80 },
            ]}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 8" titleAt={50.15} followAt={52.35} /> },
    ]}
  />
);

export const LAW7_SECONDS = CUTS[CUTS.length - 1];
