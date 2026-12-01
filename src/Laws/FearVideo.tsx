import React from "react";
import { interpolate, random } from "remotion";
import { At, ease, Ground, H, Label, lin, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W } from "../Law2/kit2";
import { LawShell, SP, Statement } from "./common";

/** EKG heartbeat trace scrolling left; `rate` speeds it up. */
const Heartbeat: React.FC<{ t: number; y: number; o: number; rate: number }> = ({ t, y, o, rate }) => {
  const pts: string[] = [];
  for (let x = 0; x <= 1200; x += 6) {
    const ph = ((x / 1200) * 3 + t * rate) % 1;
    const v = ph > 0.42 && ph < 0.46 ? -60 : ph > 0.46 && ph < 0.5 ? 50 : ph > 0.5 && ph < 0.53 ? -20 : 0;
    pts.push(`${360 + x},${y + v}`);
  }
  return <polyline points={pts.join(" ")} stroke="white" strokeWidth={4} fill="none" opacity={o} style={{ filter: "drop-shadow(0 0 8px white)" }} />;
};

/* On stage: heart racing, hands shaking, every eye on you. */
const Stage: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 640;
  const shake = t > 1.8 ? Math.sin(t * 60) * 3 * ease(t, 1.8, 0.4) : 0;
  const eyes = Array.from({ length: 14 }).map((_, i) => ({ x: 260 + (i % 7) * 230 + (Math.floor(i / 7) ? 115 : 0), y: 840 + Math.floor(i / 7) * 90 }));
  return (
    <Scene start={start} end={end} push={0.1} focus={[960, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="fspot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity={0.04} />
            <stop offset="1" stopColor="white" stopOpacity={0.3} />
          </linearGradient>
        </defs>
        <Heartbeat t={t} y={270} o={ease(t, 0.1, 0.4)} rate={1.2 + 1.6 * ease(t, 0.3, 4)} />
        <path d={`M 930 0 L 990 0 L 1120 ${g} L 800 ${g} Z`} fill="url(#fspot)" opacity={ease(t, 0.2)} />
        <Ground y={g} x1={560} x2={1360} p={ease(t, 0.1, 0.6)} />
        <line x1={1010} y1={g} x2={1010} y2={g - 120} stroke="white" strokeWidth={4} opacity={ease(t, 0.3)} />
        <ellipse cx={1010} cy={g - 128} rx={10} ry={14} fill="white" opacity={ease(t, 0.3)} />
        <g transform={`translate(${shake} 0)`}>
          <Person t={t} x={960} y={g - 2} scale={1.35} opacity={ease(t, 0.2)} />
        </g>
        {eyes.map((e, i) => {
          const blink = Math.sin(t * 2 + random(`b${i}`) * 10) > 0.97 ? 0.15 : 1;
          return (
            <g key={i} transform={`translate(${e.x} ${e.y}) scale(1 ${blink})`} opacity={ease(t, 3.7 + random(`e${i}`) * 0.8, 0.3)}>
              <ellipse cx={-16} cy={0} rx={12} ry={7} fill="white" />
              <ellipse cx={16} cy={0} rx={12} ry={7} fill="white" />
              <circle cx={-16 + (960 - e.x) / 200} cy={-1} r={4} fill="black" />
              <circle cx={16 + (960 - e.x) / 200} cy={-1} r={4} fill="black" />
            </g>
          );
        })}
      </svg>
      <At x={W / 2} y={110}>
        <div style={{ position: "relative", height: 60, width: 1200, display: "flex", justifyContent: "center", alignItems: "center" }}>
          {[
            { text: "YOUR HEART IS RACING", at: 0.05, out: 1.7 },
            { text: "YOUR HANDS ARE SHAKING", at: 1.8, out: 3.6 },
            { text: "EVERYONE IS LOOKING AT YOU", at: 3.7, out: 99 },
          ].map((c) => (
            <div key={c.text} style={{ position: "absolute", opacity: 1 - ease(t, c.out, 0.2) }}>
              <Label s={s(t, c.at)} size={34}>
                {c.text}
              </Label>
            </div>
          ))}
        </div>
      </At>
    </Scene>
  );
};

/* An ancient fear: rejected by the group, alone in the dark. */
const Ancient: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const out = ease(t, 10.85, 1.6);
  const ring = Array.from({ length: 7 }).map((_, i) => (i / 7) * Math.PI * 2);
  const flicker = 1 + Math.sin(t * 13) * 0.08 + Math.sin(t * 7) * 0.05;
  return (
    <Scene start={start} end={end} push={0.07} focus={[900, 620]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={200} x2={1720} p={ease(t, 6.0, 0.6)} />
        <g transform={`translate(800 ${g}) scale(${flicker})`} opacity={ease(t, 6.3)}>
          <path d="M -40 0 Q -46 -60 -6 -110 Q 0 -60 20 -80 Q 44 -40 40 0 Z" fill="white" style={{ filter: "drop-shadow(0 0 30px white)" }} />
          <path d="M -18 0 Q -20 -40 0 -60 Q 20 -36 18 0 Z" fill="black" />
        </g>
        {ring.map((a, i) => (
          <g key={i} opacity={ease(t, 6.4 + i * 0.06)}>
            <Person t={t + i} x={800 + Math.cos(a) * 280} y={g - 2 - Math.max(0, Math.sin(a)) * 0} scale={0.95} dim={Math.cos(a) > 0.3} />
          </g>
        ))}
        <g opacity={ease(t, 9.5)}>
          <Person t={t} x={interpolate(out, [0, 1], [1120, 1600])} y={g - 2} scale={1.05} walk={out > 0 && out < 1 ? 1 : 0} />
        </g>
        <rect x={1380} y={0} width={540} height={H} fill="black" opacity={0.55 * out} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 6.3)}>MANY RESEARCHERS THINK THIS FEAR IS ANCIENT</Pill>
      </At>
      <At x={1560} y={g + 70}>
        <Label s={s(t, 10.9)} size={26}>
          REJECTED = DANGER
        </Label>
      </At>
    </Scene>
  );
};

const CARDS = [
  { text: "THEY SAY NO", at: 15.1, icon: "no" },
  { text: "NO ONE LAUGHS", at: 17.9, icon: "meh" },
  { text: "NO CALLBACK", at: 19.45, icon: "phone" },
] as const;

const CardIcon: React.FC<{ icon: (typeof CARDS)[number]["icon"] }> = ({ icon }) => {
  if (icon === "no")
    return (
      <text x={0} y={22} textAnchor="middle" fill="white" fontSize={64} fontWeight={900}>
        NO.
      </text>
    );
  if (icon === "meh")
    return (
      <g>
        <circle r={40} fill="none" stroke="white" strokeWidth={5} />
        <circle cx={-14} cy={-8} r={5} fill="white" />
        <circle cx={14} cy={-8} r={5} fill="white" />
        <line x1={-16} y1={16} x2={16} y2={16} stroke="white" strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  return (
    <g>
      <rect x={-26} y={-44} width={52} height={88} rx={10} fill="none" stroke="white" strokeWidth={5} />
      <line x1={-8} y1={34} x2={8} y2={34} stroke="white" strokeWidth={4} />
      <text x={0} y={8} textAnchor="middle" fill="white" fontSize={30} fontWeight={900}>
        0
      </text>
    </g>
  );
};

/* Today the "danger" is small: a no, a silence, no callback — and you survive. */
const Today: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  return (
    <Scene start={start} end={end} push={0.06}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {CARDS.map((c, i) => {
          const x = 480 + i * 480;
          const p = s(t, c.at);
          const ok = ease(t, 21.5 + i * 0.25, 0.3);
          return (
            <g key={c.text} transform={`translate(${x} 520) scale(${p})`} opacity={Math.min(1, p * 1.5)}>
              <rect x={-170} y={-150} width={340} height={300} rx={22} fill="black" stroke="white" strokeWidth={4} style={{ filter: "drop-shadow(0 0 16px rgba(255,255,255,0.3))" }} />
              <g transform="translate(0 -30)">
                <CardIcon icon={c.icon} />
              </g>
              <g transform={`translate(110 -110) scale(${ok})`} opacity={ok}>
                <circle r={34} fill="white" />
                <path d="M -15 0 L -4 11 L 16 -12" stroke="black" strokeWidth={6} fill="none" strokeLinecap="round" />
              </g>
            </g>
          );
        })}
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 13.85)}>BUT TODAY, THE WORST THAT HAPPENS…</Pill>
      </At>
      {CARDS.map((c, i) => (
        <At key={c.text} x={480 + i * 480} y={610}>
          <Label s={s(t, c.at + 0.2)} size={24}>
            {c.text}
          </Label>
        </At>
      ))}
    </Scene>
  );
};

/* Confident people still feel fear — they stopped waiting. */
const Secret: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const go = ease(t, 29.0, 1.6);
  const px = interpolate(go, [0, 1], [700, 1300]);
  return (
    <Scene start={start} end={end} push={0.06}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={360} x2={1560} p={ease(t, 24.9, 0.6)} />
        {/* the waiting line */}
        <line x1={980} y1={g - 220} x2={980} y2={g} stroke="white" strokeWidth={4} strokeDasharray="12 10" opacity={ease(t, 29.0) * (1 - 0.6 * go)} />
        <g transform={`translate(980 ${g - 270})`} opacity={ease(t, 29.0) * (1 - go)}>
          <circle r={34} fill="none" stroke="white" strokeWidth={4} />
          <line x1={0} y1={0} x2={0} y2={-22} stroke="white" strokeWidth={4} transform={`rotate(${t * 200})`} />
        </g>
        <Person t={t} x={px} y={g - 2} scale={1.35} opacity={ease(t, 25.1)} walk={go > 0 && go < 1 ? 1 : 0} />
        {/* the fear cloud stays with them */}
        <g transform={`translate(${px + 30} ${g - 190 + Math.sin(t * 3) * 5})`} opacity={ease(t, 26.4, 0.4)}>
          <path d="M -40 0 Q -48 -24 -24 -28 Q -16 -48 8 -40 Q 32 -52 40 -28 Q 60 -22 52 0 Z" fill="rgba(255,255,255,0.3)" stroke="white" strokeWidth={3} />
        </g>
        <Rays x={px} y={g - 90} p={ease(t, 30.0, 0.5)} t={t} r={85} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 25.1)}>HERE&apos;S THE SECRET</Pill>
      </At>
      <At x={W / 2} y={320}>
        <Label s={s(t, 26.45)} size={32}>
          CONFIDENT PEOPLE STILL FEEL FEAR
        </Label>
      </At>
      <At x={W / 2} y={g + 90}>
        <Label s={s(t, 29.0)} size={28}>
          THEY JUST STOPPED WAITING FOR IT TO GO AWAY
        </Label>
      </At>
    </Scene>
  );
};

/* Every no is a step to yes; every speech makes the next easier. */
const Steps: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const x0 = 260;
  const y0 = 860;
  const sw = 150;
  const sh = 90;
  const n = 4;
  const climb = lin(t, 31.4, 33.6, 0, n);
  const i = Math.floor(climb);
  const f = climb - i;
  const fx = x0 + sw * 0.5 + climb * sw;
  const fy = y0 - i * sh - (f > 0.5 ? sh : 0) - Math.sin(f * Math.PI) * 30;
  const fearBars = [300, 230, 160, 100, 50];
  let d = `M ${x0} ${y0}`;
  for (let k = 0; k < n; k++) d += ` h ${sw} v ${-sh}`;
  d += ` h ${sw}`;
  return (
    <Scene start={start} end={end} push={0.05}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <path d={d} stroke="white" strokeWidth={4} fill="none" opacity={ease(t, 31.2, 0.4)} />
        {Array.from({ length: n }).map((_, k) => (
          <text key={k} x={x0 + sw * 0.5 + k * sw} y={y0 - k * sh + 40} textAnchor="middle" fill="white" fontSize={26} fontWeight={900} letterSpacing="0.1em" opacity={0.7 * ease(t, 31.4 + k * 0.4)}>
            NO
          </text>
        ))}
        <Person t={t} x={Math.min(fx, x0 + sw * 0.5 + n * sw)} y={fy - 2} scale={1.1} opacity={ease(t, 31.3)} />
        <Rays x={x0 + sw * 0.5 + n * sw} y={y0 - n * sh - 150} p={ease(t, 33.7, 0.5)} t={t} r={70} />
        <text x={x0 + sw * 0.5 + n * sw} y={y0 - n * sh - 130} textAnchor="middle" fill="white" fontSize={60} fontWeight={900} opacity={ease(t, 33.7, 0.3)} style={{ filter: "drop-shadow(0 0 14px white)" }}>
          YES
        </text>
        <Shock x={x0 + sw * 0.5 + n * sw} y={y0 - n * sh - 150} t={t} at={33.7} r={160} />
        {/* fear level per speech */}
        {fearBars.map((h, k) => {
          const p = s(t, 34.3 + k * 0.35, 11);
          return <rect key={k} x={1180 + k * 120} y={860 - h * p} width={80} height={Math.max(0, h * p)} rx={8} fill="white" opacity={1 - k * 0.12} style={{ filter: "drop-shadow(0 0 12px rgba(255,255,255,0.4))" }} />;
        })}
        <line x1={1150} y1={862} x2={1780} y2={862} stroke="white" strokeWidth={4} opacity={ease(t, 34.2)} />
      </svg>
      <At x={620} y={180}>
        <Label s={s(t, 31.4)} size={28}>
          EVERY NO GETS YOU CLOSER TO A YES
        </Label>
      </At>
      <At x={1440} y={940} gap={6}>
        <Label s={s(t, 34.3)} size={22}>
          FEAR · SPEECH BY SPEECH
        </Label>
      </At>
      <At x={1440} y={470}>
        <Label s={s(t, 34.6)} size={24}>
          EACH ONE GETS EASIER
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 5.9, 13.5, 21.1, 24.8, 31.1, 36.8, 41.0, 44.3, 48.5];

export const FearVideo: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[3.7, 10.85, 21.5, 33.7, 39.75, 43.2]}
    voiceover="fear-voiceover.mp3"
    scenes={[
      { name: "On stage", render: (p) => <Stage {...p} /> },
      { name: "Ancient fear", render: (p) => <Ancient {...p} /> },
      { name: "Today", render: (p) => <Today {...p} /> },
      {
        name: "You survive",
        render: (p) => <Statement {...p} shockAt={21.5} lines={[{ text: "AND YOU SURVIVE.", at: 21.47, size: 130 }, { text: "EVERY SINGLE TIME.", at: 22.87, size: 90 }]} sweepAt={23.6} />,
      },
      { name: "The secret", render: (p) => <Secret {...p} /> },
      { name: "No to yes", render: (p) => <Steps {...p} /> },
      {
        name: "Act",
        render: (p) => (
          <Statement
            {...p}
            shockAt={39.75}
            lines={[
              { text: "RAISE YOUR HAND.", at: 37.04, size: 110, dimAt: 38.4 },
              { text: "SEND THE MESSAGE.", at: 38.41, size: 110, dimAt: 39.7 },
              { text: "TAKE THE STAGE.", at: 39.73, size: 130 },
            ]}
          />
        ),
      },
      {
        name: "Not a fact",
        render: (p) => <Statement {...p} shockAt={43.2} lines={[{ text: "FEAR IS JUST A FEELING", at: 41.28, size: 100 }, { text: "NOT A FACT.", at: 43.19, size: 160 }]} sweepAt={43.6} />,
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} titleAt={44.5} followAt={44.5} /> },
    ]}
  />
);

export const FEAR_SECONDS = CUTS[CUTS.length - 1];
