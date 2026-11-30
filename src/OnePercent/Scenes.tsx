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
  W,
  Words,
} from "../Law2/kit2";
import { CrossOut } from "./kit";

type SP = { start: number; end: number };

const stairsPath = (x0: number, y0: number, steps: number, w: number, h: number) => {
  let d = `M ${x0} ${y0}`;
  for (let i = 0; i < steps; i++) d += ` h ${w} v ${-h}`;
  return d + ` h ${w}`;
};

/** Position on a staircase for a continuous step value (hops between treads). */
const onStairs = (c: number, x0: number, y0: number, w: number, h: number) => {
  const i = Math.floor(c);
  const f = c - i;
  return {
    x: x0 + w * 0.5 + c * w,
    y: y0 - i * h - (f > 0.5 ? h : 0) - Math.sin(f * Math.PI) * 26,
  };
};

/* 1 — Two choices: stay flat, or climb */
export const ChoiceScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 720;
  const sx = 960;
  const steps = 6;
  const sw = 95;
  const sh = 62;
  const topX = sx + (steps + 1) * sw;
  const topY = g - steps * sh;
  const walk = ease(t, 0.3, 1.2);
  const ghost = onStairs(lin(t, 5.5, 6.6, 0, steps), sx, g, sw, sh);
  return (
    <Scene start={start} end={end} push={0.07} focus={[1200, 500]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={360} x2={sx} p={ease(t, 0.1, 0.9)} />
        <Person t={t} x={interpolate(walk, [0, 1], [300, 500])} y={g - 2} walk={walk > 0 && walk < 1 ? 1 : 0} opacity={lin(t, 0.3, 0.6)} />
        <path d={stairsPath(sx, g, steps, sw, sh)} stroke="white" strokeWidth={4} fill="none" {...draw(ease(t, 4.9, 1.0))} style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,0.4))" }} />
        <g opacity={lin(t, 5.4, 5.6) * (1 - lin(t, 6.7, 7.0))}>
          <Person t={t} x={ghost.x} y={ghost.y - 2} scale={0.85} dim />
        </g>
        <Rays x={topX} y={topY} p={ease(t, 6.6, 0.5)} t={t} r={34} />
        <circle cx={topX} cy={topY} r={14 * s(t, 6.6, 9)} fill="white" style={{ filter: "drop-shadow(0 0 14px white)" }} />
        <Shock x={topX} y={topY} t={t} at={6.6} r={120} />
      </svg>
      <At x={500} y={g + 60}>
        <Label s={s(t, 2.9)}>STAY HERE</Label>
      </At>
      <At x={topX - 280} y={topY - 50}>
        <Label s={s(t, 5.4)}>OR GET 1% BETTER</Label>
      </At>
      <At x={W / 2} y={190}>
        <Pill s={s(t, 0.3)}>TWO CHOICES. EVERY DAY.</Pill>
      </At>
    </Scene>
  );
};

/* 2 — "One percent?" */
export const SmallScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  return (
    <Scene start={start} end={end} push={0.08}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Shock x={W / 2} y={H / 2 - 60} t={t} at={7.8} r={420} />
      </svg>
      <At x={W / 2} y={H / 2 - 30} gap={30}>
        <Words t={t} at={7.75} text="ONE PERCENT?" size={165} stagger={0.15} />
        <Pill s={s(t, 9.0)}>SOUNDS SMALL, RIGHT?</Pill>
      </At>
    </Scene>
  );
};

/* 3 — The compounding math */
export const MathScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const x0 = 380;
  const x1 = 1500;
  const base = 840;
  const yOf = (v: number) => base - Math.sqrt(v) * 100;
  const curve = (rate: number, p: number) => {
    const days = Math.max(1, Math.round(365 * p));
    let d = `M ${x0} ${yOf(1)}`;
    for (let i = 1; i <= days; i++) d += ` L ${x0 + (i / 365) * (x1 - x0)} ${yOf(Math.pow(rate, i))}`;
    return { d, x: x0 + (days / 365) * (x1 - x0), y: yOf(Math.pow(rate, days)), v: Math.pow(rate, days) };
  };
  const upP = lin(t, 10.9, 15.5);
  const up = curve(1.01, upP * upP);
  const down = curve(0.99, ease(t, 16.6, 2.6));
  const showDown = t > 16.5;
  return (
    <Scene start={start} end={end} push={0.08} focus={[1300, 400]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={ease(t, 10.6)}>
          {[1, 2, 3, 4, 5, 6].map((k) => (
            <line key={k} x1={x0} y1={base - k * 100} x2={x1} y2={base - k * 100} stroke="rgba(255,255,255,0.06)" strokeWidth={2} />
          ))}
          <line x1={x0} y1={base} x2={x1 + 40} y2={base} stroke="rgba(255,255,255,0.5)" strokeWidth={3} {...draw(ease(t, 10.5, 0.8))} />
          <line x1={x0} y1={base} x2={x0} y2={220} stroke="rgba(255,255,255,0.5)" strokeWidth={3} {...draw(ease(t, 10.5, 0.8))} />
          <line x1={x0} y1={yOf(1)} x2={x1} y2={yOf(1)} stroke="rgba(255,255,255,0.25)" strokeWidth={2} strokeDasharray="8 10" />
        </g>
        <path d={up.d} stroke="white" strokeWidth={6} fill="none" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.7))" }} />
        <circle cx={up.x} cy={up.y} r={10 + 6 * Math.abs(Math.sin(t * 6))} fill="white" opacity={ease(t, 10.9)} style={{ filter: "drop-shadow(0 0 14px white)" }} />
        <Shock x={up.x} y={up.y} t={t} at={15.5} r={110} />
        {showDown ? (
          <>
            <path d={down.d} stroke="rgba(255,255,255,0.55)" strokeWidth={5} fill="none" strokeDasharray="14 10" />
            <circle cx={down.x} cy={down.y} r={9} fill="rgba(255,255,255,0.6)" />
          </>
        ) : null}
        <g opacity={ease(t, 10.6)}>
          <Person t={t} x={x0 - 60} y={yOf(1) + 34} scale={0.7} />
        </g>
      </svg>
      <At x={W / 2} y={140}>
        <Pill s={s(t, 10.8)}>EVERY DAY · FOR ONE YEAR</Pill>
      </At>
      <div style={{ position: "absolute", left: up.x + 30, top: up.y - 20, transform: "translateY(-50%)" }}>
        <div style={{ ...pop(s(t, 13.9)), fontSize: 88, fontWeight: 900, letterSpacing: "0.06em", textShadow: glow }}>{up.v.toFixed(1)}×</div>
        <Label s={s(t, 14.1)} size={24}>
          1% BETTER
        </Label>
      </div>
      {showDown ? (
        <div style={{ position: "absolute", left: down.x + 30, top: down.y - 70, transform: "translateY(-50%)" }}>
          <div style={{ ...pop(s(t, 17.9)), fontSize: 64, fontWeight: 900, letterSpacing: "0.06em", opacity: 0.85 * Math.min(1, s(t, 17.9) * 1.4) }}>{down.v.toFixed(2)}×</div>
          <Label s={s(t, 18.1)} size={22} dim={0.85}>
            1% WORSE
          </Label>
        </div>
      ) : null}
      <At x={(x0 + x1) / 2} y={base + 50}>
        <Label s={s(t, 11.0)} size={22} dim={0.6}>
          365 DAYS
        </Label>
      </At>
    </Scene>
  );
};

/* 4 — Where your time goes */
export const TimeScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const base = 760;
  const bars = [
    { label: "SCROLLING", at: 22.7, h: 170, x: 820 },
    { label: "EXCUSES", at: 23.75, h: 250, x: 1080 },
    { label: "WAITING", at: 25.0, h: 340, x: 1340 },
  ];
  return (
    <Scene start={start} end={end} push={0.07} focus={[1080, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={base} x1={360} x2={1560} p={ease(t, 19.9, 0.8)} />
        <Person t={t} x={520} y={base - 2} opacity={ease(t, 20.1)} />
        {bars.map((b) => {
          const p = s(t, b.at, 10, 0.9, 150);
          return <rect key={b.label} x={b.x - 60} y={base - b.h * p} width={120} height={Math.max(0, b.h * p)} rx={8} fill="white" style={{ filter: "drop-shadow(0 0 16px rgba(255,255,255,0.45))" }} />;
        })}
      </svg>
      {bars.map((b) => (
        <At key={b.label} x={b.x} y={base - b.h - 44}>
          <Label s={s(t, b.at + 0.2)} size={24}>
            {b.label}
          </Label>
        </At>
      ))}
      <At x={W / 2} y={190}>
        <Pill s={s(t, 20.2)}>WHERE DOES YOUR TIME GO?</Pill>
      </At>
      <At x={1080} y={base + 60}>
        <Label s={s(t, 25.4)} size={22} dim={0.6}>
          …FOR THE PERFECT MOMENT
        </Label>
      </At>
    </Scene>
  );
};

const DayCard: React.FC<{ t: number; s: number; crossAt: number; label: string }> = ({ t, s, crossAt, label }) => {
  const crossed = ease(t, crossAt, 0.4);
  return (
    <div
      style={{
        ...pop(s, 40),
        position: "relative",
        width: 360,
        height: 220,
        border: "3px solid white",
        borderRadius: 18,
        boxShadow: "0 0 24px rgba(255,255,255,0.25)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginLeft: shakeAt(t, crossAt + 0.15, 10, 0.35),
      }}
    >
      <div style={{ width: "100%", borderBottom: "3px solid white", padding: "12px 0", textAlign: "center", fontSize: 18, fontWeight: 800, letterSpacing: "0.3em" }}>I&apos;LL START</div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", fontSize: 40, fontWeight: 900, letterSpacing: "0.1em", opacity: 1 - 0.65 * crossed, textShadow: glow }}>{label}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, bottom: 0 }}>
        <CrossOut p={crossed} size={150} />
      </div>
    </div>
  );
};

/* 5 — It's not Monday... */
export const NotScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  return (
    <Scene start={start} end={end} push={0.06}>
      <At x={W / 2} y={260}>
        <Pill s={s(t, 27.55)}>HERE&apos;S THE TRUTH</Pill>
      </At>
      <At x={W / 2} y={H / 2 + 60}>
        <div style={{ display: "flex", gap: 60 }}>
          <DayCard t={t} s={s(t, 28.85)} crossAt={29.35} label="MONDAY" />
          <DayCard t={t} s={s(t, 30.05)} crossAt={30.6} label="NEXT MONTH" />
          <DayCard t={t} s={s(t, 31.4)} crossAt={32.1} label="NEW YEAR" />
        </div>
      </At>
    </Scene>
  );
};

/* 6 — It's today */
export const TodayScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const big = s(t, 33.25, 8, 0.9, 170);
  const flash = t > 33.3 ? 1 - lin(t, 33.3, 33.6) : 0;
  return (
    <Scene start={start} end={end} push={0.05}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Shock x={W / 2} y={H / 2} t={t} at={33.3} r={520} />
      </svg>
      <At x={W / 2} y={H / 2 - 20} gap={4}>
        <Label s={s(t, 33.1)} size={30}>
          IT&apos;S
        </Label>
        <div style={{ fontSize: 260, fontWeight: 900, letterSpacing: "0.08em", lineHeight: 1.05, textShadow: "0 0 30px rgba(255,255,255,0.75), 0 0 100px rgba(255,255,255,0.35)", transform: `scale(${big})`, opacity: Math.min(1, big * 2) }}>TODAY.</div>
      </At>
      <div style={{ position: "absolute", inset: 0, background: "white", opacity: flash * 0.25 }} />
    </Scene>
  );
};

/* 7 — Never miss two */
export const StreakScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const cols = 10;
  const size = 78;
  const gap = 20;
  const missed = new Set([7, 18]);
  const neverTwo = [24, 25];
  const neverP = ease(t, 37.6, 0.5);
  return (
    <Scene start={start} end={end} push={0.06}>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 34.75)}>YOU WILL MISS DAYS</Pill>
      </At>
      <At x={W / 2} y={H / 2 - 10}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap }}>
          {Array.from({ length: 30 }).map((_, i) => {
            const row = Math.floor(i / cols);
            const col = i % cols;
            const p = s(t, 34.85 + (row + col) * 0.05, 11);
            const isMiss = missed.has(i);
            const isNever = neverTwo.includes(i) && t > 37.5;
            const filled = !isMiss && !isNever;
            return (
              <div
                key={i}
                style={{
                  width: size,
                  height: size,
                  borderRadius: 14,
                  border: "3px solid white",
                  opacity: Math.min(1, p * 1.5),
                  transform: `scale(${p}) translateX(${isNever ? shakeAt(t, 37.6, 6, 0.4) : 0}px)`,
                  background: filled ? "white" : "transparent",
                  boxShadow: filled ? "0 0 18px rgba(255,255,255,0.5)" : isNever ? `0 0 ${30 * neverP}px rgba(255,255,255,0.8)` : "none",
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {filled ? (
                  <svg width={36} height={36} viewBox="0 0 24 24">
                    <path d="M4 12.5 L10 18 L20 6" stroke="black" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : null}
                {isMiss ? <CrossOut p={ease(t, 35.4 + (i === 18 ? 0.25 : 0), 0.4)} size={58} /> : null}
                {isNever ? <CrossOut p={neverP} size={58} /> : null}
              </div>
            );
          })}
        </div>
      </At>
      <At x={W / 2} y={830}>
        <div style={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", width: 1400 }}>
          <div style={{ position: "absolute", display: "flex", alignItems: "center", gap: 16, ...pop(s(t, 36.35)), opacity: Math.min(1, s(t, 36.35) * 1.4) * (1 - ease(t, 37.3, 0.25)) }}>
            <svg width={42} height={42} viewBox="0 0 24 24">
              <circle cx={12} cy={12} r={10} stroke="white" strokeWidth={2} fill="none" />
              <path d="M7 12.5 L10.5 16 L17 8.5" stroke="white" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            </svg>
            <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: "0.26em", textShadow: glow }}>THAT&apos;S OKAY</div>
          </div>
          <div style={{ position: "absolute" }}>
            <Words t={t} at={37.5} text="NEVER MISS TWO" size={110} stagger={0.12} />
          </div>
        </div>
      </At>
    </Scene>
  );
};

/* 8 — Motivation vs discipline */
export const DisciplineScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const swap = ease(t, 41.75, 0.6);
  // Motivation flickers out like a dying light once discipline arrives.
  const flicker = t > 41.6 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 23) * Math.sin(t * 7)) : 1;
  const motivationLine = "M 0 40 L 60 38 L 90 2 L 120 44 L 160 30 L 200 70 L 260 74 L 320 76";
  return (
    <Scene start={start} end={end} push={0.05}>
      <At x={W / 2} y={H / 2 - 170 - swap * 50} gap={12}>
        <div style={{ opacity: (1 - 0.72 * swap) * flicker, transform: `scale(${1 - 0.3 * swap})` }}>
          <Words t={t} at={39.6} text="MOTIVATION" size={150} />
        </div>
        <svg width={320} height={80} style={{ opacity: 1 - 0.7 * swap }}>
          <path d={motivationLine} stroke="white" strokeWidth={4} fill="none" strokeLinejoin="round" {...draw(ease(t, 40.1, 1.3))} />
        </svg>
        <Label s={s(t, 40.2)} dim={1 - 0.7 * swap}>
          GETS YOU STARTED
        </Label>
      </At>
      <At x={W / 2} y={H / 2 + 190} gap={12}>
        <Words t={t} at={41.85} text="DISCIPLINE" size={170} />
        <svg width={320} height={80}>
          <path d="M 0 76 L 320 6" stroke="white" strokeWidth={4} fill="none" {...draw(ease(t, 42.4, 1.2))} style={{ filter: "drop-shadow(0 0 8px white)" }} />
        </svg>
        <Pill s={s(t, 42.8)}>KEEPS YOU GOING</Pill>
      </At>
      <Sweep t={t} at={42.6} />
    </Scene>
  );
};

/* 9 — The climb */
export const ClimbScene: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const steps = 8;
  const sw = 120;
  const sh = 64;
  const x0 = 380;
  const y0 = 860;
  const climb = lin(t, 44.5, 47.2, 0, steps);
  const pos = onStairs(climb, x0, y0, sw, sh);
  const topX = x0 + steps * sw + sw * 0.5;
  const topY = y0 - steps * sh;
  const star = s(t, 47.5, 9, 0.9, 160);
  return (
    <Scene start={start} end={end} push={0.1} focus={[topX, topY]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <path d={stairsPath(x0, y0, steps, sw, sh)} stroke="white" strokeWidth={4} fill="none" {...draw(ease(t, 44.0, 0.8))} />
        {Array.from({ length: steps }).map((_, i) => {
          const p = s(t, 44.5 + (i + 0.6) * (2.7 / steps), 10);
          const cx = x0 + sw * 0.5 + i * sw;
          const cy = y0 - i * sh - 26;
          return <path key={i} transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} d={`M ${cx - 12} ${cy} l 8 8 l 16 -18`} stroke="white" strokeWidth={4} fill="none" strokeLinecap="round" opacity={Math.min(1, p) * 0.85} />;
        })}
        <Person t={t} x={Math.min(pos.x, topX)} y={pos.y - 2} opacity={ease(t, 44.2)} walk={climb > 0 && climb < steps ? 0.3 : 0} />
        <Rays x={topX + 230} y={topY - 40} p={Math.min(1, star)} t={t} r={70} />
        <g transform={`translate(${topX + 230} ${topY - 40}) scale(${star}) rotate(${(1 - Math.min(1, star)) * 90})`} opacity={Math.min(1, star * 2)}>
          <path d="M0 -48 L13 -15 L48 -15 L20 6 L30 40 L0 20 L-30 40 L-20 6 L-48 -15 L-13 -15 Z" fill="white" style={{ filter: "drop-shadow(0 0 18px white)" }} />
        </g>
        <Shock x={topX + 230} y={topY - 40} t={t} at={47.55} r={200} />
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 44.4)}>STACK THE SMALL WINS</Pill>
      </At>
      <At x={topX + 230} y={topY + 115} gap={8}>
        <Label s={s(t, 47.6)} size={24}>
          LOOK HOW FAR
        </Label>
        <Label s={s(t, 47.8)} size={24}>
          YOU&apos;VE CLIMBED
        </Label>
      </At>
    </Scene>
  );
};

/* 10 — Outro */
export const OutroScene: React.FC<SP & { handle: string }> = ({ start, end, handle }) => (
  <SeriesOutro start={start} end={end} handle={handle} titleAt={49.6} followAt={49.6} />
);
