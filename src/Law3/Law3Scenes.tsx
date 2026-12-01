import React from "react";
import { interpolate } from "remotion";
import {
  At,
  draw,
  ease,
  glow,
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
  useTr,
  useTrNode,
  fitScale,
  W,
  Words,
} from "../Law2/kit2";

type SP = { start: number; end: number };

/** Waving flag; (x, y) is the base of the pole. */
export const Flag: React.FC<{ x: number; y: number; t: number; opacity?: number; tilt?: number; h?: number }> = ({ x, y, t, opacity = 1, tilt = 0, h = 170 }) => {
  const w1 = Math.sin(t * 5) * 8;
  const w2 = Math.sin(t * 5 + 1.5) * 8;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`} opacity={opacity}>
      <line x1={0} y1={0} x2={0} y2={-h} stroke="white" strokeWidth={5} strokeLinecap="round" />
      <path d={`M 0 ${-h} Q 35 ${-h + w1} 70 ${-h + 6} Q 100 ${-h + 12 + w2} 110 ${-h + 22} L 110 ${-h + 70} Q 80 ${-h + 62 + w2} 55 ${-h + 64} Q 25 ${-h + 66 + w1} 0 ${-h + 60} Z`} fill="white" style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.5))" }} />
    </g>
  );
};

/** Speech/thought bubble with content; (x, y) = bubble center. */
export const Bubble: React.FC<{ x: number; y: number; s: number; w?: number; h?: number; tail?: "left" | "down"; children: React.ReactNode }> = ({ x, y, s, w = 150, h = 90, tail = "down", children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, s * 1.5)}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="black" stroke="white" strokeWidth={4} />
    {tail === "down" ? <path d={`M -14 ${h / 2 - 2} L 0 ${h / 2 + 22} L 14 ${h / 2 - 2}`} fill="black" stroke="white" strokeWidth={4} strokeLinejoin="round" /> : null}
    {children}
  </g>
);

export const BubbleText: React.FC<{ size?: number; children: React.ReactNode }> = ({ size: sizeIn = 34, children }) => {
  const trn = useTrNode();
  const out = trn(children);
  const size = typeof children === "string" && typeof out === "string" ? sizeIn * fitScale(children, out, 0.55) : sizeIn;
  return (
    <text x={0} y={size * 0.36} textAnchor="middle" fill="white" fontSize={size} fontWeight={900} letterSpacing="0.08em" style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,0.6))" }}>
      {out}
    </text>
  );
};

/* 1 — Title */
export const L3Title: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const three = s(t, 2.3, 9, 0.9, 160);
  const redact = ease(t, 5.2, 0.4);
  return (
    <Scene start={start} end={end} push={0.05}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Shock x={W / 2} y={400} t={t} at={2.35} r={260} />
      </svg>
      <At x={W / 2} y={210}>
        <Pill s={s(t, 0.1)}>THE 48 LAWS OF POWER</Pill>
      </At>
      <At x={W / 2} y={400}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 30 }}>
          <Label s={s(t, 2.25)} size={44}>
            LAW
          </Label>
          <div style={{ fontSize: 220, fontWeight: 900, lineHeight: 1, textShadow: "0 0 30px rgba(255,255,255,0.7), 0 0 90px rgba(255,255,255,0.3)", transform: `scale(${three})`, opacity: Math.min(1, three * 2) }}>3</div>
        </div>
      </At>
      <At x={W / 2} y={700} gap={4}>
        <Words t={t} at={3.8} text="CONCEAL YOUR" size={120} stagger={0.14} />
        <div style={{ position: "relative" }}>
          <Words t={t} at={4.3} text="INTENTIONS" size={120} />
          <div style={{ position: "absolute", left: -20, right: -20, top: 18, bottom: 10, background: "white", transformOrigin: "left center", transform: `scaleX(${redact})`, boxShadow: `0 0 ${40 * redact}px rgba(255,255,255,0.6)` }} />
        </div>
      </At>
    </Scene>
  );
};

/* 2 — If they know what you want, they block you */
export const L3Rule: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 760;
  const wallUp = s(t, 8.15, 10, 0.9, 170) * (1 - ease(t, 10.9, 0.4));
  const swap = ease(t, 9.65, 0.3);
  const walk = ease(t, 11.0, 1.3);
  const you = interpolate(walk, [0, 1], [480, 1260]);
  const sight = ease(t, 6.9, 0.6) * (1 - swap);
  const confused = ease(t, 10.0, 0.3);
  return (
    <Scene start={start} end={end} push={0.06} focus={[960, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={280} x2={1640} p={ease(t, 6.0, 0.8)} />
        <Flag x={1480} y={g} t={t} opacity={ease(t, 6.4)} />
        <Person t={t} x={you} y={g - 2} scale={1.25} walk={walk > 0 && walk < 1 ? 1 : 0} opacity={ease(t, 6.1)} />
        {/* opponent */}
        <line x1={930} y1={g - 228} x2={1070} y2={g - 228} stroke="white" strokeWidth={4} opacity={ease(t, 6.5)} />
        <g opacity={ease(t, 6.6)}>
          <Person t={t} x={1000} y={g - 230} scale={1.1} tilt={confused * Math.sin(t * 6) * 10} />
        </g>
        <line x1={985} y1={g - 300} x2={560} y2={g - 290} stroke="white" strokeWidth={3} strokeDasharray="6 10" strokeDashoffset={-t * 40} opacity={0.55 * sight} />
        {/* thought bubble follows you */}
        <g opacity={1 - walk}>
          <circle cx={you + 30} cy={g - 150} r={8} fill="white" opacity={ease(t, 6.5)} />
          <circle cx={you + 48} cy={g - 190} r={12} fill="white" opacity={ease(t, 6.6)} />
          <Bubble x={you + 60} y={g - 290} s={s(t, 6.6)} w={130} h={110}>
            <g opacity={1 - swap}>
              <circle r={36} fill="none" stroke="white" strokeWidth={4} />
              <circle r={20} fill="none" stroke="white" strokeWidth={4} />
              <circle r={6} fill="white" />
            </g>
            <g opacity={swap}>
              <BubbleText size={64}>?</BubbleText>
            </g>
          </Bubble>
        </g>
        {/* wall */}
        <g transform={`translate(1180 ${g}) scale(1 ${Math.max(0, wallUp)})`}>
          <rect x={-22} y={-230} width={44} height={230} fill="white" style={{ filter: "drop-shadow(0 0 14px rgba(255,255,255,0.6))" }} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-22} y1={-55 - i * 55} x2={22} y2={-55 - i * 55} stroke="black" strokeWidth={4} />
          ))}
        </g>
        <Shock x={1180} y={g - 110} t={t} at={8.2} r={150} />
        {[0, 1, 2].map((i) => (
          <text key={i} x={1000 + (i - 1) * 46} y={g - 330 - Math.sin(t * 4 + i) * 8} textAnchor="middle" fill="white" fontSize={40} fontWeight={900} opacity={confused * ease(t, 10.0 + i * 0.12)}>
            ?
          </text>
        ))}
      </svg>
      <At x={1000} y={g - 195}>
        <Label s={s(t, 6.8)} size={20} dim={0.7}>
          THEM
        </Label>
      </At>
      <At x={W / 2} y={170}>
        <div style={{ position: "relative", height: 70, width: 900, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 1 - swap }}>
            <Pill s={s(t, 8.15)}>THEY CAN BLOCK YOU</Pill>
          </div>
          <div style={{ position: "absolute" }}>
            <Pill s={s(t, 9.7)}>KEEP THEM GUESSING</Pill>
          </div>
        </div>
      </At>
      <At x={1480} y={g + 55}>
        <Label s={s(t, 6.5)} size={22}>
          YOUR GOAL
        </Label>
      </At>
    </Scene>
  );
};

const AUDIENCE = [360, 560, 760, 1160, 1360, 1560];

/** Parliament: podium with Bismarck and an audience row. */
const Parliament: React.FC<{ t: number; bx: number; walking: boolean; jolt?: number }> = ({ t, bx, walking, jolt = 0 }) => (
  <>
    <path d="M 880 760 L 900 640 H 1020 L 1040 760 Z" fill="none" stroke="white" strokeWidth={4} />
    <Person t={t} x={bx} y={640 - 2} scale={1.3} hat="helmet" walk={walking ? 1 : 0} />
    <Ground y={760} x1={200} x2={1720} />
    {AUDIENCE.map((x, i) => (
      <Person key={i} t={t + i} x={x} y={960 - Math.abs(Math.sin((t - 27.0) * 10 + i)) * 20 * jolt} scale={0.9} dim />
    ))}
  </>
);

/* 3 — Bismarck the hawk */
export const L3Hawk: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const walk = ease(t, 14.0, 1.1);
  const bx = interpolate(walk, [0, 1], [700, 960]);
  return (
    <Scene start={start} end={end} push={0.06} focus={[960, 620]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={ease(t, 13.0)}>
          <Parliament t={t} bx={bx} walking={walk > 0 && walk < 1} />
        </g>
        {AUDIENCE.map((x, i) => (
          <Bubble key={i} x={x + 30} y={800} s={s(t, 18.3 + i * 0.12)} w={130} h={64}>
            <BubbleText size={30}>WAR?</BubbleText>
          </Bubble>
        ))}
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 13.4)}>PRUSSIA · 1850</Pill>
      </At>
      <At x={1380} y={560} gap={8}>
        <Label s={s(t, 14.8)} size={26}>
          OTTO VON BISMARCK
        </Label>
        <Label s={s(t, 16.0)} size={20} dim={0.7}>
          PRUSSIA&apos;S BIGGEST HAWK
        </Label>
      </At>
      <At x={W / 2} y={300}>
        <Label s={s(t, 18.4)} size={30}>
          EVERYONE EXPECTED WAR
        </Label>
      </At>
    </Scene>
  );
};

/* 4 — The twist: he argues for peace */
export const L3Twist: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const peace = s(t, 22.6, 9, 0.9, 170);
  return (
    <Scene start={start} end={end} push={0.08} focus={[960, 500]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Parliament t={t} bx={960} walking={false} jolt={ease(t, 27.0, 0.2) * (1 - ease(t, 27.8, 0.3))} />
        <Rays x={960} y={380} p={ease(t, 22.7, 0.5)} t={t} r={150} />
        <Bubble x={960} y={380} s={peace} w={360} h={130}>
          <BubbleText size={70}>PEACE.</BubbleText>
        </Bubble>
        <Shock x={960} y={380} t={t} at={22.65} r={320} />
        {AUDIENCE.map((x, i) => (
          <Bubble key={i} x={x + 30} y={800} s={s(t, 25.4 + i * 0.1)} w={100} h={64}>
            <BubbleText size={34}>?!</BubbleText>
          </Bubble>
        ))}
      </svg>
      <At x={1380} y={600}>
        <Label s={s(t, 25.4)} size={24}>
          HE DEFENDED AUSTRIA
        </Label>
      </At>
      <At x={W / 2} y={160}>
        <Words t={t} at={27.0} text="NOBODY SAW IT COMING" size={80} stagger={0.1} />
      </At>
    </Scene>
  );
};

/* 5 — The rise */
export const L3Rise: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const kx = 380;
  const treads: { x: number; y: number; year: string; role: string }[] = [
    { x: 910, y: 670, year: "1851", role: "ENVOY" },
    { x: 1210, y: 540, year: "1859", role: "AMBASSADOR" },
    { x: 1510, y: 410, year: "1862", role: "PRIME MINISTER" },
  ];
  const climb = lin(t, 31.9, 34.6, 0, 3);
  const i = Math.floor(climb);
  const f = climb - i;
  const pts = [{ x: 620, y: g }, ...treads];
  const a = pts[Math.min(i, 3)];
  const b = pts[Math.min(i + 1, 3)];
  const bx = a.x + (b.x - a.x) * f;
  const by = a.y + (b.y - a.y) * f - Math.sin(f * Math.PI) * 50;
  // Letter of appointment flying from king to Bismarck.
  const fly = ease(t, 29.3, 0.9);
  const lx = interpolate(fly, [0, 1], [kx + 40, 600]);
  const ly = interpolate(fly, [0, 1], [g - 110, g - 110]) - Math.sin(fly * Math.PI) * 140;
  return (
    <Scene start={start} end={end} push={0.08} focus={[1400, 450]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <path d={`M 200 ${g} H 760 V 670 H 1060 V 540 H 1360 V 410 H 1660`} stroke="white" strokeWidth={4} fill="none" {...draw(ease(t, 28.7, 1.2))} />
        <Person t={t} x={kx} y={g - 2} scale={1.35} hat="crown" opacity={ease(t, 28.8)} />
        <Person t={t} x={bx} y={by - 2} scale={1.2} hat="helmet" opacity={ease(t, 28.9)} />
        {t > 29.3 && fly < 1 ? (
          <g transform={`translate(${lx} ${ly}) rotate(${fly * 360})`} style={{ filter: "drop-shadow(0 0 10px white)" }}>
            <rect x={-28} y={-19} width={56} height={38} rx={4} fill="white" />
            <path d="M -28 -19 L 0 4 L 28 -19" stroke="black" strokeWidth={3} fill="none" />
          </g>
        ) : null}
        <Rays x={1510} y={325} p={ease(t, 34.7, 0.5)} t={t} r={70} />
        <Shock x={1510} y={330} t={t} at={34.7} r={180} />
      </svg>
      <At x={kx} y={g + 55}>
        <Label s={s(t, 29.0)} size={22}>
          THE KING
        </Label>
      </At>
      <At x={620} y={g - 260}>
        <Pill s={s(t, 30.1)} style={{ fontSize: 22 }}>
          DIPLOMATIC POST
        </Pill>
      </At>
      {treads.map((tr, k) => (
        <At key={tr.year} x={tr.x} y={tr.y + 52} gap={4}>
          <Label s={s(t, 32.3 + k * 0.85)} size={24}>
            {tr.year}
          </Label>
          <Label s={s(t, 32.4 + k * 0.85)} size={16} dim={0.7}>
            {tr.role}
          </Label>
        </At>
      ))}
      <At x={1510} y={150}>
        <Label s={s(t, 34.8)} size={28}>
          THE VERY TOP
        </Label>
      </At>
    </Scene>
  );
};

/* 6 — 1866: war, and victory */
export const L3War: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const charge = ease(t, 38.1, 1.1);
  const hit = 39.2;
  const topple = ease(t, hit, 0.5);
  const shake = shakeAt(t, hit, 14, 0.5);
  const flash = t > hit ? 1 - lin(t, hit, hit + 0.3) : 0;
  const prussia = [500, 620, 740];
  const austria = [1180, 1300, 1420];
  return (
    <Scene start={start} end={end} push={0.07} focus={[960, 650]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${shake} 0)`}>
          <Ground y={g} x1={240} x2={1680} p={ease(t, 35.5, 0.8)} />
          <g opacity={ease(t, 36.2)}>
            <Flag x={380 + charge * 260} y={g} t={t} />
            {prussia.map((x, i) => (
              <Person key={i} t={t + i} x={x + charge * 260} y={g - 2} hat="helmet" walk={charge > 0 && charge < 1 ? 1.2 : 0} />
            ))}
          </g>
          <g opacity={ease(t, 36.5) * (1 - 0.6 * topple)}>
            <Flag x={1540} y={g} t={t} tilt={topple * 80} />
            {austria.map((x, i) => (
              <Person key={i} t={t + i} x={x + topple * 30} y={g - 2} tilt={topple * (70 + i * 10)} />
            ))}
          </g>
          <Shock x={1100} y={g - 60} t={t} at={hit} r={320} />
          <Rays x={380 + 260 + 55} y={g - 140} p={ease(t, 40.6, 0.5)} t={t} r={90} />
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "white", opacity: flash * 0.3 }} />
      <At x={W / 2} y={260}>
        <div style={{ ...pop(s(t, 35.8, 9)), fontSize: 200, fontWeight: 900, letterSpacing: "0.08em", lineHeight: 1, textShadow: glow }}>1866</div>
      </At>
      <At x={620} y={g + 60}>
        <Label s={s(t, 36.4)} size={24}>
          PRUSSIA
        </Label>
      </At>
      <At x={1300} y={g + 60}>
        <Label s={s(t, 36.7)} size={24} dim={1 - 0.6 * topple}>
          AUSTRIA
        </Label>
      </At>
      <At x={W / 2} y={440}>
        <Words t={t} at={40.6} text="AND WON." size={90} />
      </At>
    </Scene>
  );
};

const Eye: React.FC<{ x: number; y: number; look: number; blink: number }> = ({ x, y, look, blink }) => (
  <g transform={`translate(${x} ${y}) scale(1 ${1 - 0.9 * blink})`}>
    <path d="M -70 0 Q 0 -60 70 0 Q 0 60 -70 0 Z" fill="black" stroke="white" strokeWidth={5} />
    <circle cx={look * 34} cy={8 * Math.abs(look)} r={20} fill="white" />
  </g>
);

/* 7 — Lesson: use a decoy */
export const L3Lesson: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const tr = useTr();
  const s = useSpring();
  const g = 860;
  const look = -ease(t, 45.6, 0.5);
  const blink = t > 46.9 && t < 47.1 ? Math.sin(((t - 46.9) / 0.2) * Math.PI) : 0;
  const sneak = ease(t, 47.15, 1.5);
  const you = interpolate(sneak, [0, 1], [980, 1440]);
  const decoyS = s(t, 44.25, 9);
  const beam = ease(t, 45.7, 0.5);
  return (
    <Scene start={start} end={end} push={0.06} focus={[960, 640]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="l3beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity={0.35} />
            <stop offset="1" stopColor="white" stopOpacity={0.03} />
          </linearGradient>
        </defs>
        <Ground y={g} x1={300} x2={1640} p={ease(t, 42.2, 0.8)} />
        <g opacity={ease(t, 42.6)}>
          <Eye x={880} y={420} look={look} blink={blink} />
          <Eye x={1040} y={420} look={look} blink={blink} />
        </g>
        <path d={`M 860 450 L 360 ${g} L 640 ${g} Z`} fill="url(#l3beam)" opacity={beam} />
        <g transform={`translate(500 ${g}) scale(${decoyS})`} opacity={Math.min(1, decoyS * 1.5)}>
          <rect x={-90} y={-150} width={180} height={150} rx={10} fill="none" stroke="white" strokeWidth={5} />
          <text x={0} y={-62} textAnchor="middle" fill="white" fontSize={34 * fitScale("DECOY", tr("DECOY"), 0.55)} fontWeight={900} letterSpacing="0.1em">
            {tr("DECOY")}
          </text>
        </g>
        <Person t={t} x={you} y={g - 2} scale={1.2} walk={sneak > 0 && sneak < 1 ? 0.6 : 0} opacity={ease(t, 42.8)} />
        <Flag x={1520} y={g} t={t} opacity={ease(t, 43.0)} />
        <Rays x={1575} y={g - 140} p={ease(t, 48.6, 0.4)} t={t} r={70} />
      </svg>
      <At x={W / 2} y={190}>
        <Words t={t} at={42.15} text="DON'T ANNOUNCE YOUR NEXT MOVE" size={72} stagger={0.09} />
      </At>
      <At x={960} y={530}>
        <Label s={s(t, 42.9)} size={20} dim={0.7}>
          THEM
        </Label>
      </At>
      <At x={500} y={g + 55}>
        <Label s={s(t, 45.7)} size={22}>
          THEY LOOK HERE
        </Label>
      </At>
      <At x={1500} y={g + 55}>
        <Label s={s(t, 47.2)} size={22}>
          YOUR REAL GOAL
        </Label>
      </At>
      <Sweep t={t} at={48.4} />
    </Scene>
  );
};

/* 8 — Outro */
export const L3Outro: React.FC<SP & { handle: string }> = ({ start, end, handle }) => (
  <SeriesOutro start={start} end={end} handle={handle} kicker="NEXT UP" title="LAW 4" titleAt={50.0} followAt={52.1} />
);
