import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COUNTRY_IDS, GeoMapCanvas } from "./GeoMapCanvas";
import { StudioSprite } from "./StudioSprite";
import { FontStyles, ThaiSubtitleOverlay } from "./ThaiSubtitle";
import timelineData from "./ep02_timeline.json";

type SceneTiming = (typeof timelineData.scenes)[number];
const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};
import mississippiGeo from "./mississippi_river.json";

// ============================================================================
// HISTORICAL 1803 NORTH AMERICA GEOJSON POLYGONS (CLIPPED TO REAL COASTLINES!)
// ============================================================================
const LOUISIANA_1803_FEATURE = {
  type: "Feature",
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [-89.5, 29.1],
        [-90.1, 30.0],
        [-91.2, 31.0],
        [-90.9, 32.4],
        [-91.1, 33.8],
        [-90.1, 35.1],
        [-89.2, 36.9],
        [-90.2, 38.6],
        [-91.4, 40.4],
        [-90.4, 42.1],
        [-91.2, 43.5],
        [-93.2, 45.0],
        [-95.1, 47.9],
        [-95.2, 49.0],
        [-104.0, 49.3],
        [-113.8, 49.0],
        [-112.2, 46.5],
        [-110.5, 44.2],
        [-109.2, 42.2],
        [-106.2, 40.2],
        [-105.4, 38.0],
        [-103.0, 36.8],
        [-100.0, 36.5],
        [-100.0, 34.6],
        [-97.2, 33.9],
        [-94.2, 33.6],
        [-93.8, 31.0],
        [-93.8, 29.5],
        [-89.5, 29.1],
      ].reverse(),
    ],
  },
};

const USA_1803_FEATURE = {
  type: "Feature",
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [-89.8, 31.0],
        [-91.2, 31.0],
        [-90.9, 32.4],
        [-91.1, 33.8],
        [-90.1, 35.1],
        [-89.2, 36.9],
        [-90.2, 38.6],
        [-91.4, 40.4],
        [-90.4, 42.1],
        [-91.2, 43.5],
        [-93.2, 45.0],
        [-95.1, 47.9],
        [-95.2, 49.0],
        [-89.0, 48.0],
        [-84.2, 46.5],
        [-82.4, 43.0],
        [-79.0, 43.3],
        [-76.0, 44.2],
        [-74.5, 45.0],
        [-71.5, 45.0],
        [-69.2, 47.4],
        [-66.8, 45.0],
        [-65.0, 43.0],
        [-70.0, 35.0],
        [-79.5, 30.8],
        [-81.5, 30.7],
        [-85.0, 31.0],
        [-88.0, 30.8],
        [-89.8, 31.0],
      ],
    ],
  },
};

const renderNorthAmerica1803 = (
  ctx: { pathGen: any; projection: any; worldFeatures: any[] },
  opts?: { louisianaColor?: string; hideLouisianaStroke?: boolean; glowMississippi?: number }
) => {
  const { pathGen, projection, worldFeatures } = ctx;
  const naFeatures = worldFeatures.filter((f) =>
    COUNTRY_IDS.NORTH_AMERICA_CLIP.includes(String(f.id || ""))
  );
  const canadaFeat = worldFeatures.find((f) => String(f.id || "") === "124");
  const usa1803D = pathGen(USA_1803_FEATURE) || "";
  const la1803D = pathGen(LOUISIANA_1803_FEATURE) || "";
  const canadaD = canadaFeat ? pathGen(canadaFeat) || "" : "";

  // Exclude Alaska west of 141W meridian so Canada stays 100% unclipped!
  const [minClipX] = projection([-141.0, 60]) || [-500, 0];

  const missPaths = ((mississippiGeo as any).features || [])
    .map((f: any) => pathGen(f))
    .filter(Boolean) as string[];

  return (
    <g>
      <defs>
        <clipPath id="na1803LandClip">
          {naFeatures.map((nf, i) => {
            const d = pathGen(nf);
            return d ? <path key={`nac-${i}`} d={d} /> : null;
          })}
        </clipPath>
        <clipPath id="noAlaskaBox">
          <rect x={minClipX} y={-500} width={3000} height={3500} />
        </clipPath>
        <filter id="neonRiverGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#38BDF8" floodOpacity="0.95" />
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor="#BAE6FD" floodOpacity="0.85" />
        </filter>
      </defs>

      <g clipPath="url(#noAlaskaBox)">
        <g clipPath="url(#na1803LandClip)" opacity={0.78}>
          {/* 1. Spain (New Spain: Mexico, Southwest, California, Florida) */}
          <rect x={minClipX} y={0} width={2200} height={2400} fill="#D97706" />
          {/* 2. Britain (Canada & Rupert's Land) */}
          {canadaD && <path d={canadaD} fill="#DC2626" stroke="#181310" strokeWidth={2.5} />}
          {/* 3. USA 1803 (East of Mississippi, North of 31N Florida) */}
          {usa1803D && (
            <path
              d={usa1803D}
              fill="#179BAE"
              stroke={opts?.hideLouisianaStroke ? "none" : "#181310"}
              strokeWidth={2.5}
            />
          )}
          {/* 4. French Louisiana Territory 1803 */}
          {la1803D && (
            <path
              d={la1803D}
              fill={opts?.louisianaColor || "#1E40AF"}
              stroke={opts?.hideLouisianaStroke ? "none" : "#181310"}
              strokeWidth={2.8}
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Crisp Outer Coastline Stroke for North America */}
        {naFeatures.map((nf, i) => {
          const d = pathGen(nf);
          return d ? (
            <path key={`nab-${i}`} d={d} fill="none" stroke="#181310" strokeWidth={2.4} strokeLinejoin="round" />
          ) : null;
        })}
      </g>

      {/* Optional Neon Glowing Mississippi River (Shot 8!) */}
      {opts?.glowMississippi && opts.glowMississippi > 0 && (
        <g opacity={opts.glowMississippi} filter="url(#neonRiverGlow)">
          {missPaths.map((mp, idx) => (
            <path
              key={`miss-${idx}`}
              d={mp}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={6.5}
              strokeLinecap="round"
            />
          ))}
        </g>
      )}
    </g>
  );
};

// ============================================================================
// CUSTOM 2D ILLUSTRATED VECTOR MICRO-PROPS (SUGAR, COFFEE, BARRELS, SIGNS)
// ============================================================================
const SugarCubeSvg: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.45))" }}>
    <polygon points="30,6 54,18 54,44 30,56 6,44 6,18" fill="#F8FAFC" stroke="#1E1916" strokeWidth="4" strokeLinejoin="round" />
    <polygon points="30,6 54,18 30,30 6,18" fill="#FFFFFF" stroke="#1E1916" strokeWidth="3" strokeLinejoin="round" />
    <polygon points="30,30 54,18 54,44 30,56" fill="#CBD5E1" stroke="#1E1916" strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

const CoffeeBeanSvg: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.45))" }}>
    <ellipse cx="30" cy="30" rx="22" ry="16" transform="rotate(-32 30 30)" fill="#78350F" stroke="#1E1916" strokeWidth="4" />
    <path d="M 16 40 Q 28 26 44 20" fill="none" stroke="#291305" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

const WoodenBarrelSvg: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ filter: "drop-shadow(0 5px 8px rgba(0,0,0,0.5))" }}>
    <path d="M 16 12 Q 32 6 48 12 Q 54 32 48 52 Q 32 58 16 52 Q 10 32 16 12 Z" fill="#B45309" stroke="#1E1916" strokeWidth="4" />
    <ellipse cx="32" cy="13" rx="16" ry="5" fill="#D97706" stroke="#1E1916" strokeWidth="3.5" />
    <path d="M 13 24 Q 32 29 51 24" fill="none" stroke="#475569" strokeWidth="4.5" />
    <path d="M 13 40 Q 32 45 51 40" fill="none" stroke="#475569" strokeWidth="4.5" />
  </svg>
);

// ============================================================================
// SHOT 1: US SENDS TWO DIPLOMATS TO FRANCE BY SHIP (0.00s -> 4.81s)
// ============================================================================
const Shot1Voyage: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();

  const lon = interpolate(frame, [0, 35, durationInFrames - 15], [-76.0, -74.0, 2.5], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const lat = interpolate(frame, [0, 35, durationInFrames - 15], [38.5, 39.5, 47.0], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const scale = interpolate(
    frame,
    [0, 55, durationInFrames - 15],
    [820, 520, 1450],
    { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }
  );

  const shipT = interpolate(frame, [28, durationInFrames - 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const shipLon = interpolate(shipT, [0, 1], [-71.0, -3.5]);
  const shipLat = interpolate(shipT, [0, 0.5, 1], [39.5, 45.5, 47.2]);

  return (
    <GeoMapCanvas
      centerLon={lon}
      centerLat={lat}
      scale={scale}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8", glow: frame > durationInFrames - 40 }]}
      renderCustomSvg={(ctx) => renderNorthAmerica1803(ctx)}
      territoryLabels={[
        { lon: -80.5, lat: 37.5, text: "สหรัฐอเมริกา", size: 28 },
        { lon: 2.3, lat: 46.8, text: "ฝรั่งเศส", size: 30 },
      ]}
    >
      {(project) => {
        const [sx, sy] = project(shipLon, shipLat);
        const [fx, fy] = project(4.8, 47.2);

        return (
          <AbsoluteFill>
            {/* Diplomats & Tall Ship Sailing Across the Atlantic! */}
            <div style={{ position: "absolute", left: sx - 130, top: sy - 210 }}>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 55, top: -95, display: "flex", gap: -15 }}>
                  <StudioSprite name="la_diplomat2" height={155} />
                  <StudioSprite name="la_diplomat1" height={150} />
                </div>
                <StudioSprite name="la_ship" height={185} bobAmplitude={6} bobSpeed={0.22} />
              </div>
            </div>

            {/* Napoleon Waiting in France! */}
            {frame > durationInFrames - 48 && (
              <div style={{ position: "absolute", left: fx - 60, top: fy - 180 }}>
                <StudioSprite
                  name="la_napoleon"
                  height={210}
                  flipX
                  enterDelay={durationInFrames - 48}
                  label="นโปเลียน"
                />
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: CHALKBOARD MAP HOOK — ONE CITY VS ENTIRE LOUISIANA! (4.81s -> 10.69s)
// ============================================================================
const Shot2ChalkboardHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueTerritory = relCue(1, 2);
  const cueJaw = relCue(1, 3);
  const showEntireTerritory = frame >= cueTerritory;
  const isJawDrop = frame >= cueJaw;

  const laPolyPop = spring({
    frame: Math.max(0, frame - cueTerritory),
    fps,
    config: { damping: 12, stiffness: 210 },
  });

  return (
    <GeoMapCanvas
      centerLon={2.5}
      centerLat={47.2}
      scale={2150}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8" }]}
    >
      {() => (
        <AbsoluteFill>
          {/* Wooden Map Easel Centered Behind Diplomats & Napoleon */}
          <div
            style={{
              position: "absolute",
              top: 470,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div style={{ position: "relative" }}>
              <StudioSprite name="la_map_easel" height={440} staticPose />
              {/* Glowing Red Dot on New Orleans ("1 เมือง") */}
              <div
                style={{
                  position: "absolute",
                  left: 148,
                  top: 196,
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  backgroundColor: "#EF4444",
                  border: "3px solid #FFFFFF",
                  boxShadow: "0 0 14px #EF4444",
                }}
              />
            </div>
          </div>

          {/* Glowing Blue Silhouette of Entire Louisiana Territory Popping Up! */}
          {showEntireTerritory && (
            <div
              style={{
                position: "absolute",
                left: 465,
                top: 635,
                transform: `scale(${laPolyPop})`,
                filter: "drop-shadow(0 0 18px rgba(59, 130, 246, 0.95))",
                zIndex: 15,
              }}
            >
              <svg width={210} height={240} viewBox="0 0 210 240">
                <path
                  d="M 28 24 L 118 28 L 138 78 L 128 132 L 156 178 L 178 216 L 118 220 L 92 182 L 58 148 L 42 92 Z"
                  fill="#2563EB"
                  stroke="#FFFFFF"
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}

          {/* Two US Diplomats on Left (Swapping to GIANT JAW-DROP SCREAM!) */}
          <div style={{ position: "absolute", left: 115, top: 575 }}>
            <StudioSprite name={isJawDrop ? "la_diplomat2_shock" : "la_diplomat2"} height={320} />
          </div>
          <div style={{ position: "absolute", left: 30, top: 690, zIndex: 20 }}>
            <StudioSprite
              name={isJawDrop ? "la_diplomat1_shock" : "la_diplomat1"}
              height={310}
              label="ทูตสหรัฐฯ"
            />
          </div>

          {/* Smirking Napoleon on Right! */}
          <div style={{ position: "absolute", right: 65, top: 645, zIndex: 20 }}>
            <StudioSprite name="la_napoleon" height={330} flipX label="นโปเลียน" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 3: REWIND 1802 — BRITAIN & FRANCE TRUCE WITH HIDDEN DAGGERS (10.69s -> 20.92s)
// ============================================================================
const Shot3Rewind1802: React.FC = () => {
  const frame = useCurrentFrame();

  const isRewinding = frame < 24;
  const panToEurope = interpolate(frame, [35, 85], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const lon = interpolate(panToEurope, [0, 1], [-82.0, 0.5]);
  const lat = interpolate(panToEurope, [0, 1], [35.0, 49.5]);
  const scale = interpolate(panToEurope, [0, 1], [540, 1850]);

  const yearOpacity = interpolate(frame, [16, 26, 62, 78], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={lon}
      centerLat={lat}
      scale={scale}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#DC2626" },
        { ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8" },
      ]}
      renderCustomSvg={panToEurope < 0.6 ? (ctx) => renderNorthAmerica1803(ctx) : undefined}
      territoryLabels={
        panToEurope > 0.8
          ? [
              { lon: -2.0, lat: 54.0, text: "อังกฤษ", size: 30 },
              { lon: 2.5, lat: 46.5, text: "ฝรั่งเศส", size: 30 },
            ]
          : []
      }
    >
      {(project) => {
        const [ukX, ukY] = project(-1.5, 51.4);
        const [frX, frY] = project(2.6, 49.0);

        return (
          <AbsoluteFill>
            {panToEurope > 0.85 && (
              <>
                <div style={{ position: "absolute", left: ukX - 155, top: ukY - 235 }}>
                  <StudioSprite name="la_britain" height={280} enterDelay={82} />
                </div>
                <div style={{ position: "absolute", left: frX - 45, top: frY - 235 }}>
                  <StudioSprite name="la_napoleon" height={285} flipX enterDelay={88} />
                </div>
              </>
            )}

            {/* Giant Classic GeoGlobeTales "1802" Stamp */}
            {yearOpacity > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: 690,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  opacity: yearOpacity,
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontWeight: 700,
                  fontSize: 190,
                  color: "#FFFFFF",
                  WebkitTextStroke: "8px rgba(20,16,13,0.7)",
                  paintOrder: "stroke fill",
                  textShadow: "0 16px 38px rgba(0,0,0,0.75)",
                }}
              >
                1802
              </div>
            )}

            {isRewinding && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: "rgba(15, 23, 42, 0.42)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <svg width={280} height={140} viewBox="0 0 280 140">
                  <polygon points="95,20 15,70 95,120" fill="#FFFFFF" stroke="#181310" strokeWidth="6" />
                  <polygon points="180,20 100,70 180,120" fill="#FFFFFF" stroke="#181310" strokeWidth="6" />
                  <polygon points="265,20 185,70 265,120" fill="#FFFFFF" stroke="#181310" strokeWidth="6" />
                </svg>
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: NORTH AMERICA 1802 + NAPOLEON'S BAGUETTE THOUGHT BUBBLE! (20.92s -> 28.35s)
// ============================================================================
const Shot4BaguettePlan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueCircle = relCue(3, 1);
  const cueBubble = relCue(3, 2);
  const showThoughtBubble = frame >= cueBubble;
  const circleProgress = interpolate(frame, [cueCircle, cueCircle + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bubblePop = spring({
    frame: Math.max(0, frame - cueBubble),
    fps,
    config: { damping: 13, stiffness: 195 },
  });

  return (
    <GeoMapCanvas
      centerLon={showThoughtBubble ? 1.2 : -95.0}
      centerLat={showThoughtBubble ? 50.0 : 39.0}
      scale={showThoughtBubble ? 1750 : 620}
      pitchDeg={9}
      theme={showThoughtBubble ? "satellite" : "vintage"}
      highlights={
        showThoughtBubble
          ? [
              { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#DC2626" },
              { ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8" },
            ]
          : []
      }
      renderCustomSvg={!showThoughtBubble ? (ctx) => renderNorthAmerica1803(ctx) : undefined}
      territoryLabels={
        !showThoughtBubble
          ? [
              { lon: -96.0, lat: 56.0, text: "อังกฤษ", size: 34 },
              { lon: -99.5, lat: 41.5, text: "ฝรั่งเศส", subtext: "(หลุยเซียนา)", size: 30 },
              { lon: -81.5, lat: 36.5, text: "สหรัฐฯ", size: 30 },
              { lon: -103.5, lat: 25.5, text: "สเปน", size: 32 },
            ]
          : []
      }
    >
      {(project) => {
        const [laX, laY] = project(-99.5, 41.0);
        const [ukX, ukY] = project(-2.2, 51.5);
        const [frX, frY] = project(2.5, 49.0);

        return (
          <AbsoluteFill>
            {/* Hand-Drawn Yellow Callout Circle Around Louisiana */}
            {!showThoughtBubble && circleProgress > 0 && (
              <div style={{ position: "absolute", left: laX, top: laY, transform: "translate(-50%, -50%)" }}>
                <svg width={320} height={380} viewBox="-160 -190 320 380">
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={135}
                    ry={168}
                    transform="rotate(-18)"
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth={8}
                    strokeDasharray={980}
                    strokeDashoffset={980 * (1 - circleProgress)}
                  />
                </svg>
              </div>
            )}

            {/* Napoleon's Baguette Empire Thought-Bubble Gag (00:25 of Reference!) */}
            {showThoughtBubble && (
              <>
                <div style={{ position: "absolute", left: ukX - 155, top: ukY - 120 }}>
                  <StudioSprite name="la_britain" height={275} staticPose />
                </div>
                <div style={{ position: "absolute", left: frX - 45, top: frY - 120 }}>
                  <StudioSprite name="la_napoleon" height={280} flipX staticPose />
                </div>

                {/* Fluffy White Cloud Thought Bubble with Expanding French Baguette! */}
                <div
                  style={{
                    position: "absolute",
                    left: 355,
                    top: 290,
                    width: 485,
                    height: 385,
                    transform: `scale(${bubblePop})`,
                    backgroundColor: "rgba(248, 250, 252, 0.96)",
                    border: "6px solid #1E1916",
                    borderRadius: 190,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    boxShadow: "0 18px 40px rgba(0,0,0,0.6)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'IBM Plex Sans Thai', sans-serif",
                      fontWeight: 700,
                      fontSize: 28,
                      color: "#1E3A8A",
                      marginBottom: 38,
                      zIndex: 5,
                    }}
                  >
                    แผนขยายจักรวรรดิในอเมริกา!
                  </div>
                  <div style={{ position: "relative" }}>
                    <StudioSprite name="la_baguette" height={145} bobAmplitude={5} bobSpeed={0.35} />
                    {/* Expansion Arrows Radiating Outward */}
                    <svg
                      width={320}
                      height={220}
                      viewBox="-160 -110 320 220"
                      style={{ position: "absolute", left: -78, top: -36, pointerEvents: "none" }}
                    >
                      {[0, 60, 120, 180, 240, 300].map((deg) => (
                        <g key={deg} transform={`rotate(${deg})`}>
                          <line x1={68} y1={0} x2={116} y2={0} stroke="#2563EB" strokeWidth={7} strokeLinecap="round" />
                          <polygon points="112,-10 132,0 112,10" fill="#2563EB" />
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>
              </>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: SATELLITE ZOOM TO HAITI — CASH, SUGAR, COFFEE & WORKERS! (28.35s -> 41.23s)
// ============================================================================
const Shot5HaitiMoneyMachine: React.FC = () => {
  const frame = useCurrentFrame();

  const cueLabel = relCue(4, 1);
  const cueCash = relCue(4, 2);
  const cueSugar = relCue(4, 3);
  const cueWorkers = relCue(4, 4);

  const zoomT = interpolate(frame, [0, cueLabel, cueCash], [0, 0.55, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const lon = interpolate(zoomT, [0, 1], [-80.0, -72.8]);
  const lat = interpolate(zoomT, [0, 1], [24.0, 19.0]);
  const scale = interpolate(zoomT, [0, 0.55, 1], [820, 1850, 5600]);

  const showCash = frame >= cueCash && frame < cueSugar;
  const showSugarCoffee = frame >= cueSugar;
  const showWorkers = frame >= cueWorkers;

  return (
    <GeoMapCanvas
      centerLon={lon}
      centerLat={lat}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.HAITI, fill: "#3B82F6", glow: true, stroke: "#FFFFFF" }]}
      renderCustomSvg={scale < 2200 ? (ctx) => renderNorthAmerica1803(ctx) : undefined}
    >
      {(project) => {
        const [hx, hy] = project(-72.8, 19.0);

        return (
          <AbsoluteFill>
            {/* Saint-Domingue (Haiti) Callout Label */}
            {frame >= 75 && frame < 225 && (
              <div
                style={{
                  position: "absolute",
                  left: hx,
                  top: hy - 145,
                  transform: "translate(-50%, -50%)",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 44,
                    color: "#FFFFFF",
                    WebkitTextStroke: "10px #181310",
                    paintOrder: "stroke fill",
                  }}
                >
                  แซ็ง-โดแม็ง
                </div>
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 38,
                    color: "#FEF08A",
                    WebkitTextStroke: "9px #181310",
                    paintOrder: "stroke fill",
                  }}
                >
                  (เฮติปัจจุบัน)
                </div>
              </div>
            )}

            {/* Money-Making Machine Cash Pile! */}
            {showCash && (
              <div style={{ position: "absolute", left: hx - 125, top: hy - 140 }}>
                <StudioSprite name="la_briefcase_cash" height={230} enterDelay={155} />
              </div>
            )}

            {/* Sugar Cubes & Roasted Coffee Beans Popping Across Haiti! */}
            {showSugarCoffee && (
              <>
                {[
                  [-110, -70, "sugar", 228],
                  [45, -85, "coffee", 234],
                  [-40, 15, "coffee", 240],
                  [95, 25, "sugar", 246],
                  [-135, 55, "coffee", 252],
                  [20, 75, "sugar", 258],
                ].map(([dx, dy, kind, dly], i) =>
                  frame >= Number(dly) ? (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: hx + Number(dx),
                        top: hy + Number(dy),
                      }}
                    >
                      {kind === "sugar" ? <SugarCubeSvg size={54} /> : <CoffeeBeanSvg size={54} />}
                    </div>
                  ) : null
                )}
              </>
            )}

            {/* Crowd of Enslaved Plantation Workers Popping In (00:38 of Reference!) */}
            {showWorkers && (
              <div
                style={{
                  position: "absolute",
                  left: hx - 140,
                  top: hy - 155,
                  display: "flex",
                  flexWrap: "wrap",
                  width: 300,
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                {Array.from({ length: 14 }).map((_, idx) => (
                  <svg
                    key={idx}
                    width={36}
                    height={62}
                    viewBox="0 0 36 62"
                    style={{ filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.6))" }}
                  >
                    <circle cx="18" cy="12" r="8" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2.5" />
                    <rect x="8" y="22" width="20" height="24" rx="5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2.5" />
                    <line x1="13" y1="46" x2="13" y2="59" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
                    <line x1="23" y1="46" x2="23" y2="59" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                ))}
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: CUTAWAY SUGARCANE PLANTATION REVOLT -> HAITI LOST! (41.23s -> 47.59s)
// ============================================================================
const Shot6PlantationRevolt: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();

  const cutToMapFrame = Math.floor(durationInFrames * 0.68);
  const isMap = frame >= cutToMapFrame;
  const revoltStarted = frame >= 58;

  if (isMap) {
    return (
      <GeoMapCanvas
        centerLon={-72.6}
        centerLat={19.0}
        scale={5600}
        pitchDeg={8}
        theme="vintage"
        highlights={[
          {
            ids: COUNTRY_IDS.HAITI,
            fill: frame >= cutToMapFrame + 18 ? "#1E1B4B" : "#1D4ED8",
            glow: true,
          },
        ]}
        territoryLabels={[
          {
            lon: -72.8,
            lat: 19.0,
            text: frame >= cutToMapFrame + 18 ? "ฝ่ายปฏิวัติยึดครอง!" : "ฝรั่งเศส",
            size: 32,
          },
        ]}
      />
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <Img
        src={staticFile("images/bg_haiti_plantation.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />

      {!revoltStarted ? (
        <div style={{ position: "absolute", left: 375, top: 760 }}>
          <StudioSprite name="la_haiti_rebel" height={380} enterDelay={4} />
        </div>
      ) : (
        <>
          <div style={{ position: "absolute", left: 110, top: 790 }}>
            <StudioSprite name="la_haiti_rebel" height={330} enterDelay={58} />
          </div>
          <div style={{ position: "absolute", right: 110, top: 790 }}>
            <StudioSprite name="la_haiti_rebel" height={330} flipX enterDelay={62} />
          </div>
          <div style={{ position: "absolute", left: 310, top: 825 }}>
            <StudioSprite name="la_napoleon" height={305} />
          </div>
          <div style={{ position: "absolute", left: 530, top: 825 }}>
            <StudioSprite name="la_french_soldier" height={305} flipX />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 7: FLEET -> TROPICAL BEACH YELLOW FEVER -> NAPOLEON PORTRAIT CRYING! (47.59s -> 59.67s)
// ============================================================================
const Shot7YellowFever: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBeach = relCue(6, 1);
  const cueYellow = relCue(6, 2);
  const cueHaitiGreen = relCue(6, 3);
  const cuePortrait = relCue(6, 4);

  if (frame < cueBeach) {
    const t = interpolate(frame, [8, Math.max(12, cueBeach - 6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const lon = interpolate(t, [0, 1], [-12.0, -68.0]);
    const lat = interpolate(t, [0, 1], [42.0, 20.5]);

    return (
      <GeoMapCanvas
        centerLon={lon}
        centerLat={lat}
        scale={680}
        pitchDeg={9}
        theme="vintage"
        highlights={[
          { ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8" },
          { ids: COUNTRY_IDS.HAITI, fill: "#1E1B4B", glow: true },
        ]}
      >
        {(project) => {
          const [sx, sy] = project(interpolate(t, [0, 1], [-8.0, -69.5]), interpolate(t, [0, 1], [45.0, 19.8]));
          return (
            <AbsoluteFill>
              {[
                [0, 0],
                [95, -55],
                [175, 20],
              ].map(([dx, dy], idx) => (
                <div key={idx} style={{ position: "absolute", left: sx + dx - 110, top: sy + dy - 110 }}>
                  <StudioSprite name="la_ship" height={145} flipX bobAmplitude={5} />
                </div>
              ))}
            </AbsoluteFill>
          );
        }}
      </GeoMapCanvas>
    );
  }

  if (frame < cueHaitiGreen) {
    const isYellowFever = frame >= cueYellow;
    return (
      <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
        <Img
          src={staticFile("images/bg_haiti_beach.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />

        {!isYellowFever ? (
          <div
            style={{
              position: "absolute",
              top: 790,
              left: 45,
              right: 45,
              display: "flex",
              justifyContent: "space-around",
            }}
          >
            {[0, 1, 2, 3].map((i) => (
              <StudioSprite key={i} name="la_french_soldier" height={285} enterDelay={cueBeach + i * 5} />
            ))}
          </div>
        ) : (
          <>
            <div style={{ position: "absolute", left: 75, top: 895 }}>
              <StudioSprite name="la_soldier_yellow" height={175} enterDelay={cueYellow} />
            </div>
            <div style={{ position: "absolute", right: 85, top: 875 }}>
              <StudioSprite name="la_soldier_yellow" height={175} flipX enterDelay={cueYellow + 4} />
            </div>
            <div style={{ position: "absolute", left: 260, top: 1035 }}>
              <StudioSprite name="la_soldier_yellow" height={195} enterDelay={cueYellow + 8} />
            </div>
            <div
              style={{
                position: "absolute",
                top: 215,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 58,
                color: "#FEF08A",
                WebkitTextStroke: "12px #181310",
                paintOrder: "stroke fill",
              }}
            >
              โรคไข้เหลืองระบาดหนัก!
            </div>
          </>
        )}
      </AbsoluteFill>
    );
  }

  const isNorthAmericaZoom = frame >= cuePortrait;
  const napoleonSlide = interpolate(frame, [cuePortrait + 4, cuePortrait + 28], [-320, -25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const tearY = interpolate(Math.max(0, frame - (cuePortrait + 24)) % 35, [0, 35], [0, 34], { extrapolateLeft: "clamp" });

  return (
    <GeoMapCanvas
      centerLon={isNorthAmericaZoom ? -88.0 : -72.6}
      centerLat={isNorthAmericaZoom ? 32.0 : 19.0}
      scale={isNorthAmericaZoom ? 560 : 5400}
      pitchDeg={8}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.HAITI, fill: "#16A34A", glow: !isNorthAmericaZoom }]}
      renderCustomSvg={isNorthAmericaZoom ? (ctx) => renderNorthAmerica1803(ctx) : undefined}
      territoryLabels={
        !isNorthAmericaZoom
          ? [{ lon: -72.8, lat: 19.0, text: "เฮติ (เอกราช!)", size: 42 }]
          : [
              { lon: -99.5, lat: 41.5, text: "หลุยเซียนา", size: 30 },
              { lon: -81.5, lat: 36.5, text: "สหรัฐฯ", size: 30 },
            ]
      }
    >
      {() => (
        <AbsoluteFill>
          {/* Classical Oil Portrait of Napoleon Leaning in Crying a Single Blue Teardrop! (01:03 of Reference!) */}
          {isNorthAmericaZoom && (
            <div
              style={{
                position: "absolute",
                left: napoleonSlide,
                top: 660,
                transform: "rotate(12deg)",
              }}
            >
              <div style={{ position: "relative" }}>
                <StudioSprite name="la_napoleon_portrait" height={470} staticPose />
                {/* Animated Blue Cartoon Teardrop */}
                <svg
                  width={34}
                  height={46}
                  viewBox="0 0 34 46"
                  style={{ position: "absolute", left: 132, top: 138 + tearY }}
                >
                  <path
                    d="M 17 4 Q 31 24 27 35 A 11 11 0 1 1 7 35 Q 3 24 17 4 Z"
                    fill="#38BDF8"
                    stroke="#0F172A"
                    strokeWidth={3}
                  />
                </svg>
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 8: GLOWING MISSISSIPPI RIVER + NEW ORLEANS + JEFFERSON'S $10M OFFER (59.67s -> 75.83s)
// ============================================================================
const Shot8MississippiJefferson: React.FC = () => {
  const frame = useCurrentFrame();

  const cueRiver = relCue(7, 1);
  const cueNewOrleans = relCue(7, 2);
  const cueJeff = relCue(7, 3);
  const cue10M = relCue(7, 4);

  const showJeffersonPhase = frame >= cueJeff;
  const zoomNewOrleans = interpolate(frame, [cueRiver, cueNewOrleans + 35, cueJeff, cueJeff + 35], [640, 1550, 1550, 1050], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const lon = interpolate(frame, [cueRiver, cueNewOrleans + 35, cueJeff, cueJeff + 35], [-92.0, -90.2, -90.2, -80.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lat = interpolate(frame, [cueRiver, cueNewOrleans + 35, cueJeff, cueJeff + 35], [36.5, 30.8, 30.8, 37.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const riverGlow = interpolate(frame, [Math.max(10, cueRiver - 10), cueRiver + 18, cueJeff - 8, cueJeff + 20], [0, 1, 1, 0.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={lon}
      centerLat={lat}
      scale={zoomNewOrleans}
      pitchDeg={10}
      theme="vintage"
      renderCustomSvg={(ctx) => renderNorthAmerica1803(ctx, { glowMississippi: riverGlow })}
      territoryLabels={[
        { lon: -98.5, lat: 39.5, text: "หลุยเซียนา", size: 30 },
        { lon: -82.5, lat: 36.5, text: "สหรัฐฯ", size: 32 },
      ]}
    >
      {(project) => {
        const [noX, noY] = project(-90.07, 29.95);
        const [midRivX, midRivY] = project(-90.5, 34.5);
        const [topRivX, topRivY] = project(-91.1, 39.0);
        const [dcX, dcY] = project(-77.5, 38.9);

        const barrelSlide = (frame % 90) / 90;
        const bx = interpolate(barrelSlide, [0, 0.5, 1], [topRivX, midRivX, noX]);
        const by = interpolate(barrelSlide, [0, 0.5, 1], [topRivY, midRivY, noY]);

        return (
          <AbsoluteFill>
            {/* River Label & Sliding Trade Barrels */}
            {!showJeffersonPhase && frame >= 38 && (
              <>
                <div
                  style={{
                    position: "absolute",
                    left: midRivX + 35,
                    top: midRivY - 40,
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 32,
                    color: "#BAE6FD",
                    WebkitTextStroke: "8px #0F172A",
                    paintOrder: "stroke fill",
                  }}
                >
                  แม่น้ำมิสซิสซิปปี
                </div>
                <div style={{ position: "absolute", left: bx - 28, top: by - 28 }}>
                  <WoodenBarrelSvg size={58} />
                </div>
              </>
            )}

            {/* Port of New Orleans + French Tricolor Flag (01:13 of Reference!) */}
            {frame >= 155 && !showJeffersonPhase && (
              <div
                style={{
                  position: "absolute",
                  left: noX - 85,
                  top: noY - 125,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <svg width={84} height={95} viewBox="0 0 84 95">
                  <line x1="12" y1="8" x2="12" y2="90" stroke="#1E1916" strokeWidth="6" strokeLinecap="round" />
                  <rect x="14" y="12" width="20" height="40" fill="#1D4ED8" stroke="#1E1916" strokeWidth="3" />
                  <rect x="34" y="12" width="20" height="40" fill="#FFFFFF" stroke="#1E1916" strokeWidth="3" />
                  <rect x="54" y="12" width="20" height="40" fill="#DC2626" stroke="#1E1916" strokeWidth="3" />
                </svg>
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 36,
                    color: "#FEF08A",
                    WebkitTextStroke: "9px #181310",
                    paintOrder: "stroke fill",
                  }}
                >
                  เมืองนิวออร์ลีนส์
                </div>
              </div>
            )}

            {/* 1803: Thomas Jefferson Sends Two Diplomats with $10M Briefcase! */}
            {showJeffersonPhase && (
              <>
                <div
                  style={{
                    position: "absolute",
                    top: 380,
                    left: 0,
                    right: 0,
                    textAlign: "center",
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontWeight: 700,
                    fontSize: 115,
                    color: "#FFFFFF",
                    WebkitTextStroke: "7px #181310",
                    paintOrder: "stroke fill",
                  }}
                >
                  1803
                </div>

                <div
                  style={{
                    position: "absolute",
                    left: dcX - 280,
                    top: dcY - 160,
                    display: "flex",
                    alignItems: "flex-end",
                    gap: 14,
                  }}
                >
                  <StudioSprite name="la_jefferson" height={265} enterDelay={290} label="โทมัส เจฟเฟอร์สัน" />
                  <div style={{ position: "relative" }}>
                    <StudioSprite name="la_briefcase_cash" height={185} enterDelay={335} />
                    <div
                      style={{
                        position: "absolute",
                        left: -18,
                        top: 32,
                        backgroundColor: "#DC2626",
                        border: "4px solid #FFFFFF",
                        borderRadius: 12,
                        padding: "4px 14px",
                        fontFamily: "'IBM Plex Sans Thai', sans-serif",
                        fontWeight: 700,
                        fontSize: 28,
                        color: "#FFFFFF",
                        transform: "rotate(-12deg)",
                      }}
                    >
                      10 ล้านดอลลาร์
                    </div>
                  </div>
                  <StudioSprite name="la_diplomat2" height={245} flipX enterDelay={305} />
                  <StudioSprite name="la_diplomat1" height={240} flipX enterDelay={312} />
                </div>
              </>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 9: EMPTY WALLET + BASEBALL BAT ACROSS ATLANTIC + $15M SHOCK! (75.83s -> 84.75s)
// ============================================================================
const Shot9WalletBat15M: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBat = relCue(8, 1);
  const cueDeal = relCue(8, 2);
  const cue15M = relCue(8, 3);
  const cutToFranceDeal = frame >= cueDeal;

  if (!cutToFranceDeal) {
    const showBat = frame >= cueBat;
    const batSwing = Math.sin(frame * 0.35) * 18;

    return (
      <GeoMapCanvas
        centerLon={-42.0}
        centerLat={40.0}
        scale={390}
        pitchDeg={7}
        theme="vintage"
        highlights={[{ ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8" }]}
        renderCustomSvg={(ctx) => renderNorthAmerica1803(ctx)}
      >
        {(project) => {
          const [frX, frY] = project(2.5, 47.0);
          const [laX, laY] = project(-96.0, 39.0);

          return (
            <AbsoluteFill>
              {/* Empty Leather Wallet with Cobweb & Buzzing Fly Over France! */}
              <div style={{ position: "absolute", left: frX - 135, top: frY - 285 }}>
                <StudioSprite
                  name="la_empty_wallet"
                  height={195}
                  enterDelay={12}
                  bobAmplitude={6}
                  label="ถังแตก! ต้องใช้เงินทำศึก"
                />
              </div>

              {/* Cartoon Bat Reaching Across the Atlantic ("ไกลเกินจะปกป้อง!") */}
              {showBat && (
                <svg
                  width={1080}
                  height={1920}
                  style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))" }}
                >
                  {/* France Arm Trying to Reach Across Atlantic with Wooden Bat */}
                  <line x1={frX} y1={frY} x2={frX - 180} y2={frY + 25} stroke="#1E1916" strokeWidth={8} strokeLinecap="round" />
                  <g transform={`translate(${frX - 185}, ${frY + 25}) rotate(${-15 + batSwing})`}>
                    <path
                      d="M 0 0 L -135 28 Q -152 32 -148 48 Q -144 62 -128 54 L 0 12 Z"
                      fill="#D97706"
                      stroke="#1E1916"
                      strokeWidth={5}
                    />
                    <circle cx={0} cy={6} r={16} fill="#FFFFFF" stroke="#1E1916" strokeWidth={5} />
                  </g>

                  {/* US Hand Right Next to Louisiana */}
                  <line x1={laX + 95} y1={laY - 40} x2={laX + 25} y2={laY} stroke="#1E1916" strokeWidth={8} strokeLinecap="round" />
                  <circle cx={laX + 20} cy={laY + 4} r={20} fill="#FFFFFF" stroke="#1E1916" strokeWidth={5} />
                </svg>
              )}
            </AbsoluteFill>
          );
        }}
      </GeoMapCanvas>
    );
  }

  const isShock15M = frame >= relCue(8, 3);

  return (
    <GeoMapCanvas
      centerLon={2.5}
      centerLat={47.2}
      scale={2150}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8" }]}
    >
      {() => (
        <AbsoluteFill>
          <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <StudioSprite name="la_map_easel" height={440} staticPose />
          </div>

          {/* Entire Blue Louisiana + Red $15M Price Tag! */}
          <div
            style={{
              position: "absolute",
              left: 445,
              top: 605,
              zIndex: 18,
              filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.6))",
            }}
          >
            <svg width={210} height={240} viewBox="0 0 210 240">
              <path
                d="M 28 24 L 118 28 L 138 78 L 128 132 L 156 178 L 178 216 L 118 220 L 92 182 L 58 148 L 42 92 Z"
                fill="#2563EB"
                stroke="#FFFFFF"
                strokeWidth={5}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: -45,
                top: 25,
                backgroundColor: "#DC2626",
                border: "4px solid #FFFFFF",
                borderRadius: 14,
                padding: "8px 18px",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 32,
                color: "#FFFFFF",
                transform: "rotate(-12deg)",
                whiteSpace: "nowrap",
              }}
            >
              15 ล้านดอลลาร์!
            </div>
          </div>

          <div style={{ position: "absolute", left: 110, top: 575 }}>
            <StudioSprite name={isShock15M ? "la_diplomat2_shock" : "la_diplomat2"} height={320} />
          </div>
          <div style={{ position: "absolute", left: 35, top: 690, zIndex: 20 }}>
            <StudioSprite name={isShock15M ? "la_diplomat1_shock" : "la_diplomat1"} height={310} />
          </div>
          <div style={{ position: "absolute", right: 65, top: 645, zIndex: 20 }}>
            <StudioSprite name="la_napoleon" height={330} flipX />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: FOR SALE -> SOLD! + USA DOUBLES SIZE + 4 CENTS/ACRE! (84.75s -> 96.56s)
// ============================================================================
const Shot10Sold4Cents: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueSold = relCue(9, 1);
  const cueMorph = relCue(9, 2);
  const cue4Cents = relCue(9, 3);

  const isSold = frame >= cueSold;
  const morphToUsa = frame >= cueMorph;
  const show4Cents = frame >= cue4Cents;

  const coinPop = spring({
    frame: Math.max(0, frame - cue4Cents),
    fps,
    config: { damping: 12, stiffness: 220 },
  });

  return (
    <GeoMapCanvas
      centerLon={-95.0}
      centerLat={39.5}
      scale={650}
      pitchDeg={9}
      theme="vintage"
      renderCustomSvg={(ctx) =>
        renderNorthAmerica1803(ctx, {
          louisianaColor: morphToUsa ? "#179BAE" : "#1E40AF",
          hideLouisianaStroke: morphToUsa,
        })
      }
      territoryLabels={[
        { lon: -96.0, lat: 56.0, text: "อังกฤษ", size: 34 },
        ...(!show4Cents
          ? [{ lon: morphToUsa ? -90.0 : -80.5, lat: 37.0, text: "สหรัฐอเมริกา", size: morphToUsa ? 38 : 28 }]
          : [{ lon: -88.0, lat: 34.5, text: "สหรัฐอเมริกา", size: 34 }]),
        { lon: -103.5, lat: 25.5, text: "สเปน", size: 32 },
      ]}
    >
      {(project) => {
        const [laX, laY] = project(-99.5, 41.5);

        return (
          <AbsoluteFill>
            {/* Real-Estate "ประกาศขาย -> ขายแล้ว!" Yard Sign + Napoleon Bench Ad! (01:34 of Reference!) */}
            {!morphToUsa && (
              <div style={{ position: "absolute", left: laX - 40, top: laY - 210 }}>
                <svg width={280} height={260} viewBox="0 0 280 260" style={{ filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.55))" }}>
                  {/* White Wooden Real-Estate Post */}
                  <rect x="42" y="18" width="16" height="230" rx="4" fill="#F8FAFC" stroke="#1E1916" strokeWidth="4.5" />
                  <rect x="22" y="42" width="235" height="18" rx="4" fill="#F8FAFC" stroke="#1E1916" strokeWidth="4.5" />
                  {/* Hanging Signboard */}
                  <rect
                    x="74"
                    y="68"
                    width="172"
                    height="92"
                    rx="10"
                    fill={isSold ? "#DC2626" : "#FFFFFF"}
                    stroke="#1E1916"
                    strokeWidth="5"
                  />
                  <text
                    x="160"
                    y="124"
                    textAnchor="middle"
                    fontFamily="'IBM Plex Sans Thai', sans-serif"
                    fontWeight="700"
                    fontSize="34"
                    fill={isSold ? "#FEF08A" : "#DC2626"}
                  >
                    {isSold ? "ขายแล้ว!" : "ประกาศขาย"}
                  </text>
                </svg>

                {/* Cute Napoleon Discount Bench Ad */}
                <div
                  style={{
                    position: "absolute",
                    left: -235,
                    top: 95,
                    backgroundColor: "#451A03",
                    border: "4px solid #FDE68A",
                    borderRadius: 14,
                    padding: "10px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    transform: "rotate(-6deg)",
                    boxShadow: "0 10px 22px rgba(0,0,0,0.6)",
                  }}
                >
                  <StudioSprite name="la_napoleon" height={85} staticPose />
                  <div
                    style={{
                      fontFamily: "'IBM Plex Sans Thai', sans-serif",
                      fontWeight: 700,
                      fontSize: 22,
                      color: "#FEF08A",
                      lineHeight: 1.25,
                      whiteSpace: "nowrap",
                    }}
                  >
                    ที่ดินผืนยักษ์
                    <div style={{ color: "#FFFFFF" }}>ลดล้างสต๊อก!</div>
                  </div>
                </div>
              </div>
            )}

            {/* Final Mind-Blowing Scale Payoff: Spinning Gold Coin + "4¢ / เอเคอร์"! (01:39 of Reference!) */}
            {show4Cents && (
              <div
                style={{
                  position: "absolute",
                  left: laX - 130,
                  top: laY - 60,
                  transform: `scale(${coinPop})`,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <svg width={88} height={88} viewBox="0 0 88 88" style={{ filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.65))" }}>
                  <circle cx="44" cy="44" r="38" fill="#FACC15" stroke="#1E1916" strokeWidth="5" />
                  <circle cx="44" cy="44" r="29" fill="#EAB308" stroke="#92400E" strokeWidth="3" />
                  <text x="44" y="57" textAnchor="middle" fontWeight="900" fontSize="38" fill="#78350F">
                    ¢
                  </text>
                </svg>
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 66,
                    color: "#FEF08A",
                    WebkitTextStroke: "14px #181310",
                    paintOrder: "stroke fill",
                    textShadow: "0 12px 28px rgba(0,0,0,0.8)",
                    whiteSpace: "nowrap",
                  }}
                >
                  4 เซนต์ / เอเคอร์!
                </div>
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP02 LOUISIANA PURCHASE (SHOT-FOR-SHOT THAI EDITION)
// ============================================================================
export const Ep02LouisianaShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep02_louisiana_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1Voyage durationInFrames={s[0].durationInFrames} />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2ChalkboardHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3Rewind1802 />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4BaguettePlan />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5HaitiMoneyMachine />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6PlantationRevolt durationInFrames={s[5].durationInFrames} />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7YellowFever />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8MississippiJefferson />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9WalletBat15M />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10Sold4Cents />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: LOUISIANA PURCHASE THAI EDITION
// ============================================================================
export const Ep02Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <GeoMapCanvas
        centerLon={-94.0}
        centerLat={39.5}
        scale={680}
        pitchDeg={9}
        theme="vintage"
        renderCustomSvg={(ctx) => renderNorthAmerica1803(ctx)}
      >
        {() => (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 135, left: 45, right: 45, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 74,
                  lineHeight: 1.2,
                  color: "#FEF08A",
                  WebkitTextStroke: "16px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 32px rgba(0,0,0,0.85)",
                }}
              >
                ขอซื้อแค่ 1 เมือง...
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 58,
                  lineHeight: 1.25,
                  color: "#FFFFFF",
                  WebkitTextStroke: "13px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.85)",
                  marginTop: 8,
                }}
              >
                แต่ได้ครึ่งทวีปในราคา 15 ล้านดอลลาร์?!
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                top: 560,
                left: 55,
                right: 55,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <div style={{ display: "flex", gap: 6, alignItems: "flex-end" }}>
                <StudioSprite name="la_diplomat1_shock" height={375} staticPose />
                <StudioSprite name="la_diplomat2_shock" height={375} staticPose />
              </div>
              <StudioSprite name="la_napoleon" height={390} flipX staticPose label="นโปเลียน" />
            </div>

            <div
              style={{
                position: "absolute",
                top: 1135,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  backgroundColor: "#DC2626",
                  border: "6px solid #FFFFFF",
                  borderRadius: 22,
                  padding: "16px 38px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 52,
                  color: "#FEF08A",
                  transform: "rotate(-4deg)",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.75)",
                }}
              >
                ดีลหลุยเซียนา 4 เซนต์/เอเคอร์!
              </div>
            </div>
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};
