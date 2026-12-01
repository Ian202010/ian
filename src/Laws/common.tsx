import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { At, H, Label, Pill, Scene, SCENE_OVERLAP, Shock, Sweep, useSpring, useT, useWarp, W, Words } from "../Law2/kit2";

export type SP = { start: number; end: number };

/** Title card: "THE 48 LAWS OF POWER" pill, "LAW n" burst, then 1–2 headline lines. */
export const LawTitle: React.FC<
  SP & { num: number; numAt: number; lines: { text: string; at: number; size?: number }[] }
> = ({ start, end, num, numAt, lines }) => {
  const t = useT(start);
  const s = useSpring();
  const n = s(t, numAt, 9, 0.9, 160);
  return (
    <Scene start={start} end={end} push={0.05}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Shock x={W / 2} y={400} t={t} at={numAt + 0.05} r={260} />
      </svg>
      <At x={W / 2} y={210}>
        <Pill s={s(t, 0.1)}>THE 48 LAWS OF POWER</Pill>
      </At>
      <At x={W / 2} y={400}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 30 }}>
          <Label s={s(t, numAt - 0.05)} size={44}>
            LAW
          </Label>
          <div style={{ fontSize: 220, fontWeight: 900, lineHeight: 1, textShadow: "0 0 30px rgba(255,255,255,0.7), 0 0 90px rgba(255,255,255,0.3)", transform: `scale(${n})`, opacity: Math.min(1, n * 2) }}>{num}</div>
        </div>
      </At>
      <At x={W / 2} y={720} gap={4}>
        {lines.map((l) => (
          <Words key={l.text} t={t} at={l.at} text={l.text} size={l.size ?? 110} stagger={0.12} />
        ))}
      </At>
      <Sweep t={t} at={Math.max(...lines.map((l) => l.at)) + 0.9} />
    </Scene>
  );
};

/** Text-only beat: optional pill, then stacked word-by-word lines, optional impact ring. */
export const Statement: React.FC<
  SP & {
    pill?: { text: string; at: number };
    lines: { text: string; at: number; size?: number; dimAt?: number }[];
    shockAt?: number;
    sweepAt?: number;
  }
> = ({ start, end, pill, lines, shockAt, sweepAt }) => {
  const t = useT(start);
  const s = useSpring();
  return (
    <Scene start={start} end={end} push={0.08}>
      {shockAt !== undefined ? (
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <Shock x={W / 2} y={H / 2} t={t} at={shockAt} r={460} />
        </svg>
      ) : null}
      <At x={W / 2} y={H / 2} gap={14}>
        {pill ? (
          <div style={{ marginBottom: 24 }}>
            <Pill s={s(t, pill.at)}>{pill.text}</Pill>
          </div>
        ) : null}
        {lines.map((l) => (
          <Words key={l.text} t={t} at={l.at} text={l.text} size={l.size ?? 110} stagger={0.11} dim={l.dimAt !== undefined && t > l.dimAt ? 0.45 : 1} />
        ))}
      </At>
      {sweepAt !== undefined ? <Sweep t={t} at={sweepAt} /> : null}
    </Scene>
  );
};

/**
 * Lays scenes on the timeline at the given cut points and adds the shared audio:
 * voiceover, ambient bed, whooshes at cuts and booms at impacts.
 */
export const LawShell: React.FC<{
  cuts: number[];
  booms: number[];
  voiceover: string;
  scenes: { name: string; render: (p: SP) => React.ReactNode }[];
}> = ({ cuts, booms, voiceover, scenes }) => {
  const { fps } = useVideoConfig();
  const w = useWarp();
  const f = (x: number) => Math.round(w.toLocal(x) * fps);
  // Each scene (after the first) starts SCENE_OVERLAP early to crossfade over the previous one.
  const st = (i: number) => (i > 0 ? cuts[i] - SCENE_OVERLAP : cuts[i]);
  return (
    <>
      {scenes.map((sc, i) => (
        <Sequence key={sc.name} name={`${i + 1} ${sc.name}`} from={f(st(i))} durationInFrames={f(cuts[i + 1]) - f(st(i))}>
          {sc.render({ start: st(i), end: cuts[i + 1] })}
        </Sequence>
      ))}
      <Sequence name="Voiceover" from={f(0.2)}>
        <Audio src={staticFile(voiceover)} />
      </Sequence>
      <Sequence name="Ambient bed">
        <Audio src={staticFile("ambient.mp3")} volume={0.32} />
      </Sequence>
      {cuts.slice(1, -1).map((c) => (
        <Sequence key={`w${c}`} name={`Whoosh ${c}s`} from={Math.max(0, f(c) - 8)} durationInFrames={20}>
          <Audio src={staticFile("whoosh.wav")} volume={0.3} />
        </Sequence>
      ))}
      {booms.map((b) => (
        <Sequence key={`b${b}`} name={`Boom ${b}s`} from={f(b)} durationInFrames={f(1.6)}>
          <Audio src={staticFile("boom.mp3")} volume={0.55} />
        </Sequence>
      ))}
    </>
  );
};
