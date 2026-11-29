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
import germanyStates from "./germany_states.json";
import germanyBorders from "./germany_historical_borders.json";
import timelineData from "./ep10_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// Exact historical German states (Bundesländer) forming East Germany (DDR), West Germany (BRD), & Berlin!
const EAST_STATE_NAMES = new Set([
  "Brandenburg",
  "Mecklenburg-Vorpommern",
  "Sachsen",
  "Sachsen-Anhalt",
  "Thüringen",
]);

const BRITISH_ZONE_STATES = new Set(["Niedersachsen", "Nordrhein-Westfalen", "Schleswig-Holstein", "Hamburg"]);
const US_ZONE_STATES = new Set(["Bayern", "Hessen", "Bremen"]);
const FRENCH_ZONE_STATES = new Set(["Rheinland-Pfalz", "Saarland", "Baden-Württemberg"]);

const GERMANY_FEATURES: any[] = (germanyStates as any).features || [];
const EAST_FEATURES = GERMANY_FEATURES.filter((f) => EAST_STATE_NAMES.has(f.properties?.name));
const WEST_FEATURES = GERMANY_FEATURES.filter(
  (f) => !EAST_STATE_NAMES.has(f.properties?.name) && f.properties?.name !== "Berlin"
);
const BERLIN_FEATURE = GERMANY_FEATURES.find((f) => f.properties?.name === "Berlin");

// Suppress modern unified Germany background line on divided-Germany shots
const SUPPRESS_MODERN_GERMANY = [{ ids: COUNTRY_IDS.GERMANY, fill: "transparent", opacity: 0 }];

// Renders exact historical West Germany + East Germany + West/East Berlin Enclave with ZERO internal Bundesländer seams & 0.0px bleed!
const renderDividedGermanySvg = (
  pathGen: any,
  projection: any,
  clipPrefix: string,
  options?: {
    fourZones?: boolean;
    wallRing?: boolean;
    westFill?: string;
    eastFill?: string;
    westBerlinFill?: string;
  }
) => {
  const westFill = options?.westFill || "#2563EB";
  const eastFill = options?.eastFill || "#DC2626";
  const westBerlinFill = options?.westBerlinFill || "#FACC15";
  const berlinD = BERLIN_FEATURE ? pathGen(BERLIN_FEATURE) : "";
  const outerD = pathGen((germanyBorders as any).outerGermany) || "";
  const innerD = pathGen((germanyBorders as any).innerGermanBorder) || "";
  const westDivD = options?.fourZones ? pathGen((germanyBorders as any).westernZoneDividers) || "" : "";
  const [bSplitX] = projection([13.385, 52.52]) || [660, 1000];

  return (
    <g>
      {/* Seamless West Germany (or 3 Western Allied Zones in 1945) — grouped opacity eliminates internal state seams! */}
      <g opacity={0.72}>
        {WEST_FEATURES.map((f, idx) => {
          const d = pathGen(f);
          if (!d) return null;
          const stName = f.properties?.name || "";
          let zFill = westFill;
          if (options?.fourZones) {
            if (BRITISH_ZONE_STATES.has(stName)) zFill = "#1D4ED8";
            else if (US_ZONE_STATES.has(stName)) zFill = "#3B82F6";
            else if (FRENCH_ZONE_STATES.has(stName)) zFill = "#06B6D4";
          }
          return (
            <path
              key={`wg-${idx}`}
              d={d}
              fill={zFill}
              stroke={zFill}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
          );
        })}
      </g>

      {/* Seamless East Germany (Soviet Zone / DDR) — zero internal state lines! */}
      <g opacity={0.76}>
        {EAST_FEATURES.map((f, idx) => {
          const d = pathGen(f);
          if (!d) return null;
          return (
            <path
              key={`eg-${idx}`}
              d={d}
              fill={eastFill}
              stroke={eastFill}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
          );
        })}
      </g>

      {/* Western Allied Inter-Zone Dividers (ONLY shown in May 1945 4-Zones shot!) */}
      {westDivD && (
        <path
          d={westDivD}
          fill="none"
          stroke="#FFFBEB"
          strokeWidth={2.2}
          strokeDasharray="7 5"
          strokeOpacity={0.9}
          strokeLinejoin="round"
        />
      )}

      {/* Crisp Dissolved Outer Border of Germany */}
      {outerD && (
        <path d={outerD} fill="none" stroke="#181310" strokeWidth={2.3} strokeOpacity={0.95} strokeLinejoin="round" />
      )}

      {/* Bold Historical Inner-German Border (Iron Curtain!) */}
      {innerD && (
        <>
          <path d={innerD} fill="none" stroke="#181310" strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          <path
            d={innerD}
            fill="none"
            stroke="#FEF08A"
            strokeWidth={1.8}
            strokeDasharray="7 5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {/* Exact Divided Berlin Enclave Deep Inside East Germany! */}
      {berlinD && (
        <>
          <defs>
            <clipPath id={`${clipPrefix}-berlin`}>
              <path d={berlinD} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipPrefix}-berlin)`}>
            {/* West Berlin (Left of 13.385°E Brandenburg Gate!) */}
            <rect x={0} y={0} width={bSplitX} height={2160} fill={westBerlinFill} fillOpacity={0.95} />
            {/* East Berlin (Right of 13.385°E) */}
            <rect x={bSplitX} y={0} width={1320 - bSplitX} height={2160} fill="#991B1B" fillOpacity={0.92} />
            <line x1={bSplitX} y1={0} x2={bSplitX} y2={2160} stroke="#181310" strokeWidth={3.2} />
          </g>
          <path
            d={berlinD}
            fill="none"
            stroke={options?.wallRing ? "#FEF08A" : "#181310"}
            strokeWidth={options?.wallRing ? 4.2 : 2.6}
            strokeLinejoin="round"
          />
        </>
      )}
    </g>
  );
};

// ============================================================================
// SHOT 1: PARADOX — WEST BERLIN ISLAND 160 KM DEEP INSIDE COMMUNIST EAST GERMANY!
// ============================================================================
const Shot1WestBerlinIslandParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cue160Km = relCue(0, 1);
  const cueEast = relCue(0, 2);

  const scale = interpolate(frame, [0, 380], [2750, 3350], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const ringPop = spring({
    frame: Math.max(0, frame - cue160Km),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={11.5}
      centerLat={51.6}
      scale={scale}
      pitchDeg={8}
      theme="vintage"
      highlights={SUPPRESS_MODERN_GERMANY}
      renderCustomSvg={({ pathGen, projection }) =>
        renderDividedGermanySvg(pathGen, projection, "s1", { wallRing: true })
      }
      territoryLabels={[
        { lon: 8.8, lat: 50.6, text: "เยอรมนีตะวันตก", subtext: "(โลกเสรี)", size: 34, color: "#FFFBEB" },
        { lon: 12.6, lat: 51.2, text: "เยอรมนีตะวันออก", subtext: "(คอมมิวนิสต์)", size: 34, color: "#FEF08A" },
      ]}
    >
      {(project) => {
        const [bx, by] = project(13.32, 52.52);
        const [borderX, borderY] = project(10.95, 52.42);

        return (
          <AbsoluteFill>
            {/* 160 km Deep Inside Enemy Territory Distance Line */}
            {frame >= cue160Km && (
              <>
                <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                  <line x1={borderX} y1={borderY} x2={bx} y2={by} stroke="#181310" strokeWidth={11} strokeLinecap="round" />
                  <line
                    x1={borderX}
                    y1={borderY}
                    x2={bx}
                    y2={by}
                    stroke="#FEF08A"
                    strokeWidth={6}
                    strokeDasharray="14 9"
                    strokeLinecap="round"
                  />
                </svg>

                <div
                  style={{
                    position: "absolute",
                    left: bx,
                    top: by,
                    transform: `translate(-50%, -50%) scale(${ringPop})`,
                  }}
                >
                  <svg width={150} height={150} viewBox="-75 -75 150 150">
                    <circle cx={0} cy={0} r={52} fill="none" stroke="#181310" strokeWidth={10} />
                    <circle cx={0} cy={0} r={52} fill="none" stroke="#FEF08A" strokeWidth={5} strokeDasharray="15 9" />
                  </svg>
                  <div
                    style={{
                      position: "absolute",
                      left: -135,
                      top: -102,
                      backgroundColor: "#181310",
                      border: "3.5px solid #FEF08A",
                      borderRadius: 14,
                      padding: "6px 18px",
                      fontFamily: "'IBM Plex Sans Thai', sans-serif",
                      fontWeight: 700,
                      fontSize: 28,
                      color: "#FEF08A",
                      whiteSpace: "nowrap",
                    }}
                  >
                    เบอร์ลินตะวันตก • ลึก 160 กม.!
                  </div>
                </div>
              </>
            )}

            {frame >= cueEast && (
              <div
                style={{
                  position: "absolute",
                  top: 165,
                  left: 35,
                  right: 35,
                  textAlign: "center",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 62,
                  color: "#FEF08A",
                  WebkitTextStroke: "14px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                เกาะเสรี กลางแผ่นดินคอมมิวนิสต์?!
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: HOOK — 28 YEARS WALLED IN -> TOPPLED BY ONE LIVE-TV SLIP OF THE TONGUE!
// ============================================================================
const Shot2WallAndOopsHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueFall = relCue(1, 1);
  const cueOops = relCue(1, 2);

  const bgScale = interpolate(frame, [0, 420], [1.0, 1.06], { extrapolateRight: "clamp" });
  const oopsPop = spring({
    frame: Math.max(0, frame - cueOops),
    fps,
    config: { damping: 12, stiffness: 215, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F141C", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_berlin_wall_death_strip.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.40) 0%, rgba(0,0,0,0.05) 45%, rgba(8,12,18,0.75) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 160,
          left: 35,
          right: 35,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 64,
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        ล้อมกำแพงขังคนนาน 28 ปี!
      </div>

      {frame >= cueOops && (
        <div
          style={{
            position: "absolute",
            top: 278,
            left: 35,
            right: 35,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${oopsPop}) rotate(-2deg)`,
          }}
        >
          <div
            style={{
              backgroundColor: "#B91C1C",
              border: "5px solid #FEF08A",
              borderRadius: 20,
              padding: "10px 28px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 44,
              color: "#FFFFFF",
              boxShadow: "0 14px 32px rgba(0,0,0,0.82)",
            }}
          >
            พังทลายในคืนเดียว เพราะพูดผิดออกทีวีสด!
          </div>
        </div>
      )}

      {frame >= Math.max(0, cueFall - 8) && (
        <div style={{ position: "absolute", left: 45, top: 755 }}>
          <StudioSprite
            name="bw_wall_segment"
            height={305}
            enterDelay={Math.max(0, cueFall - 8)}
            label="กำแพงเบอร์ลินพังทลาย!"
          />
        </div>
      )}

      {frame >= Math.max(0, cueOops - 6) && (
        <div style={{ position: "absolute", right: 45, top: 715 }}>
          <StudioSprite
            name="bw_schabowski_oops"
            height={365}
            enterDelay={Math.max(0, cueOops - 6)}
            label="โฆษกเผลอพูดผิด!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: REWIND MAY 1945 — 4 ALLIED OCCUPATION ZONES OF GERMANY & BERLIN!
// ============================================================================
const Shot3Rewind1945FourZones: React.FC = () => {
  const frame = useCurrentFrame();

  const cueZones = relCue(2, 1);
  const cueBerlin = relCue(2, 2);

  return (
    <GeoMapCanvas
      centerLon={10.8}
      centerLat={51.2}
      scale={2650}
      pitchDeg={8}
      theme="vintage"
      highlights={
        frame < cueZones
          ? [{ ids: COUNTRY_IDS.GERMANY, fill: "#475569" }]
          : SUPPRESS_MODERN_GERMANY
      }
      renderCustomSvg={({ pathGen, projection }) =>
        frame >= cueZones
          ? renderDividedGermanySvg(pathGen, projection, "s3", { fourZones: true, wallRing: frame >= cueBerlin })
          : null
      }
      territoryLabels={
        frame >= cueZones
          ? [
              { lon: 8.6, lat: 52.4, text: "เขตอังกฤษ", size: 28 },
              { lon: 10.8, lat: 49.0, text: "เขตสหรัฐฯ", size: 28 },
              { lon: 7.4, lat: 49.4, text: "เขตฝรั่งเศส", size: 26 },
              { lon: 12.8, lat: 51.6, text: "เขตโซเวียต", size: 32, color: "#FEF08A" },
            ]
          : []
      }
    >
      {(project) => {
        const [bx, by] = project(13.4, 52.52);

        return (
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                top: 155,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 18,
              }}
            >
              <svg width={88} height={64} viewBox="0 0 88 64">
                <polygon points="42,8 6,32 42,56" fill="#FEF08A" stroke="#181310" strokeWidth="6" strokeLinejoin="round" />
                <polygon points="82,8 46,32 82,56" fill="#FEF08A" stroke="#181310" strokeWidth="6" strokeLinejoin="round" />
              </svg>
              <div
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontWeight: 700,
                  fontSize: 118,
                  color: "#FFFFFF",
                  WebkitTextStroke: "8px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                พ.ค. 1945
              </div>
            </div>

            {frame >= cueBerlin && (
              <div
                style={{
                  position: "absolute",
                  left: bx - 145,
                  top: by - 88,
                  backgroundColor: "#181310",
                  border: "3px solid #FEF08A",
                  borderRadius: 14,
                  padding: "5px 16px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 27,
                  color: "#FEF08A",
                  whiteSpace: "nowrap",
                }}
              >
                กรุงเบอร์ลิน (แบ่ง 4 ส่วนย่อย!)
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: JUNE 1948 — STALIN BLOCKADES ALL ROADS, RAILS & RIVERS TO WEST BERLIN!
// ============================================================================
const Shot4StalinBlockade1948: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBlock = relCue(3, 1);

  return (
    <GeoMapCanvas
      centerLon={12.4}
      centerLat={52.2}
      scale={4600}
      pitchDeg={8}
      theme="vintage"
      highlights={SUPPRESS_MODERN_GERMANY}
      renderCustomSvg={({ pathGen, projection }) =>
        renderDividedGermanySvg(pathGen, projection, "s4", { wallRing: true })
      }
    >
      {(project) => {
        const [bx, by] = project(13.35, 52.52);

        return (
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                top: 155,
                left: 35,
                right: 35,
                textAlign: "center",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 62,
                color: "#FEF08A",
                WebkitTextStroke: "14px #181310",
                paintOrder: "stroke fill",
              }}
            >
              มิ.ย. 1948 • โซเวียตปิดล้อมเบอร์ลิน!
            </div>

            {/* Red Blockade Ring Around West Berlin */}
            {frame >= cueBlock - 4 && (
              <div style={{ position: "absolute", left: bx, top: by, transform: "translate(-50%, -50%)" }}>
                <svg width={240} height={240} viewBox="-120 -120 240 240">
                  <circle cx={0} cy={0} r={88} fill="none" stroke="#181310" strokeWidth={13} />
                  <circle cx={0} cy={0} r={88} fill="none" stroke="#EF4444" strokeWidth={7} strokeDasharray="18 11" />
                </svg>
              </div>
            )}

            <div style={{ position: "absolute", right: 45, top: 715 }}>
              <StudioSprite name="kr_stalin" height={375} flipX label="สตาลินสั่งตัดถนน-รถไฟทุกสาย!" />
            </div>

            {frame >= cueBlock && (
              <div style={{ position: "absolute", left: 45, top: 785 }}>
                <StudioSprite
                  name="bw_checkpoint_sign"
                  height={285}
                  enterDelay={cueBlock}
                  label="บีบคน 2 ล้านให้ขาดเสบียง!"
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
// SHOT 5: 1948–1949 BERLIN AIRLIFT MIRACLE — LANDING EVERY 45 SECONDS!
// ============================================================================
const Shot5BerlinAirliftMiracle: React.FC = () => {
  const frame = useCurrentFrame();

  const cue45Sec = relCue(4, 1);
  const cueCandy = relCue(4, 2);

  // Continuous stream of cargo planes flying from West Germany [8.6, 50.1] into West Berlin [13.35, 52.52]!
  const p1Prog = ((frame * 0.012) % 1);
  const planeLon = interpolate(p1Prog, [0, 1], [8.8, 13.3]);
  const planeLat = interpolate(p1Prog, [0, 1], [50.4, 52.5]);

  return (
    <GeoMapCanvas
      centerLon={11.2}
      centerLat={51.5}
      scale={3300}
      pitchDeg={8}
      theme="satellite"
      highlights={SUPPRESS_MODERN_GERMANY}
      renderCustomSvg={({ pathGen, projection }) => {
        const corridors: [number, number][][] = [
          [[9.99, 53.55], [13.32, 52.54]], // Hamburg Air Corridor
          [[9.73, 52.37], [13.32, 52.52]], // Hannover Air Corridor
          [[8.68, 50.11], [13.32, 52.48]], // Frankfurt Air Corridor
        ];
        return (
          <g>
            {renderDividedGermanySvg(pathGen, projection, "s5", { wallRing: true })}
            {corridors.map((pair, idx) => {
              const a = projection(pair[0]);
              const b = projection(pair[1]);
              if (!a || !b) return null;
              return (
                <g key={idx}>
                  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#181310" strokeWidth={9} strokeLinecap="round" />
                  <line
                    x1={a[0]}
                    y1={a[1]}
                    x2={b[0]}
                    y2={b[1]}
                    stroke="#38BDF8"
                    strokeWidth={5}
                    strokeDasharray="14 9"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
          </g>
        );
      }}
    >
      {(project) => {
        const [px, py] = project(planeLon, planeLat);
        const [bx, by] = project(13.35, 52.52);

        return (
          <AbsoluteFill>
            {frame >= cue45Sec - 6 && (
              <div
                style={{
                  position: "absolute",
                  top: 160,
                  left: 35,
                  right: 35,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#1D4ED8",
                    border: "5px solid #FEF08A",
                    borderRadius: 20,
                    padding: "12px 30px",
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 46,
                    color: "#FFFFFF",
                    boxShadow: "0 14px 32px rgba(0,0,0,0.8)",
                  }}
                >
                  เครื่องบินลงจอดทุก 45 วินาที • 11 เดือนเต็ม!
                </div>
              </div>
            )}

            {/* Cargo Plane Flying Along Air Corridor */}
            <div style={{ position: "absolute", left: px - 105, top: py - 95 }}>
              <StudioSprite name="bw_cargo_plane" height={155} />
            </div>

            {/* Supply Parachute Dropping Into West Berlin */}
            <div style={{ position: "absolute", left: bx + 25, top: by - 65 }}>
              <StudioSprite name="bw_supply_parachute" height={175} bobAmplitude={9} />
            </div>

            {frame >= Math.max(0, cueCandy - 8) && (
              <div style={{ position: "absolute", left: 45, top: 735 }}>
                <StudioSprite
                  name="bw_allied_pilot"
                  height={365}
                  enterDelay={Math.max(0, cueCandy - 8)}
                  label="โปรยช็อกโกแลตติดร่มชูชีพ!"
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
// SHOT 6: 1949–1961 BRAIN DRAIN — 3.5 MILLION ESCAPE THROUGH WEST BERLIN!
// ============================================================================
const Shot6BrainDrainEscapeHatch: React.FC = () => {
  const frame = useCurrentFrame();

  const cue35M = relCue(5, 1);

  return (
    <GeoMapCanvas
      centerLon={11.6}
      centerLat={51.6}
      scale={3250}
      pitchDeg={8}
      theme="vintage"
      highlights={SUPPRESS_MODERN_GERMANY}
      renderCustomSvg={({ pathGen, projection }) => {
        const bXY = projection([13.32, 52.52]);
        const wXY = projection([8.68, 50.11]);
        return (
          <g>
            {renderDividedGermanySvg(pathGen, projection, "s6", { wallRing: true })}
            {bXY && wXY && frame >= cue35M && (
              <>
                <path
                  d={`M ${bXY[0]} ${bXY[1]} Q ${(bXY[0] + wXY[0]) / 2 - 40} ${(bXY[1] + wXY[1]) / 2 - 80} ${wXY[0]} ${wXY[1]}`}
                  fill="none"
                  stroke="#181310"
                  strokeWidth={12}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${bXY[0]} ${bXY[1]} Q ${(bXY[0] + wXY[0]) / 2 - 40} ${(bXY[1] + wXY[1]) / 2 - 80} ${wXY[0]} ${wXY[1]}`}
                  fill="none"
                  stroke="#4ADE80"
                  strokeWidth={6.5}
                  strokeDasharray="16 10"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          {frame >= cue35M && (
            <div
              style={{
                position: "absolute",
                top: 165,
                left: 35,
                right: 35,
                textAlign: "center",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 60,
                color: "#FEF08A",
                WebkitTextStroke: "14px #181310",
                paintOrder: "stroke fill",
              }}
            >
              คนหนีออกกว่า 3,500,000 คน!
            </div>
          )}

          <div style={{ position: "absolute", left: 50, top: 755 }}>
            <StudioSprite name="bw_cargo_plane" height={195} label="บินออกผ่านเบอร์ลินตะวันตก!" />
          </div>

          <div style={{ position: "absolute", right: 50, top: 720 }}>
            <StudioSprite name="bw_east_guard" height={365} label="เยอรมนีตะวันออกวิกฤตสมองไหล!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: AUG 13, 1961 — THE 155-KM BERLIN WALL & DEATH STRIP BUILT OVERNIGHT!
// ============================================================================
const Shot7WallOvernight1961: React.FC = () => {
  const frame = useCurrentFrame();

  const cue155Km = relCue(6, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D1218", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_berlin_wall_death_strip.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.04) 45%, rgba(8,12,18,0.75) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 155,
          left: 35,
          right: 35,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 58,
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        13 ส.ค. 1961 • ปิดตายชั่วข้ามคืน!
      </div>

      {frame >= cue155Km && (
        <div
          style={{
            position: "absolute",
            top: 255,
            left: 35,
            right: 35,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "#991B1B",
              border: "4px solid #FEF08A",
              borderRadius: 18,
              padding: "8px 26px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 40,
              color: "#FFFFFF",
            }}
          >
            กำแพงยาว 155 กม. ล้อมเบอร์ลินตะวันตก!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 50, top: 755 }}>
        <StudioSprite name="bw_checkpoint_sign" height={295} label="ฝั่งซ้าย: เบอร์ลินตะวันตก" />
      </div>

      <div style={{ position: "absolute", right: 50, top: 705 }}>
        <StudioSprite name="bw_east_guard" height={375} label="ขังประชาชนฝั่งตัวเอง!" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: NOV 9, 1989 — SCHABOWSKI'S FAMOUS LIVE-TV BLUNDER ("IMMEDIATELY!")
// ============================================================================
const Shot8SchabowskiSlip1989: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueSofort = relCue(7, 2);

  const quotePop = spring({
    frame: Math.max(0, frame - cueSofort),
    fps,
    config: { damping: 11, stiffness: 220, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14100C", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_pentagon_map_room_1945.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: "hue-rotate(-12deg) brightness(0.95)" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.10) 45%, rgba(10,8,6,0.78) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 155,
          left: 35,
          right: 35,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 62,
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        ค่ำวันที่ 9 พ.ย. 1989 • แถลงข่าวสด!
      </div>

      {frame >= cueSofort && (
        <div
          style={{
            position: "absolute",
            top: 280,
            left: 35,
            right: 35,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${quotePop}) rotate(-2deg)`,
          }}
        >
          <div
            style={{
              backgroundColor: "#15803D",
              border: "6px solid #FEF08A",
              borderRadius: 22,
              padding: "14px 34px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 52,
              color: "#FFFFFF",
              boxShadow: "0 16px 36px rgba(0,0,0,0.85)",
            }}
          >
            “มีผลทันที... เดี๋ยวนี้เลย!”
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" }}>
        <StudioSprite name="bw_schabowski_oops" height={445} label="กุนเทอร์ ชาบอฟสกี (ยังไม่ได้อ่านโพยให้จบ!)" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: THE WALL FALLS AT BRANDENBURG GATE & 1990 GERMAN REUNIFICATION!
// ============================================================================
const Shot9FallOfWallReunification: React.FC = () => {
  const frame = useCurrentFrame();

  const cueReunite = relCue(8, 2);

  if (frame < cueReunite) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#0B1324", overflow: "hidden" }}>
        <Img
          src={staticFile("images/bg_brandenburg_fall_1989.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0) 45%, rgba(8,12,20,0.74) 100%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 155,
            left: 35,
            right: 35,
            textAlign: "center",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 64,
            color: "#FEF08A",
            WebkitTextStroke: "14px #181310",
            paintOrder: "stroke fill",
          }}
        >
          คืนทลายกำแพงเบอร์ลิน!
        </div>

        <div style={{ position: "absolute", left: 45, top: 765 }}>
          <StudioSprite name="bw_wall_segment" height={295} label="ประชาชนช่วยกันทุบกำแพง!" />
        </div>

        <div style={{ position: "absolute", right: 45, top: 705 }}>
          <StudioSprite name="bw_celebrating_germans" height={375} label="กอดคอร้องไห้ทั้งน้ำตา!" />
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <GeoMapCanvas
      centerLon={10.5}
      centerLat={51.2}
      scale={2750}
      pitchDeg={8}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.GERMANY, fill: "#F59E0B", glow: true }]}
      territoryLabels={[
        { lon: 10.4, lat: 51.2, text: "เยอรมนีรวมชาติ!", subtext: "(3 ต.ค. 1990)", size: 42, color: "#FFFBEB" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 160,
              left: 35,
              right: 35,
              textAlign: "center",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontWeight: 700,
              fontSize: 118,
              color: "#FEF08A",
              WebkitTextStroke: "8px #181310",
              paintOrder: "stroke fill",
            }}
          >
            3 ต.ค. 1990
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: PAYOFF — NO WALL CAN IMPRISON HUMAN FREEDOM FOREVER!
// ============================================================================
const Shot10BerlinPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 380], [1850, 1550], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={11.5}
      centerLat={51.0}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.GERMANY, fill: "#22C55E", glow: true }]}
      territoryLabels={[{ lon: 10.5, lat: 51.2, text: "สหพันธ์สาธารณรัฐเยอรมนี", size: 34, color: "#FEF08A" }]}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 160,
              left: 35,
              right: 35,
              textAlign: "center",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 58,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            ปิดฉากกำแพง 28 ปี &amp; สิ้นสุดสงครามเย็น!
          </div>

          <div style={{ position: "absolute", left: 45, top: 775 }}>
            <StudioSprite name="bw_wall_segment" height={285} label="1961–1989" />
          </div>

          <div style={{ position: "absolute", right: 45, top: 725 }}>
            <StudioSprite name="bw_celebrating_germans" height={355} label="เสรีภาพชนะทุกกำแพง!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP10 BERLIN WALL
// ============================================================================
export const Ep10BerlinWallShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep10_berlin_wall_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1WestBerlinIslandParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2WallAndOopsHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3Rewind1945FourZones />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4StalinBlockade1948 />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5BerlinAirliftMiracle />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6BrainDrainEscapeHatch />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7WallOvernight1961 />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8SchabowskiSlip1989 />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9FallOfWallReunification />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10BerlinPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP10 BERLIN WALL
// ============================================================================
export const Ep10Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <GeoMapCanvas
        centerLon={11.2}
        centerLat={51.5}
        scale={3100}
        pitchDeg={8}
        theme="vintage"
        highlights={SUPPRESS_MODERN_GERMANY}
        renderCustomSvg={({ pathGen, projection }) =>
          renderDividedGermanySvg(pathGen, projection, "thumb", { wallRing: true })
        }
      >
        {() => (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 125, left: 40, right: 40, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 70,
                  lineHeight: 1.18,
                  color: "#FEF08A",
                  WebkitTextStroke: "16px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 32px rgba(0,0,0,0.88)",
                }}
              >
                พูดผิดแค่ประโยคเดียว?!
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 54,
                  lineHeight: 1.24,
                  color: "#FFFFFF",
                  WebkitTextStroke: "14px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.88)",
                  marginTop: 6,
                }}
              >
                ทลาย “กำแพงเบอร์ลิน” ในคืนเดียว!
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                top: 590,
                left: 35,
                right: 35,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <StudioSprite name="bw_schabowski_oops" height={375} staticPose label="โฆษกพูดผิดออกทีวี!" />
              <StudioSprite name="bw_wall_segment" height={285} staticPose label="กำแพงเบอร์ลิน" />
              <StudioSprite name="bw_celebrating_germans" height={375} staticPose label="รวมชาติเยอรมนี!" />
            </div>

            <div
              style={{
                position: "absolute",
                top: 1185,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  backgroundColor: "#1D4ED8",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "16px 38px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 48,
                  color: "#FFFFFF",
                  transform: "rotate(-2.5deg)",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.82)",
                }}
              >
                ความลับเกาะเบอร์ลิน กลางแผ่นดินศัตรู!
              </div>
            </div>
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};
