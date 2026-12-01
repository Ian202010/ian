import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { SCENE_OVERLAP, useWarp } from "../Law2/kit2";
import { L3Hawk, L3Lesson, L3Outro, L3Rise, L3Rule, L3Title, L3Twist, L3War } from "./Law3Scenes";

/** Scene boundaries in seconds, aligned to pauses in public/law3-voiceover.mp3. */
const CUTS = [0, 5.95, 12.8, 21.2, 28.65, 35.35, 41.65, 49.3, 54.6];
/** Impact moments (seconds) that get a low boom. */
const BOOMS = [2.35, 8.2, 22.65, 34.7, 39.2, 50.05];
export const LAW3_SECONDS = CUTS[CUTS.length - 1];

export const Law3: React.FC<{ handle: string; voiceover?: string }> = ({ handle, voiceover = "law3-voiceover.mp3" }) => {
  const { fps } = useVideoConfig();
  const w = useWarp();
  const f = (s: number) => Math.round(w.toLocal(s) * fps);
  // Each scene (after the first) starts SCENE_OVERLAP early to crossfade over the previous one.
  const st = (i: number) => (i > 0 ? CUTS[i] - SCENE_OVERLAP : CUTS[i]);
  const span = (i: number) => ({ from: f(st(i)), durationInFrames: f(CUTS[i + 1]) - f(st(i)) });
  const se = (i: number) => ({ start: st(i), end: CUTS[i + 1] });
  return (
    <>
      <Sequence name="1 Title" {...span(0)}>
        <L3Title {...se(0)} />
      </Sequence>
      <Sequence name="2 They can block you" {...span(1)}>
        <L3Rule {...se(1)} />
      </Sequence>
      <Sequence name="3 Bismarck the hawk" {...span(2)}>
        <L3Hawk {...se(2)} />
      </Sequence>
      <Sequence name="4 Peace" {...span(3)}>
        <L3Twist {...se(3)} />
      </Sequence>
      <Sequence name="5 The rise" {...span(4)}>
        <L3Rise {...se(4)} />
      </Sequence>
      <Sequence name="6 1866" {...span(5)}>
        <L3War {...se(5)} />
      </Sequence>
      <Sequence name="7 Decoy" {...span(6)}>
        <L3Lesson {...se(6)} />
      </Sequence>
      <Sequence name="8 Outro" {...span(7)}>
        <L3Outro {...se(7)} handle={handle} />
      </Sequence>

      <Sequence name="Voiceover" from={f(0.2)}>
        <Audio src={staticFile(voiceover)} />
      </Sequence>
      <Sequence name="Ambient bed">
        <Audio src={staticFile("ambient.mp3")} volume={0.32} />
      </Sequence>
      {CUTS.slice(1, -1).map((c) => (
        <Sequence key={`w${c}`} name={`Whoosh ${c}s`} from={Math.max(0, f(c) - 8)} durationInFrames={20}>
          <Audio src={staticFile("whoosh.wav")} volume={0.3} />
        </Sequence>
      ))}
      {BOOMS.map((b) => (
        <Sequence key={`b${b}`} name={`Boom ${b}s`} from={f(b)} durationInFrames={f(1.6)}>
          <Audio src={staticFile("boom.mp3")} volume={0.55} />
        </Sequence>
      ))}
    </>
  );
};
