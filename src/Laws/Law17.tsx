import React from "react";
import { interpolate } from "remotion";
import { At, ease, Ground, H, Label, lin, Person, Pill, pop, Rays, Scene, SeriesOutro, Shock, useSpring, useT, W } from "../Law2/kit2";
import { Bubble, BubbleText } from "../Law3/Law3Scenes";
import { LawShell, LawTitle, SP, Statement } from "./common";

/* A predictable pattern, then a break — the watcher loses control. */
const Pattern: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const shapes = Array.from({ length: 7 }).map((_, i) => i);
  const broke = ease(t, 12.3, 0.4);
  const lost = ease(t, 13.6, 0.4);
  return (
    <Scene start={start} end={end} push={0.06}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {shapes.map((i) => {
          const x = 300 + i * 170;
          const on = ease(t, 9.7 + i * 0.25, 0.3);
          const isBreak = i === 6;
          if (isBreak) {
            return (
              <g key={i} transform={`translate(${x} 460) scale(${s(t, 12.3, 8)}) rotate(${t * 90})`} opacity={broke} style={{ filter: "drop-shadow(0 0 16px white)" }}>
                <path d="M0 -60 L16 -18 L60 -18 L24 8 L38 52 L0 26 L-38 52 L-24 8 L-60 -18 L-16 -18 Z" fill="white" />
              </g>
            );
          }
          return i % 2 === 0 ? (
            <circle key={i} cx={x} cy={460} r={44} fill="none" stroke="white" strokeWidth={5} opacity={on} />
          ) : (
            <rect key={i} x={x - 44} y={416} width={88} height={88} fill="none" stroke="white" strokeWidth={5} opacity={on} />
          );
        })}
        {/* the watcher predicts correctly, then is lost */}
        <Ground y={820} x1={1360} x2={1700} p={ease(t, 9.3, 0.5)} />
        <Person t={t} x={1530} y={818} scale={1.2} opacity={ease(t, 9.4)} tilt={lost * Math.sin(t * 9) * 12} dim={lost > 0.5} />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${1460 + i * 70} 640)`} opacity={ease(t, 10.0 + i * 0.5, 0.2) * (1 - broke)}>
            <path d="M -12 0 L -3 10 L 14 -10" stroke="white" strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <text key={`q${i}`} x={1460 + i * 70} y={660 - Math.sin(t * 4 + i) * 8} textAnchor="middle" fill="white" fontSize={50} fontWeight={900} opacity={ease(t, 12.4 + i * 0.12, 0.2)}>
            ?
          </text>
        ))}
        <Shock x={1320} y={460} t={t} at={12.3} r={200} />
      </svg>
      <At x={W / 2} y={170}>
        <Pill s={s(t, 9.7)}>PEOPLE FEEL SAFE WHEN THEY CAN PREDICT YOU</Pill>
      </At>
      <At x={820} y={640}>
        <Label s={s(t, 12.3)} size={30}>
          BREAK THE PATTERN…
        </Label>
      </At>
      <At x={1530} y={890}>
        <Label s={s(t, 13.6)} size={24}>
          …THEY LOSE CONTROL
        </Label>
      </At>
    </Scene>
  );
};

const BX = 960;
const BY = 470;
const SQ = 44;

const Board: React.FC<{ t: number; surprise: number }> = ({ t, surprise }) => {
  const x0 = BX - SQ * 4;
  const y0 = BY - SQ * 4;
  const px = interpolate(surprise, [0, 1], [x0 + SQ * 2.5, x0 + SQ * 5.5]);
  const py = interpolate(surprise, [0, 1], [y0 + SQ * 6.5, y0 + SQ * 3.5]) - Math.sin(surprise * Math.PI) * 60;
  return (
    <g>
      <rect x={x0 - 6} y={y0 - 6} width={SQ * 8 + 12} height={SQ * 8 + 12} fill="none" stroke="white" strokeWidth={4} />
      {Array.from({ length: 64 }).map((_, i) => {
        const r = Math.floor(i / 8);
        const c = i % 8;
        return (r + c) % 2 ? <rect key={i} x={x0 + c * SQ} y={y0 + r * SQ} width={SQ} height={SQ} fill="white" opacity={0.85} /> : null;
      })}
      {/* a knight-ish piece making the surprising move */}
      <g transform={`translate(${px} ${py})`} style={{ filter: surprise > 0 ? "drop-shadow(0 0 14px white)" : undefined }}>
        <circle r={16} fill="black" stroke="white" strokeWidth={4} />
        <circle r={6} fill="white" />
      </g>
      {surprise >= 1 ? (
        <text x={x0 + SQ * 5.5 + 30} y={y0 + SQ * 3.5 - 20} fill="white" fontSize={40} fontWeight={900} opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 4))}>
          !?
        </text>
      ) : null}
    </g>
  );
};

const FX = 520;
const SX = 1400;

/* Reykjavík 1972: late arrivals, complaints, a forfeit — then the comeback. */
const Match: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 820;
  const fIn = ease(t, 24.2, 1.0);
  const fx = interpolate(fIn, [0, 1], [-100, FX]);
  const noShow = ease(t, 31.0, 0.4) * (1 - ease(t, 33.4, 0.5));
  const surprise = ease(t, 38.5, 1.0);
  const score: [string, string] = t < 31.0 ? ["0", "1"] : ["0", "2"];
  return (
    <Scene start={start} end={end} push={0.05} focus={[960, 560]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={260} x2={1660} p={ease(t, 15.1, 0.6)} />
        <g opacity={ease(t, 16.9, 0.6)}>
          <Board t={t} surprise={surprise} />
        </g>
        {/* Spassky + Soviet preparation */}
        <Person t={t} x={SX} y={g - 2} scale={1.35} opacity={ease(t, 17.4)} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={SX + 90} y={g - 30 - i * 26} width={90 - i * 6} height={22} rx={3} fill="white" opacity={ease(t, 21.0 + i * 0.15, 0.3) * 0.85} />
        ))}
        {/* Fischer arrives late; disappears for game 2 */}
        <g opacity={(1 - noShow) * lin(t, 24.2, 24.5)}>
          <Person t={t} x={fx} y={g - 2} scale={1.35} walk={fIn > 0 && fIn < 1 ? 1 : 0} />
        </g>
        <rect x={FX - 40} y={g - 150} width={80} height={150} rx={6} fill="none" stroke="white" strokeWidth={3} strokeDasharray="8 8" opacity={noShow + (t < 24.2 && t > 16.9 ? 0.6 : 0)} />
        <g transform={`translate(${FX} ${g - 250})`} opacity={ease(t, 23.0, 0.3) * (1 - ease(t, 25.2, 0.3))}>
          <circle r={34} fill="none" stroke="white" strokeWidth={4} />
          <line x1={0} y1={0} x2={0} y2={-24} stroke="white" strokeWidth={4} transform={`rotate(${t * 300})`} />
        </g>
        {["CAMERAS!", "LIGHTS!", "THE ROOM!"].map((w, i) => (
          <Bubble key={w} x={FX + 40 + i * 60} y={g - 260 - i * 90} s={s(t, 26.0 + i * 0.8) * (1 - ease(t, 29.2, 0.3))} w={230} h={74}>
            <BubbleText size={32}>{w}</BubbleText>
          </Bubble>
        ))}
        <Bubble x={SX - 40} y={g - 270} s={s(t, 33.7) * (1 - ease(t, 36.6, 0.3))} w={100} h={74}>
          <BubbleText size={44}>?</BubbleText>
        </Bubble>
        <Shock x={BX + SQ * 1.5} y={BY - SQ * 0.5} t={t} at={39.5} r={160} />
      </svg>
      <At x={W / 2} y={110}>
        <Pill s={s(t, 15.4)}>1972 · WORLD CHESS CHAMPIONSHIP</Pill>
      </At>
      <At x={FX} y={g + 60}>
        <Label s={s(t, 17.0)} size={24}>
          BOBBY FISCHER
        </Label>
      </At>
      <At x={SX} y={g + 60}>
        <Label s={s(t, 17.6)} size={24}>
          BORIS SPASSKY
        </Label>
      </At>
      <At x={SX + 130} y={g - 160}>
        <Label s={s(t, 21.0)} size={16} dim={0.7}>
          SOVIET PREPARATION
        </Label>
      </At>
      <At x={FX} y={g - 330}>
        <Label s={s(t, 24.2)} size={22} dim={1 - ease(t, 25.9, 0.3)}>
          LATE
        </Label>
      </At>
      {/* scoreboard */}
      <At x={W / 2} y={790}>
        <div style={{ ...pop(s(t, 29.4)), opacity: Math.min(1, s(t, 29.4) * 1.4) * (1 - ease(t, 36.6, 0.3)), display: "flex", gap: 30, alignItems: "center", fontSize: 40, fontWeight: 900, letterSpacing: "0.1em", whiteSpace: "nowrap", textShadow: "0 0 20px rgba(255,255,255,0.6)" }}>
          <span>FISCHER {score[0]}</span>
          <span style={{ opacity: 0.5 }}>·</span>
          <span>SPASSKY {score[1]}</span>
        </div>
      </At>
      <At x={W / 2} y={790}>
        <Label s={s(t, 36.82)} size={36}>
          FISCHER STARTS WINNING
        </Label>
      </At>
      <At x={W / 2} y={965}>
        <Label s={s(t, 31.0)} size={22} dim={1 - ease(t, 33.4, 0.3)}>
          GAME 2: FISCHER DIDN&apos;T SHOW UP
        </Label>
      </At>
      <At x={W / 2} y={965}>
        <Label s={s(t, 38.5)} size={22}>
          OPENINGS HE HAD ALMOST NEVER USED
        </Label>
      </At>
    </Scene>
  );
};

/* Spassky rattled; Fischer world champion, 12½–8½. */
const Champion: React.FC<SP> = ({ start, end }) => {
  const t = useT(start);
  const s = useSpring();
  const g = 820;
  const fall = ease(t, 42.05, 0.6);
  return (
    <Scene start={start} end={end} push={0.08} focus={[FX, 600]}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Ground y={g} x1={260} x2={1660} />
        <Board t={t} surprise={1} />
        <Person t={t} x={SX} y={g - 2} scale={1.35} tilt={fall * 75} dim={fall > 0.5} opacity={1 - 0.5 * fall} />
        <Rays x={FX} y={g - 110} p={ease(t, 45.2, 0.5)} t={t} r={100} />
        <Person t={t} x={FX} y={g - 2} scale={1.35} hat={t > 45.2 ? "crown" : "none"} />
        <Shock x={FX} y={g - 110} t={t} at={45.2} r={240} />
      </svg>
      <At x={SX} y={g + 60}>
        <Label s={s(t, 42.05)} size={24}>
          RATTLED · OFF BALANCE
        </Label>
      </At>
      <At x={W / 2} y={150} gap={14}>
        <Pill s={s(t, 45.2)}>WORLD CHAMPION</Pill>
        <Label s={s(t, 45.6)} size={26}>
          FISCHER 12½ · SPASSKY 8½
        </Label>
      </At>
    </Scene>
  );
};

const CUTS = [0, 9.1, 15.0, 41.6, 47.3, 54.9, 60.0];

export const Law17: React.FC<{ handle: string }> = ({ handle }) => (
  <LawShell
    cuts={CUTS}
    booms={[2.35, 12.3, 31.0, 39.5, 42.05, 45.2, 55.3]}
    voiceover="law17-voiceover.mp3"
    scenes={[
      {
        name: "Title",
        render: (p) => (
          <LawTitle
            {...p}
            num={17}
            numAt={2.35}
            lines={[
              { text: "KEEP OTHERS", at: 4.19, size: 110 },
              { text: "OFF BALANCE", at: 4.9, size: 110 },
              { text: "CULTIVATE AN AIR OF UNPREDICTABILITY", at: 6.42, size: 54 },
            ]}
          />
        ),
      },
      { name: "Break the pattern", render: (p) => <Pattern {...p} /> },
      { name: "Fischer vs Spassky", render: (p) => <Match {...p} /> },
      { name: "World champion", render: (p) => <Champion {...p} /> },
      {
        name: "Lesson",
        render: (p) => (
          <Statement
            {...p}
            lines={[
              { text: "DON'T BE SO EASY TO READ", at: 47.73, size: 84 },
              { text: "A LITTLE MYSTERY", at: 49.98, size: 110 },
              { text: "KEEPS YOU IN CONTROL", at: 52.62, size: 80 },
            ]}
            sweepAt={53.2}
          />
        ),
      },
      { name: "Outro", render: (p) => <SeriesOutro {...p} handle={handle} kicker="NEXT UP" title="LAW 18" titleAt={55.25} followAt={57.7} /> },
    ]}
  />
);

export const LAW17_SECONDS = CUTS[CUTS.length - 1];
