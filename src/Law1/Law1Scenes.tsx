import React from "react";
import { interpolate } from "remotion";
import {
  At,
  Burst,
  draw,
  ease,
  Ground,
  H,
  Label,
  lin,
  Person,
  Pill,
  pop,
  Rays,
  Scene,
  SeriesOutro,
  shakeAt,
  Shock,
  Sweep,
  useSpring,
  useT,
  W,
  Words,
} from "../Law2/kit2";

type SP = { start: number; end: number };

/* 1 — Title */
export const TitleScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const one = s(t, 2.35, 9, 0.9, 160);
  return (
    <Scene start={start} end={end} push={0.05}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Shock x={W / 2} y={400} t={t} at={2.4} r={260} />
      </svg>
      <At x={W / 2} y={210}>
        <Pill s={s(t, 0.1)}>THE 48 LAWS OF POWER</Pill>
      </At>
      <At x={W / 2} y={400}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 30 }}>
          <Label s={s(t, 2.3)} size={44}>
            LAW
          </Label>
          <div style={{ fontSize: 220, fontWeight: 900, lineHeight: 1, textShadow: "0 0 30px rgba(255,255,255,0.7), 0 0 90px rgba(255,255,255,0.3)", transform: `scale(${one})`, opacity: Math.min(1, one * 2) }}>1</div>
        </div>
      </At>
      <At x={W / 2} y={700} gap={4}>
        <Words t={t} at={3.75} text="NEVER OUTSHINE" size={120} stagger={0.14} />
        <Words t={t} at={4.3} text="THE MASTER" size={120} stagger={0.14} />
      </At>
      <Sweep t={t} at={4.8} />
    </Scene>
  );
};

/* 2 — Make them shine → rise; outshine them → fall */
export const RiseFallScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 720;
  const L = 560;
  const R = 1360;
  const rise = s(t, 11.25, 11);
  const fallP = lin(t, 14.4, 14.95);
  const fall = fallP * fallP; // gravity: accelerate downward
  const dimMaster = ease(t, 12.9, 0.6);
  return (
    <Scene start={start} end={end} push={0.06} focus={[W / 2, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={W / 2} y1={330} x2={W / 2} y2={900} stroke="rgba(255,255,255,0.25)" strokeWidth={2} {...draw(ease(t, 9.4, 0.7))} />
        {/* Left: master shines, you rise */}
        <g opacity={ease(t, 9.5)}>
          <Ground y={g} x1={L - 260} x2={L + 260} p={ease(t, 9.5, 0.6)} />
          <Rays x={L - 90} y={g - 85} p={ease(t, 9.8, 0.6)} t={t} r={70} />
          <Person t={t} x={L - 90} y={g - 2} scale={1.3} hat="crown" />
          <Person t={t} x={L + 110} y={g - 2 - rise * 150} scale={1.05} />
          <g opacity={Math.min(1, rise)}>
            <line x1={L + 190} y1={g - 30} x2={L + 190} y2={g - 30 - 160 * Math.min(1, rise)} stroke="white" strokeWidth={4} />
            <path d={`M ${L + 176} ${g - 172} L ${L + 190} ${g - 192} L ${L + 204} ${g - 172}`} stroke="white" strokeWidth={4} fill="none" opacity={rise > 0.9 ? 1 : 0} />
          </g>
        </g>
        {/* Right: you outshine, you fall */}
        <g opacity={ease(t, 12.6)} transform={`translate(${shakeAt(t, 14.95, 8)} 0)`}>
          <Ground y={g} x1={R - 260} x2={R + 260} p={ease(t, 12.6, 0.6)} />
          <Person t={t} x={R - 90} y={g - 2} scale={1.3} hat="crown" dim={dimMaster > 0.5} opacity={1 - 0.3 * dimMaster} />
          <Rays x={R + 110} y={g - 60} p={ease(t, 12.9, 0.6) * (1 - fallP)} t={t} r={70} />
          <g opacity={1 - 0.75 * fallP}>
            <Person t={t} x={R + 110} y={g - 2 + fall * 170} scale={1.05} tilt={fallP * 25} />
          </g>
          <g opacity={fallP}>
            <line x1={R + 190} y1={g + 20} x2={R + 190} y2={g + 20 + 150 * fallP} stroke="white" strokeWidth={4} />
            <path d={`M ${R + 176} ${g + 152} L ${R + 190} ${g + 172} L ${R + 204} ${g + 152}`} stroke="white" strokeWidth={4} fill="none" opacity={fallP > 0.9 ? 1 : 0} />
          </g>
          <Shock x={R + 110} y={g + 150} t={t} at={14.95} r={110} />
        </g>
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 6.7)}>THEY WANT TO FEEL SUPERIOR</Pill>
      </At>
      <At x={L} y={360}>
        <Label s={s(t, 9.6)}>MAKE THEM LOOK BRILLIANT</Label>
      </At>
      <At x={L} y={g + 75}>
        <Words t={t} at={11.3} text="YOU RISE" size={56} stagger={0.08} />
      </At>
      <At x={R} y={360}>
        <Label s={s(t, 12.7)}>MAKE THEM FEEL INSECURE</Label>
      </At>
      <At x={R - 150} y={g + 75}>
        <Words t={t} at={14.45} text="YOU FALL" size={56} stagger={0.08} />
      </At>
    </Scene>
  );
};

const chateau = (cx: number, base: number) =>
  [
    `M ${cx - 380} ${base} V ${base - 120} H ${cx - 220} V ${base - 170} H ${cx - 110} V ${base - 200}`,
    `Q ${cx} ${base - 330} ${cx + 110} ${base - 200}`,
    `V ${base - 170} H ${cx + 220} V ${base - 120} H ${cx + 380} V ${base} Z`,
    `M ${cx - 20} ${base - 290} V ${base - 330} H ${cx + 20} V ${base - 290}`,
  ].join(" ");

/* 3 — Fouquet throws the party */
export const PartyScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const fWalk = ease(t, 16.6, 1.3);
  const fx = interpolate(fWalk, [0, 1], [60, 300]);
  const kWalk = ease(t, 25.3, 1.1);
  const kx = interpolate(kWalk, [0, 1], [1900, 1620]);
  return (
    <Scene start={start} end={end} push={0.07} focus={[W / 2, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={160} x2={1760} p={ease(t, 16.0, 0.9)} />
        <Person t={t} x={fx} y={g - 2} scale={1.1} walk={fWalk > 0 && fWalk < 1 ? 1 : 0} opacity={lin(t, 16.5, 16.8)} />
        <path d={chateau(W / 2, g)} stroke="white" strokeWidth={4} fill="none" strokeLinejoin="round" {...draw(ease(t, 20.4, 1.6))} style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,0.4))" }} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const on = ease(t, 21.4 + i * 0.08, 0.3);
          const flicker = 0.75 + 0.25 * Math.sin(t * 7 + i * 2);
          return <rect key={i} x={W / 2 - 330 + i * 86 + (i >= 4 ? 44 : 0)} y={g - 90} width={26} height={44} rx={4} fill="white" opacity={on * flicker} style={{ filter: "drop-shadow(0 0 10px white)" }} />;
        })}
        <Burst x={W / 2 - 300} y={380} t={t} at={21.7} />
        <Burst x={W / 2 + 320} y={330} t={t} at={22.3} />
        <Burst x={W / 2 + 40} y={250} t={t} at={22.9} />
        <Burst x={W / 2 - 160} y={300} t={t} at={23.6} />
        <Burst x={W / 2 + 220} y={420} t={t} at={24.2} />
        <Burst x={W / 2 - 420} y={280} t={t} at={25.0} />
        <Burst x={W / 2 + 430} y={260} t={t} at={26.1} />
        <Rays x={kx} y={g - 95} p={ease(t, 26.0, 0.6)} t={t} r={75} />
        <Person t={t} x={kx} y={g - 2} scale={1.3} hat="crown" walk={kWalk > 0 && kWalk < 1 ? 1 : 0} opacity={lin(t, 25.3, 25.6)} />
      </svg>
      <At x={W / 2} y={140}>
        <Pill s={s(t, 16.2)}>1661 · FRANCE</Pill>
      </At>
      <At x={300} y={g + 60} gap={6}>
        <Label s={s(t, 17.3)} size={24}>
          NICOLAS FOUQUET
        </Label>
        <Label s={s(t, 18.3)} size={18} dim={0.6}>
          FINANCE MINISTER
        </Label>
      </At>
      <At x={W / 2} y={g + 60}>
        <Label s={s(t, 21.0)} size={24}>
          THE MOST EXTRAVAGANT PARTY IN FRANCE
        </Label>
      </At>
      <At x={1620} y={g + 60} gap={6}>
        <Label s={s(t, 24.2)} size={18} dim={0.6}>
          GUEST OF HONOR
        </Label>
        <Label s={s(t, 25.7)} size={24}>
          KING LOUIS XIV
        </Label>
      </At>
    </Scene>
  );
};

/* 4 — Arrest */
export const ArrestScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 760;
  const kx = 620;
  const fx = 1300;
  const drop = s(t, 31.9, 9, 1, 200);
  const flash = t > 32.0 ? 1 - lin(t, 32.0, 32.35) : 0;
  return (
    <Scene start={start} end={end} push={0.08} focus={[fx, 620]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${shakeAt(t, 32.05, 12)} 0)`}>
          <Ground y={g} x1={320} x2={1600} p={ease(t, 27.6, 0.7)} />
          <g opacity={ease(t, 27.8)}>
            <Rays x={kx} y={g - 120} p={0.5 * ease(t, 28.2)} t={t} r={90} />
            <Person t={t} x={kx} y={g - 2} scale={1.6} hat="crown" />
            <path d={`M ${kx - 9} ${g - 97} Q ${kx} ${g - 88} ${kx + 9} ${g - 97}`} stroke="black" strokeWidth={3} fill="none" strokeLinecap="round" opacity={ease(t, 28.2)} />
          </g>
          <Person t={t} x={fx} y={g - 2} scale={1.3} opacity={ease(t, 27.9)} dim={t > 32.0} />
          <g transform={`translate(0 ${(1 - drop) * -420})`} opacity={Math.min(1, drop * 3)}>
            <rect x={fx - 110} y={g - 230} width={220} height={230} fill="none" stroke="white" strokeWidth={5} />
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1={fx - 74 + i * 37} y1={g - 230} x2={fx - 74 + i * 37} y2={g} stroke="white" strokeWidth={6} />
            ))}
          </g>
          <Shock x={fx} y={g - 40} t={t} at={32.05} r={220} />
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "white", opacity: flash * 0.3 }} />
      <At x={kx} y={g + 70}>
        <Label s={s(t, 28.3)} size={24}>
          THE KING SMILED
        </Label>
      </At>
      <At x={W / 2} y={190}>
        <Pill s={s(t, 30.5)}>3 WEEKS LATER</Pill>
      </At>
      <At x={fx} y={g + 80} gap={8}>
        <Words t={t} at={32.0} text="ARRESTED" size={60} />
        <Label s={s(t, 33.4)} size={22}>
          PRISON · FOR LIFE
        </Label>
      </At>
    </Scene>
  );
};

/* 5 — His mistake */
export const MistakeScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  return (
    <Scene start={start} end={end} push={0.09}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Shock x={W / 2} y={H / 2 + 40} t={t} at={37.25} r={420} />
      </svg>
      <At x={W / 2} y={H / 2} gap={10}>
        <Pill s={s(t, 35.95)} style={{ marginBottom: 30 }}>
          HIS MISTAKE?
        </Pill>
        <Words t={t} at={37.2} text="HE OUTSHONE" size={140} stagger={0.14} />
        <Words t={t} at={37.8} text="THE KING" size={140} stagger={0.14} />
      </At>
      <Sweep t={t} at={38.4} />
    </Scene>
  );
};

/* 6 — Galileo */
export const GalileoScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const jx = 700;
  const jy = 560;
  const named = ease(t, 44.4, 0.5);
  const reward = s(t, 46.8, 11);
  const gWalk = ease(t, 39.8, 1.2);
  const gx = interpolate(gWalk, [0, 1], [1900, 1380]);
  const planet = s(t, 41.8, 12);
  return (
    <Scene start={start} end={end} push={0.07} focus={[jx, jy]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${jx} ${jy}) scale(${planet}) translate(${-jx} ${-jy})`} opacity={Math.min(1, planet)}>
          <circle cx={jx} cy={jy} r={120} fill="none" stroke="white" strokeWidth={4} style={{ filter: "drop-shadow(0 0 16px rgba(255,255,255,0.5))" }} />
          {[-50, -18, 14, 46].map((dy, i) => (
            <path key={i} d={`M ${jx - 118 + Math.abs(dy) * 0.4} ${jy + dy} Q ${jx} ${jy + dy + 10 + Math.sin(t * 2 + i) * 4} ${jx + 118 - Math.abs(dy) * 0.4} ${jy + dy}`} stroke="rgba(255,255,255,0.45)" strokeWidth={3} fill="none" />
          ))}
          <ellipse cx={jx} cy={jy} rx={300} ry={60} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={2} strokeDasharray="6 10" />
        </g>
        {[0, 1, 2, 3].map((i) => {
          const a = (t - 41.8) * (0.9 - i * 0.15) + i * 1.6;
          const rx = 180 + i * 40;
          const x = jx + Math.cos(a) * rx;
          const y = jy + Math.sin(a) * rx * 0.2;
          const behind = Math.sin(a) < 0 && Math.abs(Math.cos(a) * rx) < 120;
          return <circle key={i} cx={x} cy={y} r={11} fill="white" opacity={(behind ? 0.15 : 1) * ease(t, 42.2 + i * 0.25)} style={{ filter: "drop-shadow(0 0 8px white)" }} />;
        })}
        <Rays x={1380} y={700 - reward * 120 - 70} p={Math.min(1, reward) * 0.8} t={t} r={70} />
        <Person t={t} x={gx} y={700 - reward * 120} scale={1.3} walk={gWalk > 0 && gWalk < 1 ? 1 : 0} opacity={lin(t, 39.8, 40.1)} />
        <g opacity={Math.min(1, reward)}>
          <line x1={1510} y1={760} x2={1510} y2={760 - 160 * Math.min(1, reward)} stroke="white" strokeWidth={4} />
          <path d="M 1496 618 L 1510 598 L 1524 618" stroke="white" strokeWidth={4} fill="none" opacity={reward > 0.9 ? 1 : 0} />
        </g>
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 39.95)}>GALILEO · 1610</Pill>
      </At>
      <At x={jx} y={jy + 200}>
        <div style={{ position: "relative", height: 50, width: 700, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "absolute" }}>
            <Label s={s(t, 42.4)} dim={1 - named}>
              MOONS OF JUPITER
            </Label>
          </div>
          <div style={{ position: "absolute" }}>
            <Label s={s(t, 44.4)}>NAMED FOR THE MEDICI</Label>
          </div>
        </div>
      </At>
      <At x={1380} y={790} gap={14}>
        <Label s={s(t, 40.4)} size={24}>
          GALILEO
        </Label>
        <Pill s={s(t, 47.0)} style={{ fontSize: 22 }}>
          A PLACE AT COURT
        </Pill>
      </At>
    </Scene>
  );
};

/* 7 — The lesson */
export const LessonScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 860;
  const up = s(t, 53.95, 12);
  const lift = up * 170;
  const beam = ease(t, 51.5, 0.6);
  const titleUp = ease(t, 51.3, 0.6);
  return (
    <Scene start={start} end={end} push={0.06} focus={[960, 700]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="l1beam" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="white" stopOpacity={0.05} />
            <stop offset="1" stopColor="white" stopOpacity={0.45 + 0.1 * Math.sin(t * 6)} />
          </linearGradient>
        </defs>
        <g transform={`translate(0 ${-lift})`} opacity={ease(t, 51.4)}>
          <Ground y={g} x1={640} x2={1280} p={ease(t, 51.4, 0.6)} />
          <path d={`M 1100 ${g - 70} L 780 ${g - 190} L 780 ${g - 10} Z`} fill="url(#l1beam)" opacity={beam} />
          <Rays x={800} y={g - 100} p={beam} t={t} r={80} />
          <Person t={t} x={800} y={g - 2} scale={1.3} hat="crown" />
          <Person t={t} x={1110} y={g - 2} />
        </g>
        <g opacity={Math.min(1, up)}>
          <line x1={1380} y1={g - 20} x2={1380} y2={g - 20 - 240 * Math.min(1, up)} stroke="white" strokeWidth={4} />
          <path d={`M 1366 ${g - 242} L 1380 ${g - 262} L 1394 ${g - 242}`} stroke="white" strokeWidth={4} fill="none" opacity={up > 0.9 ? 1 : 0} />
        </g>
      </svg>
      <At x={W / 2} y={260 - titleUp * 60}>
        <Words t={t} at={49.75} text="DON'T HIDE YOUR TALENT" size={96} stagger={0.1} />
      </At>
      <At x={W / 2} y={g + 50 - lift}>
        <Label s={s(t, 51.6)} size={26}>
          MAKE THEM SHINE
        </Label>
      </At>
      <At x={W / 2} y={g + 40}>
        <div style={pop(s(t, 54.0))}>
          <Pill s={1}>AND RISE WITH THEM</Pill>
        </div>
      </At>
    </Scene>
  );
};

/* 8 — Outro */
export const Law1Outro: React.FC<SP & { handle: string }> = ({ start, end, handle }) => (
  <SeriesOutro start={start} end={end} handle={handle} kicker="NEXT UP" title="LAW 2" titleAt={56.2} followAt={58.2} />
);
