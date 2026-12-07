import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, wordCount } from "./Caption";
import { Flash } from "./Fx";
import { C, ci } from "./theme";

export type CaptionProps = React.ComponentProps<typeof Caption>;

export const SceneFrame: React.FC<{
  dur: number;
  caption?: CaptionProps;
  shakeAt?: number[];
  flash?: boolean;
  zoom?: [number, number];
  children: React.ReactNode;
}> = ({ dur, caption, shakeAt = [], flash = true, zoom = [1, 1.06], children }) => {
  const f = useCurrentFrame();
  const z = ci(f, [0, dur], zoom);
  const cap: CaptionProps | undefined = caption
    ? {
        ...caption,
        framesPerWord:
          caption.framesPerWord ??
          Math.max(5, Math.min(9, Math.floor((dur * 0.8 - (caption.start ?? 3)) / wordCount(caption.text)))),
      }
    : undefined;
  let dx = 0;
  let dy = 0;
  for (const t of shakeAt) {
    if (f >= t && f < t + 10) {
      const k = (1 - (f - t) / 10) * 22;
      dx += Math.sin((f - t) * 2.7) * k;
      dy += Math.cos((f - t) * 3.3) * k;
    }
  }
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${z})` }}>{children}</AbsoluteFill>
      {/* top darkening so captions stay readable */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,12,0.85) 0%, rgba(5,6,12,0.55) 28%, rgba(5,6,12,0) 42%)" }} />
      {cap ? <Caption {...cap} /> : null}
      {flash ? <Flash at={0} dur={4} /> : null}
    </AbsoluteFill>
  );
};
