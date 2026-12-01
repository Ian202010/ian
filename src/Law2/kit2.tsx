import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily, glow, H, W } from "../OnePercent/kit";

export { fontFamily, glow, H, W };

/** Absolute voiceover time for the current frame of a scene starting at `start`. */
/**
 * Time warp: scenes are authored on the English voiceover clock. A localized
 * version maps that clock onto its own voiceover with piecewise-linear anchors
 * so the same animations land on the translated phrases.
 */
export type Warp = { toLocal: (en: number) => number; toEn: (local: number) => number };
const identity: Warp = { toLocal: (x) => x, toEn: (x) => x };
const WarpCtx = createContext<Warp>(identity);
export const WarpProvider = WarpCtx.Provider;
export const useWarp = () => useContext(WarpCtx);

const piecewise = (xs: number[], ys: number[]) => (x: number) => {
  if (x <= xs[0]) return ys[0] + (x - xs[0]);
  for (let i = 1; i < xs.length; i++) {
    if (x <= xs[i]) return ys[i - 1] + ((x - xs[i - 1]) / (xs[i] - xs[i - 1])) * (ys[i] - ys[i - 1]);
  }
  return ys[ys.length - 1] + (x - xs[xs.length - 1]);
};

/** Build a warp from [englishTime, localTime] anchor pairs (both increasing). */
export const makeWarp = (pairs: [number, number][]): Warp => {
  const en = pairs.map((p) => p[0]);
  const lo = pairs.map((p) => p[1]);
  return { toLocal: piecewise(en, lo), toEn: piecewise(lo, en) };
};

/** On-screen text translation: English string → localized string. */
const LangCtx = createContext<Record<string, string>>({});
export const LangProvider = LangCtx.Provider;
export const useTr = () => {
  const dict = useContext(LangCtx);
  return (s: string) => dict[s] ?? s;
};
/** Font scale so a longer translation occupies the same width as the original. */
export const fitScale = (raw: string, out: string, min = 0.6) =>
  out.length > raw.length ? Math.max(min, raw.length / out.length) : 1;

/** Translate a React child when it is a plain string. */
export const useTrNode = () => {
  const tr = useTr();
  return (n: React.ReactNode) => (typeof n === "string" ? tr(n) : n);
};

/** Seconds each scene starts before its cut (0 = clean cuts). */
export const SCENE_OVERLAP = 0;

/** Absolute English-clock time for the current frame of a scene starting at `start`. */
export const useT = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = useWarp();
  return w.toEn(w.toLocal(start) + frame / fps);
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Spring 0→1 starting at absolute time t0. */
export const useSpring = () => {
  const { fps } = useVideoConfig();
  return (t: number, t0: number, damping = 13, mass = 0.8, stiffness = 140) =>
    t < t0 ? 0 : spring({ frame: (t - t0) * fps, fps, config: { damping, mass, stiffness } });
};

export const lin = (t: number, a: number, b: number, from = 0, to = 1) => interpolate(t, [a, b], [from, to], clamp);
export const ease = (t: number, a: number, d = 0.5) => {
  const x = lin(t, a, a + d);
  return 1 - Math.pow(1 - x, 3);
};

/** Pop-in style driven by a spring value (0→1, may overshoot). */
export const pop = (s: number, rise = 30): React.CSSProperties => ({
  opacity: Math.min(1, s * 1.4),
  transform: `translateY(${(1 - s) * rise}px) scale(${0.6 + 0.4 * s})`,
  filter: `blur(${Math.max(0, 1 - s) * 10}px)`,
});

/** Floating dust particles, deterministic per index. */
const Particles: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    {Array.from({ length: 70 }).map((_, i) => {
      const x0 = random(`px${i}`) * W;
      const y0 = random(`py${i}`) * H;
      const sp = 8 + random(`ps${i}`) * 22;
      const r = 0.8 + random(`pr${i}`) * 2.2;
      const y = (((y0 - t * sp) % H) + H) % H;
      const x = x0 + Math.sin(t * 0.4 + i) * 18;
      const tw = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * (1 + random(`pt${i}`) * 2) + i));
      return <circle key={i} cx={x} cy={y} r={r} fill="white" opacity={tw * 0.5} />;
    })}
  </svg>
);

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "screen", pointerEvents: "none" }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 12} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter="url(#grain)" />
    </svg>
  );
};

/**
 * Scene shell: background, particles, slow camera push, zoom-blur enter/exit, vignette, grain.
 * `focus` is the camera's push-in target (px) so the zoom drifts toward the action.
 */
export const Scene: React.FC<{
  start: number;
  end: number;
  push?: number;
  focus?: [number, number];
  children: React.ReactNode;
}> = ({ start, end, push = 0.06, focus = [W / 2, H / 2], children }) => {
  const t = useT(start);
  // Clean cuts: the outgoing scene stays fully visible up to its cut and the incoming
  // scene's background is lit from its first frame, so the screen never dips to black.
  // Only the content gets a short zoom-blur entrance.
  const inP = ease(t, start, 0.35);
  const cam = 1 + push * lin(t, start, end);
  const scale = cam * (1.06 - 0.06 * inP);
  const blur = (1 - inP) * 8;
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily, color: "white", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #1d1d1d 0%, #090909 50%, #000 100%)" }}>
        <Particles t={t} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transformOrigin: `${focus[0]}px ${focus[1]}px`,
          transform: `scale(${scale})`,
          filter: `blur(${blur}px)`,
          opacity: 0.25 + 0.75 * inP,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.75) 100%)" }} />
      <Grain />
    </AbsoluteFill>
  );
};

/** Headline that springs in word by word. */
export const Words: React.FC<{
  t: number;
  at: number;
  text: string;
  size?: number;
  stagger?: number;
  dim?: number;
  style?: React.CSSProperties;
}> = ({ t, at, text: rawText, size: sizeIn = 120, stagger = 0.09, dim = 1, style }) => {
  const s = useSpring();
  const text = useTr()(rawText);
  const size = sizeIn * fitScale(rawText, text);
  return (
    <div style={{ display: "flex", gap: size * 0.32, justifyContent: "center", flexWrap: "nowrap", ...style }}>
      {text.split(" ").map((w, i) => {
        const v = s(t, at + i * stagger, 12);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontSize: size,
              fontWeight: 900,
              letterSpacing: "0.07em",
              textShadow: glow,
              whiteSpace: "nowrap",
              opacity: Math.min(1, v * 1.5) * dim,
              transform: `translateY(${(1 - v) * size * 0.5}px) rotateX(${(1 - v) * 70}deg)`,
              filter: `blur(${Math.max(0, 1 - v) * 12}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Pill: React.FC<{ s: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, children, style }) => {
  const trn = useTrNode();
  const out = trn(children);
  const k = typeof children === "string" && typeof out === "string" ? fitScale(children, out, 0.7) : 1;
  const base = typeof style?.fontSize === "number" ? style.fontSize : 28;
  return (
  <div
    style={{
      ...pop(s),
      background: "white",
      color: "black",
      borderRadius: 999,
      padding: "12px 30px",
      fontWeight: 900,
      letterSpacing: "0.14em",
      boxShadow: "0 0 30px rgba(255,255,255,0.35)",
      whiteSpace: "nowrap",
      ...style,
      fontSize: base * k,
    }}
  >
    {out}
  </div>
  );
};

export const Label: React.FC<{ s: number; children: React.ReactNode; size?: number; dim?: number; style?: React.CSSProperties }> = ({
  s,
  children,
  size = 26,
  dim = 1,
  style,
}) => {
  const trn = useTrNode();
  const out = trn(children);
  const k = typeof children === "string" && typeof out === "string" ? fitScale(children, out, 0.7) : 1;
  return (
    <div style={{ ...pop(s, 16), fontSize: size * k, fontWeight: 800, letterSpacing: "0.26em", textShadow: glow, whiteSpace: "nowrap", ...style, opacity: Math.min(1, s * 1.4) * dim }}>
      {out}
    </div>
  );
};

/** Centered absolutely positioned stack. */
export const At: React.FC<{ x: number; y: number; gap?: number; children: React.ReactNode }> = ({ x, y, gap = 18, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center", gap }}>
    {children}
  </div>
);

export type Hat = "none" | "crown" | "tophat" | "helmet" | "bicorne";

/** Animated person. (x, y) = feet. `walk` > 0 adds a step bob; `tilt` rotates around the feet. */
export const Person: React.FC<{
  x: number;
  y: number;
  t: number;
  scale?: number;
  opacity?: number;
  walk?: number;
  tilt?: number;
  hat?: Hat;
  hatLift?: number;
  dim?: boolean;
}> = ({ x, y, t, scale = 1, opacity = 1, walk = 0, tilt = 0, hat = "none", hatLift = 0, dim = false }) => {
  const bob = walk ? Math.abs(Math.sin(t * 9)) * -8 * walk : Math.sin(t * 2.2) * 1.5;
  const fill = dim ? "rgba(255,255,255,0.35)" : "white";
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`} opacity={opacity}>
      <g transform={`translate(0 ${bob})`} style={{ filter: dim ? undefined : "drop-shadow(0 0 8px rgba(255,255,255,0.55))" }}>
        <circle cx={0} cy={-62} r={14} fill={fill} />
        <path d="M -18 0 L -18 -26 Q -18 -44 0 -44 Q 18 -44 18 -26 L 18 0 Z" fill={fill} />
        {hat === "crown" ? <CrownShape y={-hatLift} fill={fill} /> : null}
        {hat === "bicorne" ? (
          <path transform={`translate(0 ${-hatLift})`} d="M -30 -70 Q 0 -104 30 -70 Q 0 -80 -30 -70 Z" fill={fill} />
        ) : null}
        {hat === "helmet" ? (
          <g transform={`translate(0 ${-hatLift})`}>
            <path d="M -17 -66 Q -17 -84 0 -84 Q 17 -84 17 -66 Z" fill={fill} />
            <path d="M -4 -84 L 0 -100 L 4 -84 Z" fill={fill} />
            <rect x={-20} y={-67} width={40} height={4} rx={2} fill={fill} />
          </g>
        ) : null}
        {hat === "tophat" ? (
          <g transform={`translate(0 ${-hatLift})`}>
            <rect x={-20} y={-80} width={40} height={5} rx={2} fill={fill} />
            <rect x={-12} y={-108} width={24} height={30} rx={2} fill={fill} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

export const CrownShape: React.FC<{ x?: number; y?: number; fill?: string; scale?: number }> = ({ x = 0, y = 0, fill = "white", scale = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${scale})`} d="M -17 -79 L -17 -98 L -8.5 -88 L 0 -102 L 8.5 -88 L 17 -98 L 17 -79 Z" fill={fill} />
);

/** Expanding ring, e.g. for impacts. */
export const Shock: React.FC<{ x: number; y: number; t: number; at: number; r?: number }> = ({ x, y, t, at, r = 160 }) => {
  const p = lin(t, at, at + 0.8);
  if (p <= 0 || p >= 1) return null;
  return <circle cx={x} cy={y} r={20 + r * (1 - Math.pow(1 - p, 3))} fill="none" stroke="white" strokeWidth={4 * (1 - p)} opacity={1 - p} />;
};

export const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

/** Horizontal light sweep: a soft diagonal band crossing the frame. */
export const Sweep: React.FC<{ t: number; at: number; width?: number; height?: number }> = ({ t, at }) => {
  const p = lin(t, at, at + 1.0);
  if (p <= 0 || p >= 1) return null;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          top: -200,
          bottom: -200,
          left: -400 + p * (W + 800),
          width: 260,
          transform: "rotate(14deg)",
          background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 50%, rgba(255,255,255,0) 100%)",
        }}
      />
    </div>
  );
};

export const Ground: React.FC<{ y: number; x1?: number; x2?: number; p?: number }> = ({ y, x1 = 260, x2 = 1660, p = 1 }) => (
  <line x1={x1} y1={y} x2={x2} y2={y} stroke="white" strokeWidth={4} {...draw(p)} />
);

/** Slowly rotating, breathing rays around a point. */
export const Rays: React.FC<{ x: number; y: number; p: number; t: number; r?: number }> = ({ x, y, p, t, r = 70 }) => (
  <g transform={`translate(${x} ${y}) rotate(${t * 12})`} opacity={p}>
    {Array.from({ length: 14 }).map((_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const k = 1 + 0.08 * Math.sin(t * 5 + i);
      return (
        <line
          key={i}
          x1={Math.cos(a) * r * 0.8}
          y1={Math.sin(a) * r * 0.8}
          x2={Math.cos(a) * r * (1.1 + 0.4 * p) * k}
          y2={Math.sin(a) * r * (1.1 + 0.4 * p) * k}
          stroke="white"
          strokeWidth={3}
          strokeLinecap="round"
        />
      );
    })}
  </g>
);

/** Firework: a rising trail, then sparks that expand, fall and fade. */
export const Burst: React.FC<{ x: number; y: number; t: number; at: number; fromY?: number }> = ({ x, y, t, at, fromY = 820 }) => {
  const rise = lin(t, at - 0.45, at);
  const p = lin(t, at, at + 1.3);
  if (rise <= 0 || p >= 1) return null;
  if (p <= 0) {
    const cy = fromY + (y - fromY) * (1 - Math.pow(1 - rise, 2));
    return <line x1={x} y1={cy} x2={x} y2={cy + 50} stroke="white" strokeWidth={3} strokeLinecap="round" opacity={0.8} />;
  }
  const n = 18;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - p * p} style={{ filter: "drop-shadow(0 0 8px white)" }}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = 120 * (1 - Math.pow(1 - p, 3));
        const gy = p * p * 60;
        return <line key={i} x1={Math.cos(a) * r * 0.7} y1={Math.sin(a) * r * 0.7 + gy} x2={Math.cos(a) * r} y2={Math.sin(a) * r + gy} stroke="white" strokeWidth={3} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** End card shared by the series: kicker, big title, follow line and a typed handle. */
export const SeriesOutro: React.FC<{
  start: number;
  end: number;
  handle: string;
  kicker?: string;
  title?: string;
  titleAt: number;
  followAt: number;
}> = ({ start, end, handle, kicker, title, titleAt, followAt }) => {
  const t = useT(start);
  const s = useSpring();
  const tr = useTr();
  // "LAW 12" → localized prefix + number.
  const trTitle = (x: string) => x.replace(/^LAW /, `${tr("LAW")} `);
  const big = s(t, titleAt, 9, 0.9, 160);
  const chars = Math.round(lin(t, followAt + 0.15, followAt + 1.05, 0, handle.length));
  return (
    <Scene start={start} end={end} push={0.04}>
      {title ? (
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <Shock x={W / 2} y={420} t={t} at={titleAt + 0.05} r={280} />
        </svg>
      ) : null}
      <At x={W / 2} y={H / 2 - 30} gap={14}>
        {kicker ? (
          <Label s={s(t, titleAt - 0.3)} size={30}>
            {kicker}
          </Label>
        ) : null}
        {title ? (
          <div style={{ fontSize: 190, fontWeight: 900, letterSpacing: "0.06em", lineHeight: 1, textShadow: "0 0 30px rgba(255,255,255,0.7), 0 0 90px rgba(255,255,255,0.3)", transform: `scale(${big})`, opacity: Math.min(1, big * 2) }}>
            {trTitle(title)}
          </div>
        ) : null}
        <Words t={t} at={followAt} text="FOLLOW FOR MORE" size={title ? 60 : 120} stagger={0.08} style={{ marginTop: title ? 26 : 0 }} />
        <div style={{ ...pop(s(t, followAt + 0.1)), marginTop: 8, display: "flex", alignItems: "center", gap: 20, border: "3px solid white", borderRadius: 999, padding: "14px 36px", minWidth: 480, boxShadow: "0 0 30px rgba(255,255,255,0.3)" }}>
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
    </Scene>
  );
};

/** Short decaying screen shake (px) around time `at`. */
export const shakeAt = (t: number, at: number, amp = 10, d = 0.45) => (t > at && t < at + d ? Math.sin(t * 90) * amp * (1 - (t - at) / d) : 0);
