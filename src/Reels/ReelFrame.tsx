import React from "react";
import { AbsoluteFill } from "remotion";
import { fontFamily } from "../Law2/kit2";

/**
 * Transparent 1080x1920 overlay that turns a 16:9 video into a 9:16 Reel.
 * The 16:9 video (scaled to 1080x608) sits at y = VIDEO_Y; this draws the
 * header above it and the handle below it, inside Instagram's safe zone.
 */
export const REEL_W = 1080;
export const REEL_H = 1920;
export const VIDEO_Y = 640;
export const VIDEO_H = 608;

const glow = "0 0 18px rgba(255,255,255,0.55), 0 0 50px rgba(255,255,255,0.25)";

export type ReelFrameProps = {
  kicker: string; // e.g. "THE 48 LAWS OF POWER"
  big: string; // e.g. "LAW 1"
  title: string; // e.g. "NEVER OUTSHINE THE MASTER"
  handle: string;
};

const fit = (text: string, base: number, maxChars: number) => (text.length > maxChars ? (base * maxChars) / text.length : base);

export const ReelFrame: React.FC<ReelFrameProps> = ({ kicker, big, title, handle }) => {
  return (
    <AbsoluteFill style={{ fontFamily, color: "white" }}>
      {/* Feather the video's top and bottom edges into the black page */}
      <div style={{ position: "absolute", left: 0, right: 0, top: VIDEO_Y - 2, height: 130, background: "linear-gradient(#000 0%, rgba(0,0,0,0.6) 40%, rgba(0,0,0,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: VIDEO_Y + VIDEO_H - 128, height: 130, background: "linear-gradient(rgba(0,0,0,0) 0%, rgba(0,0,0,0.6) 60%, #000 100%)" }} />
      {/* Header */}
      <div style={{ position: "absolute", top: 250, left: 60, right: 60, bottom: REEL_H - VIDEO_Y + 40, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: 22, textAlign: "center" }}>
        <div style={{ border: "3px solid rgba(255,255,255,0.85)", borderRadius: 999, padding: "10px 30px", fontSize: 30, fontWeight: 800, letterSpacing: 4, boxShadow: "0 0 24px rgba(255,255,255,0.25)", textShadow: glow }}>{kicker}</div>
        {big ? <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1, letterSpacing: 2, textShadow: glow }}>{big}</div> : null}
        <div style={{ fontSize: fit(title, 62, 22), fontWeight: 900, lineHeight: 1.1, textShadow: glow }}>{title}</div>
      </div>
      {/* Footer */}
      <div style={{ position: "absolute", top: VIDEO_Y + VIDEO_H + 60, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ width: 120, height: 4, borderRadius: 2, background: "white", boxShadow: "0 0 16px rgba(255,255,255,0.7)" }} />
        <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: 1, textShadow: glow }}>{handle}</div>
      </div>
    </AbsoluteFill>
  );
};
