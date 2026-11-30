import React from "react";
import { interpolate } from "remotion";
import { At, Big, Caption, CrossOut, enter, exitOpacity, Figure, glow, H, Pill, ramp, Stage, useT, W } from "./kit";

type SceneProps = { start: number; end: number };

const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

const stairsPath = (x0: number, y0: number, steps: number, w: number, h: number) => {
  let d = `M ${x0} ${y0}`;
  for (let i = 0; i < steps; i++) d += ` h ${w} v ${-h}`;
  return d + ` h ${w}`;
};

/* 1 — Two choices: stay flat, or climb */
export const ChoiceScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const groundY = 720;
  const sx = 960;
  const steps = 6;
  const sw = 95;
  const sh = 62;
  const topX = sx + (steps + 1) * sw;
  const topY = groundY - steps * sh;
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={360} y1={groundY} x2={sx} y2={groundY} stroke="white" strokeWidth={4} {...draw(ramp(t, 0.1, 0.9))} />
        <g opacity={ramp(t, 0.4)}>
          <Figure x={500} y={groundY - 2} />
        </g>
        <path d={stairsPath(sx, groundY, steps, sw, sh)} stroke="white" strokeWidth={4} fill="none" {...draw(ramp(t, 4.9, 1.2))} />
        <g transform={`translate(${topX} ${topY})`} opacity={ramp(t, 6.1)}>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const r1 = 22 + 6 * ramp(t, 6.1);
            const r2 = 34 + 14 * ramp(t, 6.1);
            return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke="white" strokeWidth={3} strokeLinecap="round" />;
          })}
          <circle r={14} fill="white" style={{ filter: "drop-shadow(0 0 12px white)" }} />
        </g>
      </svg>
      <At x={500} y={groundY + 60}>
        <Caption style={enter(t, 2.9)}>STAY HERE</Caption>
      </At>
      <At x={topX - 280} y={topY - 50}>
        <Caption style={enter(t, 5.4)}>OR GET 1% BETTER</Caption>
      </At>
      <At x={W / 2} y={190}>
        <Pill style={enter(t, 0.3)}>TWO CHOICES. EVERY DAY.</Pill>
      </At>
    </Stage>
  );
};

/* 2 — "One percent?" */
export const SmallScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <At x={W / 2} y={H / 2 - 30}>
        <Big size={165} style={enter(t, 7.75)}>
          ONE PERCENT?
        </Big>
        <Pill style={{ ...enter(t, 9.0), marginTop: 30 }}>SOUNDS SMALL, RIGHT?</Pill>
      </At>
    </Stage>
  );
};

/* 3 — The compounding math */
export const MathScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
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
  const up = curve(1.01, ramp(t, 10.9, 4.6));
  const down = curve(0.99, ramp(t, 16.6, 2.6));
  const showDown = t > 16.5;
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={ramp(t, 10.6)}>
          <line x1={x0} y1={base} x2={x1 + 40} y2={base} stroke="rgba(255,255,255,0.5)" strokeWidth={3} />
          <line x1={x0} y1={base} x2={x0} y2={220} stroke="rgba(255,255,255,0.5)" strokeWidth={3} />
          <line x1={x0} y1={yOf(1)} x2={x1} y2={yOf(1)} stroke="rgba(255,255,255,0.25)" strokeWidth={2} strokeDasharray="8 10" />
        </g>
        <path d={up.d} stroke="white" strokeWidth={6} fill="none" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.7))" }} />
        <circle cx={up.x} cy={up.y} r={10} fill="white" opacity={ramp(t, 10.9)} />
        {showDown ? (
          <>
            <path d={down.d} stroke="rgba(255,255,255,0.55)" strokeWidth={5} fill="none" strokeDasharray="14 10" />
            <circle cx={down.x} cy={down.y} r={9} fill="rgba(255,255,255,0.6)" />
          </>
        ) : null}
        <g opacity={ramp(t, 10.6)}>
          <Figure x={x0 - 60} y={yOf(1) + 34} scale={0.7} />
        </g>
      </svg>
      <At x={W / 2} y={140}>
        <Pill style={enter(t, 10.8)}>EVERY DAY · FOR ONE YEAR</Pill>
      </At>
      <div style={{ position: "absolute", left: up.x + 30, top: up.y - 20, transform: "translateY(-50%)", ...enter(t, 13.9) }}>
        <Big size={88} style={{ textAlign: "left" }}>
          {up.v.toFixed(1)}×
        </Big>
        <Caption style={{ fontSize: 24, marginTop: 6 }}>1% BETTER</Caption>
      </div>
      {showDown ? (
        <div style={{ position: "absolute", left: down.x + 30, top: down.y - 70, transform: "translateY(-50%)", opacity: 0.85, ...enter(t, 17.9) }}>
          <Big size={64} style={{ textAlign: "left", textShadow: "none" }}>
            {down.v.toFixed(2)}×
          </Big>
          <Caption style={{ fontSize: 22, marginTop: 4, textShadow: "none" }}>1% WORSE</Caption>
        </div>
      ) : null}
      <At x={(x0 + x1) / 2} y={base + 50}>
        <Caption style={{ ...enter(t, 11.0), fontSize: 22, opacity: 0.6 * ramp(t, 11.0) }}>365 DAYS</Caption>
      </At>
    </Stage>
  );
};

/* 4 — Where your time goes */
export const TimeScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const base = 760;
  const bars = [
    { label: "SCROLLING", at: 22.7, h: 170, x: 820 },
    { label: "EXCUSES", at: 23.75, h: 250, x: 1080 },
    { label: "WAITING", at: 25.0, h: 340, x: 1340 },
  ];
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={360} y1={base} x2={1560} y2={base} stroke="white" strokeWidth={4} {...draw(ramp(t, 19.9, 0.8))} />
        <g opacity={ramp(t, 20.1)}>
          <Figure x={520} y={base - 2} />
        </g>
        {bars.map((b) => {
          const p = ramp(t, b.at, 0.55);
          return <rect key={b.label} x={b.x - 60} y={base - b.h * p} width={120} height={b.h * p} rx={8} fill="white" style={{ filter: "drop-shadow(0 0 16px rgba(255,255,255,0.45))" }} />;
        })}
      </svg>
      {bars.map((b) => (
        <At key={b.label} x={b.x} y={base - b.h - 44}>
          <Caption style={{ ...enter(t, b.at + 0.15), fontSize: 24 }}>{b.label}</Caption>
        </At>
      ))}
      <At x={W / 2} y={190}>
        <Pill style={enter(t, 20.2)}>WHERE DOES YOUR TIME GO?</Pill>
      </At>
      <At x={1080} y={base + 60}>
        <Caption style={{ ...enter(t, 25.3), fontSize: 22, opacity: 0.6 * ramp(t, 25.3) }}>…FOR THE PERFECT MOMENT</Caption>
      </At>
    </Stage>
  );
};

const DayCard: React.FC<{ t: number; at: number; crossAt: number; label: string }> = ({ t, at, crossAt, label }) => {
  const crossed = ramp(t, crossAt, 0.4);
  return (
    <div
      style={{
        ...enter(t, at),
        position: "relative",
        width: 360,
        height: 220,
        border: "3px solid white",
        borderRadius: 18,
        boxShadow: "0 0 24px rgba(255,255,255,0.25)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ width: "100%", borderBottom: "3px solid white", padding: "12px 0", textAlign: "center", fontSize: 18, fontWeight: 800, letterSpacing: "0.3em" }}>
        I&apos;LL START
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", fontSize: 40, fontWeight: 900, letterSpacing: "0.1em", opacity: 1 - 0.65 * crossed, textShadow: glow }}>
        {label}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, bottom: 0 }}>
        <CrossOut p={crossed} size={150} />
      </div>
    </div>
  );
};

/* 5 — It's not Monday... */
export const NotScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <At x={W / 2} y={260}>
        <Pill style={enter(t, 27.55)}>HERE&apos;S THE TRUTH</Pill>
      </At>
      <At x={W / 2} y={H / 2 + 60}>
        <div style={{ display: "flex", gap: 60 }}>
          <DayCard t={t} at={28.85} crossAt={29.35} label="MONDAY" />
          <DayCard t={t} at={30.05} crossAt={30.6} label="NEXT MONTH" />
          <DayCard t={t} at={31.4} crossAt={32.1} label="NEW YEAR" />
        </div>
      </At>
    </Stage>
  );
};

/* 6 — It's today */
export const TodayScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const pulse = interpolate(t, [33.2, 33.6, 34.4], [0.8, 1.04, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <At x={W / 2} y={H / 2 - 20}>
        <Caption style={{ ...enter(t, 33.15), fontSize: 30 }}>IT&apos;S</Caption>
        <Big size={260} style={{ opacity: ramp(t, 33.25, 0.3), transform: `scale(${pulse})` }}>
          TODAY.
        </Big>
      </At>
    </Stage>
  );
};

/* 7 — Never miss two */
export const StreakScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const cols = 10;
  const size = 78;
  const gap = 20;
  const gridW = cols * size + (cols - 1) * gap;
  const missed = new Set([7, 18]);
  const neverTwo = [24, 25];
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <At x={W / 2} y={170}>
        <Pill style={enter(t, 34.75)}>YOU WILL MISS DAYS</Pill>
      </At>
      <At x={W / 2} y={H / 2 - 10}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap, width: gridW }}>
          {Array.from({ length: 30 }).map((_, i) => {
            const at = 34.9 + i * 0.045;
            const p = ramp(t, at, 0.3);
            const isMiss = missed.has(i);
            const isNever = neverTwo.includes(i);
            const neverP = ramp(t, 37.6, 0.5);
            const filled = !isMiss && !(isNever && t > 37.5);
            return (
              <div
                key={i}
                style={{
                  width: size,
                  height: size,
                  borderRadius: 14,
                  border: "3px solid white",
                  opacity: p * (isNever && t > 37.5 ? 0.4 + 0.6 * (1 - neverP) + 0.6 * neverP : 1),
                  transform: `scale(${0.7 + 0.3 * p})`,
                  background: filled ? "white" : "transparent",
                  boxShadow: filled ? "0 0 18px rgba(255,255,255,0.5)" : "none",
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
                {isMiss ? <CrossOut p={ramp(t, 35.4 + (i === 18 ? 0.25 : 0), 0.4)} size={58} /> : null}
                {isNever && t > 37.5 ? <CrossOut p={neverP} size={58} /> : null}
              </div>
            );
          })}
        </div>
      </At>
      <At x={W / 2} y={830}>
        <div style={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", width: 1400 }}>
          <div style={{ position: "absolute", display: "flex", alignItems: "center", gap: 16, opacity: ramp(t, 36.35) * (1 - ramp(t, 37.35, 0.25)) }}>
            <svg width={42} height={42} viewBox="0 0 24 24">
              <circle cx={12} cy={12} r={10} stroke="white" strokeWidth={2} fill="none" />
              <path d="M7 12.5 L10.5 16 L17 8.5" stroke="white" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            </svg>
            <Caption style={{ fontSize: 34 }}>THAT&apos;S OKAY</Caption>
          </div>
          <Big size={110} style={{ position: "absolute", ...enter(t, 37.5) }}>
            NEVER MISS TWO
          </Big>
        </div>
      </At>
    </Stage>
  );
};

/* 8 — Motivation vs discipline */
export const DisciplineScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const swap = ramp(t, 41.75, 0.6);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <At x={W / 2} y={H / 2 - 150 - swap * 60}>
        <div style={{ ...enter(t, 39.6), opacity: ramp(t, 39.6) * (1 - 0.75 * swap), transform: `scale(${1 - 0.35 * swap})` }}>
          <Big size={150}>MOTIVATION</Big>
        </div>
        <Caption style={{ ...enter(t, 40.2), opacity: ramp(t, 40.2) * (1 - 0.7 * swap) }}>GETS YOU STARTED</Caption>
      </At>
      <At x={W / 2} y={H / 2 + 150}>
        <div style={enter(t, 41.85)}>
          <Big size={170}>DISCIPLINE</Big>
        </div>
        <Pill style={enter(t, 42.8)}>KEEPS YOU GOING</Pill>
      </At>
    </Stage>
  );
};

/* 9 — The climb */
export const ClimbScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const steps = 8;
  const sw = 120;
  const sh = 64;
  const x0 = 380;
  const y0 = 860;
  const climb = interpolate(t, [44.5, 47.2], [0, steps], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stepIdx = Math.floor(climb);
  const frac = climb - stepIdx;
  const hop = Math.sin(frac * Math.PI) * 26;
  const fx = x0 + sw * 0.5 + climb * sw;
  const fy = y0 - stepIdx * sh - (frac > 0.5 ? sh : 0) - hop;
  const topX = x0 + steps * sw + sw * 0.5;
  const topY = y0 - steps * sh;
  const star = ramp(t, 47.5, 0.6);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <path d={stairsPath(x0, y0, steps, sw, sh)} stroke="white" strokeWidth={4} fill="none" {...draw(ramp(t, 44.0, 0.8))} />
        {Array.from({ length: steps }).map((_, i) => {
          const p = ramp(t, 44.5 + (i + 0.6) * (2.7 / steps), 0.3);
          const cx = x0 + sw * 0.5 + i * sw;
          const cy = y0 - i * sh - 26;
          return <path key={i} d={`M ${cx - 12} ${cy} l 8 8 l 16 -18`} stroke="white" strokeWidth={4} fill="none" strokeLinecap="round" opacity={p * 0.8} />;
        })}
        <Figure x={Math.min(fx, topX)} y={fy - 2} opacity={ramp(t, 44.2)} />
        <g transform={`translate(${topX + 230} ${topY - 40}) scale(${star})`} opacity={star}>
          <path
            d="M0 -48 L13 -15 L48 -15 L20 6 L30 40 L0 20 L-30 40 L-20 6 L-48 -15 L-13 -15 Z"
            fill="white"
            style={{ filter: "drop-shadow(0 0 18px white)" }}
          />
        </g>
      </svg>
      <At x={W / 2} y={150}>
        <Pill style={enter(t, 44.4)}>STACK THE SMALL WINS</Pill>
      </At>
      <At x={topX + 230} y={topY + 60}>
        <Caption style={{ ...enter(t, 47.6), fontSize: 24 }}>LOOK HOW FAR</Caption>
        <Caption style={{ ...enter(t, 47.8), fontSize: 24 }}>YOU&apos;VE CLIMBED</Caption>
      </At>
    </Stage>
  );
};

/* 10 — Outro */
export const OutroScene: React.FC<SceneProps & { handle: string }> = ({ start, end, handle }) => {
  const t = useT(start);
  const chars = Math.round(interpolate(t, [50.0, 50.9], [0, handle.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <Stage opacity={exitOpacity(t, end, 0.6)}>
      <At x={W / 2} y={H / 2 - 20}>
        <Big size={130} style={enter(t, 49.6)}>
          FOLLOW FOR MORE
        </Big>
        <div
          style={{
            ...enter(t, 49.9),
            marginTop: 40,
            display: "flex",
            alignItems: "center",
            gap: 20,
            border: "3px solid white",
            borderRadius: 999,
            padding: "16px 36px",
            minWidth: 520,
            boxShadow: "0 0 30px rgba(255,255,255,0.3)",
          }}
        >
          <svg width={34} height={34} viewBox="0 0 24 24">
            <circle cx={10} cy={10} r={7} stroke="white" strokeWidth={2.5} fill="none" />
            <line x1={15} y1={15} x2={21} y2={21} stroke="white" strokeWidth={2.5} strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: "0.06em" }}>
            {handle.slice(0, chars)}
            <span style={{ opacity: Math.floor(t * 2) % 2 === 0 ? 1 : 0 }}>|</span>
          </div>
        </div>
      </At>
    </Stage>
  );
};
