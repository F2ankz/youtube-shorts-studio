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
import timelineData from "./ep08_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// Cape Horn 21,000 km detour waypoints: New York -> Brazil Coast -> Cape Horn -> Chile/Peru -> San Francisco
const CAPE_HORN_WAYPOINTS: [number, number][] = [
  [-74.0, 40.7],
  [-58.0, 22.0],
  [-34.0, -6.0],
  [-42.0, -24.0],
  [-58.0, -44.0],
  [-67.3, -56.4],
  [-76.5, -43.0],
  [-78.0, -18.0],
  [-92.0, 8.0],
  [-109.0, 21.0],
  [-122.4, 37.8],
];

// Shortcut 8,000 km route directly through the Panama Canal!
const PANAMA_SHORTCUT_WAYPOINTS: [number, number][] = [
  [-74.0, 40.7],
  [-75.5, 22.0],
  [-79.9, 9.3],
  [-86.0, 10.5],
  [-106.0, 20.0],
  [-122.4, 37.8],
];

const samplePolyline = (pts: [number, number][], prog: number): [number, number] => {
  if (pts.length === 0) return [0, 0];
  if (prog <= 0) return pts[0];
  if (prog >= 1) return pts[pts.length - 1];
  const scaled = prog * (pts.length - 1);
  const idx = Math.min(pts.length - 2, Math.floor(scaled));
  const t = scaled - idx;
  return [
    pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * t,
    pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * t,
  ];
};

const buildProjectedPolylinePath = (projection: any, pts: [number, number][], maxProg = 1): string => {
  const count = Math.max(2, Math.round(pts.length * 6));
  const cmds: string[] = [];
  for (let i = 0; i <= count; i++) {
    const p = (i / count) * maxProg;
    const [lon, lat] = samplePolyline(pts, p);
    const xy = projection([lon, lat]);
    if (!xy) continue;
    cmds.push(`${cmds.length === 0 ? "M" : "L"} ${xy[0].toFixed(1)} ${xy[1].toFixed(1)}`);
  }
  return cmds.join(" ");
};

// ============================================================================
// SHOT 1: MAP PARADOX — 21,000 KM AROUND CAPE HORN VS 80 KM ISTHMUS OF PANAMA!
// ============================================================================
const Shot1CapeHornParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueDetour = relCue(0, 1);
  const cue80Km = relCue(0, 2);

  const scale = interpolate(frame, [0, 380], [315, 345], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const detourProg = interpolate(frame, [cueDetour - 6, cue80Km - 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  const ringPop = spring({
    frame: Math.max(0, frame - cue80Km),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  const [shipLon, shipLat] = samplePolyline(CAPE_HORN_WAYPOINTS, detourProg);

  return (
    <GeoMapCanvas
      centerLon={-82.0}
      centerLat={-9.5}
      scale={scale}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.USA, fill: "#2563EB" },
        { ids: COUNTRY_IDS.PANAMA, fill: "#FACC15", glow: frame >= cue80Km },
      ]}
      renderCustomSvg={({ projection }) => {
        const routeD = detourProg > 0.01 ? buildProjectedPolylinePath(projection, CAPE_HORN_WAYPOINTS, detourProg) : "";
        return (
          <g>
            {routeD && (
              <>
                <path d={routeD} fill="none" stroke="#181310" strokeWidth={13} strokeLinecap="round" />
                <path
                  d={routeD}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth={7.5}
                  strokeDasharray="18 12"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>
        );
      }}
    >
      {(project) => {
        const [nyX, nyY] = project(-74.0, 40.7);
        const [sfX, sfY] = project(-122.4, 37.8);
        const [hornX, hornY] = project(-67.3, -56.4);
        const [panX, panY] = project(-79.8, 9.1);
        const [sx, sy] = project(shipLon, shipLat);

        return (
          <AbsoluteFill>
            {/* New York & San Francisco Pins */}
            <div
              style={{
                position: "absolute",
                left: nyX + 12,
                top: nyY - 22,
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 28,
                color: "#FFFBEB",
                WebkitTextStroke: "6px #181310",
                paintOrder: "stroke fill",
              }}
            >
              นิวยอร์ก
            </div>
            <div
              style={{
                position: "absolute",
                left: sfX - 185,
                top: sfY - 22,
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 28,
                color: "#FFFBEB",
                WebkitTextStroke: "6px #181310",
                paintOrder: "stroke fill",
              }}
            >
              ซานฟรานซิสโก
            </div>

            {/* Ship Physically Detouring Around Cape Horn */}
            {detourProg > 0.02 && detourProg < 0.99 && (
              <div style={{ position: "absolute", left: sx - 70, top: sy - 110 }}>
                <StudioSprite name="la_ship" height={135} />
              </div>
            )}

            {/* 21,000 km Detour Callout at Cape Horn */}
            {frame >= cueDetour + 18 && (
              <div
                style={{
                  position: "absolute",
                  left: hornX - 145,
                  top: hornY + 16,
                  backgroundColor: "#991B1B",
                  border: "4px solid #FEF08A",
                  borderRadius: 16,
                  padding: "6px 20px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 32,
                  color: "#FFFFFF",
                  boxShadow: "0 10px 24px rgba(0,0,0,0.75)",
                  whiteSpace: "nowrap",
                }}
              >
                อ้อมไกลถึง 21,000 กม.!
              </div>
            )}

            {/* Glowing Yellow Circle on 80-km Panama Isthmus */}
            {frame >= cue80Km - 4 && (
              <div
                style={{
                  position: "absolute",
                  left: panX,
                  top: panY,
                  transform: `translate(-50%, -50%) scale(${ringPop})`,
                }}
              >
                <svg width={180} height={180} viewBox="-90 -90 180 180">
                  <circle cx={0} cy={0} r={62} fill="none" stroke="#181310" strokeWidth={12} />
                  <circle cx={0} cy={0} r={62} fill="none" stroke="#FEF08A" strokeWidth={6} strokeDasharray="18 10" />
                </svg>
                <div
                  style={{
                    position: "absolute",
                    left: 72,
                    top: -32,
                    backgroundColor: "#181310",
                    border: "3.5px solid #FEF08A",
                    borderRadius: 14,
                    padding: "6px 16px",
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 30,
                    color: "#FEF08A",
                    whiteSpace: "nowrap",
                  }}
                >
                  ปานามา • กว้างแค่ 80 กม.!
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
// SHOT 2: HOOK — BIRTH A NEW COUNTRY + WATER ELEVATOR OVER MOUNTAINS!
// ============================================================================
const Shot2CreateCountryHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueCountry = relCue(1, 1);
  const cueElevator = relCue(1, 2);

  const scale = interpolate(frame, [0, 320], [1350, 1650], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const badgePop = spring({
    frame: Math.max(0, frame - cueCountry),
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={-78.5}
      centerLat={8.2}
      scale={scale}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.COLOMBIA, fill: "#DC2626" },
        { ids: COUNTRY_IDS.PANAMA, fill: frame >= cueCountry ? "#FACC15" : "#DC2626", glow: frame >= cueCountry },
      ]}
      territoryLabels={[
        { lon: -73.8, lat: 4.8, text: "โคลอมเบีย", size: 36 },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {frame >= cueCountry && (
            <div
              style={{
                position: "absolute",
                top: 175,
                left: 35,
                right: 35,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${badgePop}) rotate(-2deg)`,
              }}
            >
              <div
                style={{
                  backgroundColor: "#1D4ED8",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "14px 34px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 48,
                  color: "#FFFFFF",
                  boxShadow: "0 16px 36px rgba(0,0,0,0.8)",
                }}
              >
                หนุนสร้างประเทศใหม่ + ลิฟต์น้ำยกเรือ!
              </div>
            </div>
          )}

          <div style={{ position: "absolute", left: 45, top: 695 }}>
            <StudioSprite name="pn_roosevelt" height={375} label="สหรัฐอเมริกา" />
          </div>

          {frame >= Math.max(0, cueElevator - 6) && (
            <div style={{ position: "absolute", right: 45, top: 765 }}>
              <StudioSprite
                name="pn_cargo_ship"
                height={245}
                bobAmplitude={8}
                enterDelay={Math.max(0, cueElevator - 6)}
                label="ยกเรือข้ามภูเขา!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 3: REWIND TO 1881 — FRANCE'S TRAGIC JUNGLE & YELLOW FEVER DISASTER!
// ============================================================================
const Shot3RewindFrenchDisaster: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueSuez = relCue(2, 1);
  const cueDisaster = relCue(2, 2);

  const bgScale = interpolate(frame, [0, 480], [1.0, 1.06], { extrapolateRight: "clamp" });
  const stampPop = spring({
    frame: Math.max(0, frame - cueDisaster - 10),
    fps,
    config: { damping: 12, stiffness: 215, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14100C", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_panama_jungle_1881.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.05) 45%, rgba(10,8,6,0.74) 100%)",
        }}
      />

      {/* Rewind 1881 Header */}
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
            fontSize: 124,
            color: "#FFFFFF",
            WebkitTextStroke: "8px #181310",
            paintOrder: "stroke fill",
          }}
        >
          1881
        </div>
      </div>

      {/* Casualty Badge */}
      {frame >= cueDisaster + 10 && (
        <div
          style={{
            position: "absolute",
            top: 318,
            left: 35,
            right: 35,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${stampPop}) rotate(-2deg)`,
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
            เสียชีวิตกว่า 22,000 คน • ฝรั่งเศสล้มละลาย!
          </div>
        </div>
      )}

      {/* Exhausted French Engineer */}
      {frame >= Math.max(0, cueSuez - 10) && (
        <div style={{ position: "absolute", left: 45, top: 720 }}>
          <StudioSprite
            name="pn_french_engineer_shock"
            height={395}
            enterDelay={Math.max(0, cueSuez - 10)}
            label="วิศวกรฝรั่งเศส (ติดหล่มโคลน!)"
          />
        </div>
      )}

      {/* Killer Yellow-Fever Mosquito */}
      {frame >= cueDisaster - 4 && (
        <div style={{ position: "absolute", right: 55, top: 730 }}>
          <StudioSprite
            name="pn_mosquito"
            height={320}
            bobAmplitude={11}
            bobSpeed={0.28}
            enterDelay={Math.max(0, cueDisaster - 4)}
            label="ยุงพาหะไข้เหลือง & มาลาเรีย!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 4: 1898 USS OREGON'S 67-DAY RACE AROUND SOUTH AMERICA!
// ============================================================================
const Shot4UssOregon1898: React.FC = () => {
  const frame = useCurrentFrame();

  const cueRace = relCue(3, 1);
  const cueRoosevelt = relCue(3, 2);

  // Reverse waypoints: San Francisco -> Cape Horn -> Caribbean Cuba
  const oregonWaypoints: [number, number][] = [
    [-122.4, 37.8],
    [-108.0, 20.0],
    [-88.0, 4.0],
    [-77.0, -20.0],
    [-75.5, -45.0],
    [-67.3, -56.4],
    [-56.0, -40.0],
    [-36.0, -10.0],
    [-58.0, 12.0],
    [-75.8, 19.9],
  ];

  const shipProg = interpolate(frame, [cueRace - 8, cueRoosevelt + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const [wx, wyLonLat] = [samplePolyline(oregonWaypoints, shipProg)[0], samplePolyline(oregonWaypoints, shipProg)[1]];

  return (
    <GeoMapCanvas
      centerLon={-82.0}
      centerLat={-10.0}
      scale={320}
      pitchDeg={8}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.USA, fill: "#2563EB", glow: true }]}
      renderCustomSvg={({ projection }) => {
        const d = shipProg > 0.01 ? buildProjectedPolylinePath(projection, oregonWaypoints, shipProg) : "";
        return d ? (
          <g>
            <path d={d} fill="none" stroke="#181310" strokeWidth={13} strokeLinecap="round" />
            <path d={d} fill="none" stroke="#FACC15" strokeWidth={7} strokeDasharray="18 11" strokeLinecap="round" />
          </g>
        ) : null;
      }}
    >
      {(project) => {
        const [sx, sy] = project(wx, wyLonLat);

        return (
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                top: 155,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontWeight: 700,
                fontSize: 120,
                color: "#FEF08A",
                WebkitTextStroke: "8px #181310",
                paintOrder: "stroke fill",
              }}
            >
              1898
            </div>

            {shipProg > 0.01 && (
              <div style={{ position: "absolute", left: sx - 115, top: sy - 115 }}>
                <StudioSprite name="pn_warship" height={155} label="เรือรบ USS Oregon (67 วัน!)" />
              </div>
            )}

            {frame >= Math.max(0, cueRoosevelt - 6) && (
              <div style={{ position: "absolute", left: 45, top: 725 }}>
                <StudioSprite
                  name="pn_roosevelt"
                  height={375}
                  enterDelay={Math.max(0, cueRoosevelt - 6)}
                  label="ปธน. ธีโอดอร์ รูสเวลต์"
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
// SHOT 5: EARLY 1903 — PANAMA BELONGS TO COLOMBIA & COLOMBIA SAYS "NO!"
// ============================================================================
const Shot5ColombiaRejects1903: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueOffer = relCue(4, 1);
  const cueReject = relCue(4, 2);

  const noPop = spring({
    frame: Math.max(0, frame - cueReject),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={-76.5}
      centerLat={6.8}
      scale={1450}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        // Both Panama + Colombia share unified crimson in early 1903 because Panama was a Colombian province!
        { ids: [...COUNTRY_IDS.COLOMBIA, ...COUNTRY_IDS.PANAMA], fill: "#DC2626", glow: true },
      ]}
      territoryLabels={[
        { lon: -73.5, lat: 4.5, text: "สาธารณรัฐโคลอมเบีย", subtext: "(ปกครองปานามาอยู่!)", size: 36, color: "#FEF08A" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {frame >= cueReject && (
            <div
              style={{
                position: "absolute",
                top: 185,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${noPop}) rotate(-4deg)`,
              }}
            >
              <div
                style={{
                  backgroundColor: "#991B1B",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "14px 36px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 56,
                  color: "#FFFFFF",
                  boxShadow: "0 16px 36px rgba(0,0,0,0.82)",
                }}
              >
                วุฒิสภาโคลอมเบีย ปฏิเสธดีล!
              </div>
            </div>
          )}

          {frame >= Math.max(0, cueOffer - 6) && (
            <div style={{ position: "absolute", left: 55, top: 765 }}>
              <StudioSprite
                name="pn_treaty_1903"
                height={275}
                enterDelay={Math.max(0, cueOffer - 6)}
                label="ข้อเสนอเช่า 10 ล้านดอลลาร์"
              />
            </div>
          )}

          {frame >= Math.max(0, cueReject - 6) && (
            <div style={{ position: "absolute", right: 50, top: 695 }}>
              <StudioSprite
                name="pn_colombia_no"
                height={385}
                enterDelay={Math.max(0, cueReject - 6)}
                label="ไม่ขาย! กลัวเสียอธิปไตย!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: NOV 3, 1903 — USS NASHVILLE BLOCKADE & BIRTH OF INDEPENDENT PANAMA!
// ============================================================================
const Shot6GunboatNewCountry: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueWarship = relCue(5, 1);
  const cueIndependence = relCue(5, 2);

  const shipSlide = interpolate(frame, [cueWarship - 8, cueWarship + 28], [-160, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const indPop = spring({
    frame: Math.max(0, frame - cueIndependence),
    fps,
    config: { damping: 12, stiffness: 215, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={-78.8}
      centerLat={8.5}
      scale={2050}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.COLOMBIA, fill: "#DC2626" },
        {
          ids: COUNTRY_IDS.PANAMA,
          fill: frame >= cueIndependence ? "#FACC15" : "#EA580C",
          glow: frame >= cueIndependence,
        },
      ]}
    >
      {(project) => {
        const [colX, colY] = project(-76.5, 7.2);
        const [panX, panY] = project(-79.6, 9.4);

        return (
          <AbsoluteFill>
            {/* Blocked Colombian Troop Arrow */}
            {frame >= cueWarship && (
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                <line
                  x1={colX}
                  y1={colY}
                  x2={(colX + panX) / 2 + 25}
                  y2={(colY + panY) / 2 + 25}
                  stroke="#181310"
                  strokeWidth={15}
                  strokeLinecap="round"
                />
                <line
                  x1={colX}
                  y1={colY}
                  x2={(colX + panX) / 2 + 25}
                  y2={(colY + panY) / 2 + 25}
                  stroke="#EF4444"
                  strokeWidth={9}
                  strokeDasharray="16 11"
                  strokeLinecap="round"
                />
              </svg>
            )}

            {/* 3 Nov 1903 Independence Banner */}
            {frame >= cueIndependence && (
              <div
                style={{
                  position: "absolute",
                  top: 175,
                  left: 35,
                  right: 35,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${indPop})`,
                }}
              >
                <div
                  style={{
                    backgroundColor: "#15803D",
                    border: "6px solid #FEF08A",
                    borderRadius: 22,
                    padding: "14px 32px",
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 48,
                    color: "#FFFFFF",
                    boxShadow: "0 16px 36px rgba(0,0,0,0.82)",
                  }}
                >
                  3 พ.ย. 1903 • กำเนิดประเทศปานามา!
                </div>
              </div>
            )}

            {/* USS Nashville Blocking Coast */}
            {frame >= cueWarship - 8 && (
              <div
                style={{
                  position: "absolute",
                  left: panX - 185 + shipSlide,
                  top: panY - 210,
                }}
              >
                <StudioSprite name="pn_warship" height={205} label="เรือรบ USS Nashville ขวางอ่าว!" />
              </div>
            )}

            {/* Roosevelt + Signed 1903 Canal Zone Treaty */}
            <div style={{ position: "absolute", left: 45, top: 750 }}>
              <StudioSprite name="pn_roosevelt" height={355} label="เดินหมากแยกประเทศ!" />
            </div>

            {frame >= cueIndependence && (
              <div style={{ position: "absolute", right: 50, top: 805 }}>
                <StudioSprite
                  name="pn_treaty_1903"
                  height={265}
                  enterDelay={cueIndependence}
                  label="ยกเขตคลองให้สหรัฐฯ ทันที!"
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
// SHOT 7: DR. WILLIAM GORGAS WIPES OUT YELLOW FEVER MOSQUITOES!
// ============================================================================
const Shot7GorgasMosquitoWar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueSpray = relCue(6, 1);
  const cueVictory = relCue(6, 2);

  const mosqShrink = interpolate(frame, [cueVictory - 6, cueVictory + 24], [1, 0.42], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mosqOp = interpolate(frame, [cueVictory - 6, cueVictory + 24], [1, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const winPop = spring({
    frame: Math.max(0, frame - cueVictory),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14100C", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_panama_jungle_1881.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(1.12) saturate(1.08)" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0) 45%, rgba(10,14,18,0.72) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 170,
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
        ปราบ “ยุงลาย” ก่อนขุดดิน!
      </div>

      {frame >= cueVictory && (
        <div
          style={{
            position: "absolute",
            top: 285,
            left: 35,
            right: 35,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${winPop})`,
          }}
        >
          <div
            style={{
              backgroundColor: "#15803D",
              border: "5px solid #FEF08A",
              borderRadius: 20,
              padding: "10px 30px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 44,
              color: "#FFFFFF",
              boxShadow: "0 14px 32px rgba(0,0,0,0.8)",
            }}
          >
            กวาดล้างไข้เหลืองสำเร็จใน 2 ปี!
          </div>
        </div>
      )}

      {/* Dr. William Gorgas */}
      {frame >= Math.max(0, cueSpray - 12) && (
        <div style={{ position: "absolute", left: 50, top: 705 }}>
          <StudioSprite
            name="pn_doctor_gorgas"
            height={395}
            enterDelay={Math.max(0, cueSpray - 12)}
            label="นพ. วิลเลียม กอร์กัส"
          />
        </div>
      )}

      {/* Defeated Mosquito */}
      <div
        style={{
          position: "absolute",
          right: 65,
          top: 745,
          transform: `scale(${mosqShrink}) rotate(${frame >= cueVictory ? 28 : 0}deg)`,
          opacity: mosqOp,
        }}
      >
        <StudioSprite name="pn_mosquito" height={315} label="ตัดวงจรลูกน้ำทั่วปานามา!" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: ENGINEERING GENIUS — 26-METER GATUN LAKE & WATER-ELEVATOR LOCKS!
// ============================================================================
const Shot8WaterLocksElevator: React.FC = () => {
  const frame = useCurrentFrame();

  const cueLake = relCue(7, 1);
  const cueLocks = relCue(7, 2);

  // Cargo ship physically climbs the 3 stepped water-lock chambers up to Gatun Lake (+26m)!
  const climbProg = interpolate(frame, [cueLocks - 10, cueLocks + 95], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const shipY = interpolate(climbProg, [0, 0.35, 0.7, 1], [935, 760, 595, 450]);
  const shipScale = interpolate(climbProg, [0, 1], [1.0, 0.66]);
  const currentMeters = Math.round(interpolate(climbProg, [0, 1], [0, 26]));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_panama_locks_cutaway.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(8,18,32,0.42) 0%, rgba(0,0,0,0) 35%, rgba(8,14,24,0.68) 100%)",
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
          fontSize: 60,
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        “ลิฟต์น้ำ” ยกเรือข้ามภูเขา!
      </div>

      {/* Gatun Lake +26m Label at Top Lake */}
      {frame >= cueLake - 6 && (
        <div
          style={{
            position: "absolute",
            top: 295,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "#0F172A",
              border: "4px solid #38BDF8",
              borderRadius: 18,
              padding: "8px 26px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 36,
              color: "#FEF08A",
              boxShadow: "0 10px 24px rgba(0,0,0,0.75)",
            }}
          >
            ทะเลสาบกาตูน • สูงกว่าระดับน้ำทะเล +{ frame >= cueLocks ? currentMeters : 26 } เมตร!
          </div>
        </div>
      )}

      {/* Cargo Ship Rising Up the Stepped Lock Chambers */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: shipY,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${shipScale})`,
        }}
      >
        <StudioSprite name="pn_cargo_ship" height={240} bobAmplitude={5} label="ปล่อยน้ำยกเรือขึ้นทีละขั้น!" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: AUG 1914 OPENING — SAVES 13,000+ KM & 1999 HANDOVER TO PANAMA!
// ============================================================================
const Shot9OpeningShortcut1914: React.FC = () => {
  const frame = useCurrentFrame();

  const cueSave = relCue(8, 1);
  const cue1999 = relCue(8, 2);

  const shortProg = interpolate(frame, [6, cueSave + 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const [sxLon, syLat] = samplePolyline(PANAMA_SHORTCUT_WAYPOINTS, shortProg);

  return (
    <GeoMapCanvas
      centerLon={-85.0}
      centerLat={-5.0}
      scale={325}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.USA, fill: "#2563EB" },
        { ids: COUNTRY_IDS.PANAMA, fill: "#22C55E", glow: true },
      ]}
      renderCustomSvg={({ projection }) => {
        const oldD = buildProjectedPolylinePath(projection, CAPE_HORN_WAYPOINTS, 1);
        const newD = buildProjectedPolylinePath(projection, PANAMA_SHORTCUT_WAYPOINTS, shortProg);
        return (
          <g>
            {/* Faded crossed-out old 21,000 km Cape Horn detour */}
            <path d={oldD} fill="none" stroke="#EF4444" strokeWidth={5} strokeDasharray="12 12" strokeOpacity={0.45} />
            {/* Bright glowing emerald-gold shortcut through Panama! */}
            {newD && (
              <>
                <path d={newD} fill="none" stroke="#181310" strokeWidth={14} strokeLinecap="round" />
                <path d={newD} fill="none" stroke="#4ADE80" strokeWidth={8} strokeLinecap="round" />
              </>
            )}
          </g>
        );
      }}
    >
      {(project) => {
        const [sx, sy] = project(sxLon, syLat);

        return (
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                top: 155,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontWeight: 700,
                fontSize: 112,
                color: "#FEF08A",
                WebkitTextStroke: "8px #181310",
                paintOrder: "stroke fill",
              }}
            >
              {frame < cue1999 ? "1914" : "1914 → 1999"}
            </div>

            {frame >= cueSave && (
              <div
                style={{
                  position: "absolute",
                  top: 295,
                  left: 35,
                  right: 35,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#15803D",
                    border: "5px solid #FEF08A",
                    borderRadius: 20,
                    padding: "12px 30px",
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 44,
                    color: "#FFFFFF",
                    boxShadow: "0 14px 32px rgba(0,0,0,0.8)",
                  }}
                >
                  {frame < cue1999 ? "ย่นระยะทางกว่า 13,000 กม.!" : "ปี 1999 • ส่งมอบคืนปานามา 100%!"}
                </div>
              </div>
            )}

            <div style={{ position: "absolute", left: sx - 95, top: sy - 95 }}>
              <StudioSprite name="pn_cargo_ship" height={155} label="ผ่านคลองปานามา!" />
            </div>
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: GLOBAL MARITIME CHOKEPOINT PAYOFF — 14,000+ SHIPS & 5% WORLD TRADE!
// ============================================================================
const Shot10ChokepointPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 380], [360, 330], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const globalHubs: [number, number][] = [
    [-74.0, 40.7],   // New York
    [-118.2, 34.0],  // Los Angeles
    [121.5, 31.2],   // East Asia
    [-9.1, 38.7],    // Europe (Lisbon/Atlantic)
    [-43.2, -22.9],  // South America East
    [-77.0, -12.0],  // South America West
  ];

  return (
    <GeoMapCanvas
      centerLon={-72.0}
      centerLat={12.0}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.PANAMA, fill: "#FACC15", glow: true },
        { ids: COUNTRY_IDS.USA, fill: "#38BDF8", opacity: 0.45 },
      ]}
      renderCustomSvg={({ projection }) => {
        const panXY = projection([-79.8, 9.1]);
        if (!panXY) return null;
        return (
          <g>
            {globalHubs.slice(0, 5).map((hub, idx) => {
              if (idx === 2) return null;
              const hXY = projection(hub);
              if (!hXY) return null;
              const mx = (panXY[0] + hXY[0]) / 2;
              const my = (panXY[1] + hXY[1]) / 2 - 45;
              const d = `M ${hXY[0]} ${hXY[1]} Q ${mx} ${my} ${panXY[0]} ${panXY[1]}`;
              return (
                <g key={idx}>
                  <path d={d} fill="none" stroke="#181310" strokeWidth={9} strokeLinecap="round" />
                  <path d={d} fill="none" stroke="#FACC15" strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" />
                </g>
              );
            })}
            <circle cx={panXY[0]} cy={panXY[1]} r={20} fill="#FACC15" stroke="#181310" strokeWidth={6} />
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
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
            14,000+ ลำต่อปี • 5% การค้าโลก!
          </div>

          <div style={{ position: "absolute", left: 38, top: 885 }}>
            <StudioSprite name="pn_cargo_ship" height={210} label="หัวใจการเดินเรือโลก!" />
          </div>

          <div style={{ position: "absolute", right: 42, top: 765 }}>
            <StudioSprite name="pn_roosevelt" height={335} flipX label="จุดยุทธศาสตร์เปลี่ยนโลก!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP08 PANAMA CANAL
// ============================================================================
export const Ep08PanamaCanalShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep08_panama_canal_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1CapeHornParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2CreateCountryHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3RewindFrenchDisaster />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4UssOregon1898 />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5ColombiaRejects1903 />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6GunboatNewCountry />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7GorgasMosquitoWar />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8WaterLocksElevator />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9OpeningShortcut1914 />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10ChokepointPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP08 PANAMA CANAL
// ============================================================================
export const Ep08Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      <FontStyles />
      <Img
        src={staticFile("images/bg_panama_locks_cutaway.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(8,16,30,0.62) 0%, rgba(0,0,0,0.08) 48%, rgba(8,14,26,0.78) 100%)",
        }}
      />

      <div style={{ position: "absolute", top: 125, left: 40, right: 40, textAlign: "center" }}>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 72,
            lineHeight: 1.18,
            color: "#FEF08A",
            WebkitTextStroke: "16px #181310",
            paintOrder: "stroke fill",
            textShadow: "0 14px 32px rgba(0,0,0,0.88)",
          }}
        >
          สร้างประเทศใหม่
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 56,
            lineHeight: 1.24,
            color: "#FFFFFF",
            WebkitTextStroke: "14px #181310",
            paintOrder: "stroke fill",
            textShadow: "0 12px 28px rgba(0,0,0,0.88)",
            marginTop: 6,
          }}
        >
          เพื่อผ่าทวีปขุดคลองเดียว?!
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 565,
          left: 35,
          right: 35,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <StudioSprite name="pn_roosevelt" height={390} staticPose label="สหรัฐอเมริกา" />
        <StudioSprite name="pn_cargo_ship" height={280} staticPose label="ลิฟต์น้ำ +26 เมตร!" />
        <StudioSprite name="pn_colombia_no" height={380} staticPose label="โคลอมเบีย" />
      </div>

      <div
        style={{
          position: "absolute",
          top: 1175,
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
            transform: "rotate(-2.5deg)",
            boxShadow: "0 16px 38px rgba(0,0,0,0.82)",
          }}
        >
          ความลับของ “คลองปานามา” 1903
        </div>
      </div>
    </AbsoluteFill>
  );
};
