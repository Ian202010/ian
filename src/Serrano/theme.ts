import { loadFont } from "@remotion/google-fonts/Anton";
import { Easing, interpolate } from "remotion";

export const { fontFamily } = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin", "latin-ext"],
});

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const C = {
  bg: "#0B0F1A",
  amber: "#FFB347",
  red: "#E10600",
  darkRed: "#7A0000",
  yellow: "#FFD400",
  gold: "#D4A017",
  goldDark: "#B8892B",
  blue: "#1E4FD8",
  ink: "#111111",
  white: "#FFFFFF",
  skinAmanda: "#B97A50",
  hair: "#1C120D",
};

export const s = (sec: number) => Math.round(sec * FPS);

export const ci = (
  f: number,
  input: number[],
  output: number[],
  easing?: (t: number) => number,
) =>
  interpolate(f, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

// Overshoot pop: 0 -> 1.15 -> 1
export const pop = (f: number, start: number, dur = 8) =>
  ci(f, [start, start + dur * 0.6, start + dur], [0, 1.15, 1]);
