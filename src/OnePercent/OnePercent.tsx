import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { SCENE_OVERLAP } from "../Law2/kit2";
import {
  ChoiceScene,
  ClimbScene,
  DisciplineScene,
  MathScene,
  NotScene,
  OutroScene,
  SmallScene,
  StreakScene,
  TimeScene,
  TodayScene,
} from "./Scenes";

/** Scene boundaries in seconds, aligned to pauses in public/voiceover.mp3. */
const CUTS = [0, 7.65, 10.55, 19.85, 27.45, 33.05, 34.7, 39.5, 44.05, 49.5, 53];
/** Impact moments (seconds) that get a low boom. */
const BOOMS = [6.6, 7.8, 15.5, 33.3, 37.55, 47.55];
export const ONE_PERCENT_SECONDS = CUTS[CUTS.length - 1];

export const OnePercent: React.FC<{ handle: string }> = ({ handle }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  // Each scene (after the first) starts SCENE_OVERLAP early to crossfade over the previous one.
  const st = (i: number) => (i > 0 ? CUTS[i] - SCENE_OVERLAP : CUTS[i]);
  const span = (i: number) => ({ from: f(st(i)), durationInFrames: f(CUTS[i + 1]) - f(st(i)) });
  const se = (i: number) => ({ start: st(i), end: CUTS[i + 1] });
  return (
    <>
      <Sequence name="1 Two choices" {...span(0)}>
        <ChoiceScene {...se(0)} />
      </Sequence>
      <Sequence name="2 One percent?" {...span(1)}>
        <SmallScene {...se(1)} />
      </Sequence>
      <Sequence name="3 The math" {...span(2)}>
        <MathScene {...se(2)} />
      </Sequence>
      <Sequence name="4 Where time goes" {...span(3)}>
        <TimeScene {...se(3)} />
      </Sequence>
      <Sequence name="5 Not Monday" {...span(4)}>
        <NotScene {...se(4)} />
      </Sequence>
      <Sequence name="6 Today" {...span(5)}>
        <TodayScene {...se(5)} />
      </Sequence>
      <Sequence name="7 Never miss two" {...span(6)}>
        <StreakScene {...se(6)} />
      </Sequence>
      <Sequence name="8 Discipline" {...span(7)}>
        <DisciplineScene {...se(7)} />
      </Sequence>
      <Sequence name="9 The climb" {...span(8)}>
        <ClimbScene {...se(8)} />
      </Sequence>
      <Sequence name="10 Outro" {...span(9)}>
        <OutroScene {...se(9)} handle={handle} />
      </Sequence>

      <Sequence name="Voiceover" from={f(0.2)}>
        <Audio src={staticFile("voiceover.mp3")} />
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
