import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { SCENE_OVERLAP, useWarp } from "../Law2/kit2";
import { L2Basil, L2Betrayal, L2Enemy, L2Friends, L2Lesson, L2Lincoln, L2Outro, L2Title } from "./Law2Scenes";

/** Scene boundaries in seconds, aligned to pauses in public/law2-voiceover.mp3. */
const CUTS = [0, 9.3, 16.4, 29.5, 35.7, 40.3, 51.2, 57.8, 63.2];
/** Impact moments (seconds) that get a low boom. */
const BOOMS = [2.45, 14.3, 27.35, 31.6, 54.1, 58.45];
export const LAW2_SECONDS = CUTS[CUTS.length - 1];

export const Law2: React.FC<{ handle: string; voiceover?: string }> = ({ handle, voiceover = "law2-voiceover.mp3" }) => {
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
        <L2Title {...se(0)} />
      </Sequence>
      <Sequence name="2 Friends are dangerous" {...span(1)}>
        <L2Friends {...se(1)} />
      </Sequence>
      <Sequence name="3 Michael & Basil" {...span(2)}>
        <L2Basil {...se(2)} />
      </Sequence>
      <Sequence name="4 Betrayal" {...span(3)}>
        <L2Betrayal {...se(3)} />
      </Sequence>
      <Sequence name="5 Enemy" {...span(4)}>
        <L2Enemy {...se(4)} />
      </Sequence>
      <Sequence name="6 Lincoln" {...span(5)}>
        <L2Lincoln {...se(5)} />
      </Sequence>
      <Sequence name="7 Lesson" {...span(6)}>
        <L2Lesson {...se(6)} />
      </Sequence>
      <Sequence name="8 Outro" {...span(7)}>
        <L2Outro {...se(7)} handle={handle} />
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
