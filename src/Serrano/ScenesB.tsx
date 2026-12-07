import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { punchAt, punches } from "./anim";
import { Arena, FrontRopes, Gym, RingBack, Stadium } from "./Backgrounds";
import { AMANDA, AMANDA_KID, Fighter, JORDAN, Place, rival, SHADOW } from "./Characters";
import { Belt, Confetti, FloorArrow, Flash, Impact, NumCircle, SpeedLines, StatBar, Tag } from "./Fx";
import { SceneFrame } from "./SceneFrame";
import { C, ci, easeIn, easeOut, fontFamily, pop } from "./theme";

type P = { dur: number };

const big = (size: number, color = C.yellow, stroke = C.darkRed): React.CSSProperties => ({
  fontFamily,
  fontSize: size,
  lineHeight: 1,
  color,
  WebkitTextStroke: `${Math.round(size * 0.06)}px ${stroke}`,
  paintOrder: "stroke fill",
  textShadow: `0 ${size * 0.04}px 0 ${C.ink}`,
});

/* ---------- 9: Mentor ---------- */
export const Mentor: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const cut = 72;
  const kidHits = [24, 48];
  const adultHits = [96, 120];
  return (
    <SceneFrame dur={dur} shakeAt={adultHits} caption={{ text: "[JORDAN MALDONADO]: SU CUÑADO. SU ENTRENADOR [DESDE LOS 12]." }}>
      {f < cut ? <Gym /> : <RingBack />}
      <Place x={735} y={1560} height={720}>
        <Fighter look={JORDAN} height={720} flip pose={{ guard: true, bob: Math.sin(f / 7) * 3 }} />
      </Place>
      {f < cut ? (
        <Place x={400} y={1560} height={600}>
          <Fighter look={AMANDA_KID} height={600} pose={{ guard: true, punch: punches(f, kidHits, 4), sway: f / 6 }} />
        </Place>
      ) : (
        <Place x={400} y={1560} height={760}>
          <Fighter look={AMANDA} height={760} pose={{ punch: punches(f, adultHits, 4), sway: f / 7 }} />
        </Place>
      )}
      {kidHits.map((t) => <Impact key={t} x={630} y={1130} at={t} size={0.4} hold={5} />)}
      {adultHits.map((t) => <Impact key={t} x={640} y={1050} at={t} size={0.55} hold={6} />)}
      {f >= cut ? <FrontRopes /> : null}
      <Flash at={cut} dur={5} />
      <Tag text="JORDAN MALDONADO" x={700} y={760} at={8} hot size={62} rot={3} />
      <Tag text="DESDE LOS 12" x={300} y={880} at={40} size={62} />
    </SceneFrame>
  );
};

/* ---------- top-down fighter token ---------- */
const Token: React.FC<{ x: number; y: number; color: string; angle: number; reach?: number }> = ({ x, y, color, angle, reach = 0 }) => (
  <svg width={300} height={300} viewBox="-150 -150 300 300" style={{ position: "absolute", left: x - 150, top: y - 150, transform: `rotate(${angle}deg)`, overflow: "visible" }}>
    <ellipse rx={78} ry={44} fill={color} stroke={C.ink} strokeWidth={8} />
    <circle cx={0} cy={0} r={34} fill="#2a1a12" stroke={C.ink} strokeWidth={6} />
    <circle cx={60 + reach * 110} cy={-34} r={26} fill={color === "#9aa0aa" ? "#555" : C.red} stroke={C.ink} strokeWidth={6} />
    <circle cx={52} cy={30} r={26} fill={color === "#9aa0aa" ? "#555" : C.red} stroke={C.ink} strokeWidth={6} />
  </svg>
);

/* ---------- 10: Arma 1 Zurda ---------- */
export const Zurda: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const m = ci(f, [44, 76], [0, 1], easeOut);
  const ax = 400 + m * 320;
  const ay = 1360 - Math.sin(m * Math.PI) * 120 - m * 200;
  const rx = 620 - m * 190;
  const ry = 1000 + m * 20;
  const aAng = (Math.atan2(ry - ay, rx - ax) * 180) / Math.PI;
  const hit = 86;
  return (
    <SceneFrame dur={dur} shakeAt={[hit]} caption={{ text: "[1] ZURDA — NADIE ENTRENA PARA PELEAR CONTRA UNA ZURDA." }}>
      <Stadium dim={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <rect x={160} y={780} width={760} height={760} fill="#13254f" stroke={C.ink} strokeWidth={10} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={170 + i * 16} y={790 + i * 16} width={740 - i * 32} height={740 - i * 32} fill="none" stroke={[C.red, C.white, C.blue][i]} strokeWidth={9} />
        ))}
        {[
          [160, 780],
          [920, 780],
          [160, 1540],
          [920, 1540],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={26} fill={i % 3 === 0 ? C.red : C.blue} stroke={C.ink} strokeWidth={7} />
        ))}
      </svg>
      <FloorArrow d="M 600 940 Q 500 900 440 930" at={18} len={300} color="#cfd3da" />
      <FloorArrow d="M 420 1460 Q 640 1440 740 1260" at={34} len={420} />
      <Token x={rx} y={ry} color="#9aa0aa" angle={aAng + 180} />
      <Token x={ax} y={ay} color={C.red} angle={aAng} reach={punchAt(f, hit, 8)} />
      <Impact x={(ax + rx) / 2 - 20} y={(ay + ry) / 2} at={hit} size={0.5} />
      <NumCircle n={1} x={250} y={1640} at={4} r={80} />
      <Tag text="ZURDA" x={560} y={1640} at={8} hot size={86} />
    </SceneFrame>
  );
};

/* ---------- 11: Arma 2 Pegada ---------- */
export const Pegada: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hits = [26, 46, 66, 86, 106];
  const ko = Math.round(ci(f, [20, 100], [0, 32], easeOut));
  return (
    <SceneFrame dur={dur} shakeAt={hits} caption={{ text: "[2] PEGADA — [32 NOCAUTS], EMPATADA CON EL RÉCORD DE TODOS LOS TIEMPOS." }}>
      <Stadium />
      <Place x={300} y={1600} height={720}>
        <Fighter look={AMANDA} height={720} pose={{ punch: punches(f, hits, 4), rear: punches(f, hits.map((t) => t + 10), 3), sway: f / 6 }} />
      </Place>
      {hits.map((t) => (
        <React.Fragment key={t}>
          <SpeedLines x={500} y={1080} from={t - 5} to={t + 3} />
          <Impact x={540} y={1070} at={t} size={0.5} hold={6} />
        </React.Fragment>
      ))}
      <div style={{ position: "absolute", left: 600, top: 700, width: 440, textAlign: "center" }}>
        <div style={{ ...big(330), transform: `scale(${hits.some((t) => f >= t && f < t + 4) ? 1.08 : 1})` }}>{ko}</div>
        <div style={big(120, C.white, C.red)}>KO</div>
      </div>
      <StatBar label="PODER" x={600} y={1200} w={440} segs={8} filled={8} at={24} perSeg={9} flash />
      <NumCircle n={2} x={140} y={780} at={4} r={76} />
      <Tag text="PEGADA" x={380} y={780} at={8} hot size={76} />
      <Tag text="32 KO" x={820} y={1490} at={100} hot size={80} rot={4} />
    </SceneFrame>
  );
};

/* ---------- 12: Arma 3 Siete pesos ---------- */
const STEPS = Array.from({ length: 7 }).map((_, i) => ({ x: 170 + i * 124, y: 1540 - i * 100 }));
const SHORTS: [string, string][] = [
  ["#2E9E44", "#fff"],
  ["#6B2FA8", "#fff"],
  ["#1E4FD8", "#fff"],
  ["#F28C00", "#111"],
  ["#0F8A5F", "#fff"],
  ["#888888", "#111"],
  ["#F2C200", "#1E8C3A"],
];

export const SietePesos: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 22;
  const every = 18;
  const k = Math.max(0, Math.min(6, (f - t0) / every));
  const i0 = Math.floor(k);
  const i1 = Math.min(6, i0 + 1);
  const frac = k - i0;
  const ax = STEPS[i0].x + (STEPS[i1].x - STEPS[i0].x) * frac;
  const ay = STEPS[i0].y + (STEPS[i1].y - STEPS[i0].y) * frac - Math.sin(frac * Math.PI) * 90;
  const step = Math.round(k);
  const rh = 380 + step * 55;
  return (
    <SceneFrame dur={dur} caption={{ text: "[3] SIETE PESOS — DE [115] A [140 LIBRAS], NUNCA SABES EN QUÉ PESO VA A APARECER." }}>
      <Stadium />
      <Place x={250} y={1300} height={rh} opacity={0.9}>
        <Fighter look={rival(SHORTS[step])} height={rh} pose={{ bob: Math.sin(f / 6) * 4 }} />
      </Place>
      {STEPS.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x - 62, top: p.y, width: 124, height: 1920 - p.y, background: "linear-gradient(180deg,#2a2a3a,#101018)", border: `6px solid ${C.ink}` }}>
          <div style={{ position: "absolute", left: -2, top: 10, transform: "scale(0.92)" }}>
            <Belt w={118} lit={step >= i ? 1 : 0.15} />
          </div>
        </div>
      ))}
      <Place x={ax} y={ay} height={300}>
        <Fighter look={AMANDA} height={300} pose={{ sway: f / 5 }} />
      </Place>
      <NumCircle n={3} x={140} y={680} at={4} r={70} />
      <Tag text="SIETE PESOS" x={400} y={680} at={8} hot size={70} />
      <Tag text="115 LB" x={180} y={1650} at={14} size={60} />
      <Tag text="140 LB" x={910} y={1060} at={t0 + every * 6} hot size={64} rot={4} />
    </SceneFrame>
  );
};

/* ---------- 13: Primer título ---------- */
export const PrimerTitulo: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const h1 = 46;
  const h2 = 60;
  const cardX = ci(f, [0, 8, 22, 30], [1200, 0, 0, -1300]);
  const fall = ci(f, [h2 + 2, h2 + 16], [0, 82], easeIn);
  const beltOn = f >= 92;
  return (
    <SceneFrame dur={dur} shakeAt={[h1, h2]} caption={{ text: "ASÍ GANÓ SU PRIMER TÍTULO: [SEGUNDO ROUND], KIMBERLY CONNOR AL PISO." }}>
      <RingBack />
      <Place x={380} y={1560} height={760}>
        <Fighter look={AMANDA} height={760} belt={beltOn} pose={{ rear: punchAt(f, h1, 4), punch: punchAt(f, h2, 8), raise: ci(f, [92, 102], [0, 1]), sway: f / 7 }} />
      </Place>
      <Place x={690} y={1560} height={770} rotate={fall}>
        <Fighter look={rival(["#6B2FA8", "#FFFFFF"], "#C99A78", "#3a2214")} height={770} flip />
      </Place>
      <SpeedLines x={590} y={1000} from={h2 - 6} to={h2 + 4} />
      <Impact x={600} y={1000} at={h1} size={0.6} hold={8} />
      <Impact x={630} y={990} at={h2} />
      <FrontRopes />
      {beltOn ? <Flash at={92} dur={6} color={C.yellow} /> : null}
      <Confetti at={94} n={40} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", transform: `translateX(${cardX}px) skewX(-10deg)` }}>
        <span style={{ display: "inline-block", background: C.red, border: `10px solid ${C.ink}`, padding: "10px 60px", ...big(150, C.white, C.ink) }}>ROUND 2</span>
      </div>
      <Tag text="2011" x={170} y={780} at={34} size={70} />
      <Tag text="ROUND 2" x={880} y={780} at={36} hot size={66} rot={4} />
    </SceneFrame>
  );
};

/* ---------- 14: Madison Square Garden ---------- */
export const Garden: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const z = ci(f, [0, 100], [1.7, 1], easeOut);
  return (
    <SceneFrame dur={dur} caption={{ text: "EL GARDEN, [2022]. LA PRIMERA PELEA DE MUJERES EN ENCABEZAR EL MADISON SQUARE GARDEN." }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 1200px" }}>
        <Arena />
      </AbsoluteFill>
      <Place x={ci(f, [0, dur], [80, 520])} y={1660} height={440}>
        <Fighter look={AMANDA} height={440} pose={{ walk: f / 3.5, sway: f / 6 }} />
      </Place>
      <Tag text="MSG 2022" x={280} y={780} at={20} hot size={80} />
      <Tag text="PRIMERA VEZ EN LA HISTORIA" x={540} y={930} at={80} size={60} rot={2} />
    </SceneFrame>
  );
};

/* ---------- 15: Katie Taylor ---------- */
const MiniBar: React.FC<{ label: string; y: number; at: number }> = ({ label, y, at }) => {
  const f = useCurrentFrame();
  const w = ci(f, [at, at + 14], [0, 1], easeOut);
  if (f < at - 4) return null;
  return (
    <div style={{ position: "absolute", left: 120, top: y, width: 840, display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ width: 360, fontFamily, fontSize: 52, color: C.white, WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill" }}>{label}</div>
      <div style={{ flex: 1, height: 46, background: "#22222c", border: `6px solid ${C.ink}`, outline: `3px solid ${C.white}` }}>
        <div style={{ width: `${w * 100}%`, height: "100%", background: "#19c37d", boxShadow: "0 0 18px #19c37d" }} />
      </div>
    </div>
  );
};

export const Taylor: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const bolt = f >= 12 && Math.floor(f / 3) % 3 !== 0;
  return (
    <SceneFrame dur={dur} caption={{ text: "ENFRENTE: [KATIE TAYLOR]. INVICTA, ORO OLÍMPICO, LA MEJOR LIBRA POR LIBRA." }}>
      <RingBack floorY={1900} />
      <Place x={360} y={1900} height={1150}>
        <Fighter look={AMANDA} height={1150} pose={{ bob: Math.sin(f / 8) * 3, sway: f / 9 }} />
      </Place>
      <Place x={720} y={1900} height={1150}>
        <Fighter look={rival(["#0F8A5F", "#FFFFFF"], "#F0C9A8", "#5a3a22")} height={1150} flip pose={{ bob: Math.sin(f / 8 + 1) * 3 }} />
      </Place>
      {bolt ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <polygon points="560,860 500,960 550,965 480,1080 600,940 548,935 610,860" fill={C.yellow} stroke={C.ink} strokeWidth={7} />
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: 80, top: 1250, width: 920, height: 400, background: "rgba(5,6,12,0.82)", border: `8px solid ${C.ink}`, outline: `4px solid #19c37d` }} />
      <MiniBar label="INVICTA" y={1300} at={60} />
      <MiniBar label="ORO OLÍMPICO" y={1420} at={74} />
      <MiniBar label="LIBRA X LIBRA" y={1540} at={88} />
      <Tag text="KATIE TAYLOR" x={760} y={1225} at={30} hot size={58} rot={2} />
      <Tag text="MSG" x={150} y={1225} at={6} size={58} />
    </SceneFrame>
  );
};

/* ---------- 16: 12 x 3 + Danila Ramos ---------- */
export const DoceXTres: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const cut = 108;
  const rounds = f < 38 ? 10 : f < 50 ? 11 : 12;
  const mins = f < 70 ? "2:00" : "3:00";
  const hits = [118, 130, 142];
  const raise = ci(f, [150, 160], [0, 1], easeOut);
  const Panel: React.FC<{ label: string; value: string; x: number; changeAt: number[] }> = ({ label, value, x, changeAt }) => {
    const bump = changeAt.some((t) => f >= t && f < t + 5) ? 1.15 : 1;
    return (
      <div style={{ position: "absolute", left: x, top: 640, width: 430, background: "#05060c", border: `8px solid ${C.ink}`, outline: `5px solid ${C.red}`, textAlign: "center", padding: "12px 0" }}>
        <div style={big(48, C.white, C.ink)}>{label}</div>
        <div style={{ ...big(200), transform: `scale(${bump})` }}>{value}</div>
      </div>
    );
  };
  return (
    <SceneFrame dur={dur} shakeAt={f >= cut ? hits : []} caption={{ text: "EN [2023] PIDIÓ PELEAR COMO LOS HOMBRES: [12 ROUNDS DE 3 MINUTOS]. NADIE LO HABÍA HECHO. [GANÓ].", size: 86, framesPerWord: 9 }}>
      <RingBack />
      {f < cut ? (
        <>
          <Place x={380} y={1560} height={620}>
            <Fighter look={AMANDA} height={620} pose={{ bob: Math.sin(f / 7) * 4, sway: f / 8 }} />
          </Place>
          <Place x={660} y={1560} height={660}>
            <Fighter look={JORDAN} height={660} flip />
          </Place>
          <FrontRopes />
          <Panel label="ROUNDS" value={String(rounds)} x={70} changeAt={[38, 50]} />
          <Panel label="MINUTOS" value={mins} x={580} changeAt={[70]} />
          <Tag text="12 x 3 MINUTOS" x={540} y={1690} at={76} hot size={70} />
        </>
      ) : (
        <>
          <Place x={380} y={1560} height={760}>
            <Fighter look={AMANDA} height={760} pose={{ punch: punches(f, [hits[0], hits[2]], 4), rear: punchAt(f, hits[1], 4), raise, sway: f / 7 }} />
          </Place>
          <Place x={690} y={1560} height={760} rotate={ci(f, [150, 158], [0, -6])}>
            <Fighter look={rival(["#F2C200", "#1E8C3A"], "#C68E68", "#2a1a10")} height={760} flip />
          </Place>
          {hits.map((t) => (
            <React.Fragment key={t}>
              <SpeedLines x={590} y={1000} from={t - 5} to={t + 3} />
              <Impact x={620} y={995} at={t} size={0.6} hold={6} />
            </React.Fragment>
          ))}
          <FrontRopes />
          <Flash at={cut} dur={4} />
          <Flash at={150} dur={8} color={C.yellow} />
          <Confetti at={152} />
          <Tag text="DANILA RAMOS" x={760} y={760} at={cut + 4} size={62} rot={3} />
          <Tag text="2023" x={190} y={760} at={cut + 4} hot size={70} />
        </>
      )}
    </SceneFrame>
  );
};

/* ---------- spotlight stage for the "secret" ---------- */
const Spot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#030306" }}>
    <svg width={1080} height={1920}>
      <defs>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff2d6" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#fff2d6" stopOpacity={0.05} />
        </linearGradient>
      </defs>
      <polygon points="470,0 610,0 900,1640 180,1640" fill="url(#cone)" />
      <ellipse cx={540} cy={1640} rx={360} ry={60} fill="#fff2d6" opacity={0.25} />
    </svg>
  </AbsoluteFill>
);

/* ---------- 17: Secreto A ---------- */
export const SecretoA: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <SceneFrame dur={dur} caption={{ text: "SU SECRETO NO ERA [LA PEGADA].", size: 118 }}>
      <Spot />
      <Place x={540} y={1650} height={880}>
        <Fighter look={AMANDA} height={880} pose={{ bob: Math.sin(f / 10) * 4, sway: f / 12 }} />
      </Place>
    </SceneFrame>
  );
};

/* ---------- 18: Secreto B ---------- */
const ORBIT = ["115 LB", "12 x 3 MINUTOS", "140 LB", "7 DIVISIONES"];
export const SecretoB: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const items = ORBIT.map((t, i) => {
    const a = f / 26 + (i / ORBIT.length) * Math.PI * 2;
    return { t, x: 540 + Math.cos(a) * 380, y: 1180 + Math.sin(a) * 200, front: Math.sin(a) > 0, scale: 0.8 + (Math.sin(a) + 1) * 0.15, i };
  });
  const tag = (it: (typeof items)[number]) => (
    <div key={it.t} style={{ position: "absolute", left: it.x, top: it.y, transform: `translate(-50%,-50%) scale(${it.scale * pop(f, 6 + it.i * 6)})`, opacity: it.front ? 1 : 0.55 }}>
      <div style={{ fontFamily, fontSize: 64, color: C.yellow, padding: "10px 26px", border: `5px solid #6fe3ff`, background: "rgba(20,60,90,0.55)", boxShadow: "0 0 30px #6fe3ff", whiteSpace: "nowrap", WebkitTextStroke: `6px ${C.darkRed}`, paintOrder: "stroke fill" }}>{it.t}</div>
    </div>
  );
  return (
    <SceneFrame dur={dur} caption={{ text: "ERA QUE NUNCA PELEABA EN [UN SOLO PESO], NI CON [UNA SOLA REGLA]." }}>
      <Spot />
      {items.filter((i) => !i.front).map(tag)}
      <Place x={540} y={1650} height={820}>
        <Fighter look={AMANDA} height={820} pose={{ bob: Math.sin(f / 10) * 4, sway: f / 12 }} />
      </Place>
      {items.filter((i) => i.front).map(tag)}
    </SceneFrame>
  );
};

/* ---------- 19: Secreto C: 7 doors ---------- */
export const SecretoC: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const gap = 340;
  const worldW = 200 + gap * 7;
  const pan = ci(f, [10, 165], [0, -(worldW - 1080)]);
  const amandaWorldX = 540 - pan;
  const passed = Array.from({ length: 7 }).filter((_, i) => amandaWorldX > 230 + i * gap).length;
  return (
    <SceneFrame dur={dur} caption={{ text: "MIENTRAS LAS DEMÁS SE QUEDABAN EN UNA DIVISIÓN, ELLA SE MUDABA DE PESO… [Y SE LLEVABA EL CINTURÓN].", size: 84 }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#120d18 0%,#24181a 60%,#3a2618 60%,#24170f 100%)" }} />
      <div style={{ position: "absolute", left: pan, top: 0, width: worldW, height: 1920 }}>
        {Array.from({ length: 7 }).map((_, i) => {
          const open = i < passed;
          return (
            <div key={i} style={{ position: "absolute", left: 120 + i * gap, top: 950, width: 220, height: 440, background: open ? "#ffe7a8" : "#5a3524", border: `10px solid ${C.ink}`, boxShadow: open ? "0 0 60px #ffd27a" : undefined }}>
              <div style={{ position: "absolute", left: 160, top: 210, width: 22, height: 22, borderRadius: 11, background: C.gold, border: `4px solid ${C.ink}` }} />
              <div style={{ position: "absolute", left: 20, top: 30, width: 160, height: 70, background: "#f4f1ea", border: `5px solid ${C.ink}`, fontFamily, fontSize: 48, textAlign: "center", lineHeight: "62px" }}>
                {i === 0 ? "115 LB" : i === 6 ? "140 LB" : ""}
              </div>
            </div>
          );
        })}
      </div>
      <Place x={540} y={1560} height={560}>
        <Fighter look={AMANDA} height={560} belt={passed > 0} pose={{ walk: f < 165 ? f / 3.2 : undefined, sway: f / 6 }} />
      </Place>
      <div style={{ position: "absolute", left: 0, top: 1590 }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 50 + i * 140, transform: i === passed - 1 ? `scale(${ci(f % 1000, [0, 1], [1, 1])})` : undefined }}>
            <Belt w={120} lit={i < passed ? 1 : 0.15} />
          </div>
        ))}
      </div>
      {f >= 168 ? <Flash at={168} dur={6} color={C.yellow} /> : null}
    </SceneFrame>
  );
};

/* ---------- 20: Tesis A ---------- */
export const TesisA: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <SceneFrame dur={dur} caption={{ text: "EL BOXEO NO LO GANA [LA MÁS GRANDE].", size: 140 }}>
      <Stadium dim={0.35} />
      <Place x={720} y={1900} height={1450}>
        <Fighter look={SHADOW} height={1450} flip pose={{ bob: Math.sin(f / 9) * 6 }} />
      </Place>
      <Place x={330} y={1640} height={700}>
        <Fighter look={AMANDA} height={700} pose={{ bob: Math.sin(f / 7) * 4, sway: f / 8 }} />
      </Place>
    </SceneFrame>
  );
};

/* ---------- 21: Tesis B ---------- */
export const TesisB: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hit = 114;
  const step = ci(f, [20, 110], [0, 1], easeOut);
  const sh = 1450 - step * 850;
  return (
    <SceneFrame dur={dur} shakeAt={[hit]} caption={{ text: "LO GANA LA QUE PELEA [DONDE SEA], [COMO SEA], Y [NUNCA SE ACHICA].", size: 118 }}>
      <Stadium dim={0.35} />
      <Place x={720 + step * 60} y={1900 - step * 260} height={sh} opacity={1 - step * 0.35}>
        <Fighter look={SHADOW} height={sh} flip />
      </Place>
      <Place x={330 + step * 150} y={1640} height={700 + step * 120}>
        <Fighter look={AMANDA} height={700 + step * 120} pose={{ punch: punchAt(f, hit, 10), sway: f / 8 }} />
      </Place>
      <SpeedLines x={700} y={1180} from={hit - 6} to={hit + 4} />
      <Impact x={760} y={1180} at={hit} size={1.1} hold={20} />
    </SceneFrame>
  );
};
