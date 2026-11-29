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
import { COUNTRY_IDS, GeoMapCanvas, getMerged10mGeometry } from "./GeoMapCanvas";
import { StudioSprite } from "./StudioSprite";
import { FontStyles, ThaiSubtitleOverlay } from "./ThaiSubtitle";
import timelineData from "./ep09_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// Seamless 1:10m merged Korean Peninsula geometry (North + South with ZERO internal DMZ seam!)
const KOREA_UNIFIED_10M = getMerged10mGeometry(COUNTRY_IDS.KOREA_UNIFIED);
const NORTH_KOREA_10M = getMerged10mGeometry(COUNTRY_IDS.NORTH_KOREA);
const SOUTH_KOREA_10M = getMerged10mGeometry(COUNTRY_IDS.SOUTH_KOREA);

// Renders an exact mathematical latitude split (38.00°N) strictly clipped inside the 1:10m Korean Peninsula coastline!
const renderExact38thSplitSvg = (
  pathGen: any,
  projection: any,
  splitProg: number,
  clipId: string,
  northColor = "#DC2626",
  southColor = "#2563EB",
  unifiedColor = "#F59E0B"
) => {
  const koreaD = pathGen(KOREA_UNIFIED_10M);
  if (!koreaD) return null;
  const p38West = projection([124.5, 38.0]) || [300, 950];
  const p38East = projection([129.6, 38.0]) || [850, 950];
  const y38 = p38West[1];
  const lineX2 = p38West[0] + (p38East[0] - p38West[0]) * splitProg;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={koreaD} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {splitProg <= 0.02 ? (
          <rect x={0} y={0} width={1320} height={2160} fill={unifiedColor} fillOpacity={0.68} />
        ) : (
          <>
            <rect
              x={0}
              y={0}
              width={1320}
              height={y38}
              fill={northColor}
              fillOpacity={0.72 * splitProg + 0.15}
            />
            <rect
              x={0}
              y={y38}
              width={1320}
              height={2160 - y38}
              fill={southColor}
              fillOpacity={0.72 * splitProg + 0.15}
            />
          </>
        )}
        {/* Inner coastline rim highlight — 0.0px ocean bleed! */}
        <path d={koreaD} fill="none" stroke="#FEF08A" strokeWidth={7} strokeOpacity={0.65} />
      </g>

      {/* Crisp 1:10m outer ink coastline */}
      <path d={koreaD} fill="none" stroke="#181310" strokeWidth={2.6} strokeLinejoin="round" />

      {/* Straightedge 38th Parallel ruler cut */}
      {splitProg > 0.02 && (
        <>
          <line
            x1={p38West[0] - 28}
            y1={y38}
            x2={lineX2 + 28 * splitProg}
            y2={y38}
            stroke="#181310"
            strokeWidth={11}
            strokeLinecap="round"
          />
          <line
            x1={p38West[0] - 28}
            y1={y38}
            x2={lineX2 + 28 * splitProg}
            y2={y38}
            stroke="#FEF08A"
            strokeWidth={5.5}
            strokeDasharray="16 10"
            strokeLinecap="round"
          />
        </>
      )}
    </g>
  );
};

// ============================================================================
// SHOT 1: PARADOX — ONE ANCIENT KOREAN NATION SLICED IN HALF AT 38°N!
// ============================================================================
const Shot1UnifiedToDividedParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueSplit = relCue(0, 1);
  const cue70Yrs = relCue(0, 2);

  const scale = interpolate(frame, [0, 380], [2350, 2650], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const splitProg = interpolate(frame, [cueSplit - 4, cueSplit + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const qPop = spring({
    frame: Math.max(0, frame - cue70Yrs),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={127.6}
      centerLat={37.6}
      scale={scale}
      pitchDeg={8}
      theme="vintage"
      renderCustomSvg={({ pathGen, projection }) =>
        renderExact38thSplitSvg(pathGen, projection, splitProg, "clip-s1-korea")
      }
      territoryLabels={
        splitProg < 0.35
          ? [{ lon: 127.6, lat: 38.2, text: "ชนชาติเกาหลีหนึ่งเดียว (1,000+ ปี)", size: 34, color: "#FEF08A" }]
          : [
              { lon: 126.9, lat: 39.7, text: "เกาหลีเหนือ", size: 38, color: "#FFFBEB" },
              { lon: 127.9, lat: 36.2, text: "เกาหลีใต้", size: 38, color: "#FFFBEB" },
            ]
      }
    >
      {(project) => {
        const [, y38] = project(127.5, 38.0);

        return (
          <AbsoluteFill>
            {splitProg > 0.5 && (
              <div
                style={{
                  position: "absolute",
                  right: 45,
                  top: y38 - 26,
                  backgroundColor: "#181310",
                  border: "3px solid #FEF08A",
                  borderRadius: 14,
                  padding: "4px 16px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 26,
                  color: "#FEF08A",
                }}
              >
                เส้นขนานที่ 38°N
              </div>
            )}

            {frame >= cue70Yrs && (
              <div
                style={{
                  position: "absolute",
                  top: 170,
                  left: 35,
                  right: 35,
                  textAlign: "center",
                  transform: `scale(${qPop})`,
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 64,
                  color: "#FEF08A",
                  WebkitTextStroke: "14px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                ถูกผ่าครึ่งนานกว่า 70 ปี?!
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: 30-MINUTE PENTAGON MAP ROOM HOOK — NEVER SET FOOT IN KOREA!
// ============================================================================
const Shot2ThirtyMinuteMapHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueRuler = relCue(1, 1);
  const cueNeverBeen = relCue(1, 2);

  const bgScale = interpolate(frame, [0, 420], [1.0, 1.06], { extrapolateRight: "clamp" });
  const badgePop = spring({
    frame: Math.max(0, frame - cueNeverBeen),
    fps,
    config: { damping: 12, stiffness: 215, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#120E0A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_pentagon_map_room_1945.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.05) 45%, rgba(10,8,6,0.75) 100%)",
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
          fontSize: 68,
          color: "#FEF08A",
          WebkitTextStroke: "15px #181310",
          paintOrder: "stroke fill",
        }}
      >
        มีเวลาขีดเส้นแค่ 30 นาที!
      </div>

      {frame >= cueNeverBeen && (
        <div
          style={{
            position: "absolute",
            top: 285,
            left: 35,
            right: 35,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${badgePop}) rotate(-2deg)`,
          }}
        >
          <div
            style={{
              backgroundColor: "#B91C1C",
              border: "5px solid #FEF08A",
              borderRadius: 20,
              padding: "10px 30px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 42,
              color: "#FFFFFF",
              boxShadow: "0 14px 32px rgba(0,0,0,0.82)",
            }}
          >
            ไม่เคยเหยียบแผ่นดินเกาหลีแม้แต่ก้าวเดียว!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 45, top: 715 }}>
        <StudioSprite name="kr_us_colonels" height={390} label="2 พันเอกสหรัฐฯ (ส.ค. 1945)" />
      </div>

      {frame >= Math.max(0, cueRuler - 6) && (
        <div style={{ position: "absolute", right: 50, top: 775 }}>
          <StudioSprite
            name="kr_ruler_pencil"
            height={305}
            enterDelay={Math.max(0, cueRuler - 6)}
            label="กางแผนที่นิตยสารขีดแบ่งครึ่ง!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: REWIND 1910–AUG 8, 1945 — JAPANESE RULE & SOVIET TANK INVASION!
// ============================================================================
const Shot3RewindJapanSovietEntry: React.FC = () => {
  const frame = useCurrentFrame();

  const cue1945 = relCue(2, 1);
  const cueSoviet = relCue(2, 2);

  const tankSlide = interpolate(frame, [cueSoviet - 6, cueSoviet + 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const tankLon = interpolate(tankSlide, [0, 1], [129.5, 127.2]);
  const tankLat = interpolate(tankSlide, [0, 1], [43.2, 39.8]);

  return (
    <GeoMapCanvas
      centerLon={129.8}
      centerLat={38.2}
      scale={1150}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        // Seamless merged Imperial Japan + Occupied Korea in 1910-1945!
        {
          ids: [...COUNTRY_IDS.JAPAN, ...COUNTRY_IDS.KOREA_UNIFIED],
          fill: frame < cueSoviet ? "#B91C1C" : "#EA580C",
          merge: true,
        },
        // Soviet Union sweeping down from north!
        {
          ids: COUNTRY_IDS.USSR,
          fill: "#991B1B",
          glow: frame >= cueSoviet,
          merge: true,
        },
      ]}
      territoryLabels={[
        { lon: 138.2, lat: 36.5, text: "จักรวรรดิญี่ปุ่น", size: 32 },
        { lon: 133.5, lat: 45.2, text: "สหภาพโซเวียต", size: 34, color: "#FEF08A" },
      ]}
    >
      {(project) => {
        const [s0x, s0y] = project(130.5, 43.2);
        const [s1x, s1y] = project(127.4, 40.0);
        const [tx, ty] = project(tankLon, tankLat);

        return (
          <AbsoluteFill>
            {/* Rewind Header */}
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
                  fontSize: 108,
                  color: "#FFFFFF",
                  WebkitTextStroke: "8px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                {frame < cue1945 ? "1910–1945" : "8 ส.ค. 1945"}
              </div>
            </div>

            {/* Soviet Red Invasion Arrow into Northern Korea */}
            {frame >= cueSoviet && (
              <>
                <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                  <line x1={s0x} y1={s0y} x2={s1x} y2={s1y} stroke="#181310" strokeWidth={16} strokeLinecap="round" />
                  <line
                    x1={s0x}
                    y1={s0y}
                    x2={s1x}
                    y2={s1y}
                    stroke="#FEF08A"
                    strokeWidth={9}
                    strokeDasharray="18 11"
                    strokeLinecap="round"
                  />
                </svg>
                <div style={{ position: "absolute", left: tx - 140, top: ty - 140 }}>
                  <StudioSprite name="kr_t34_tank" height={175} label="ทัพรถถังโซเวียตบุกลงเหนือ!" />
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
// SHOT 4: MIDNIGHT AUG 10, 1945 — WHY 38°N WAS CHOSEN (KEEP SEOUL IN THE SOUTH!)
// ============================================================================
const Shot4Midnight38thParallel: React.FC = () => {
  const frame = useCurrentFrame();

  const cueThreat = relCue(3, 1);
  const cueDraw38 = relCue(3, 2);

  const lineProg = interpolate(frame, [cueDraw38 - 4, cueDraw38 + 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={127.5}
      centerLat={37.6}
      scale={2650}
      pitchDeg={8}
      theme="vintage"
      renderCustomSvg={({ pathGen, projection }) =>
        renderExact38thSplitSvg(
          pathGen,
          projection,
          frame >= cueDraw38 - 4 ? lineProg : 0,
          "clip-s4-korea",
          "#DC2626",
          "#2563EB",
          frame >= cueThreat ? "#DC2626" : "#D97706"
        )
      }
    >
      {(project) => {
        const [seoulX, seoulY] = project(126.98, 37.56);
        const [, y38] = project(127.5, 38.0);

        return (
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
                fontSize: 60,
                color: "#FEF08A",
                WebkitTextStroke: "14px #181310",
                paintOrder: "stroke fill",
              }}
            >
              10 ส.ค. 1945 • เที่ยงคืน!
            </div>

            {/* Seoul Capital Pin Just Below 38°N! */}
            {frame >= cueDraw38 && (
              <div style={{ position: "absolute", left: seoulX, top: seoulY, transform: "translate(-50%, -50%)" }}>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    backgroundColor: "#FEF08A",
                    border: "5px solid #181310",
                    boxShadow: "0 0 18px #FEF08A",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 22,
                    top: -12,
                    backgroundColor: "#1D4ED8",
                    border: "3px solid #FEF08A",
                    borderRadius: 12,
                    padding: "4px 14px",
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 28,
                    color: "#FFFFFF",
                    whiteSpace: "nowrap",
                  }}
                >
                  ★ กรุงโซล (รอดหวุดหวิด!)
                </div>
              </div>
            )}

            {/* Ruler Sprite Drawing Along 38°N */}
            {frame >= cueDraw38 - 4 && (
              <div style={{ position: "absolute", right: 45, top: y38 - 255 }}>
                <StudioSprite name="kr_ruler_pencil" height={235} enterDelay={Math.max(0, cueDraw38 - 4)} label="ขีดเส้นขนานที่ 38!" />
              </div>
            )}

            <div style={{ position: "absolute", left: 45, top: 825 }}>
              <StudioSprite name="kr_us_colonels" height={335} label="ดีน รัสก์ & ชาลส์ โบนสตีล" />
            </div>
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: STALIN ACCEPTS & 1948 COLD WAR HARDENS TWO RIVAL KOREAS!
// ============================================================================
const Shot5StalinAcceptsTwoKoreas: React.FC = () => {
  const frame = useCurrentFrame();

  const cue1948 = relCue(4, 2);

  return (
    <GeoMapCanvas
      centerLon={127.5}
      centerLat={38.0}
      scale={2450}
      pitchDeg={8}
      theme="vintage"
      renderCustomSvg={({ pathGen, projection }) =>
        renderExact38thSplitSvg(pathGen, projection, 1, "clip-s5-korea", "#B91C1C", "#1D4ED8")
      }
      territoryLabels={
        frame >= cue1948
          ? [
              { lon: 126.6, lat: 39.8, text: "เกาหลีเหนือ (1948)", subtext: "คิม อิล-ซุง", size: 34, color: "#FEF08A" },
              { lon: 128.0, lat: 36.1, text: "เกาหลีใต้ (1948)", subtext: "อี ซึง-มัน", size: 34, color: "#FEF08A" },
            ]
          : []
      }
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
              fontSize: 112,
              color: "#FEF08A",
              WebkitTextStroke: "8px #181310",
              paintOrder: "stroke fill",
            }}
          >
            {frame < cue1948 ? "1945" : "1948"}
          </div>

          <div style={{ position: "absolute", left: 45, top: 695 }}>
            <StudioSprite name="kr_stalin" height={375} label="สตาลินยอมหยุดที่เส้น 38!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: JUNE 25, 1950 — NORTH SWEEPS 90% OF KOREA DOWN TO PUSAN PERIMETER!
// ============================================================================
const Shot6PusanPerimeter1950: React.FC = () => {
  const frame = useCurrentFrame();

  const cueSeoulFall = relCue(5, 1);
  const cuePusan = relCue(5, 2);

  // Dynamic frontline progression from 38°N (0) -> 90% crimson Pusan Perimeter pocket (1)
  const pushProg = interpolate(frame, [6, cuePusan + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={127.6}
      centerLat={37.2}
      scale={2550}
      pitchDeg={8}
      theme="satellite"
      renderCustomSvg={({ pathGen, projection }) => {
        const koreaD = pathGen(KOREA_UNIFIED_10M);
        if (!koreaD) return null;
        const [, y38] = projection([127.5, 38.0]) || [540, 900];
        const [busanX, busanY] = projection([129.05, 35.25]) || [750, 1280];
        // Blue pocket radius shrinks from covering entire South Korea down to tight Pusan Perimeter around Busan!
        const pocketRx = interpolate(pushProg, [0, 1], [620, 118]);
        const pocketRy = interpolate(pushProg, [0, 1], [540, 138]);

        return (
          <g>
            <defs>
              <clipPath id="clip-s6-pusan">
                <path d={koreaD} />
              </clipPath>
            </defs>

            {/* 100% Clipped Inside 1:10m Korean Peninsula — ZERO Ocean Bleed! */}
            <g clipPath="url(#clip-s6-pusan)">
              <rect x={0} y={0} width={1320} height={2160} fill="#DC2626" fillOpacity={0.76} />
              {pushProg < 0.12 ? (
                <rect x={0} y={y38} width={1320} height={2160 - y38} fill="#2563EB" fillOpacity={0.78} />
              ) : (
                <ellipse
                  cx={busanX + 18}
                  cy={busanY + 12}
                  rx={pocketRx}
                  ry={pocketRy}
                  fill="#2563EB"
                  fillOpacity={0.85}
                  stroke="#FEF08A"
                  strokeWidth={7}
                  strokeDasharray="14 9"
                />
              )}
              <path d={koreaD} fill="none" stroke="#FEF08A" strokeWidth={6} strokeOpacity={0.55} />
            </g>

            <path d={koreaD} fill="none" stroke="#181310" strokeWidth={2.8} strokeLinejoin="round" />
          </g>
        );
      }}
    >
      {(project) => {
        const [busanX, busanY] = project(129.07, 35.18);
        const tankY = interpolate(pushProg, [0, 1], [660, 920]);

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
                fontSize: 60,
                color: "#FEF08A",
                WebkitTextStroke: "14px #181310",
                paintOrder: "stroke fill",
              }}
            >
              25 มิ.ย. 1950 • บุกสายฟ้าแลบ!
            </div>

            <div style={{ position: "absolute", left: 45, top: tankY }}>
              <StudioSprite
                name="kr_t34_tank"
                height={195}
                label={frame < cueSeoulFall ? "ข้ามเส้นขนานที่ 38!" : "ยึดพื้นที่ไปกว่า 90%!"}
              />
            </div>

            {frame >= cuePusan - 6 && (
              <div
                style={{
                  position: "absolute",
                  left: busanX + 22,
                  top: busanY - 18,
                  backgroundColor: "#1D4ED8",
                  border: "4px solid #FEF08A",
                  borderRadius: 14,
                  padding: "6px 18px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 30,
                  color: "#FFFFFF",
                  boxShadow: "0 8px 22px rgba(0,0,0,0.8)",
                  whiteSpace: "nowrap",
                }}
              >
                วงล้อมปูซาน (&lt;10%!)
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: INCHEON LANDING SURGE TO YALU RIVER -> CHINESE COUNTER-WAVE!
// ============================================================================
const Shot7IncheonAndChinaWave: React.FC = () => {
  const frame = useCurrentFrame();

  const cuePushNorth = relCue(6, 1);
  const cueChina = relCue(6, 2);

  // Frontline latitude moves: 35.8°N (South) -> 40.9°N (near Yalu River!) -> 38.0°N (Stalemate!)
  const frontLat =
    frame < cueChina
      ? interpolate(frame, [6, cuePushNorth + 45], [35.8, 40.9], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [cueChina, cueChina + 55], [40.9, 38.0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        });

  return (
    <GeoMapCanvas
      centerLon={126.8}
      centerLat={38.6}
      scale={2050}
      pitchDeg={8}
      theme="satellite"
      highlights={
        frame >= cueChina - 6
          ? [{ ids: COUNTRY_IDS.CHINA, fill: "#DC2626", glow: true, clipBbox: [100, 18, 136, 54] }]
          : []
      }
      territoryLabels={
        frame >= cueChina - 6
          ? [{ lon: 124.2, lat: 41.8, text: "ทัพอาสาสมัครจีนบุกข้ามแม่น้ำยาลู!", size: 32, color: "#FEF08A" }]
          : []
      }
      renderCustomSvg={({ pathGen, projection }) => {
        const koreaD = pathGen(KOREA_UNIFIED_10M);
        if (!koreaD) return null;
        const [, yFront] = projection([127.0, frontLat]) || [540, 900];

        return (
          <g>
            <defs>
              <clipPath id="clip-s7-korea">
                <path d={koreaD} />
              </clipPath>
            </defs>

            <g clipPath="url(#clip-s7-korea)">
              <rect x={0} y={0} width={1320} height={yFront} fill="#DC2626" fillOpacity={0.76} />
              <rect x={0} y={yFront} width={1320} height={2160 - yFront} fill="#2563EB" fillOpacity={0.78} />
              <line x1={0} y1={yFront} x2={1320} y2={yFront} stroke="#FEF08A" strokeWidth={7} strokeDasharray="16 10" />
            </g>

            <path d={koreaD} fill="none" stroke="#181310" strokeWidth={2.8} strokeLinejoin="round" />
          </g>
        );
      }}
    >
      {(project) => {
        const [inchX, inchY] = project(126.65, 37.45);

        return (
          <AbsoluteFill>
            {/* Incheon Amphibious Landing Ship */}
            <div style={{ position: "absolute", left: Math.max(25, inchX - 245), top: inchY - 85 }}>
              <StudioSprite name="kr_landing_ship" height={155} label="ยกพลขึ้นบกที่ อินชอน!" />
            </div>

            {/* General Douglas MacArthur */}
            <div style={{ position: "absolute", right: 42, top: 755 }}>
              <StudioSprite name="kr_macarthur" height={365} flipX label="นายพล แมคอาเธอร์" />
            </div>
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 8: JULY 27, 1953 — ARMISTICE DMZ & MILLIONS OF DIVIDED FAMILIES!
// ============================================================================
const Shot8ArmisticeDmz1953: React.FC = () => {
  const frame = useCurrentFrame();

  const cueArmistice = relCue(7, 1);
  const cueFamilies = relCue(7, 2);

  const bgScale = interpolate(frame, [0, 420], [1.0, 1.05], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#11161B", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_korea_dmz_border.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.05) 45%, rgba(8,12,18,0.76) 100%)",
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
        27 ก.ค. 1953 • เขตปลอดทหาร DMZ
      </div>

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
            fontSize: 38,
            color: "#FFFFFF",
          }}
        >
          ความสูญเสียรวมกว่า 3,000,000 คน!
        </div>
      </div>

      {frame >= Math.max(0, cueArmistice - 6) && (
        <div style={{ position: "absolute", left: 45, top: 775 }}>
          <StudioSprite
            name="kr_armistice_1953"
            height={285}
            enterDelay={Math.max(0, cueArmistice - 6)}
            label="สัญญาสงบศึก (กว้าง 4 กม.)"
          />
        </div>
      )}

      {frame >= Math.max(0, cueFamilies - 8) && (
        <div style={{ position: "absolute", right: 45, top: 705 }}>
          <StudioSprite
            name="kr_divided_family"
            height={385}
            enterDelay={Math.max(0, cueFamilies - 8)}
            label="ครอบครัวพลัดพรากชั่วนิรันดร์"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: WAR NEVER OFFICIALLY ENDED + SATELLITE NIGHT-LIGHTS CONTRAST!
// ============================================================================
const Shot9NeverEndedNightLights: React.FC = () => {
  const frame = useCurrentFrame();

  const cueLights = relCue(8, 2);

  const nightFade = interpolate(frame, [cueLights - 8, cueLights + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Major South Korean metropolitan night-light coordinates + lone tiny Pyongyang dot
  const skCities: { lon: number; lat: number; r: number }[] = [
    { lon: 126.98, lat: 37.56, r: 26 }, // Seoul Metro
    { lon: 126.70, lat: 37.45, r: 16 }, // Incheon
    { lon: 127.38, lat: 36.35, r: 14 }, // Daejeon
    { lon: 128.60, lat: 35.87, r: 16 }, // Daegu
    { lon: 129.07, lat: 35.18, r: 20 }, // Busan
    { lon: 126.85, lat: 35.16, r: 14 }, // Gwangju
    { lon: 129.31, lat: 35.54, r: 13 }, // Ulsan
  ];

  return (
    <GeoMapCanvas
      centerLon={127.6}
      centerLat={37.8}
      scale={2550}
      pitchDeg={8}
      theme="satellite"
      highlights={
        nightFade < 0.25
          ? [
              { ids: COUNTRY_IDS.NORTH_KOREA, fill: "#DC2626", glow: true },
              { ids: COUNTRY_IDS.SOUTH_KOREA, fill: "#2563EB", glow: true },
            ]
          : []
      }
      renderCustomSvg={({ pathGen, projection }) => {
        if (nightFade <= 0.05) return null;
        const nkD = pathGen(NORTH_KOREA_10M) || "";
        const skD = pathGen(SOUTH_KOREA_10M) || "";
        const pyXY = projection([125.75, 39.03]) || [0, 0];

        return (
          <g opacity={nightFade}>
            <defs>
              <clipPath id="clip-sk-night">
                <path d={skD} />
              </clipPath>
              <radialGradient id="cityGlowGrad">
                <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
                <stop offset="45%" stopColor="#FACC15" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Pitch-black isolated North Korea clipped strictly to 1:10m North Korea borders! */}
            <path d={nkD} fill="#05080F" fillOpacity={0.88} stroke="#FACC15" strokeWidth={2.8} />
            <circle cx={pyXY[0]} cy={pyXY[1]} r={5} fill="#FDE68A" opacity={0.65} />

            {/* Blazing golden night-lights across 1:10m South Korea! */}
            <path d={skD} fill="#0F2442" fillOpacity={0.55} />
            <g clipPath="url(#clip-sk-night)">
              {skCities.map((c, idx) => {
                const xy = projection([c.lon, c.lat]);
                if (!xy) return null;
                return (
                  <g key={idx}>
                    <circle cx={xy[0]} cy={xy[1]} r={c.r * 2.4} fill="url(#cityGlowGrad)" />
                    <circle cx={xy[0]} cy={xy[1]} r={c.r * 0.65} fill="#FFFBEB" />
                  </g>
                );
              })}
            </g>
            <path d={skD} fill="none" stroke="#38BDF8" strokeWidth={2.8} />
          </g>
        );
      }}
      territoryLabels={[
        {
          lon: 126.7,
          lat: 40.0,
          text: "เกาหลีเหนือ",
          subtext: nightFade > 0.4 ? "(มืดมิดจากอวกาศ)" : undefined,
          size: 36,
          color: "#FEF08A",
        },
        {
          lon: 128.0,
          lat: 36.0,
          text: "เกาหลีใต้",
          subtext: nightFade > 0.4 ? "(สว่างไสวทั่วประเทศ!)" : undefined,
          size: 36,
          color: "#FEF08A",
        },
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
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 56,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            แค่ “หยุดยิง” • สงครามยังไม่เคยจบ!
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: PAYOFF — ONE 30-MINUTE LINE CHANGED 80 MILLION LIVES FOREVER!
// ============================================================================
const Shot10ThirtyMinutesPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 380], [2350, 2050], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={127.5}
      centerLat={37.7}
      scale={scale}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.NORTH_KOREA, fill: "#B91C1C", glow: true },
        { ids: COUNTRY_IDS.SOUTH_KOREA, fill: "#1D4ED8", glow: true },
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
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 58,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            เส้นดินสอ 30 นาที • เปลี่ยนชีวิต 80 ล้านคน!
          </div>

          <div style={{ position: "absolute", left: 45, top: 775 }}>
            <StudioSprite name="kr_ruler_pencil" height={265} label="ค.ศ. 1945 • เส้นขนานที่ 38" />
          </div>

          <div style={{ position: "absolute", right: 45, top: 725 }}>
            <StudioSprite name="kr_divided_family" height={355} label="บทเรียนบนแผนที่โลก" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP10 KOREA 38TH PARALLEL
// ============================================================================
export const Ep09Korea38thShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep09_korea_38th_parallel_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1UnifiedToDividedParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2ThirtyMinuteMapHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3RewindJapanSovietEntry />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4Midnight38thParallel />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5StalinAcceptsTwoKoreas />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6PusanPerimeter1950 />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7IncheonAndChinaWave />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8ArmisticeDmz1953 />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9NeverEndedNightLights />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10ThirtyMinutesPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP10 KOREA 38TH PARALLEL
// ============================================================================
export const Ep09Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <GeoMapCanvas
        centerLon={127.6}
        centerLat={37.7}
        scale={2550}
        pitchDeg={8}
        theme="vintage"
        renderCustomSvg={({ pathGen, projection }) =>
          renderExact38thSplitSvg(pathGen, projection, 1, "clip-thumb-korea", "#DC2626", "#2563EB")
        }
      >
        {() => (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 125, left: 40, right: 40, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 74,
                  lineHeight: 1.18,
                  color: "#FEF08A",
                  WebkitTextStroke: "16px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 32px rgba(0,0,0,0.88)",
                }}
              >
                มีเวลาคิดแค่ 30 นาที?!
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
                ขีดเส้นผ่าครึ่ง เกาหลีเหนือ–ใต้!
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
              <StudioSprite name="kr_us_colonels" height={375} staticPose label="สหรัฐอเมริกา" />
              <StudioSprite name="kr_ruler_pencil" height={280} staticPose label="เส้นขนานที่ 38!" />
              <StudioSprite name="kr_stalin" height={375} staticPose label="สหภาพโซเวียต" />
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
                  backgroundColor: "#991B1B",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "16px 38px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 50,
                  color: "#FFFFFF",
                  transform: "rotate(-2.5deg)",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.82)",
                }}
              >
                จุดกำเนิดพรมแดนตึงเครียดที่สุดในโลก
              </div>
            </div>
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};
