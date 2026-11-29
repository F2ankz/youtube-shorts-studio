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
import timelineData from "./ep03_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// Renders the glowing Tordesillas Meridian Line + optional clipped Brazilian eastern wedge / expansion!
const renderTordesillasOverlay = (
  ctx: { pathGen: any; projection: any; worldFeatures: any[] },
  opts: {
    meridianLon: number;
    lineProgress?: number;
    brazilClipWestLon?: number;
    shadeHemispheres?: boolean;
  }
) => {
  const { pathGen, projection, worldFeatures } = ctx;
  const [mx] = projection([opts.meridianLon, 0]) || [660, 1000];
  const [, topY] = projection([opts.meridianLon, 68]) || [660, 0];
  const [, botY] = projection([opts.meridianLon, -58]) || [660, 2100];
  const prog = opts.lineProgress ?? 1;
  const curBotY = topY + (botY - topY) * prog;

  const brazilFeat = worldFeatures.find((f) => String(f.id || "") === "076");
  const brazilD = brazilFeat ? pathGen(brazilFeat) || "" : "";
  const [clipWestX] =
    opts.brazilClipWestLon !== undefined ? projection([opts.brazilClipWestLon, 0]) || [mx, 0] : [mx, 0];

  return (
    <g>
      <defs>
        <filter
          id="meridianNeon"
          filterUnits="userSpaceOnUse"
          x="-400"
          y="-400"
          width="2400"
          height="3200"
        >
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#FACC15" floodOpacity="0.95" />
          <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor="#FEF08A" floodOpacity="0.8" />
        </filter>
        <clipPath id="brazilEastOfLineClip">
          <rect x={clipWestX} y={-200} width={2400} height={2600} />
        </clipPath>
      </defs>

      {/* Subtle West (Spain Red-Gold) vs East (Portugal Emerald) Hemisphere Wash */}
      {opts.shadeHemispheres && prog > 0.2 && (
        <g opacity={0.18 * prog}>
          <rect x={-200} y={-200} width={Math.max(0, mx + 200)} height={2500} fill="#DC2626" />
          <rect x={mx} y={-200} width={2000} height={2500} fill="#16A34A" />
        </g>
      )}

      {/* Clipped Eastern Tip / Expanding Territory of Brazil! */}
      {opts.brazilClipWestLon !== undefined && brazilD && (
        <g clipPath="url(#brazilEastOfLineClip)">
          <path
            d={brazilD}
            fill="#16A34A"
            fillOpacity={0.86}
            stroke="#181310"
            strokeWidth={3.2}
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Glowing Tordesillas Meridian Line (North Pole to South Pole!) */}
      {prog > 0 && (
        <g filter="url(#meridianNeon)">
          <line
            x1={mx}
            y1={topY}
            x2={mx}
            y2={curBotY}
            stroke="#181310"
            strokeWidth={11}
            strokeLinecap="round"
          />
          <line
            x1={mx}
            y1={topY}
            x2={mx}
            y2={curBotY}
            stroke="#FEF08A"
            strokeWidth={6}
            strokeDasharray="22 14"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
};

// ============================================================================
// SHOT 1: SOUTH AMERICA LANGUAGE PARADOX (0.00s -> 9.45s)
// ============================================================================
const Shot1LanguageParadox: React.FC = () => {
  const frame = useCurrentFrame();

  const cueSpanish = relCue(0, 1);
  const cueBrazil = relCue(0, 2);

  const scale = interpolate(frame, [0, 220], [500, 610], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={-58.0}
      centerLat={-18.0}
      scale={scale}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        ...(frame >= cueSpanish ? [{ ids: COUNTRY_IDS.SOUTH_AMERICA_SPANISH, fill: "#DC2626" }] : []),
        ...(frame >= cueBrazil ? [{ ids: COUNTRY_IDS.BRAZIL, fill: "#16A34A", glow: true }] : []),
      ]}
      territoryLabels={[
        ...(frame >= cueSpanish
          ? [
              { lon: -65.0, lat: -34.0, text: "พูดสเปน", size: 30 },
              { lon: -75.0, lat: -10.0, text: "พูดสเปน", size: 28 },
              { lon: -73.0, lat: 4.5, text: "พูดสเปน", size: 28 },
            ]
          : []),
        ...(frame >= cueBrazil
          ? [
              {
                lon: -51.5,
                lat: -11.5,
                text: "บราซิล",
                subtext: "(พูดโปรตุเกส!)",
                size: 40,
                color: "#FEF08A",
              },
            ]
          : []),
      ]}
    />
  );
};

// ============================================================================
// SHOT 2: SPAIN & PORTUGAL SLICE THE WORLD WITH A RULER! (9.45s -> 18.47s)
// ============================================================================
const Shot2RulerHook: React.FC = () => {
  const frame = useCurrentFrame();

  const cueSlice = relCue(1, 1);
  const cueShock = relCue(1, 2);

  const lineProg = interpolate(frame, [cueSlice, cueSlice + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={-42.0}
      centerLat={-6.0}
      scale={430}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.SPAIN, fill: "#DC2626" },
        { ids: COUNTRY_IDS.PORTUGAL, fill: "#16A34A" },
        ...(frame >= cueShock ? [{ ids: COUNTRY_IDS.BRAZIL, fill: "#16A34A", glow: true }] : []),
      ]}
      renderCustomSvg={(ctx) =>
        renderTordesillasOverlay(ctx, {
          meridianLon: -46.6,
          lineProgress: lineProg,
          shadeHemispheres: true,
        })
      }
    >
      {() => (
        <AbsoluteFill>
          {/* Spain (Left) & Portugal (Right) Across the Glowing Meridian Line! */}
          <div style={{ position: "absolute", left: 85, top: 455 }}>
            <StudioSprite
              name={frame >= cueShock ? "td_spain_shock" : "td_spain"}
              height={325}
              enterDelay={6}
              label="สเปน"
            />
          </div>

          <div style={{ position: "absolute", right: 75, top: 455 }}>
            <StudioSprite
              name="td_portugal"
              height={325}
              flipX
              enterDelay={12}
              label="โปรตุเกส"
            />
          </div>

          {frame >= cueSlice && (
            <div style={{ position: "absolute", left: 415, top: 235 }}>
              <StudioSprite name="td_compass_quill" height={210} enterDelay={cueSlice} />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 3: REWIND TO SPICE TRADE & OTTOMAN BLOCKADE (18.47s -> 28.83s)
// ============================================================================
const Shot3RewindSpiceBlockade: React.FC = () => {
  const frame = useCurrentFrame();

  const isRewinding = frame < 24;
  const cueSpices = relCue(2, 1);
  const cueOttoman = relCue(2, 2);

  const lon = interpolate(frame, [20, cueOttoman + 20], [18.0, 34.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(frame, [20, cueOttoman + 20], [520, 620], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <GeoMapCanvas
      centerLon={lon}
      centerLat={31.0}
      scale={scale}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.SPAIN, fill: "#DC2626" },
        { ids: COUNTRY_IDS.PORTUGAL, fill: "#16A34A" },
        ...(frame >= cueSpices ? [{ ids: COUNTRY_IDS.INDIA, fill: "#D97706", glow: true }] : []),
        ...(frame >= cueOttoman ? [{ ids: COUNTRY_IDS.OTTOMAN, fill: "#991B1B", glow: true }] : []),
      ]}
      territoryLabels={[
        ...(frame >= cueSpices ? [{ lon: 79.0, lat: 22.0, text: "เอเชีย (อินเดีย)", size: 28 }] : []),
      ]}
    >
      {(project) => {
        const [indX, indY] = project(78.5, 21.0);
        const [ottX, ottY] = project(33.5, 39.0);
        const [eurX, eurY] = project(4.0, 44.0);

        return (
          <AbsoluteFill>
            {/* Blocked Overland Silk/Spice Trade Line */}
            {frame >= cueSpices && (
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                <path
                  d={`M ${eurX} ${eurY} Q ${ottX} ${ottY - 25} ${indX} ${indY}`}
                  fill="none"
                  stroke={frame >= cueOttoman ? "#EF4444" : "#FACC15"}
                  strokeWidth={7}
                  strokeDasharray="16 12"
                />
              </svg>
            )}

            {/* Overflowing Asian Spice Chest in India */}
            {frame >= cueSpices && (
              <div style={{ position: "absolute", left: indX - 115, top: indY - 210 }}>
                <StudioSprite name="td_spice_chest" height={195} enterDelay={cueSpices} label="เครื่องเทศล้ำค่า" />
              </div>
            )}

            {/* Ottoman Sultan Blocking Constantinople! */}
            {frame >= cueOttoman && (
              <div style={{ position: "absolute", left: ottX - 110, top: ottY - 255 }}>
                <StudioSprite
                  name="td_ottoman"
                  height={255}
                  enterDelay={cueOttoman}
                  label="ออตโตมัน (เก็บภาษีโหด!)"
                />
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
// SHOT 4: PORTUGAL EAST AROUND AFRICA VS COLUMBUS WEST 1492! (28.83s -> 42.61s)
// ============================================================================
const Shot4PortugalVsColumbus: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();

  const cueColumbus = relCue(3, 1);
  const cueCaribbean = relCue(3, 2);
  const isWestPhase = frame >= cueColumbus;

  const lon = interpolate(frame, [0, cueColumbus, cueColumbus + 45], [8.0, 8.0, -48.0], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const lat = interpolate(frame, [0, cueColumbus, cueColumbus + 45], [6.0, 6.0, 24.0], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const scale = interpolate(frame, [0, cueColumbus, cueColumbus + 45], [380, 380, 560], {
    extrapolateRight: "clamp",
  });

  const ptShipT = interpolate(frame, [8, Math.max(20, cueColumbus - 8)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const esShipT = interpolate(frame, [cueColumbus + 12, durationInFrames - 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={lon}
      centerLat={lat}
      scale={scale}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.PORTUGAL, fill: "#16A34A", glow: !isWestPhase },
        { ids: COUNTRY_IDS.SPAIN, fill: "#DC2626", glow: isWestPhase },
        ...(frame >= cueCaribbean ? [{ ids: ["192", "332", "214"], fill: "#FACC15", glow: true }] : []),
      ]}
    >
      {(project) => {
        // Portugal ship curves around West & South Africa
        const ptLon = interpolate(ptShipT, [0, 0.45, 0.8, 1], [-12.0, -19.0, 18.5, 38.0]);
        const ptLat = interpolate(ptShipT, [0, 0.45, 0.8, 1], [37.0, 12.0, -35.5, -18.0]);
        const [ptX, ptY] = project(ptLon, ptLat);

        // Columbus sails West from Spain (-8, 37) to Bahamas/Caribbean (-72, 22)
        const esLon = interpolate(esShipT, [0, 1], [-9.0, -71.0]);
        const esLat = interpolate(esShipT, [0, 1], [36.5, 22.0]);
        const [esX, esY] = project(esLon, esLat);

        return (
          <AbsoluteFill>
            {!isWestPhase && (
              <div style={{ position: "absolute", left: ptX - 95, top: ptY - 140 }}>
                <StudioSprite name="td_caravel" height={165} label="กองเรือโปรตุเกส (อ้อมแอฟริกา)" />
              </div>
            )}

            {isWestPhase && (
              <>
                {/* Classic Year 1492 */}
                <div
                  style={{
                    position: "absolute",
                    top: 195,
                    left: 0,
                    right: 0,
                    textAlign: "center",
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontWeight: 700,
                    fontSize: 135,
                    color: "#FFFFFF",
                    WebkitTextStroke: "8px #181310",
                    paintOrder: "stroke fill",
                  }}
                >
                  1492
                </div>

                <div style={{ position: "absolute", left: esX - 105, top: esY - 195 }}>
                  <div style={{ position: "relative" }}>
                    <div style={{ position: "absolute", left: 35, top: -115 }}>
                      <StudioSprite name="td_columbus" height={165} flipX />
                    </div>
                    <StudioSprite name="td_caravel" height={175} flipX />
                  </div>
                </div>

                {frame >= cueCaribbean && (
                  <div
                    style={{
                      position: "absolute",
                      left: esX - 140,
                      top: esY + 5,
                      fontFamily: "'IBM Plex Sans Thai', sans-serif",
                      fontWeight: 700,
                      fontSize: 34,
                      color: "#FEF08A",
                      WebkitTextStroke: "9px #181310",
                      paintOrder: "stroke fill",
                      whiteSpace: "nowrap",
                    }}
                  >
                    โคลัมบัส: "ถึงอินเดียแล้ว!" (ผิดทวีป!)
                  </div>
                )}
              </>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: SPAIN & PORTUGAL ARGUE -> GO TO THE POPE! (42.61s -> 51.71s)
// ============================================================================
const Shot5PopeMediates: React.FC = () => {
  const frame = useCurrentFrame();

  const cuePope = relCue(4, 1);

  return (
    <GeoMapCanvas
      centerLon={2.5}
      centerLat={41.5}
      scale={1850}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.PORTUGAL, fill: "#16A34A", glow: true },
        { ids: COUNTRY_IDS.SPAIN, fill: "#DC2626", glow: true },
        { ids: COUNTRY_IDS.ITALY, fill: "#FACC15", glow: frame >= cuePope },
      ]}
    >
      {(project) => {
        const [ptX, ptY] = project(-8.5, 39.5);
        const [esX, esY] = project(-3.5, 40.4);
        const [romeX, romeY] = project(12.5, 42.0);

        return (
          <AbsoluteFill>
            <div style={{ position: "absolute", left: ptX - 130, top: ptY - 260 }}>
              <StudioSprite name="td_portugal" height={275} enterDelay={6} label="โปรตุเกส" />
            </div>

            <div style={{ position: "absolute", left: esX - 45, top: esY - 260 }}>
              <StudioSprite name="td_spain" height={275} flipX enterDelay={12} label="สเปน" />
            </div>

            {frame >= cuePope && (
              <div style={{ position: "absolute", left: romeX - 95, top: romeY - 310 }}>
                <StudioSprite
                  name="td_pope"
                  height={335}
                  flipX
                  enterDelay={cuePope}
                  label="พระสันตะปาปา"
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
// SHOT 6: 1494 TREATY OF TORDESILLAS + UNINVITED ENGLAND & FRANCE! (51.71s -> 70.96s)
// ============================================================================
const Shot6TordesillasLine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueLine = relCue(5, 1);
  const cueSpainSide = relCue(5, 2);
  const cuePortugalSide = relCue(5, 3);
  const cueRivals = relCue(5, 4);

  const lineProg = interpolate(frame, [cueLine, cueLine + 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const scrollPop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 13, stiffness: 205 },
  });

  return (
    <GeoMapCanvas
      centerLon={-34.0}
      centerLat={14.0}
      scale={370}
      pitchDeg={7}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.SPAIN, fill: "#EF4444" },
        { ids: COUNTRY_IDS.PORTUGAL, fill: "#22C55E" },
      ]}
      renderCustomSvg={(ctx) =>
        renderTordesillasOverlay(ctx, {
          meridianLon: -38.0,
          lineProgress: lineProg,
          shadeHemispheres: frame >= cueSpainSide,
        })
      }
    >
      {(project) => {
        const [lineX] = project(-38.0, 15.0);

        return (
          <AbsoluteFill>
            {/* Unrolled 1494 Parchment Scroll with Red & Green Wax Seals */}
            {frame < cueSpainSide && (
              <div
                style={{
                  position: "absolute",
                  top: 155,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${scrollPop})`,
                }}
              >
                <div style={{ position: "relative" }}>
                  <StudioSprite name="td_scroll_1494" height={355} staticPose />
                  <div
                    style={{
                      position: "absolute",
                      top: 98,
                      left: 55,
                      right: 55,
                      textAlign: "center",
                      backgroundColor: "rgba(235, 217, 182, 0.94)",
                      borderRadius: 8,
                      padding: "6px 8px",
                      fontFamily: "'IBM Plex Sans Thai', sans-serif",
                      fontWeight: 700,
                      fontSize: 25,
                      color: "#3F2305",
                      lineHeight: 1.25,
                    }}
                  >
                    สนธิสัญญาทอร์เดซิญาส
                    <div style={{ fontSize: 23 }}>ค.ศ. 1494</div>
                  </div>
                </div>
              </div>
            )}

            {/* West Side = Spain! */}
            {frame >= cueSpainSide && (
              <div style={{ position: "absolute", left: lineX - 315, top: 615 }}>
                <StudioSprite name="td_spain" height={265} enterDelay={cueSpainSide} label="ฝั่งตะวันตก = สเปน" />
              </div>
            )}

            {/* East Side = Portugal! */}
            {frame >= cuePortugalSide && (
              <div style={{ position: "absolute", left: lineX + 55, top: 615 }}>
                <StudioSprite
                  name="td_portugal"
                  height={265}
                  flipX
                  enterDelay={cuePortugalSide}
                  label="ฝั่งตะวันออก = โปรตุเกส"
                />
              </div>
            )}

            {/* Grumpy Uninvited England & France Duo! */}
            {frame >= cueRivals && (
              <div style={{ position: "absolute", right: 55, top: 190 }}>
                <StudioSprite
                  name="td_rivals_duo"
                  height={255}
                  enterDelay={cueRivals}
                  label="อังกฤษ & ฝรั่งเศส: แล้วพวกเราล่ะ?!"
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
// SHOT 7: PORTUGAL SLYLY NUDGES THE LINE WEST! (70.96s -> 82.75s)
// ============================================================================
const Shot7PortugalNudgesLine: React.FC = () => {
  const frame = useCurrentFrame();

  const cueNudge = relCue(6, 1);
  const meridianLon = interpolate(frame, [cueNudge, cueNudge + 48], [-38.0, -46.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={-41.5}
      centerLat={-2.0}
      scale={560}
      pitchDeg={9}
      theme="satellite"
      renderCustomSvg={(ctx) =>
        renderTordesillasOverlay(ctx, {
          meridianLon,
          lineProgress: 1,
          shadeHemispheres: true,
        })
      }
    >
      {(project) => {
        const [mx] = project(meridianLon, -2.0);

        return (
          <AbsoluteFill>
            {/* Portugal Nudging the Line Left with His Finger! */}
            <div style={{ position: "absolute", left: mx + 18, top: 640 }}>
              <StudioSprite
                name="td_portugal"
                height={295}
                flipX
                bobAmplitude={4}
                label="ขอขยับไปทางซ้ายอีกนิดนะ!"
              />
            </div>

            {/* Unsuspecting Spain Shrugging OK on the Left */}
            <div style={{ position: "absolute", left: 65, top: 410 }}>
              <StudioSprite name="td_spain" height={255} label="สเปน: มีแต่น้ำทะเล ได้เลย!" />
            </div>
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 8: 1500 CABRAL BLOWN OFF COURSE TO BRAZILIAN BEACH! (82.75s -> 90.83s)
// ============================================================================
const Shot8CabralBrazil1500: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBeach = relCue(7, 1);

  if (frame < cueBeach) {
    const t = interpolate(frame, [6, Math.max(15, cueBeach - 6)], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const shipLon = interpolate(t, [0, 0.5, 1], [-9.5, -24.0, -38.8]);
    const shipLat = interpolate(t, [0, 0.5, 1], [38.5, 14.0, -16.4]);

    return (
      <GeoMapCanvas
        centerLon={-28.0}
        centerLat={6.0}
        scale={480}
        pitchDeg={8}
        theme="vintage"
        highlights={[{ ids: COUNTRY_IDS.PORTUGAL, fill: "#16A34A" }]}
        renderCustomSvg={(ctx) => renderTordesillasOverlay(ctx, { meridianLon: -46.6, lineProgress: 1 })}
      >
        {(project) => {
          const [sx, sy] = project(shipLon, shipLat);
          return (
            <AbsoluteFill>
              <div
                style={{
                  position: "absolute",
                  top: 195,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontWeight: 700,
                  fontSize: 135,
                  color: "#FFFFFF",
                  WebkitTextStroke: "8px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                1500
              </div>
              <div style={{ position: "absolute", left: sx - 95, top: sy - 140 }}>
                <StudioSprite name="td_caravel" height={175} label="กองเรือ เปโดร กาบรัล" />
              </div>
            </AbsoluteFill>
          );
        }}
      </GeoMapCanvas>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <Img
        src={staticFile("images/bg_brazil_1500.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div style={{ position: "absolute", left: 22, top: 875 }}>
        <StudioSprite name="td_caravel" height={185} flipX bobAmplitude={5} />
      </div>
      <div style={{ position: "absolute", right: 135, top: 755 }}>
        <StudioSprite
          name="td_cabral"
          height={355}
          enterDelay={cueBeach + 4}
          label="เปโดร กาบรัล (ขึ้นฝั่งบราซิล!)"
        />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: THE EASTERN BULGE OF SOUTH AMERICA SITS INSIDE PORTUGAL'S LINE! (90.83s -> 101.76s)
// ============================================================================
const Shot9BulgeInsideLine: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBulge = relCue(8, 1);
  const cueSpainShock = relCue(8, 2);

  return (
    <GeoMapCanvas
      centerLon={-50.0}
      centerLat={-14.0}
      scale={650}
      pitchDeg={9}
      theme="vintage"
      renderCustomSvg={(ctx) =>
        renderTordesillasOverlay(ctx, {
          meridianLon: -46.6,
          lineProgress: 1,
          brazilClipWestLon: frame >= cueBulge ? -46.6 : undefined,
          shadeHemispheres: true,
        })
      }
    >
      {(project) => {
        const [tipX, tipY] = project(-38.5, -10.0);

        return (
          <AbsoluteFill>
            {/* Hand-Drawn Yellow Callout Circle Around the Eastern Bulge of Brazil! */}
            {frame >= cueBulge && (
              <div style={{ position: "absolute", left: tipX, top: tipY, transform: "translate(-50%, -50%)" }}>
                <svg width={260} height={340} viewBox="-130 -170 260 340">
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={105}
                    ry={145}
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth={8}
                  />
                </svg>
              </div>
            )}

            {/* Shocked Jaw-Dropped Spain on the Left! */}
            <div style={{ position: "absolute", left: 55, top: 585 }}>
              <StudioSprite
                name={frame >= cueSpainShock ? "td_spain_shock" : "td_spain"}
                height={330}
                label="สเปน"
              />
            </div>

            {/* Gleeful Portugal on the Right! */}
            <div style={{ position: "absolute", right: 55, top: 585 }}>
              <StudioSprite name="td_portugal" height={330} flipX label="โปรตุเกส: เข้าทางเป๊ะ!" />
            </div>
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: PORTUGAL EXPANDS ACROSS THE AMAZON -> MODERN BRAZIL PAYOFF! (101.76s -> 114.72s)
// ============================================================================
const Shot10BrazilGiantPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const cueModern = relCue(9, 1);
  // Smoothly expand green Brazil westward from -46.6W Tordesillas line to -76W (entire Brazil!)
  const expandWestLon = interpolate(frame, [10, Math.max(60, cueModern + 20)], [-46.6, -76.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={-58.0}
      centerLat={-17.5}
      scale={590}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.SOUTH_AMERICA_SPANISH, fill: "#DC2626" }]}
      renderCustomSvg={(ctx) =>
        renderTordesillasOverlay(ctx, {
          meridianLon: -46.6,
          lineProgress: frame < cueModern ? 1 : 0.45,
          brazilClipWestLon: expandWestLon,
        })
      }
      territoryLabels={[
        { lon: -65.0, lat: -34.0, text: "ภาษาสเปน", size: 28 },
        { lon: -75.0, lat: -10.0, text: "ภาษาสเปน", size: 28 },
        ...(frame >= cueModern
          ? [
              {
                lon: -52.5,
                lat: -11.0,
                text: "บราซิล",
                subtext: "พูดภาษาโปรตุเกส!",
                size: 46,
                color: "#FEF08A",
              },
            ]
          : []),
      ]}
    />
  );
};

// ============================================================================
// MASTER COMPOSITION: EP03 TREATY OF TORDESILLAS
// ============================================================================
export const Ep03TordesillasShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep03_tordesillas_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1LanguageParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2RulerHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3RewindSpiceBlockade />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4PortugalVsColumbus durationInFrames={s[3].durationInFrames} />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5PopeMediates />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6TordesillasLine />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7PortugalNudgesLine />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8CabralBrazil1500 />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9BulgeInsideLine />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10BrazilGiantPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP03 TREATY OF TORDESILLAS
// ============================================================================
export const Ep03Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <GeoMapCanvas
        centerLon={-53.0}
        centerLat={-15.5}
        scale={630}
        pitchDeg={9}
        theme="vintage"
        highlights={[
          { ids: COUNTRY_IDS.SOUTH_AMERICA_SPANISH, fill: "#DC2626" },
          { ids: COUNTRY_IDS.BRAZIL, fill: "#16A34A", glow: true },
        ]}
        renderCustomSvg={(ctx) => renderTordesillasOverlay(ctx, { meridianLon: -46.6, lineProgress: 1 })}
      >
        {() => (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 130, left: 45, right: 45, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 72,
                  lineHeight: 1.2,
                  color: "#FEF08A",
                  WebkitTextStroke: "16px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 32px rgba(0,0,0,0.85)",
                }}
              >
                ขีดเส้นผ่าครึ่งโลก!
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 54,
                  lineHeight: 1.25,
                  color: "#FFFFFF",
                  WebkitTextStroke: "13px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.85)",
                  marginTop: 8,
                }}
              >
                ทำไมบราซิลพูดโปรตุเกสอยู่ประเทศเดียว?!
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                top: 565,
                left: 45,
                right: 45,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <StudioSprite name="td_spain_shock" height={375} staticPose label="สเปน" />
              <StudioSprite name="td_pope" height={365} staticPose />
              <StudioSprite name="td_portugal" height={375} flipX staticPose label="โปรตุเกส" />
            </div>

            <div
              style={{
                position: "absolute",
                top: 1145,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  backgroundColor: "#15803D",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "16px 38px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 50,
                  color: "#FFFFFF",
                  transform: "rotate(-3deg)",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.75)",
                }}
              >
                สนธิสัญญาทอร์เดซิญาส ค.ศ. 1494
              </div>
            </div>
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};
