import React from "react";
import { interpolate } from "remotion";
import { At, CrownShape, ease, Ground, H, Label, lin, Person, Pill, pop, Rays, Scene, SeriesOutro, shakeAt, Shock, useSpring, useT, W, Words } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

/** Storm cloud with lightning: the "chaos" marker. */
const Cloud: React.FC<{ x: number; y: number; p: number; t: number; scale?: number }> = ({ x, y, p, t, scale = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 3 + x) * 4}) scale(${p * scale})`} opacity={Math.min(1, p * 1.5)}>
    <path d="M -40 0 Q -48 -24 -24 -28 Q -16 -48 8 -40 Q 32 -52 40 -28 Q 60 -22 52 0 Z" fill="rgba(255,255,255,0.3)" stroke="white" strokeWidth={3} />
    <path d="M 4 4 L -8 24 L 4 24 L -4 44" stroke="white" strokeWidth={3.5} fill="none" strokeLinejoin="round" />
  </g>
);

/* Misery spreads from one person through the group, then to you. */
const Spread: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 760;
  const xs = [460, 640, 820, 1000, 1180, 1360];
  const src = 2;
  const you = 5;
  const hit = (i: number) => (i === src ? 8.3 : i === you ? 12.6 : 8.6 + Math.abs(i - src) * 0.9);
  return (
    <Scene start={start} end={end} push={0.07} focus={[xs[you], 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={340} x2={1500} p={ease(t, 7.8, 0.7)} />
        {xs.map((x, i) => {
          const infected = ease(t, hit(i), 0.5);
          return (
            <g key={x} opacity={ease(t, 7.9 + i * 0.06)}>
              <Person t={t + i} x={x} y={g - 2} scale={1.05} dim={infected > 0.5 && i !== you} tilt={infected * Math.sin(t * 6 + i) * 4} />
              <Cloud x={x} y={g - 190} p={infected} t={t} />
            </g>
          );
        })}
        {xs.map((x, i) =>
          i > 0 ? <line key={`l${x}`} x1={xs[i - 1] + 40} y1={g - 150} x2={x - 40} y2={g - 150} stroke="white" strokeWidth={3} strokeDasharray="4 10" opacity={0.5 * ease(t, Math.max(hit(i - 1), hit(i)) - 0.3)} /> : null,
        )}
        <Shock x={xs[you]} y={g - 120} t={t} at={12.65} r={140} />
      </svg>
      <At x={W / 2} y={180}>
        <Pill s={s(t, 8.2)}>MISERY SPREADS</Pill>
      </At>
      <At x={xs[src]} y={g + 60}>
        <Label s={s(t, 9.9)} size={22}>
          LIVES IN CHAOS
        </Label>
      </At>
      <At x={xs[you]} y={g + 60}>
        <Label s={s(t, 12.7)} size={22}>
          NOW IT&apos;S YOURS
        </Label>
      </At>
    </Scene>
  );
};

/** A figure in a dress; (x, y) = feet. */
const Lola: React.FC<{ x: number; y: number; t: number; walk?: number; scale?: number }> = ({ x, y, t, walk = 0, scale = 1.2 }) => {
  const bob = walk ? Math.abs(Math.sin(t * 9)) * -8 : 0;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${scale})`} style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,0.55))" }}>
      <circle cx={0} cy={-64} r={14} fill="white" />
      <path d={`M -10 -46 L 10 -46 L ${26 + Math.sin(t * 9) * 3 * walk} 0 L ${-26 - Math.sin(t * 9) * 3 * walk} 0 Z`} fill="white" />
      <path d="M -14 -70 Q 0 -86 14 -70 L 18 -54 Q 0 -66 -18 -54 Z" fill="white" />
    </g>
  );
};

/* Lola's trail of scandal, then Bavaria and the gifts. */
const Scandal: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const walk = ease(t, 15.8, 4.6);
  const toKing = ease(t, 21.6, 1.4);
  const lx = interpolate(walk, [0, 1], [-80, 760]) + toKing * 260;
  const kx = 1420;
  const trail = [200, 380, 560, 740];
  return (
    <Scene start={start} end={end} push={0.06} focus={[1100, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={100} x2={1780} p={ease(t, 15.1, 0.8)} />
        {trail.map((x) => (
          <Cloud key={x} x={x} y={g - 60} p={s(t, 15.8 + ((x + 80) / 840) * 4.6, 11) * (1 - 0.5 * ease(t, 21.4, 0.5))} t={t} scale={0.8} />
        ))}
        <path d={`M ${kx - 110} ${g} V ${g - 70} H ${kx + 110} V ${g}`} stroke="white" strokeWidth={4} fill="none" opacity={ease(t, 21.5)} />
        <Person t={t} x={kx} y={g - 72} scale={1.45} hat="crown" opacity={ease(t, 21.6)} />
        <Lola x={lx} y={g - 2} t={t} walk={(walk > 0 && walk < 1) || (toKing > 0 && toKing < 1) ? 1 : 0} />
        <g transform={`translate(${kx - 150} ${g - 260}) scale(${s(t, 22.9)})`} opacity={Math.min(1, s(t, 22.9) * 1.5)}>
          <path d="M 0 18 C -40 -10 -24 -40 0 -22 C 24 -40 40 -10 0 18 Z" fill="white" style={{ filter: "drop-shadow(0 0 10px white)" }} />
        </g>
      </svg>
      <At x={W / 2} y={140}>
        <div style={{ position: "relative", height: 70, width: 900, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 1 - ease(t, 21.4, 0.3) }}>
            <Pill s={s(t, 15.5)}>1840s · LOLA MONTEZ</Pill>
          </div>
          <div style={{ position: "absolute" }}>
            <Pill s={s(t, 21.5)}>BAVARIA</Pill>
          </div>
        </div>
      </At>
      <At x={470} y={g + 60}>
        <Label s={s(t, 18.0)} size={22} dim={1 - 0.6 * ease(t, 21.4)}>
          A TRAIL OF SCANDAL
        </Label>
      </At>
      <At x={kx} y={g + 60}>
        <Label s={s(t, 22.0)} size={24}>
          KING LUDWIG I
        </Label>
      </At>
      <At x={1100} y={300}>
        <div style={{ display: "flex", gap: 30 }}>
          <Pill s={s(t, 25.2)} style={{ fontSize: 22 }}>
            A TITLE
          </Pill>
          <Pill s={s(t, 26.0)} style={{ fontSize: 22 }}>
            MONEY
          </Pill>
          <Pill s={s(t, 26.7)} style={{ fontSize: 22 }}>
            INFLUENCE
          </Pill>
        </div>
      </At>
    </Scene>
  );
};

/* Riots, 1848, the crown falls. */
const Fall: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const kx = 1420;
  const crownDrop = ease(t, 32.65, 0.6);
  const shake = shakeAt(t, 29.7, 12, 0.8);
  const crowd = [300, 440, 580, 720, 860];
  return (
    <Scene start={start} end={end} push={0.07} focus={[kx, 620]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${shake} 0)`}>
          <Ground y={g} x1={160} x2={1760} />
          <path d={`M ${kx - 110} ${g} V ${g - 70} H ${kx + 110} V ${g}`} stroke="white" strokeWidth={4} fill="none" />
          <Person t={t} x={kx} y={g - 72} scale={1.45} dim={crownDrop > 0.5} />
          <g transform={`translate(${kx + crownDrop * 170} ${g - 72 - 130 + crownDrop * 190}) rotate(${crownDrop * 100}) scale(1.45) translate(0 90)`}>
            <CrownShape fill="white" />
          </g>
          <Lola x={1180} y={g - 2} t={t} scale={1.1} />
          {crowd.map((x, i) => (
            <g key={x} opacity={ease(t, 28.2 + i * 0.08)}>
              <Person t={t + i} x={x + Math.sin(t * 8 + i) * (t > 29.7 ? 6 : 0)} y={g - 2} scale={1.0} />
            </g>
          ))}
          {crowd.map((x, i) => (
            <Bubble key={`b${x}`} x={x} y={g - 190} s={s(t, 29.7 + i * 0.1)} w={80} h={64}>
              <BubbleText size={40}>!</BubbleText>
            </Bubble>
          ))}
          <Shock x={kx} y={g - 160} t={t} at={32.65} r={260} />
        </g>
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 28.2)}>THE PEOPLE TURNED ON HIM</Pill>
      </At>
      <At x={580} y={g + 60}>
        <Label s={s(t, 29.7)} size={24}>
          RIOTS
        </Label>
      </At>
      <At x={W / 2} y={330}>
        <div style={{ ...pop(s(t, 31.15, 9)), fontSize: 150, fontWeight: 900, letterSpacing: "0.08em", textShadow: "0 0 30px rgba(255,255,255,0.7)" }}>1848</div>
      </At>
      <At x={kx - 120} y={g + 70}>
        <Words t={t} at={32.65} text="HE GAVE UP HIS THRONE" size={40} stagger={0.08} />
      </At>
    </Scene>
  );
};

/* Choose your circle: bright people around you, energy spreads. */
const Circle: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const cx = W / 2;
  const cy = 640;
  const ring = Array.from({ length: 8 }).map((_, i) => ({ a: (i / 8) * Math.PI * 2 - Math.PI / 2 }));
  const glowP = ease(t, 41.9, 0.8);
  const wave = lin(t, 43.95, 45.2);
  return (
    <Scene start={start} end={end} push={0.07} focus={[cx, cy]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <circle cx={cx} cy={cy - 40} r={260} fill="none" stroke="white" strokeWidth={3} strokeDasharray="10 12" opacity={ease(t, 39.8)} transform={`rotate(${t * 10} ${cx} ${cy - 40})`} />
        {ring.map(({ a }, i) => {
          const x = cx + Math.cos(a) * 260;
          const y = cy - 40 + Math.sin(a) * 260 + 50;
          return (
            <g key={i} opacity={ease(t, 40.0 + i * 0.08)}>
              <Rays x={x} y={y - 60} p={glowP * 0.6} t={t + i} r={40} />
              <Person t={t + i} x={x} y={y} scale={0.85} dim={glowP < 0.5} />
            </g>
          );
        })}
        <Person t={t} x={cx} y={cy + 10} scale={1.3} opacity={ease(t, 39.9)} />
        <Rays x={cx} y={cy - 85} p={ease(t, 44.0, 0.5)} t={t} r={80} />
        {wave > 0 && wave < 1 ? <circle cx={cx} cy={cy - 40} r={60 + wave * 360} fill="none" stroke="white" strokeWidth={6 * (1 - wave)} opacity={1 - wave} /> : null}
      </svg>
      <At x={W / 2} y={150}>
        <Pill s={s(t, 39.8)}>CHOOSE YOUR CIRCLE CAREFULLY</Pill>
      </At>
      <At x={W / 2} y={1010}>
        <Label s={s(t, 41.9)} size={26}>
          THE LUCKY AND THE DRIVEN: THEIR ENERGY SPREADS TOO
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 7.7, 15.0, 28.0, 34.5, 39.4, 45.7, 50.6];

export const Law10: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.35, 8.25, 29.7, 32.65, 46.2]}
    voiceover="law10-voiceover.mp3"
    scenes={[
      {
        name: "Title",
        render: (p) => (
          <LawTitle
            {...p}
            num={10}
            numAt={2.35}
            lines={[
              { text: "INFECTION.", at: 3.82, size: 130 },
              { text: "AVOID THE UNHAPPY AND UNLUCKY", at: 5.06, size: 68 },
            ]}
          />
        ),
      },
      { name: "Misery spreads", render: (p) => <Spread {...p} /> },
      { name: "Lola Montez", render: (p) => <Scandal {...p} /> },
      { name: "1848", render: (p) => <Fall {...p} /> },
      {
        name: "Who he kept close",
        render: (p) => (
          <Statement
            {...p}
            lines={[
              { text: "HE WASN'T DESTROYED BY AN ENEMY", at: 34.86, size: 70, dimAt: 36.7 },
              { text: "HE WAS DRAGGED DOWN", at: 36.73, size: 110 },
              { text: "BY WHO HE KEPT CLOSE", at: 37.6, size: 80 },
            ]}
            sweepAt={38.2}
          />
        ),
      },
      { name: "Your circle", render: (p) => <Circle {...p} /> },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 11" titleAt={46.2} followAt={48.6} /> },
    ]}
  />
);

export const LAW10_SECONDS = CUTS[CUTS.length - 1];
