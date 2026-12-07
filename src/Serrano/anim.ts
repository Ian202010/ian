import { ci } from "./theme";

// Punch extension: snaps out at t, holds, retracts.
export const punchAt = (f: number, t: number, hold = 5) =>
  ci(f, [t - 4, t, t + hold, t + hold + 6], [0, 1, 1, 0]);

export const punches = (f: number, times: number[], hold = 5) =>
  Math.max(0, ...times.map((t) => punchAt(f, t, hold)));

// Damped oscillation triggered at each hit time
export const wobble = (f: number, hits: number[], amp = 14) =>
  hits.reduce((acc, t) => (f >= t ? acc + Math.sin((f - t) / 3) * amp * Math.exp(-(f - t) / 14) : acc), 0);
