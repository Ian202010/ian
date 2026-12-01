import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { SCENE_OVERLAP, useWarp } from "../Law2/kit2";
import { ArrestScene, GalileoScene, Law1Outro, LessonScene, MistakeScene, PartyScene, RiseFallScene, TitleScene } from "./Law1Scenes";

/** Scene boundaries in seconds, aligned to pauses in public/law1-voiceover.mp3. */
const CUTS = [0, 6.0, 15.7, 27.6, 35.7, 39.55, 49.4, 55.55, 60.5];
/** Impact moments (seconds) that get a low boom. */
const BOOMS = [2.4, 14.95, 32.05, 37.2, 56.25];
export const LAW1_SECONDS = CUTS[CUTS.length - 1];

export const Law1: React.FC<{ handle: string; voiceover?: string }> = ({ handle, voiceover = "law1-voiceover.mp3" }) => {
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
        <TitleScene {...se(0)} />
      </Sequence>
      <Sequence name="2 Rise or fall" {...span(1)}>
        <RiseFallScene {...se(1)} />
      </Sequence>
      <Sequence name="3 Fouquet's party" {...span(2)}>
        <PartyScene {...se(2)} />
      </Sequence>
      <Sequence name="4 Arrest" {...span(3)}>
        <ArrestScene {...se(3)} />
      </Sequence>
      <Sequence name="5 His mistake" {...span(4)}>
        <MistakeScene {...se(4)} />
      </Sequence>
      <Sequence name="6 Galileo" {...span(5)}>
        <GalileoScene {...se(5)} />
      </Sequence>
      <Sequence name="7 Lesson" {...span(6)}>
        <LessonScene {...se(6)} />
      </Sequence>
      <Sequence name="8 Outro" {...span(7)}>
        <Law1Outro {...se(7)} handle={handle} />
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
