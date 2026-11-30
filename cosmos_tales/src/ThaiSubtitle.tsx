import React from "react";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export interface SubtitleItem {
  text: string;
  start: number;
  end: number;
  startFrame: number;
  endFrame: number;
}

export const FontStyles: React.FC = () => {
  const boldUrl = staticFile("fonts/IBMPlexSansThai-Bold.ttf");
  const semiUrl = staticFile("fonts/IBMPlexSansThai-SemiBold.ttf");
  return (
    <style>
      {`
        @font-face {
          font-family: 'IBM Plex Sans Thai';
          src: url('${semiUrl}') format('truetype');
          font-weight: 600;
          font-style: normal;
        }
        @font-face {
          font-family: 'IBM Plex Sans Thai';
          src: url('${boldUrl}') format('truetype');
          font-weight: 700;
          font-style: normal;
        }
      `}
    </style>
  );
};

export const ThaiSubtitleOverlay: React.FC<{ subtitles: SubtitleItem[] }> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = subtitles.find((s) => frame >= s.startFrame && frame < s.endFrame);
  if (!active) return null;

  const local = frame - active.startFrame;
  const pop = spring({
    frame: local,
    fps,
    config: { damping: 16, stiffness: 260, mass: 0.55 },
  });

  const fadeOut = interpolate(
    frame,
    [Math.max(active.startFrame, active.endFrame - 3), active.endFrame],
    [1, 0.85],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Highlight numbers or exclamation words slightly warmer yellow like GeoGlobeTales!
  const isEmphasis = active.text.includes("!") || /\d/.test(active.text);

  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1310,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 80,
      }}
    >
      <div
        style={{
          transform: `scale(${0.9 + 0.1 * pop})`,
          opacity: fadeOut,
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 56,
          lineHeight: 1.38,
          textAlign: "center",
          color: isEmphasis ? "#FEF08A" : "#FFFFFF",
          WebkitTextStroke: "13px #141210",
          paintOrder: "stroke fill",
          textShadow: "0px 8px 22px rgba(0, 0, 0, 0.72), 0px 3px 6px rgba(0, 0, 0, 0.9)",
          padding: "8px 20px",
          maxWidth: 940,
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
