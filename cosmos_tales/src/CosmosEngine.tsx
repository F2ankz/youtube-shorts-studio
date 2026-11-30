import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface CosmosPlateProps {
  src: string;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  durationFrames?: number;
  tintOverlay?: string;
  starIntensity?: number;
  credit?: string;
}

/**
 * Animated 3D-feel Parallax Starfield overlay so every cosmic plate feels alive at 30fps!
 */
export const ParallaxStarfield: React.FC<{ intensity?: number; speed?: number }> = ({
  intensity = 0.72,
  speed = 1.0,
}) => {
  const frame = useCurrentFrame();

  const stars = useMemo(() => {
    const out: Array<{ x: number; y: number; r: number; phase: number; layer: number; color: string }> = [];
    let seed = 133791;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const palette = ["#FFFFFF", "#E0F2FE", "#FEF08A", "#E9D5FF", "#BAE6FD"];
    for (let i = 0; i < 68; i++) {
      out.push({
        x: rand() * 1080,
        y: rand() * 1920,
        r: 1.2 + rand() * 2.6,
        phase: rand() * Math.PI * 2,
        layer: 0.4 + rand() * 1.4,
        color: palette[Math.floor(rand() * palette.length)],
      });
    }
    return out;
  }, []);

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 12 }}
    >
      {stars.map((st, idx) => {
        const y = (st.y - frame * 0.42 * st.layer * speed + 1920 * 10) % 1920;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame * 0.09 * st.layer + st.phase));
        return (
          <circle
            key={idx}
            cx={st.x}
            cy={y}
            r={st.r}
            fill={st.color}
            opacity={twinkle * intensity}
          />
        );
      })}
    </svg>
  );
};

/**
 * Full-bleed 9:16 IMAX Cosmic Scene Container with Ken Burns zoom/pan, cinema contrast vignette,
 * live parallax starfield, and optional NASA/ESA scientific attribution.
 */
export const CosmosSceneBackdrop: React.FC<CosmosPlateProps> = ({
  src,
  zoomFrom = 1.02,
  zoomTo = 1.15,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = 0,
  durationFrames = 480,
  tintOverlay,
  starIntensity = 0.62,
  credit,
}) => {
  const frame = useCurrentFrame();
  const t = Math.min(1, frame / Math.max(1, durationFrames));
  const eased = Easing.out(Easing.cubic)(t);
  const scale = zoomFrom + (zoomTo - zoomFrom) * eased;
  const tx = panXFrom + (panXTo - panXFrom) * eased;
  const ty = panYFrom + (panYTo - panYFrom) * eased;

  return (
    <AbsoluteFill style={{ backgroundColor: "#03050C", overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          transformOrigin: "50% 50%",
        }}
      />

      {tintOverlay ? (
        <div style={{ position: "absolute", inset: 0, background: tintOverlay, pointerEvents: "none" }} />
      ) : null}

      {/* Cinema Top & Bottom Contrast Vignette for Crisp Thai HarfBuzz Readability */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(3,5,14,0.88) 0%, rgba(5,10,24,0.36) 24%, rgba(0,0,0,0.04) 50%, rgba(4,8,20,0.44) 74%, rgba(3,5,14,0.94) 100%)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />

      <ParallaxStarfield intensity={starIntensity} />

      {credit ? (
        <div
          style={{
            position: "absolute",
            right: 34,
            bottom: 42,
            zIndex: 60,
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 600,
            fontSize: 22,
            color: "rgba(226, 232, 240, 0.72)",
            backgroundColor: "rgba(3, 7, 18, 0.62)",
            border: "1px solid rgba(148, 163, 184, 0.35)",
            borderRadius: 999,
            padding: "4px 16px",
          }}
        >
          {credit}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Top Scene Header + Cosmic Scale Zoom Progress HUD (Zero overlap with top banner & subtitles!).
 */
export const CosmicSceneHeader: React.FC<{
  scaleLabel: string;
  scaleMeterPct: number;
  headline: string;
  subBadge?: string;
  accentColor?: string;
  tierBadge?: string;
}> = ({
  scaleLabel,
  scaleMeterPct,
  headline,
  subBadge,
  accentColor = "#38BDF8",
  tierBadge,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.7 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 66,
        left: 36,
        right: 36,
        zIndex: 55,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: interpolate(enter, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(enter, [0, 1], [-22, 0])}px)`,
      }}
    >
      {/* Top Row: Cosmic Scale Telemetry Bar + Optional Tier Honesty Pill */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 14,
          marginBottom: 18,
          background: "rgba(6, 11, 25, 0.78)",
          border: `2px solid ${accentColor}88`,
          borderRadius: 18,
          padding: "10px 20px",
          boxShadow: `0 6px 24px rgba(0,0,0,0.65), inset 0 0 18px ${accentColor}22`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 25,
                color: accentColor,
                letterSpacing: "0.02em",
              }}
            >
              ระยะสเกล: {scaleLabel}
            </span>
            {tierBadge ? (
              <span
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 21,
                  color: "#FEF08A",
                  background: "rgba(168, 85, 247, 0.34)",
                  border: "1.5px solid #C084FC",
                  borderRadius: 999,
                  padding: "2px 14px",
                  whiteSpace: "nowrap",
                }}
              >
                {tierBadge}
              </span>
            ) : null}
          </div>
          <div
            style={{
              width: "100%",
              height: 9,
              borderRadius: 999,
              background: "rgba(148, 163, 184, 0.22)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${Math.min(100, Math.max(4, scaleMeterPct))}%`,
                height: "100%",
                borderRadius: 999,
                background: `linear-gradient(90deg, #38BDF8 0%, ${accentColor} 65%, #FEF08A 100%)`,
                boxShadow: `0 0 14px ${accentColor}`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Single-Line Scene Headline (whiteSpace nowrap per HarfBuzz Typography Rule!) */}
      <div
        style={{
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.2,
          color: "#FEF08A",
          WebkitTextStroke: "13px #05070E",
          paintOrder: "stroke fill",
          textShadow: "0 8px 24px rgba(0,0,0,0.9)",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        {headline}
      </div>

      {/* Optional Compact Sub-Badge cleanly below Headline */}
      {subBadge ? (
        <div
          style={{
            marginTop: 12,
            background: "rgba(9, 15, 34, 0.86)",
            border: `2.5px solid ${accentColor}`,
            borderRadius: 999,
            padding: "6px 24px",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 28,
            color: "#FFFFFF",
            boxShadow: `0 6px 20px rgba(0,0,0,0.75)`,
            whiteSpace: "nowrap",
          }}
        >
          {subBadge}
        </div>
      ) : null}
    </div>
  );
};

/**
 * Floating Kinetic Fact Pill / Metric Card placed safely in the mid-band (y: 420–1160),
 * never colliding with top header (y < 330) or bottom subtitles (y >= 1300)!
 */
export const CosmicMetricCard: React.FC<{
  top: number;
  left?: number;
  right?: number;
  title: string;
  value: string;
  subtitle?: string;
  accent?: string;
  delayFrames?: number;
  align?: "left" | "center" | "right";
}> = ({
  top,
  left,
  right,
  title,
  value,
  subtitle,
  accent = "#38BDF8",
  delayFrames = 0,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < delayFrames) return null;

  const pop = spring({
    frame: frame - delayFrames,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.65 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        right,
        zIndex: 48,
        display: "flex",
        justifyContent: align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          transform: `scale(${0.86 + 0.14 * pop})`,
          opacity: interpolate(pop, [0, 1], [0, 1]),
          background: "linear-gradient(145deg, rgba(8,14,32,0.90) 0%, rgba(16,24,52,0.82) 100%)",
          border: `3px solid ${accent}`,
          borderRadius: 24,
          padding: "16px 28px",
          boxShadow: `0 14px 36px rgba(0,0,0,0.82), 0 0 24px ${accent}38`,
          textAlign: "center",
          maxWidth: 920,
        }}
      >
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 27,
            color: accent,
            lineHeight: 1.25,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 48,
            color: "#FFFFFF",
            lineHeight: 1.2,
            marginTop: 4,
            WebkitTextStroke: "8px #05070E",
            paintOrder: "stroke fill",
          }}
        >
          {value}
        </div>
        {subtitle ? (
          <div
            style={{
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 600,
              fontSize: 25,
              color: "#E2E8F0",
              marginTop: 4,
              lineHeight: 1.28,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};
