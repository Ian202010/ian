import React from "react";
import { interpolate } from "remotion";
import { At, Big, Caption, enter, exitOpacity, Figure, H, Pill, ramp, Stage, useT, W } from "../OnePercent/kit";

type SceneProps = { start: number; end: number };

const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

const Crown: React.FC<{ x: number; y: number; scale?: number; opacity?: number }> = ({ x, y, scale = 1, opacity = 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${scale})`}
    opacity={opacity}
    d="M -18 -80 L -18 -100 L -9 -89 L 0 -104 L 9 -89 L 18 -100 L 18 -80 Z"
    fill="white"
    style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,0.6))" }}
  />
);

/** Person with a crown; (x, y) = feet. */
const Master: React.FC<{ x: number; y: number; scale?: number; opacity?: number }> = ({ x, y, scale = 1.3, opacity = 1 }) => (
  <g opacity={opacity}>
    <Figure x={x} y={y} scale={scale} />
    <Crown x={x} y={y} scale={scale} />
  </g>
);

/** Radiating rays around a point; p drives size and opacity. */
const Rays: React.FC<{ x: number; y: number; p: number; r?: number; count?: number }> = ({ x, y, p, r = 60, count = 14 }) => (
  <g transform={`translate(${x} ${y})`} opacity={p}>
    {Array.from({ length: count }).map((_, i) => {
      const a = (i / count) * Math.PI * 2;
      const r1 = r * (0.75 + 0.15 * p);
      const r2 = r * (1.05 + 0.45 * p);
      return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke="white" strokeWidth={3} strokeLinecap="round" />;
    })}
  </g>
);

/** Firework burst that expands and fades. */
const Burst: React.FC<{ x: number; y: number; t: number; at: number }> = ({ x, y, t, at }) => {
  const p = interpolate(t, [at, at + 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (p <= 0 || p >= 1) return null;
  const n = 16;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - p * p}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = 20 + 90 * Math.sqrt(p);
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r + p * 20} r={4} fill="white" />;
      })}
    </g>
  );
};

/* 1 — Title */
export const TitleScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <At x={W / 2} y={H / 2}>
        <Pill style={enter(t, 0.1)}>THE 48 LAWS OF POWER</Pill>
        <Caption style={{ ...enter(t, 2.3), fontSize: 34, marginTop: 40 }}>LAW 1</Caption>
        <Big size={130} style={enter(t, 3.75)}>
          NEVER OUTSHINE
        </Big>
        <Big size={130} style={enter(t, 4.3)}>
          THE MASTER
        </Big>
      </At>
    </Stage>
  );
};

/* 2 — Make them shine → rise; outshine them → fall */
export const RiseFallScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const g = 720;
  const L = 560;
  const R = 1360;
  const rise = ramp(t, 11.25, 0.7);
  const fall = ramp(t, 14.4, 0.6);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={W / 2} y1={330} x2={W / 2} y2={900} stroke="rgba(255,255,255,0.25)" strokeWidth={2} opacity={ramp(t, 9.5)} />
        {/* Left: master shines */}
        <g opacity={ramp(t, 9.55)}>
          <line x1={L - 260} y1={g} x2={L + 260} y2={g} stroke="white" strokeWidth={4} />
          <Rays x={L - 90} y={g - 85} p={ramp(t, 9.8, 0.6)} r={70} />
          <Master x={L - 90} y={g - 2} />
          <Figure x={L + 110 + 0} y={g - 2 - rise * 150} />
          <g opacity={rise}>
            <line x1={L + 190} y1={g - 30} x2={L + 190} y2={g - 190} stroke="white" strokeWidth={4} />
            <path d={`M ${L + 176} ${g - 172} L ${L + 190} ${g - 192} L ${L + 204} ${g - 172}`} stroke="white" strokeWidth={4} fill="none" />
          </g>
        </g>
        {/* Right: you outshine */}
        <g opacity={ramp(t, 12.65)}>
          <line x1={R - 260} y1={g} x2={R + 260} y2={g} stroke="white" strokeWidth={4} />
          <Master x={R - 90} y={g - 2} opacity={1 - 0.65 * ramp(t, 12.9, 0.6)} />
          <Rays x={R + 110} y={g - 60} p={ramp(t, 12.9, 0.6) * (1 - fall)} r={70} />
          <g opacity={1 - 0.7 * fall}>
            <Figure x={R + 110} y={g - 2 + fall * 150} />
          </g>
          <g opacity={fall}>
            <line x1={R + 190} y1={g + 20} x2={R + 190} y2={g + 170} stroke="white" strokeWidth={4} />
            <path d={`M ${R + 176} ${g + 152} L ${R + 190} ${g + 172} L ${R + 204} ${g + 152}`} stroke="white" strokeWidth={4} fill="none" />
          </g>
        </g>
      </svg>
      <At x={W / 2} y={170}>
        <Pill style={enter(t, 6.7)}>THEY WANT TO FEEL SUPERIOR</Pill>
      </At>
      <At x={L} y={360}>
        <Caption style={enter(t, 9.6)}>MAKE THEM LOOK BRILLIANT</Caption>
      </At>
      <At x={L} y={g + 70}>
        <Big size={56} style={enter(t, 11.3)}>
          YOU RISE
        </Big>
      </At>
      <At x={R} y={360}>
        <Caption style={enter(t, 12.7)}>MAKE THEM FEEL INSECURE</Caption>
      </At>
      <At x={R - 150} y={g + 70}>
        <Big size={56} style={enter(t, 14.45)}>
          YOU FALL
        </Big>
      </At>
    </Stage>
  );
};

const chateau = (cx: number, base: number) => {
  // Simple palace silhouette: wings, central dome, lantern.
  return [
    `M ${cx - 380} ${base} V ${base - 120} H ${cx - 220} V ${base - 170} H ${cx - 110} V ${base - 200}`,
    `Q ${cx} ${base - 330} ${cx + 110} ${base - 200}`,
    `V ${base - 170} H ${cx + 220} V ${base - 120} H ${cx + 380} V ${base} Z`,
    `M ${cx - 20} ${base - 290} V ${base - 330} H ${cx + 20} V ${base - 290}`,
  ].join(" ");
};

/* 3 — Fouquet throws the party */
export const PartyScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const g = 800;
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={160} y1={g} x2={1760} y2={g} stroke="white" strokeWidth={4} {...draw(ramp(t, 16.2, 0.8))} />
        <g opacity={ramp(t, 17.0)}>
          <Figure x={300} y={g - 2} />
        </g>
        <path d={chateau(W / 2, g)} stroke="white" strokeWidth={4} fill="none" strokeLinejoin="round" {...draw(ramp(t, 20.4, 1.6))} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={W / 2 - 330 + i * 86 + (i >= 4 ? 44 : 0)} y={g - 90} width={26} height={44} rx={4} fill="white" opacity={ramp(t, 21.4 + i * 0.07) * 0.85} />
        ))}
        <Burst x={W / 2 - 300} y={380} t={t} at={21.6} />
        <Burst x={W / 2 + 320} y={330} t={t} at={22.2} />
        <Burst x={W / 2 + 40} y={250} t={t} at={22.8} />
        <Burst x={W / 2 - 160} y={300} t={t} at={23.5} />
        <Burst x={W / 2 + 200} y={420} t={t} at={24.1} />
        <g opacity={ramp(t, 25.4)}>
          <Rays x={1620} y={g - 95} p={ramp(t, 25.6, 0.6)} r={75} />
          <Master x={1620} y={g - 2} />
        </g>
      </svg>
      <At x={W / 2} y={140}>
        <Pill style={enter(t, 16.2)}>1661 · FRANCE</Pill>
      </At>
      <At x={300} y={g + 60}>
        <Caption style={{ ...enter(t, 17.2), fontSize: 24 }}>NICOLAS FOUQUET</Caption>
        <Caption style={{ ...enter(t, 18.3), fontSize: 18, opacity: 0.6 * ramp(t, 18.3) }}>FINANCE MINISTER</Caption>
      </At>
      <At x={W / 2} y={g + 60}>
        <Caption style={{ ...enter(t, 21.0), fontSize: 24 }}>THE MOST EXTRAVAGANT PARTY IN FRANCE</Caption>
      </At>
      <At x={1620} y={g + 60}>
        <Caption style={{ ...enter(t, 24.2), fontSize: 18, opacity: 0.6 * ramp(t, 24.2) }}>GUEST OF HONOR</Caption>
        <Caption style={{ ...enter(t, 25.5), fontSize: 24 }}>KING LOUIS XIV</Caption>
      </At>
    </Stage>
  );
};

/* 4 — Arrest */
export const ArrestScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const g = 760;
  const kx = 620;
  const fx = 1300;
  const bars = ramp(t, 31.9, 0.5);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={320} y1={g} x2={1600} y2={g} stroke="white" strokeWidth={4} opacity={ramp(t, 27.7)} />
        <g opacity={ramp(t, 27.8)}>
          <Master x={kx} y={g - 2} scale={1.6} />
          {/* smile */}
          <path d={`M ${kx - 9} ${g - 97} Q ${kx} ${g - 88} ${kx + 9} ${g - 97}`} stroke="black" strokeWidth={3} fill="none" strokeLinecap="round" opacity={ramp(t, 28.2)} />
        </g>
        <g opacity={ramp(t, 27.9) * (1 - 0.4 * bars)}>
          <Figure x={fx} y={g - 2} scale={1.3} />
        </g>
        <g transform={`translate(0 ${(1 - bars) * -360})`} opacity={bars}>
          <rect x={fx - 110} y={g - 230} width={220} height={230} fill="none" stroke="white" strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={fx - 74 + i * 37} y1={g - 230} x2={fx - 74 + i * 37} y2={g} stroke="white" strokeWidth={6} />
          ))}
        </g>
      </svg>
      <At x={kx} y={g + 70}>
        <Caption style={{ ...enter(t, 28.3), fontSize: 24 }}>THE KING SMILED</Caption>
      </At>
      <At x={W / 2} y={190}>
        <Pill style={enter(t, 30.5)}>3 WEEKS LATER</Pill>
      </At>
      <At x={fx} y={g + 70}>
        <Big size={56} style={enter(t, 31.95)}>
          ARRESTED
        </Big>
        <Caption style={{ ...enter(t, 33.4), fontSize: 22 }}>PRISON · FOR LIFE</Caption>
      </At>
    </Stage>
  );
};

/* 5 — His mistake */
export const MistakeScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <At x={W / 2} y={H / 2}>
        <Pill style={enter(t, 35.95)}>HIS MISTAKE?</Pill>
        <Big size={140} style={{ ...enter(t, 37.2), marginTop: 30 }}>
          HE OUTSHONE
        </Big>
        <Big size={140} style={enter(t, 37.8)}>
          THE KING
        </Big>
      </At>
    </Stage>
  );
};

/* 6 — Galileo */
export const GalileoScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const jx = 700;
  const jy = 560;
  const named = ramp(t, 44.4, 0.5);
  const reward = ramp(t, 46.8, 0.7);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={ramp(t, 41.8)}>
          <circle cx={jx} cy={jy} r={120} fill="none" stroke="white" strokeWidth={4} style={{ filter: "drop-shadow(0 0 16px rgba(255,255,255,0.5))" }} />
          {[-50, -18, 14, 46].map((dy, i) => (
            <path key={i} d={`M ${jx - 118 + Math.abs(dy) * 0.4} ${jy + dy} Q ${jx} ${jy + dy + 10} ${jx + 118 - Math.abs(dy) * 0.4} ${jy + dy}`} stroke="rgba(255,255,255,0.45)" strokeWidth={3} fill="none" />
          ))}
          <ellipse cx={jx} cy={jy} rx={300} ry={60} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={2} strokeDasharray="6 10" />
          {[0, 1, 2, 3].map((i) => {
            const a = (t - 41.8) * (0.9 - i * 0.15) + i * 1.6;
            const rx = 180 + i * 40;
            const x = jx + Math.cos(a) * rx;
            const y = jy + Math.sin(a) * rx * 0.2;
            const behind = Math.sin(a) < 0 && Math.abs(Math.cos(a) * rx) < 120;
            return <circle key={i} cx={x} cy={y} r={11} fill="white" opacity={(behind ? 0.15 : 1) * ramp(t, 42.2 + i * 0.25)} style={{ filter: "drop-shadow(0 0 8px white)" }} />;
          })}
        </g>
        <g opacity={ramp(t, 40.0)}>
          <Figure x={1380} y={700 - reward * 120} scale={1.3} />
        </g>
        <g opacity={reward}>
          <line x1={1380} y1={760} x2={1380} y2={600} stroke="white" strokeWidth={4} transform="translate(130 0)" />
          <path d="M 1496 618 L 1510 598 L 1524 618" stroke="white" strokeWidth={4} fill="none" />
        </g>
      </svg>
      <At x={W / 2} y={150}>
        <Pill style={enter(t, 39.95)}>GALILEO · 1610</Pill>
      </At>
      <At x={jx} y={jy + 200}>
        <div style={{ position: "relative", height: 50, width: 700, display: "flex", justifyContent: "center" }}>
          <Caption style={{ position: "absolute", ...enter(t, 42.4), opacity: ramp(t, 42.4) * (1 - named) }}>MOONS OF JUPITER</Caption>
          <Caption style={{ position: "absolute", ...enter(t, 44.4) }}>NAMED FOR THE MEDICI</Caption>
        </div>
      </At>
      <At x={1380} y={790}>
        <Caption style={{ ...enter(t, 40.2), fontSize: 24 }}>GALILEO</Caption>
        <Pill style={{ ...enter(t, 47.0), fontSize: 22 }}>A PLACE AT COURT</Pill>
      </At>
    </Stage>
  );
};

/* 7 — The lesson */
export const LessonScene: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const g = 860;
  const up = ramp(t, 53.95, 0.9);
  const lift = up * 170;
  const beam = ramp(t, 51.5, 0.6);
  return (
    <Stage opacity={exitOpacity(t, end)}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="beam" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="white" stopOpacity={0.05} />
            <stop offset="1" stopColor="white" stopOpacity={0.45} />
          </linearGradient>
        </defs>
        <g transform={`translate(0 ${-lift})`} opacity={ramp(t, 51.4)}>
          <line x1={640} y1={g} x2={1280} y2={g} stroke="white" strokeWidth={4} />
          <path d={`M 1100 ${g - 70} L 780 ${g - 190} L 780 ${g - 10} Z`} fill="url(#beam)" opacity={beam} />
          <Rays x={800} y={g - 100} p={beam} r={80} />
          <Master x={800} y={g - 2} />
          <Figure x={1110} y={g - 2} />
        </g>
        <g opacity={up}>
          <line x1={1380} y1={g - 20} x2={1380} y2={g - 260} stroke="white" strokeWidth={4} />
          <path d={`M 1366 ${g - 242} L 1380 ${g - 262} L 1394 ${g - 242}`} stroke="white" strokeWidth={4} fill="none" />
        </g>
      </svg>
      <At x={W / 2} y={200}>
        <Big size={96} style={{ ...enter(t, 49.75), transform: `${enter(t, 49.75).transform} translateY(${-ramp(t, 51.4) * 30}px)` }}>
          DON&apos;T HIDE YOUR TALENT
        </Big>
      </At>
      <At x={W / 2} y={g + 50 - lift}>
        <Caption style={{ ...enter(t, 51.6), fontSize: 26 }}>MAKE THEM SHINE</Caption>
      </At>
      <At x={W / 2} y={g + 30}>
        <Pill style={enter(t, 54.0)}>AND RISE WITH THEM</Pill>
      </At>
    </Stage>
  );
};

/* 8 — Outro */
export const Law1Outro: React.FC<SceneProps & { handle: string }> = ({ start, end, handle }) => {
  const t = useT(start);
  const chars = Math.round(interpolate(t, [58.4, 59.3], [0, handle.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <Stage opacity={exitOpacity(t, end, 0.6)}>
      <At x={W / 2} y={H / 2 - 20}>
        <Caption style={{ ...enter(t, 55.9), fontSize: 30 }}>NEXT UP</Caption>
        <Big size={150} style={enter(t, 56.2)}>
          LAW 2
        </Big>
        <Big size={64} style={{ ...enter(t, 58.15), marginTop: 30 }}>
          FOLLOW FOR MORE
        </Big>
        <div
          style={{
            ...enter(t, 58.3),
            marginTop: 20,
            display: "flex",
            alignItems: "center",
            gap: 20,
            border: "3px solid white",
            borderRadius: 999,
            padding: "14px 36px",
            minWidth: 480,
            boxShadow: "0 0 30px rgba(255,255,255,0.3)",
          }}
        >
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
    </Stage>
  );
};
