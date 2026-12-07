import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { punchAt } from "./anim";
import { Brooklyn, FrontRopes, Gym, RingBack, Stadium } from "./Backgrounds";
import { AMANDA, AMANDA_KID, CINDY, Fighter, Place, rival, SHADOW } from "./Characters";
import { Belt, BeltRow, Confetti, FloorArrow, Flash, Impact, SpeedLines, StatBar, Tag } from "./Fx";
import { SceneFrame } from "./SceneFrame";
import { C, ci, easeIn, easeOut, fontFamily, pop } from "./theme";

type P = { dur: number };

const bigText = (size: number, color = C.yellow, stroke = C.darkRed): React.CSSProperties => ({
  fontFamily,
  fontSize: size,
  lineHeight: 1,
  color,
  WebkitTextStroke: `${Math.round(size * 0.06)}px ${stroke}`,
  paintOrder: "stroke fill",
  textShadow: `0 ${size * 0.04}px 0 ${C.ink}`,
});

/* ---------- 1 / 22: Title card (hook + loop end) ---------- */
const STAR = Array.from({ length: 28 })
  .map((_, i) => {
    const r = i % 2 === 0 ? 560 : 300;
    const a = (i / 28) * Math.PI * 2;
    return `${540 + Math.cos(a) * r},${560 + Math.sin(a) * r * 0.75}`;
  })
  .join(" ");

export const TitleCard: React.FC<P & { mode: "full" | "static" }> = ({ dur, mode }) => (
  <SceneFrame
    dur={dur}
    flash={false}
    zoom={mode === "full" ? [1, 1.05] : [1.03, 1]}
    caption={{ text: "¿POR QUÉ NADIE PODÍA CON [AMANDA SERRANO]?", size: 150, top: 200, mode, start: 2, framesPerWord: 7 }}
  >
    <Stadium />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="tglow" cx="50%" cy="62%" r="50%">
          <stop offset="0%" stopColor={C.amber} stopOpacity={0.75} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
        </radialGradient>
      </defs>
      <polygon points={STAR} fill={C.red} stroke={C.ink} strokeWidth={14} opacity={0.9} />
      <circle cx={540} cy={1250} r={700} fill="url(#tglow)" />
    </svg>
    <Place x={560} y={2330} height={1700}>
      <Fighter look={AMANDA} height={1700} pose={{ punch: 0 }} />
    </Place>
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,6,12,0.75) 0%, rgba(5,6,12,0) 25%)" }} />
  </SceneFrame>
);

/* ---------- 2: Origen A ---------- */
const ISLAND =
  "M 130 1120 L 210 1080 L 330 1085 L 420 1060 L 560 1070 L 690 1062 L 800 1080 L 900 1095 L 960 1130 L 940 1170 L 880 1200 L 900 1230 L 800 1250 L 660 1262 L 520 1258 L 400 1270 L 280 1255 L 190 1240 L 140 1210 L 120 1170 Z";

export const OrigenA: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const cut = 78;
  const pinY = ci(f, [12, 22], [500, 1095], easeIn);
  return (
    <SceneFrame dur={dur} shakeAt={[22]} caption={{ text: "NACIÓ EN [CAROLINA, PUERTO RICO]…", size: 104 }}>
      {f < cut ? (
        <AbsoluteFill style={{ transform: `scale(${ci(f, [0, cut], [1, 1.18])})`, transformOrigin: "760px 1120px" }}>
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #12406b 0%, #081a33 60%, #050b18 100%)" }} />
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            {Array.from({ length: 22 }).map((_, i) => (
              <path key={i} d={`M 0 ${700 + i * 50} Q 270 ${690 + i * 50 + Math.sin(f / 10 + i) * 8} 540 ${700 + i * 50} T 1080 ${700 + i * 50}`} stroke="#1d5a8f" strokeWidth={3} fill="none" opacity={0.35} />
            ))}
            <path d={ISLAND} fill="#2f8f4e" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" transform="translate(0 30)" />
            <path d={ISLAND} fill="#3fb565" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
            <g transform={`translate(800 ${pinY})`}>
              <path d="M 0 0 C -60 -70 -60 -150 0 -150 C 60 -150 60 -70 0 0 Z" fill={C.red} stroke={C.ink} strokeWidth={9} />
              <circle cx={0} cy={-98} r={22} fill={C.white} stroke={C.ink} strokeWidth={6} />
            </g>
          </svg>
          <Impact x={800} y={1095} at={22} size={0.55} />
          <Tag text="CAROLINA, PUERTO RICO" x={540} y={1420} at={26} hot size={70} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <Brooklyn />
          <Place x={ci(f, [cut, dur], [180, 620])} y={1640} height={560}>
            <Fighter look={AMANDA_KID} height={560} pose={{ walk: f / 3.2, sway: f / 6 }} />
          </Place>
          <Flash at={cut} dur={5} />
        </AbsoluteFill>
      )}
    </SceneFrame>
  );
};

/* ---------- 3: Origen B ---------- */
export const OrigenB: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const cx = ci(f, [0, 80], [-120, 720]);
  const kx = ci(f, [10, 95], [-260, 370]);
  const cWalk = f < 80 ? f / 3.2 : undefined;
  const kWalk = f < 95 ? f / 3.2 : undefined;
  return (
    <SceneFrame dur={dur} caption={{ text: "Y A LOS [12 AÑOS] SIGUIÓ A SU HERMANA A UN GIMNASIO PEQUEÑO EN [QUEENS]." }}>
      <Gym />
      <Place x={cx} y={1600} height={700}>
        <Fighter look={CINDY} height={700} pose={{ walk: cWalk }} />
      </Place>
      <Place x={kx} y={1600} height={560}>
        <Fighter look={AMANDA_KID} height={560} pose={{ walk: kWalk, sway: f / 6 }} />
      </Place>
      <FloorArrow d="M 380 1690 Q 560 1760 700 1680" at={96} len={420} />
      <Tag text="12 AÑOS" x={360} y={930} at={30} hot size={80} />
      <Tag text="QUEENS" x={800} y={760} at={118} size={64} rot={3} />
    </SceneFrame>
  );
};

/* ---------- 4: Debut ---------- */
export const Debut: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hit = 82;
  const secs = Math.floor(ci(f, [6, 76], [0, 64]));
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  const frozen = f >= 76;
  const fall = ci(f, [hit + 2, hit + 16], [0, 82], easeIn);
  return (
    <SceneFrame dur={dur} shakeAt={[hit]} caption={{ text: "DEBUTÓ EN [2011]… Y NOQUEÓ EN [1:04] DEL PRIMER ROUND.", size: 96 }}>
      <RingBack />
      <Place x={380} y={1560} height={760}>
        <Fighter look={AMANDA} height={760} pose={{ punch: punchAt(f, hit, 10), bob: Math.sin(f / 6) * 5, sway: f / 8 }} />
      </Place>
      <Place x={690} y={1560} height={760} rotate={fall}>
        <Fighter look={rival(["#2E9E44", "#FFFFFF"])} height={760} flip pose={{ bob: Math.sin(f / 6 + 2) * 5 }} />
      </Place>
      <SpeedLines x={590} y={1000} from={hit - 6} to={hit + 4} />
      <Impact x={630} y={990} at={hit} />
      <FrontRopes />
      <div style={{ position: "absolute", left: 540, top: 600, transform: "translate(-50%,-50%)", background: "#05060c", border: `8px solid ${C.ink}`, outline: `5px solid ${frozen ? C.red : "#444"}`, padding: "10px 34px", textAlign: "center" }}>
        <div style={{ ...bigText(40, C.white, C.ink) }}>ROUND 1</div>
        <div style={{ ...bigText(120, frozen && Math.floor(f / 5) % 2 === 0 ? C.yellow : "#ff4d3d", C.darkRed), fontVariantNumeric: "tabular-nums" }}>{clock}</div>
      </div>
      <Tag text="2011" x={170} y={760} at={14} hot size={74} />
      <Tag text="1:04" x={880} y={760} at={hit + 4} hot size={74} rot={4} />
      <Tag text="ROUND 1" x={540} y={1700} at={hit + 10} size={60} rot={-2} />
    </SceneFrame>
  );
};

/* ---------- 5: Siete divisiones ---------- */
export const Siete: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const land = 20;
  const y = ci(f, [4, land], [-1100, 0], easeIn);
  const squash = ci(f, [land, land + 3, land + 8], [1, 0.82, 1]);
  const ring = ci(f, [land, land + 16], [0, 1], easeOut);
  return (
    <SceneFrame dur={dur} shakeAt={[land]} caption={{ text: "ES LA ÚNICA MUJER CON TÍTULOS EN [7] DIVISIONES." }}>
      <Stadium />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <ellipse cx={540} cy={1300} rx={80 + ring * 560} ry={20 + ring * 120} fill="none" stroke={C.yellow} strokeWidth={14} opacity={1 - ring} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", transform: `translateY(${y}px) scaleY(${squash})`, transformOrigin: "50% 100%" }}>
        <span style={bigText(820)}>7</span>
      </div>
      <BeltRow y={1400} startAt={34} every={8} w={132} />
      <Tag text="7 DIVISIONES" x={540} y={1610} at={96} hot size={76} />
    </SceneFrame>
  );
};

/* ---------- 6: 9 títulos + Guinness ---------- */
export const Nueve: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const st = 64;
  const sc = ci(f, [st, st + 5], [2.6, 1], easeIn);
  return (
    <SceneFrame dur={dur} shakeAt={[st + 5]} caption={{ text: "[9 TÍTULOS] MUNDIALES. [RÉCORD GUINNESS].", size: 110 }}>
      <Stadium dim={0.25} />
      <StatBar label="TÍTULOS MUNDIALES" x={80} y={720} w={920} segs={9} filled={9} at={8} perSeg={5} />
      <div style={{ position: "absolute", left: 540, top: 1060, transform: `translate(-50%,-50%) scale(${pop(f, 56)})` }}>
        <Belt w={300} />
      </div>
      <Tag text="9 TÍTULOS" x={540} y={1240} at={56} hot size={80} />
      {f >= st ? (
        <div style={{ position: "absolute", left: 540, top: 1470, transform: `translate(-50%,-50%) rotate(-8deg) scale(${sc})`, border: `14px solid ${C.red}`, borderRadius: 18, padding: "18px 40px", ...bigText(110, C.red, C.white), WebkitTextStroke: "0px", textShadow: "none", background: "rgba(255,255,255,0.92)", whiteSpace: "nowrap" }}>
          RÉCORD GUINNESS
        </div>
      ) : null}
    </SceneFrame>
  );
};

/* ---------- 7: Pacquiao ---------- */
export const Pacquiao: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const climb = ci(f, [30, 52], [1, 0], easeOut);
  const raise = ci(f, [64, 74], [0, 1], easeOut);
  return (
    <SceneFrame dur={dur} caption={{ text: "LA SEGUNDA PERSONA EN LA HISTORIA, [DESPUÉS DE PACQUIAO], CON TÍTULOS EN [7 PESOS]." }}>
      <Stadium />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="pod" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F3C640" />
            <stop offset="100%" stopColor="#8a6508" />
          </linearGradient>
        </defs>
        <rect x={150} y={1290} width={390} height={500} fill="url(#pod)" stroke={C.ink} strokeWidth={10} />
        <rect x={540} y={1400} width={390} height={400} fill="url(#pod)" stroke={C.ink} strokeWidth={10} />
        <text x={345} y={1420} textAnchor="middle" fontFamily={fontFamily} fontSize={120} fill={C.ink}>1</text>
        <text x={735} y={1530} textAnchor="middle" fontFamily={fontFamily} fontSize={120} fill={C.ink}>2</text>
      </svg>
      <Place x={345} y={1295} height={620}>
        <Fighter look={SHADOW} height={620} />
      </Place>
      <Tag text="PACQUIAO" x={345} y={640} at={10} size={60} />
      <AbsoluteFill style={{ clipPath: "inset(0 0 520px 0)" }}>
        <Place x={735} y={1405 + climb * 700} height={620}>
          <Fighter look={AMANDA} height={620} belt pose={{ raise, sway: f / 8 }} />
        </Place>
      </AbsoluteFill>
      <Confetti at={70} />
      <Tag text="DESPUÉS DE PACQUIAO" x={540} y={1640} at={58} hot size={70} />
    </SceneFrame>
  );
};

/* ---------- 8: Pasado humilde ---------- */
export const Humilde: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hits = [22, 46, 70, 94, 118];
  const swing = hits.reduce((a, t) => (f >= t ? a + Math.sin((f - t) / 5) * 7 * Math.exp(-(f - t) / 20) : a), 0);
  const p = Math.max(...hits.map((t) => punchAt(f, t, 3)));
  const kid = (h: number) => <Fighter look={AMANDA_KID} height={h} pose={{ guard: true, punch: p, bob: Math.sin(f / 6) * 4, sway: f / 6 }} />;
  return (
    <SceneFrame dur={dur} caption={{ text: "PERO TODO EMPEZÓ EN UN GIMNASIO PEQUEÑO, DONDE [NADIE LA VEÍA]." }}>
      <Gym dark />
      {/* reflection in the mirror */}
      <div style={{ position: "absolute", left: 90, top: 720, width: 380, height: 560, overflow: "hidden", opacity: 0.35 }}>
        <div style={{ position: "absolute", left: 40, top: 80 }}>
          <div style={{ transform: "scaleX(-1)" }}>{kid(460)}</div>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`rotate(${swing} 760 560)`}>
          <line x1={760} y1={320} x2={760} y2={760} stroke="#777" strokeWidth={8} />
          <rect x={680} y={760} width={170} height={520} rx={64} fill="#7a1d14" stroke={C.ink} strokeWidth={8} />
          <rect x={680} y={900} width={170} height={40} fill="#b9b2a0" stroke={C.ink} strokeWidth={5} />
          <rect x={700} y={1110} width={80} height={64} fill="#b9b2a0" stroke={C.ink} strokeWidth={5} />
        </g>
      </svg>
      <Place x={470} y={1600} height={620}>{kid(620)}</Place>
      {Array.from({ length: 26 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 360 + ((i * 53) % 360), top: 600 + ((i * 97 + f * (0.6 + (i % 3) * 0.3)) % 700), width: 5, height: 5, borderRadius: 3, background: "#ffe7a8", opacity: 0.5 }} />
      ))}
      {hits.map((t) => (
        <Impact key={t} x={690} y={1170} at={t} size={0.35} hold={5} />
      ))}
    </SceneFrame>
  );
};
