import React from "react";
import { interpolate } from "remotion";
import { At, CrownShape, draw, ease, H, Label, lin, Person, Pill, pop, Scene, Shock, Sweep, useSpring, useT, W, Words } from "./kit2";

type SP = { start: number; end: number };

const Ground: React.FC<{ y: number; x1?: number; x2?: number; p?: number }> = ({ y, x1 = 260, x2 = 1660, p = 1 }) => (
  <line x1={x1} y1={y} x2={x2} y2={y} stroke="white" strokeWidth={4} {...draw(p)} />
);

const Rays: React.FC<{ x: number; y: number; p: number; t: number; r?: number }> = ({ x, y, p, t, r = 70 }) => (
  <g transform={`translate(${x} ${y}) rotate(${t * 12})`} opacity={p}>
    {Array.from({ length: 14 }).map((_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const k = 1 + 0.08 * Math.sin(t * 5 + i);
      return <line key={i} x1={Math.cos(a) * r * 0.8} y1={Math.sin(a) * r * 0.8} x2={Math.cos(a) * r * (1.1 + 0.4 * p) * k} y2={Math.sin(a) * r * (1.1 + 0.4 * p) * k} stroke="white" strokeWidth={3} strokeLinecap="round" />;
    })}
  </g>
);

/* ───────────────── 1. Title ───────────────── */
export const L2Title: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const two = s(t, 2.4, 9, 0.9, 160);
  return (
    <Scene start={start} end={end} push={0.05}>
      <At x={W / 2} y={190}>
        <Pill s={s(t, 0.15)}>THE 48 LAWS OF POWER</Pill>
      </At>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Shock x={W / 2} y={360} t={t} at={2.5} r={260} />
      </svg>
      <At x={W / 2} y={360}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 30 }}>
          <Label s={s(t, 2.35)} size={44}>
            LAW
          </Label>
          <div style={{ fontSize: 220, fontWeight: 900, lineHeight: 1, textShadow: "0 0 30px rgba(255,255,255,0.7), 0 0 90px rgba(255,255,255,0.3)", transform: `scale(${two})`, opacity: Math.min(1, two * 2) }}>2</div>
        </div>
      </At>
      <At x={W / 2} y={610} gap={6}>
        <Words t={t} at={3.9} text="NEVER PUT TOO MUCH" size={96} stagger={0.12} />
        <Words t={t} at={4.6} text="TRUST IN FRIENDS" size={96} stagger={0.12} />
      </At>
      <At x={W / 2} y={850}>
        <div style={{ ...pop(s(t, 6.6)), border: "3px solid white", borderRadius: 999, padding: "16px 44px", boxShadow: "0 0 30px rgba(255,255,255,0.3)" }}>
          <Words t={t} at={6.65} text="LEARN HOW TO USE ENEMIES" size={46} stagger={0.1} />
        </div>
      </At>
      <Sweep t={t} at={7.6} height={900} />
    </Scene>
  );
};

/* ───────────────── 2. Friends are dangerous ───────────────── */
export const L2Friends: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 740;
  const you = 720;
  const fr = 1200;
  const envy = ease(t, 11.5, 1.2);
  const aim = ease(t, 13.4, 0.9);
  const rx = interpolate(aim, [0, 1], [fr, you]);
  const ry = interpolate(aim, [0, 1], [g - 300, g - 40]);
  const rr = interpolate(aim, [0, 1], [140, 46]);
  return (
    <Scene start={start} end={end} push={0.1} focus={[you, g - 60]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} p={ease(t, 9.4, 0.8)} />
        <line x1={you + 40} y1={g - 70} x2={fr - 40} y2={g - 70} stroke="white" strokeWidth={3} strokeDasharray="4 14" strokeLinecap="round" strokeDashoffset={-t * 40} opacity={0.6 * ease(t, 10.0) * (1 - envy * 0.7)} />
        {/* envy shadow */}
        <g opacity={envy * 0.5}>
          <Person t={t} x={fr + 30} y={g} scale={1 + envy * 1.4} dim />
        </g>
        <Person t={t} x={you} y={g - 2} scale={1.3} opacity={ease(t, 9.5)} />
        <Person t={t} x={fr} y={g - 2} scale={1.3} opacity={ease(t, 9.7)} />
        {/* envy meter */}
        <g opacity={ease(t, 11.4)} transform={`translate(${fr + 140} ${g - 260})`}>
          <rect x={0} y={0} width={34} height={220} rx={17} fill="none" stroke="white" strokeWidth={3} />
          <rect x={6} y={214 - 208 * envy} width={22} height={208 * envy} rx={11} fill="white" style={{ filter: "drop-shadow(0 0 10px white)" }} />
        </g>
        {/* reticle */}
        <g opacity={ease(t, 13.3, 0.3)} transform={`translate(${rx} ${ry}) rotate(${t * 60})`}>
          <circle r={rr} fill="none" stroke="white" strokeWidth={3} strokeDasharray="18 12" />
          {[0, 90, 180, 270].map((a) => (
            <line key={a} x1={0} y1={-rr - 18} x2={0} y2={-rr + 14} stroke="white" strokeWidth={4} transform={`rotate(${a})`} />
          ))}
        </g>
        <Shock x={you} y={g - 40} t={t} at={14.3} r={120} />
      </svg>
      <At x={W / 2} y={190}>
        <Pill s={s(t, 9.85)}>FRIENDS ARE DANGEROUS</Pill>
      </At>
      <At x={you} y={g + 60}>
        <Label s={s(t, 9.9)} size={24}>
          YOU
        </Label>
      </At>
      <At x={fr} y={g + 60}>
        <Label s={s(t, 10.1)} size={24}>
          FRIEND
        </Label>
      </At>
      <At x={fr + 157} y={g - 300}>
        <Label s={s(t, 11.5)} size={24}>
          ENVY
        </Label>
      </At>
      <At x={W / 2} y={g + 170}>
        <Label s={s(t, 13.5)} size={30}>
          THEY KNOW YOUR WEAK SPOTS
        </Label>
      </At>
    </Scene>
  );
};

const Coin: React.FC = () => (
  <g>
    <circle r={26} fill="white" />
    <circle r={17} fill="none" stroke="black" strokeWidth={3} />
  </g>
);
const Bolt: React.FC = () => <path d="M 6 -30 L -18 4 L -2 4 L -8 30 L 18 -6 L 2 -6 Z" fill="white" />;

/** A gift icon flying from (x0,y0) to (x1,y1) along an arc. */
const Fly: React.FC<{ t: number; at: number; from: [number, number]; to: [number, number]; children: React.ReactNode; dur?: number }> = ({ t, at, from, to, children, dur = 0.75 }) => {
  const p = ease(t, at, dur);
  if (t < at) return null;
  const x = from[0] + (to[0] - from[0]) * p;
  const y = from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 160;
  const fade = 1 - lin(t, at + dur + 0.05, at + dur + 0.35);
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.3 * Math.sin(p * Math.PI)})`} opacity={fade} style={{ filter: "drop-shadow(0 0 12px white)" }}>
      {children}
    </g>
  );
};

/* ───────────────── 3. Michael & Basil ───────────────── */
export const L2Basil: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const dais = 680;
  const mx = 1260;
  const walkP = ease(t, 19.6, 1.6);
  const bx = interpolate(walkP, [0, 1], [180, 760]);
  const walking = t > 19.6 && t < 21.2 ? 1 : 0;
  const crownLand = 27.35;
  const head: [number, number] = [bx, g - 150];
  const giver: [number, number] = [mx, dais - 120];
  return (
    <Scene start={start} end={end} push={0.07} focus={[960, 620]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} p={ease(t, 16.5, 0.9)} />
        <path d={`M ${mx - 200} ${g} V ${dais} H ${mx + 200} V ${g}`} stroke="white" strokeWidth={4} fill="none" {...draw(ease(t, 16.9, 0.9))} />
        <Rays x={mx} y={dais - 95} p={ease(t, 17.4) * 0.8} t={t} r={80} />
        <Person t={t} x={mx} y={dais - 2} scale={1.35} hat="crown" opacity={ease(t, 17.2)} />
        <Person t={t} x={bx} y={g - 2} scale={1.25} walk={walking} opacity={lin(t, 19.5, 19.8)} hat={t > crownLand ? "crown" : "none"} />
        {/* friendship link */}
        <path d={`M ${bx + 40} ${g - 90} Q ${(bx + mx) / 2} ${g - 220} ${mx - 40} ${dais - 90}`} stroke="white" strokeWidth={3} fill="none" strokeDasharray="4 12" strokeLinecap="round" strokeDashoffset={-t * 40} opacity={0.6 * ease(t, 21.4)} />
        <Fly t={t} at={24.85} from={giver} to={head}>
          <Coin />
        </Fly>
        <Fly t={t} at={25.7} from={giver} to={head}>
          <Bolt />
        </Fly>
        <Fly t={t} at={26.65} from={giver} to={[bx, g - 2]} dur={0.7}>
          <g transform="scale(1.25)">
            <CrownShape fill="white" />
          </g>
        </Fly>
        <Shock x={bx} y={g - 130} t={t} at={crownLand} r={140} />
        <Rays x={bx} y={g - 90} p={ease(t, crownLand, 0.4) * 0.8} t={t} r={70} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 17.0)}>BYZANTIUM · 800s</Pill>
      </At>
      <At x={mx} y={g + 60} gap={6}>
        <Label s={s(t, 18.2)} size={24}>
          EMPEROR MICHAEL III
        </Label>
      </At>
      <At x={760} y={g + 60} gap={6}>
        <Label s={s(t, 21.25)} size={24}>
          BASIL
        </Label>
        <Label s={s(t, 21.5)} size={18} dim={0.6}>
          A POOR STABLE HAND
        </Label>
      </At>
      <At x={W / 2} y={300}>
        <Label s={s(t, 23.0)} size={30}>
          HE GAVE HIM EVERYTHING
        </Label>
      </At>
      <At x={W / 2} y={390}>
        <div style={{ display: "flex", gap: 40 }}>
          <Pill s={s(t, 25.4)} style={{ fontSize: 22 }}>
            WEALTH
          </Pill>
          <Pill s={s(t, 26.2)} style={{ fontSize: 22 }}>
            POWER
          </Pill>
          <Pill s={s(t, crownLand)} style={{ fontSize: 22 }}>
            A CROWN
          </Pill>
        </div>
      </At>
      <At x={760} y={g - 290}>
        <Label s={s(t, crownLand + 0.2)} size={22}>
          CO-EMPEROR
        </Label>
      </At>
    </Scene>
  );
};

/* ───────────────── 4. Betrayal ───────────────── */
export const L2Betrayal: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 780;
  const dais = 680;
  const mx = 1260;
  const fallP = ease(t, 31.6, 0.55);
  const shadow = ease(t, 30.6, 1.0);
  const climb = ease(t, 33.2, 1.0);
  const bx = interpolate(climb, [0, 1], [760, mx - 60]);
  const by = interpolate(climb, [0, 0.5, 1], [g, g - 40, dais]) - Math.sin(climb * Math.PI) * 30;
  const shake = t > 31.6 && t < 32.1 ? Math.sin(t * 90) * 10 * (1 - lin(t, 31.6, 32.1)) : 0;
  const flash = 1 - lin(t, 31.6, 32.0);
  return (
    <Scene start={start} end={end} push={0.08} focus={[mx, dais - 80]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${shake} 0)`}>
          <Ground y={g} />
          <path d={`M ${mx - 200} ${g} V ${dais} H ${mx + 200} V ${g}`} stroke="white" strokeWidth={4} fill="none" />
          {/* Basil's long shadow reaching for the throne */}
          <path d={`M ${bx - 20} ${g} L ${bx + 20} ${g} L ${bx + 20 + 480 * shadow} ${g - 6} L ${bx - 20 + 470 * shadow} ${g - 22} Z`} fill="white" opacity={0.18 * shadow * (1 - climb)} />
          <Person t={t} x={mx + fallP * 25} y={dais - 2} scale={1.35} hat="crown" tilt={95 * fallP} opacity={1 - 0.75 * fallP} hatLift={fallP * 30} />
          <Person t={t} x={bx} y={by - 2} scale={1.25} hat="crown" walk={climb > 0 && climb < 1 ? 1 : 0} />
          <Rays x={bx} y={by - 90} p={ease(t, 34.1, 0.5)} t={t} r={80} />
          <Shock x={mx} y={dais - 60} t={t} at={31.65} r={260} />
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "white", opacity: t > 31.6 ? flash * 0.35 : 0 }} />
      <At x={W / 2} y={190}>
        <Pill s={s(t, 30.1)}>ABOUT A YEAR LATER</Pill>
      </At>
      <At x={W / 2} y={340}>
        <Words t={t} at={31.65} text="BETRAYED." size={110} />
      </At>
      <At x={mx} y={g + 70}>
        <Label s={s(t, 33.3)} size={26}>
          HE TOOK THE THRONE
        </Label>
      </At>
    </Scene>
  );
};

/* ───────────────── 5. An enemy has something to prove ───────────────── */
export const L2Enemy: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  return (
    <Scene start={start} end={end} push={0.09}>
      <At x={W / 2} y={H / 2 - 20} gap={20}>
        <Words t={t} at={36.2} text="AN ENEMY YOU WIN OVER" size={80} stagger={0.1} dim={1 - 0.5 * ease(t, 38.0)} />
        <Words t={t} at={38.1} text="HAS SOMETHING TO PROVE" size={88} stagger={0.12} />
        <svg width={1300} height={20}>
          <line x1={0} y1={10} x2={1300} y2={10} stroke="white" strokeWidth={5} strokeLinecap="round" {...draw(ease(t, 38.7, 0.8))} style={{ filter: "drop-shadow(0 0 10px white)" }} />
        </svg>
      </At>
      <Sweep t={t} at={39.0} height={500} />
    </Scene>
  );
};

/* ───────────────── 6. Lincoln's team of rivals ───────────────── */
export const L2Lincoln: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 700;
  const lx = 960;
  const seats: [number, number][] = [
    [600, g],
    [780, g],
    [1140, g],
    [1320, g],
  ];
  const origins: [number, number][] = [
    [250, 430],
    [520, 330],
    [1400, 330],
    [1670, 430],
  ];
  const gather = (i: number) => ease(t, 43.7 + i * 0.12, 0.9);
  const focusSeward = ease(t, 45.4, 0.6);
  const ally = ease(t, 48.4, 0.5);
  return (
    <Scene start={start} end={end} push={0.07} focus={[680, 640]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {/* cabinet table */}
        <path d={`M 470 ${g + 40} Q ${lx} ${g + 150} 1450 ${g + 40}`} stroke="white" strokeWidth={4} fill="none" {...draw(ease(t, 43.4, 0.9))} />
        <Person t={t} x={lx} y={g - 2} scale={1.45} hat="tophat" opacity={ease(t, 41.0) * (1 - 0.6 * focusSeward)} />
        {seats.map((seat, i) => {
          const p = gather(i);
          const x = interpolate(p, [0, 1], [origins[i][0], seat[0]]);
          const y = interpolate(p, [0, 1], [origins[i][1], seat[1]]) - Math.sin(p * Math.PI) * 60;
          const isSeward = i === 0;
          const fade = isSeward ? 1 : 1 - 0.65 * focusSeward;
          return (
            <g key={i} opacity={ease(t, 42.85 + i * 0.1) * fade}>
              <Person t={t} x={x} y={y - 2} scale={1.1} dim={p < 0.5} walk={p > 0 && p < 1 ? 0.6 : 0} />
            </g>
          );
        })}
        <circle cx={seats[0][0]} cy={g - 50} r={110 + Math.sin(t * 4) * 4} fill="none" stroke="white" strokeWidth={3} strokeDasharray="10 10" opacity={focusSeward} transform={`rotate(${t * 30} ${seats[0][0]} ${g - 50})`} />
        <Rays x={seats[0][0]} y={g - 60} p={ally} t={t} r={80} />
      </svg>
      <At x={W / 2} y={160}>
        <Pill s={s(t, 40.85)}>1861 · USA</Pill>
      </At>
      <At x={lx} y={g + 150} gap={6}>
        <Label s={s(t, 41.1)} size={24} dim={1 - 0.6 * focusSeward}>
          ABRAHAM LINCOLN
        </Label>
      </At>
      {origins.map((o, i) => (
        <At key={i} x={o[0]} y={o[1] + 50}>
          <Label s={s(t, 42.9 + i * 0.1)} size={18} dim={1 - ease(t, 43.6)}>
            RIVAL
          </Label>
        </At>
      ))}
      <At x={W / 2} y={300}>
        <Label s={s(t, 43.9)} size={30} dim={1 - 0.6 * focusSeward}>
          HIS BIGGEST RIVALS → HIS CABINET
        </Label>
      </At>
      <At x={seats[0][0]} y={g - 230} gap={10}>
        <Label s={s(t, 45.5)} size={24}>
          WILLIAM SEWARD
        </Label>
        <div style={{ position: "relative", height: 50, width: 340, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: s(t, 46.0) * (1 - ally), fontSize: 22, fontWeight: 800, letterSpacing: "0.26em", textDecoration: t > 47.9 ? "line-through" : "none" }}>RIVAL</div>
          <Pill s={s(t, 48.4)} style={{ position: "absolute", fontSize: 22 }}>
            LOYAL ALLY
          </Pill>
        </div>
      </At>
    </Scene>
  );
};

const Key: React.FC = () => (
  <g fill="none" stroke="white" strokeWidth={6} strokeLinecap="round">
    <circle cx={-34} cy={0} r={20} />
    <line x1={-14} y1={0} x2={44} y2={0} />
    <line x1={30} y1={0} x2={30} y2={16} />
    <line x1={42} y1={0} x2={42} y2={12} />
  </g>
);

/* ───────────────── 7. Lesson ───────────────── */
export const L2Lesson: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 740;
  const you = 760;
  const fr = 1160;
  const reach = ease(t, 53.5, 0.45) * (1 - ease(t, 54.2, 0.35));
  const kx = you + 70 + reach * 170;
  const shake = t > 54.1 && t < 54.5 ? Math.sin(t * 80) * 8 : 0;
  const clear = ease(t, 55.0, 0.4);
  return (
    <Scene start={start} end={end} push={0.06}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - clear, transform: `scale(${1 - 0.06 * clear})`, filter: `blur(${clear * 10}px)` }}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <Ground y={g} x1={520} x2={1400} p={ease(t, 51.4, 0.6)} />
          <Person t={t} x={you} y={g - 2} scale={1.3} opacity={ease(t, 51.6)} />
          <Person t={t} x={fr} y={g - 2} scale={1.3} opacity={ease(t, 51.7)} />
          <g transform={`translate(${kx + shake} ${g - 80})`} opacity={ease(t, 52.2)} style={{ filter: "drop-shadow(0 0 10px white)" }}>
            <Key />
          </g>
          <g transform={`translate(${(you + fr) / 2 + 40} ${g - 80})`} opacity={ease(t, 54.1, 0.2)}>
            <circle r={44} fill="black" stroke="white" strokeWidth={5} />
            <line x1={-20} y1={-20} x2={20} y2={20} stroke="white" strokeWidth={6} strokeLinecap="round" />
            <line x1={20} y1={-20} x2={-20} y2={20} stroke="white" strokeWidth={6} strokeLinecap="round" />
          </g>
          <Shock x={(you + fr) / 2 + 40} y={g - 80} t={t} at={54.1} r={100} />
        </svg>
        <At x={W / 2} y={260}>
          <Words t={t} at={51.75} text="KEEP YOUR FRIENDS CLOSE" size={84} stagger={0.1} />
        </At>
        <At x={W / 2} y={g + 90}>
          <Pill s={s(t, 53.5)}>DON&apos;T HAND THEM THE KEYS</Pill>
        </At>
      </div>
      <At x={W / 2} y={H / 2} gap={0}>
        <Words t={t} at={55.25} text="NEVER WASTE" size={130} stagger={0.12} />
        <Words t={t} at={55.75} text="A GOOD ENEMY" size={130} stagger={0.12} />
      </At>
      <Sweep t={t} at={56.4} height={500} />
    </Scene>
  );
};

/* ───────────────── 8. Outro ───────────────── */
export const L2Outro: React.FC<SP & { handle: string }> = ({ start, end, handle }) => {
  const t = useT(start);
  const s = useSpring();
  const three = s(t, 58.4, 9, 0.9, 160);
  const chars = Math.round(lin(t, 60.9, 61.8, 0, handle.length));
  return (
    <Scene start={start} end={end} push={0.04}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Shock x={W / 2} y={420} t={t} at={58.5} r={280} />
      </svg>
      <At x={W / 2} y={H / 2 - 30} gap={14}>
        <Label s={s(t, 58.0)} size={30}>
          NEXT UP
        </Label>
        <div style={{ fontSize: 190, fontWeight: 900, letterSpacing: "0.06em", lineHeight: 1, textShadow: "0 0 30px rgba(255,255,255,0.7), 0 0 90px rgba(255,255,255,0.3)", transform: `scale(${three})`, opacity: Math.min(1, three * 2) }}>
          LAW 3
        </div>
        <Words t={t} at={60.75} text="FOLLOW FOR MORE" size={60} stagger={0.08} style={{ marginTop: 26 }} />
        <div style={{ ...pop(s(t, 60.85)), marginTop: 8, display: "flex", alignItems: "center", gap: 20, border: "3px solid white", borderRadius: 999, padding: "14px 36px", minWidth: 480, boxShadow: "0 0 30px rgba(255,255,255,0.3)" }}>
          <svg width={30} height={30} viewBox="0 0 24 24">
            <circle cx={10} cy={10} r={7} stroke="white" strokeWidth={2.5} fill="none" />
            <line x1={15} y1={15} x2={21} y2={21} stroke="white" strokeWidth={2.5} strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: "0.06em" }}>
            {handle.slice(0, chars)}
            <span style={{ opacity: Math.floor(t * 2) % 2 === 0 ? 1 : 0 }}>|</span>
          </div>
        </div>
      </At>
    </Scene>
  );
};
