import React from "react";
import { interpolate } from "remotion";
import { At, CrownShape, ease, Ground, H, Label, Person, Pill, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

/* Overexposed → common; step back → valued. */
const Seen: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const copies = [360, 520, 680, 1240, 1400, 1560];
  const gone = ease(t, 11.45, 0.6);
  const value = interpolate(t, [8.4, 10.6, 11.5, 13.6], [0.8, 0.2, 0.2, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Scene start={start} end={end} push={0.07}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={260} x2={1660} p={ease(t, 7.6, 0.6)} />
        {copies.map((x, i) => (
          <g key={x} opacity={ease(t, 8.4 + i * 0.18, 0.3) * (1 - gone)}>
            <Person t={t + i} x={x} y={g - 2} scale={1.05} />
          </g>
        ))}
        <Person t={t} x={960} y={g - 2 - ease(t, 11.5, 0.6) * 0} scale={1.3} opacity={ease(t, 7.8) * (1 - 0.55 * gone)} />
        <Rays x={960} y={g - 90} p={ease(t, 12.7, 0.6)} t={t} r={90} />
        {/* value meter */}
        <g transform="translate(1700 360)" opacity={ease(t, 8.5)}>
          <rect x={0} y={0} width={40} height={320} rx={20} fill="none" stroke="white" strokeWidth={3} />
          <rect x={7} y={313 - 306 * value} width={26} height={306 * value} rx={13} fill="white" style={{ filter: "drop-shadow(0 0 10px white)" }} />
        </g>
      </svg>
      <At x={W / 2} y={170}>
        <div style={{ position: "relative", height: 70, width: 1000, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 1 - ease(t, 11.4, 0.3) }}>
            <Pill s={s(t, 8.4)}>THE MORE YOU&apos;RE SEEN, THE MORE COMMON</Pill>
          </div>
          <div style={{ position: "absolute" }}>
            <Pill s={s(t, 11.45)}>STEP BACK…</Pill>
          </div>
        </div>
      </At>
      <At x={1720} y={320}>
        <Label s={s(t, 8.6)} size={20}>
          VALUE
        </Label>
      </At>
      <At x={W / 2} y={g + 80}>
        <Label s={s(t, 12.7)} size={28}>
          …AND PEOPLE START TO VALUE YOU
        </Label>
      </At>
    </Scene>
  );
};

const DX = 960;
const SEAT = 680;

const Scales: React.FC<{ x: number; y: number; t: number; o: number }> = ({ x, y, t, o }) => {
  const tilt = Math.sin(t * 1.5) * 6;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o} style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.6))" }}>
      <line x1={0} y1={0} x2={0} y2={-70} stroke="white" strokeWidth={5} />
      <g transform={`rotate(${tilt} 0 -70)`}>
        <line x1={-60} y1={-70} x2={60} y2={-70} stroke="white" strokeWidth={5} />
        <path d="M -82 -30 Q -60 -10 -38 -30 Z M 38 -30 Q 60 -10 82 -30 Z" fill="white" />
        <line x1={-60} y1={-70} x2={-82} y2={-30} stroke="white" strokeWidth={2} />
        <line x1={-60} y1={-70} x2={-38} y2={-30} stroke="white" strokeWidth={2} />
        <line x1={60} y1={-70} x2={38} y2={-30} stroke="white" strokeWidth={2} />
        <line x1={60} y1={-70} x2={82} y2={-30} stroke="white" strokeWidth={2} />
      </g>
    </g>
  );
};

/* Deioces the honest judge: crowds come, he stops, chaos, they make him king. */
const Judge: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 800;
  const queue = ease(t, 22.8, 1.6);
  const leave = ease(t, 25.6, 1.4) * (1 - ease(t, 36.4, 0.8));
  const dx = interpolate(leave, [0, 1], [DX, 1560]);
  const chaos = ease(t, 31.4, 0.4) * (1 - ease(t, 36.4, 0.5));
  const crown = ease(t, 36.45, 0.6);
  const crowd = [300, 420, 540, 660, 780];
  return (
    <Scene start={start} end={end} push={0.06} focus={[960, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={200} x2={1720} p={ease(t, 14.8, 0.7)} />
        <path d={`M ${DX - 110} ${g} V ${SEAT} H ${DX + 110} V ${g}`} stroke="white" strokeWidth={4} fill="none" opacity={ease(t, 15.0)} />
        <Scales x={DX} y={SEAT - 220} t={t} o={ease(t, 18.0) * (1 - 0.7 * leave)} />
        <Rays x={dx} y={SEAT - 100} p={crown} t={t} r={90} />
        <Person t={t} x={dx} y={leave > 0.02 ? g - 2 : SEAT - 2} scale={1.35} hat={crown > 0.5 ? "crown" : "none"} opacity={ease(t, 15.4)} walk={(leave > 0.02 && leave < 0.98) ? 1 : 0} />
        {crowd.map((x, i) => {
          const cx = interpolate(queue, [0, 1], [x - 500, x]);
          return (
            <g key={x} opacity={ease(t, 22.8 + i * 0.1)}>
              <Person t={t + i} x={cx + Math.sin(t * 9 + i) * 8 * chaos} y={g - 2} scale={0.95} dim tilt={chaos * Math.sin(t * 7 + i) * 10} walk={queue > 0 && queue < 1 ? 1 : 0} />
            </g>
          );
        })}
        {crowd.map((x, i) => (
          <Bubble key={`c${x}`} x={x} y={g - 180} s={s(t, 31.5 + i * 0.1) * (1 - ease(t, 34.1, 0.25))} w={80} h={64}>
            <BubbleText size={40}>!</BubbleText>
          </Bubble>
        ))}
        <Bubble x={540} y={g - 220} s={s(t, 34.3) * (1 - ease(t, 36.8, 0.3))} w={300} h={84}>
          <BubbleText size={36}>COME BACK!</BubbleText>
        </Bubble>
        <Bubble x={1540} y={g - 300} s={s(t, 28.4) * (1 - ease(t, 31.0, 0.3))} w={440} h={84}>
          <BubbleText size={25}>I HAVE MY OWN AFFAIRS.</BubbleText>
        </Bubble>
        <Shock x={DX} y={SEAT - 80} t={t} at={36.45} r={240} />
      </svg>
      <At x={W / 2} y={150} gap={10}>
        <Pill s={s(t, 15.4)}>ANCIENT MEDIA</Pill>
        <Label s={s(t, 15.8)} size={18} dim={0.6}>
          ACCORDING TO HERODOTUS
        </Label>
      </At>
      <At x={DX} y={g + 60} gap={6}>
        <Label s={s(t, 17.9)} size={24} dim={1 - leave}>
          DEIOCES
        </Label>
        <Label s={s(t, 18.6)} size={16} dim={0.6 * (1 - leave)}>
          A FAIR AND HONEST JUDGE
        </Label>
      </At>
      <At x={W / 2} y={340}>
        <div style={{ position: "relative", height: 60, width: 1200, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 1 - ease(t, 31.3, 0.3) }}>
            <Label s={s(t, 27.15)} size={30}>
              THEN, SUDDENLY, HE STOPPED
            </Label>
          </div>
          <div style={{ position: "absolute", opacity: 1 - ease(t, 36.3, 0.3) }}>
            <Label s={s(t, 31.4)} size={30}>
              WITHOUT HIM: CHAOS
            </Label>
          </div>
          <div style={{ position: "absolute" }}>
            <Label s={s(t, 36.45)} size={34}>
              THEY MADE HIM KING
            </Label>
          </div>
        </div>
      </At>
    </Scene>
  );
};

/* The king hides behind walls; the less they see him, the more they revere him. */
const Walls: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const cx = 960;
  const cy = 520;
  const bow = ease(t, 43.85, 0.8);
  const people = [260, 400, 1520, 1660];
  return (
    <Scene start={start} end={end} push={0.07} focus={[cx, cy]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Rays x={cx} y={cy} p={0.4 + 0.6 * ease(t, 42.4, 1.0)} t={t} r={110} />
        <g transform={`translate(${cx} ${cy + 40}) scale(0.9)`} opacity={ease(t, 38.6) * (1 - ease(t, 39.8, 0.8))}>
          <CrownShape y={60} fill="white" />
        </g>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={cx - 90 - i * 60}
            y={cy - 70 - i * 42}
            width={180 + i * 120}
            height={140 + i * 84}
            rx={8}
            fill={i === 0 ? "black" : "none"}
            stroke="white"
            strokeWidth={4}
            opacity={ease(t, 39.8 + i * 0.18, 0.4)}
          />
        ))}
        <Ground y={900} x1={160} x2={1760} />
        {people.map((x, i) => (
          <Person key={x} t={t + i} x={x} y={898} scale={1.0} dim tilt={(x < cx ? 1 : -1) * bow * 35} opacity={ease(t, 42.3 + i * 0.1)} />
        ))}
      </svg>
      <At x={W / 2} y={130}>
        <Pill s={s(t, 38.5)}>ONCE HE WAS KING</Pill>
      </At>
      <At x={cx} y={cy + 300}>
        <Label s={s(t, 39.8)} size={24}>
          RARELY SEEN BY ANYONE
        </Label>
      </At>
      <At x={W / 2} y={990}>
        <Label s={s(t, 43.85)} size={28}>
          THE LESS THEY SAW HIM, THE MORE THEY REVERED HIM
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 7.5, 14.7, 38.0, 45.6, 51.7, 57.0];

export const Law16: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.36, 11.45, 27.15, 31.4, 36.45, 48.2, 52.3]}
    voiceover="law16-voiceover.mp3"
    scenes={[
      { name: "Title", render: (p) => <LawTitle {...p} num={16} numAt={2.36} lines={[{ text: "USE ABSENCE", at: 4.07, size: 130 }, { text: "TO INCREASE RESPECT", at: 5.0, size: 90 }]} /> },
      { name: "Seen too much", render: (p) => <Seen {...p} /> },
      { name: "Deioces", render: (p) => <Judge {...p} /> },
      { name: "Behind the walls", render: (p) => <Walls {...p} /> },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            shockAt={48.2}
            lines={[
              { text: "DON'T ALWAYS BE AVAILABLE", at: 46.08, size: 84 },
              { text: "A LITTLE ABSENCE", at: 48.19, size: 110 },
              { text: "MAKES YOUR PRESENCE POWERFUL", at: 49.47, size: 66 },
            ]}
            sweepAt={50.0}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 17" titleAt={52.25} followAt={54.85} /> },
    ]}
  />
);

export const LAW16_SECONDS = CUTS[CUTS.length - 1];
