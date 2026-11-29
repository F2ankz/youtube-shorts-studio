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
import timelineData from "./ep06_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// Computes approximate [lon, lat] representative coordinate for any country feature in world-atlas
const getFeatureLonLat = (feat: any): [number, number] => {
  const id = String(feat.id || "");
  if (id === "840") return [-98.0, 39.0]; // USA mainland center
  if (id === "643") return [65.0, 58.0];  // Russia center
  if (id === "156") return [114.3, 30.6]; // China (Wuhan)
  const geom = feat?.geometry;
  if (!geom || !geom.coordinates) return [0, 0];
  const ring =
    geom.type === "MultiPolygon" ? geom.coordinates?.[0]?.[0] : geom.coordinates?.[0];
  if (!ring || !ring.length) return [0, 0];
  let sx = 0;
  let sy = 0;
  const step = Math.max(1, Math.floor(ring.length / 12));
  let cnt = 0;
  for (let i = 0; i < ring.length; i += step) {
    sx += ring[i][0];
    sy += ring[i][1];
    cnt += 1;
  }
  return cnt > 0 ? [sx / cnt, sy / cnt] : [0, 0];
};

// Normalizes infection arrival timing [0..1] for EVERY country on Earth starting from Wuhan -> Thailand -> Asia -> Europe -> Americas -> Global!
const getCountryArrivalProgress = (feat: any): number => {
  const id = String(feat.id || "");
  if (id === "010" || id === "304") return 999; // Skip Antarctica & Greenland ice sheet
  if (id === "156") return 0.0;  // China (Origin)
  if (id === "764") return 0.04; // Thailand (First confirmed outside China!)
  // Early East/SE Asia wave
  if (["392", "410", "158", "704", "458", "608", "702", "116", "104"].includes(id)) return 0.14;
  // Australia, India, Iran, Middle East, Russia
  if (["036", "356", "364", "784", "682", "643", "360", "586", "050"].includes(id)) return 0.28;
  // Italy & Western Europe Hub
  if (["380"].includes(id)) return 0.36;
  if (["724", "250", "276", "826", "756", "040", "528", "056"].includes(id)) return 0.45;
  // Rest of Europe & Turkey
  if (["792", "616", "752", "578", "208", "246", "620", "300", "203", "348", "642", "804"].includes(id)) return 0.54;
  // USA & Canada
  if (["840", "124"].includes(id)) return 0.62;
  // Latin America (Brazil, Mexico, Argentina, etc.)
  if (["076", "484", "032", "152", "604", "170"].includes(id)) return 0.74;

  // All remaining ~130 countries across Africa, Central Asia, Americas, Oceania light up smoothly between 0.50..0.92 based on distance from Wuhan!
  const [lon, lat] = getFeatureLonLat(feat);
  const dLon = Math.abs(lon - 114.3);
  const wrapLon = Math.min(dLon, 360 - dLon);
  const dist = Math.hypot(wrapLon, lat - 30.6); // 0 .. ~200
  return Math.min(0.93, 0.32 + (dist / 195.0) * 0.61);
};

// Renders progressive orange-flash -> glowing crimson-red spread across ALL inhabited countries on Earth!
const renderGlobalContagionCountries = (
  ctx: { pathGen: any; worldFeatures: any[] },
  spreadProgress: number
) => {
  const { pathGen, worldFeatures } = ctx;
  return (
    <g>
      <defs>
        <filter id="pandemicCountryGlow" filterUnits="userSpaceOnUse" x="-300" y="-300" width="2000" height="2700">
          <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#EF4444" floodOpacity="0.85" />
        </filter>
      </defs>
      <g filter="url(#pandemicCountryGlow)">
        {worldFeatures.map((feat, idx) => {
          const arrival = getCountryArrivalProgress(feat);
          if (spreadProgress < arrival) return null;
          const d = pathGen(feat);
          if (!d) return null;
          const age = spreadProgress - arrival;
          // Newly infected countries flash bright hot orange-gold (#F97316 / #FACC15), then deepen into rich crimson (#DC2626)!
          const isNew = age < 0.09 && arrival > 0.02;
          const fill = isNew ? "#F97316" : "#DC2626";
          const fillOp = Math.min(0.84, 0.35 + age * 5.5);
          return (
            <path
              key={`inf-${feat.id}-${idx}`}
              d={d}
              fill={fill}
              fillOpacity={fillOp}
              stroke={isNew ? "#FEF08A" : "#181310"}
              strokeWidth={isNew ? 2.4 : 1.5}
              strokeLinejoin="round"
            />
          );
        })}
      </g>
    </g>
  );
};

// ============================================================================
// SHOT 1: GLOBAL LOCKDOWN PARADOX — 4 BILLION PEOPLE INDOORS!
// ============================================================================
const Shot1GlobalLockdownParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cue4B = relCue(0, 1);
  const cueLockdown = relCue(0, 2);

  const scale = interpolate(frame, [0, 360], [210, 235], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const spreadProg = interpolate(frame, [8, cue4B + 35], [0.18, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const counterPop = spring({
    frame: Math.max(0, frame - cue4B),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={18.0}
      centerLat={20.0}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      renderCustomSvg={(ctx) => renderGlobalContagionCountries(ctx, spreadProg)}
    >
      {() => (
        <AbsoluteFill>
          {frame >= cue4B && (
            <div
              style={{
                position: "absolute",
                top: 165,
                left: 0,
                right: 0,
                textAlign: "center",
                transform: `scale(${counterPop})`,
              }}
            >
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 82,
                  color: "#FEF08A",
                  WebkitTextStroke: "15px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                4,000,000,000 คน!
              </div>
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
                ครึ่งโลกถูกล็อกดาวน์พร้อมกัน!
              </div>
            </div>
          )}

          {frame >= cueLockdown - 6 && (
            <>
              <div style={{ position: "absolute", left: 65, top: 785 }}>
                <StudioSprite
                  name="cv_lockdown_barrier"
                  height={265}
                  enterDelay={Math.max(0, cueLockdown - 6)}
                  label="ปิดเมืองทั่วโลก!"
                />
              </div>
              <div style={{ position: "absolute", right: 65, top: 695 }}>
                <StudioSprite
                  name="cv_traveler_shock"
                  height={355}
                  enterDelay={Math.max(0, cueLockdown)}
                  label="โลกหยุดหมุนทันที!"
                />
              </div>
            </>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: EMPTY STREETS IN JUST 90 DAYS FROM AN INVISIBLE VIRUS!
// ============================================================================
const Shot2NinetyDaysHook: React.FC = () => {
  const frame = useCurrentFrame();

  const cueNinety = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 320], [1.0, 1.06], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_empty_city_2020.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 45%, rgba(8,12,22,0.68) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 170,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 84,
          color: "#FEF08A",
          WebkitTextStroke: "15px #181310",
          paintOrder: "stroke fill",
        }}
      >
        ใช้เวลาแค่ 90 วัน!
      </div>

      <div style={{ position: "absolute", left: 65, top: 840 }}>
        <StudioSprite name="cv_lockdown_barrier" height={290} label="ถนนร้างผู้คน!" />
      </div>

      {frame >= Math.max(0, cueNinety - 6) && (
        <div style={{ position: "absolute", right: 70, top: 735 }}>
          <StudioSprite
            name="cv_virus"
            height={340}
            bobAmplitude={10}
            enterDelay={Math.max(0, cueNinety - 6)}
            label="ไวรัสจิ๋วที่มองไม่เห็น!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: REWIND TO DEC 2019 — WUHAN HUB, CHINA
// ============================================================================
const Shot3WuhanDec2019: React.FC = () => {
  const frame = useCurrentFrame();

  const cueDoctor = relCue(2, 1);
  const cueCorona = relCue(2, 2);

  return (
    <GeoMapCanvas
      centerLon={113.0}
      centerLat={31.2}
      scale={920}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.CHINA, fill: "#DC2626", glow: true }]}
      territoryLabels={[
        { lon: 114.3, lat: 37.8, text: "เมืองอู่ฮั่น (จีน)", size: 38, color: "#FEF08A" },
      ]}
    >
      {(project) => {
        const [wx, wy] = project(114.3, 30.59);

        return (
          <AbsoluteFill>
            {/* Rewind Dec 2019 Header */}
            <div
              style={{
                position: "absolute",
                top: 165,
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
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 82,
                  color: "#FFFFFF",
                  WebkitTextStroke: "14px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                ธ.ค. 2019
              </div>
            </div>

            {/* Target Ring Around Wuhan */}
            <div style={{ position: "absolute", left: wx, top: wy, transform: "translate(-50%, -50%)" }}>
              <svg width={210} height={210} viewBox="-105 -105 210 210">
                <circle cx={0} cy={0} r={76} fill="none" stroke="#181310" strokeWidth={12} />
                <circle cx={0} cy={0} r={76} fill="none" stroke="#FEF08A" strokeWidth={6} strokeDasharray="20 12" />
              </svg>
            </div>

            {frame >= Math.max(0, cueDoctor - 6) && (
              <div style={{ position: "absolute", left: 55, top: 695 }}>
                <StudioSprite
                  name="cv_doctor"
                  height={375}
                  enterDelay={Math.max(0, cueDoctor - 6)}
                  label="พบปอดอักเสบปริศนา"
                />
              </div>
            )}

            {frame >= Math.max(0, cueCorona - 6) && (
              <div style={{ position: "absolute", right: 60, top: 735 }}>
                <StudioSprite
                  name="cv_virus"
                  height={305}
                  bobAmplitude={9}
                  enterDelay={Math.max(0, cueCorona - 6)}
                  label="หนามคล้ายมงกุฎ (Corona)"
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
// SHOT 4: SILENT ASYMPTOMATIC SPREAD + CHUNYUN LUNAR NEW YEAR MIGRATION!
// ============================================================================
const Shot4SilentSpreadChunyun: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueSilent = relCue(3, 1);
  const cueChunyun = relCue(3, 2);

  const rayProg = interpolate(frame, [cueChunyun - 4, cueChunyun + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const badgePop = spring({
    frame: Math.max(0, frame - cueSilent),
    fps,
    config: { damping: 13, stiffness: 205, mass: 0.7 },
  });

  const hubs: [number, number][] = [
    [116.4, 39.9],  // Beijing
    [121.47, 31.23], // Shanghai
    [113.26, 23.13], // Guangzhou
    [104.06, 30.67], // Chengdu
    [108.94, 34.34], // Xi'an
    [126.53, 45.8],  // Harbin
  ];

  return (
    <GeoMapCanvas
      centerLon={111.5}
      centerLat={32.5}
      scale={820}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.CHINA, fill: "#EA580C", glow: true }]}
      renderCustomSvg={({ projection }) => {
        const w0 = projection([114.3, 30.59]) || [680, 1020];
        return (
          <g>
            <defs>
              <filter id="chunyunGlow" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1800" height="2500">
                <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#FEF08A" floodOpacity="0.9" />
              </filter>
            </defs>
            {rayProg > 0.02 && (
              <g filter="url(#chunyunGlow)">
                {hubs.map(([lon, lat], idx) => {
                  const p = projection([lon, lat]) || [680, 1020];
                  const ex = w0[0] + (p[0] - w0[0]) * rayProg;
                  const ey = w0[1] + (p[1] - w0[1]) * rayProg;
                  return (
                    <React.Fragment key={`hub-${idx}`}>
                      <line x1={w0[0]} y1={w0[1]} x2={ex} y2={ey} stroke="#181310" strokeWidth={11} strokeLinecap="round" />
                      <line x1={w0[0]} y1={w0[1]} x2={ex} y2={ey} stroke="#FEF08A" strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
                    </React.Fragment>
                  );
                })}
              </g>
            )}
          </g>
        );
      }}
      territoryLabels={[
        { lon: 114.3, lat: 30.6, text: "อู่ฮั่น", size: 32, color: "#FEF08A" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {frame >= cueSilent && (
            <div
              style={{
                position: "absolute",
                top: 175,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${badgePop}) rotate(-2deg)`,
              }}
            >
              <div
                style={{
                  backgroundColor: "#B91C1C",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "14px 34px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 50,
                  color: "#FFFFFF",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.78)",
                }}
              >
                แพร่เชื้อได้แม้ไม่มีอาการ!
              </div>
            </div>
          )}

          {frame >= cueChunyun && (
            <div style={{ position: "absolute", right: 65, top: 735 }}>
              <StudioSprite
                name="cv_traveler_shock"
                height={355}
                enterDelay={cueChunyun}
                label="เดินทางตรุษจีน 100 ล้านเที่ยว!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: JAN 13 THAILAND FIRST CASE -> GLOBAL FLIGHT SPREAD LIGHTING UP THE WHOLE WORLD! (0:59 -> 1:17, covers 1:08!)
// ============================================================================
const Shot5FlightsGlobalBridge: React.FC = () => {
  const frame = useCurrentFrame();

  const cueWuhanLock = relCue(4, 1); // ~66.5s (1:06.5)
  const cueFlights = relCue(4, 2);   // ~71.5s (1:11.5)

  // Smoothly zoom out right around 1:06 -> 1:11 so the viewer sees the ENTIRE WORLD light up in crimson red!
  const camProg = interpolate(frame, [cueWuhanLock - 18, cueWuhanLock + 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const centerLon = interpolate(camProg, [0, 1], [103.0, 18.0]);
  const centerLat = interpolate(camProg, [0, 1], [23.5, 20.0]);
  const scale = interpolate(camProg, [0, 1], [560, 192]);

  // Progressive global country infection wave starting right at 1:07 (frame = cueWuhanLock + 12) -> 1:17!
  const spreadProg = interpolate(
    frame,
    [0, cueWuhanLock, cueWuhanLock + 30, cueFlights + 140],
    [0.05, 0.08, 0.35, 1.0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Flight arcs progress from Wuhan/Asia to every continent!
  const arcProg = interpolate(frame, [cueWuhanLock + 6, cueFlights + 115], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Main airliner flying West across Eurasia -> Atlantic -> Americas
  const planeWestLon = interpolate(arcProg, [0, 0.55, 1], [114.3, 12.0, -74.0]);
  const planeWestLat = interpolate(arcProg, [0, 0.55, 1], [30.6, 48.5, 40.7]);

  // Second airliner flying South-East to Australia
  const planeSouthLon = interpolate(arcProg, [0, 1], [114.3, 151.2]);
  const planeSouthLat = interpolate(arcProg, [0, 1], [30.6, -33.8]);

  return (
    <GeoMapCanvas
      centerLon={centerLon}
      centerLat={centerLat}
      scale={scale}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#FACC15", glow: frame < cueWuhanLock + 30 },
      ]}
      renderCustomSvg={(ctx) => {
        const { projection } = ctx;
        const w = projection([114.3, 30.59]) || [800, 950];
        const bkk = projection([100.5, 13.75]) || [750, 1080];

        const globalRoutes: Array<{ mid: [number, number]; to: [number, number]; startAt: number }> = [
          { mid: [128.0, 36.0], to: [139.7, 35.7], startAt: 0.0 },    // -> Tokyo
          { mid: [125.0, 2.0], to: [151.2, -33.8], startAt: 0.06 },   // -> Sydney
          { mid: [82.0, 28.0], to: [51.4, 35.7], startAt: 0.08 },     // -> Middle East / Iran
          { mid: [62.0, 52.0], to: [12.5, 43.0], startAt: 0.12 },     // -> Italy / Europe
          { mid: [55.0, 58.0], to: [-0.1, 51.5], startAt: 0.18 },     // -> London / UK
          { mid: [-35.0, 52.0], to: [-74.0, 40.7], startAt: 0.34 },   // -> New York / USA
          { mid: [-95.0, 48.0], to: [-118.2, 34.0], startAt: 0.42 },  // -> Los Angeles / West US
          { mid: [-22.0, 12.0], to: [-46.6, -23.5], startAt: 0.48 },  // -> Brazil / South America
          { mid: [32.0, 8.0], to: [28.0, -26.2], startAt: 0.44 },     // -> South Africa
        ];

        return (
          <g>
            {/* 1. Light up EVERY country on Earth in crimson red as the contagion reaches it! */}
            {renderGlobalContagionCountries(ctx, spreadProg)}

            {/* 2. Glowing Multi-Continent Flight Contagion Web */}
            <defs>
              <filter id="flightArcNeon" filterUnits="userSpaceOnUse" x="-300" y="-300" width="2000" height="2600">
                <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#FEF08A" floodOpacity="0.95" />
              </filter>
            </defs>
            <g filter="url(#flightArcNeon)">
              {/* First Jump: Wuhan -> Bangkok */}
              <line x1={w[0]} y1={w[1]} x2={bkk[0]} y2={bkk[1]} stroke="#181310" strokeWidth={9} strokeLinecap="round" />
              <line x1={w[0]} y1={w[1]} x2={bkk[0]} y2={bkk[1]} stroke="#FEF08A" strokeWidth={5} strokeDasharray="12 8" strokeLinecap="round" />

              {globalRoutes.map((rt, idx) => {
                const localP = Math.max(0, Math.min(1, (arcProg - rt.startAt) / (1 - rt.startAt)));
                if (localP <= 0.02) return null;
                const mPt = projection(rt.mid) || w;
                const tPt = projection(rt.to) || w;
                const srcPt = rt.startAt >= 0.34 ? projection([2.3, 48.8]) || w : w;
                const d = `M ${srcPt[0]} ${srcPt[1]} Q ${mPt[0]} ${mPt[1]} ${tPt[0]} ${tPt[1]}`;
                return (
                  <React.Fragment key={`grt-${idx}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke="#181310"
                      strokeWidth={8}
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray={`${localP} 2`}
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke="#FEF08A"
                      strokeWidth={4.5}
                      strokeDasharray="12 9"
                      strokeLinecap="round"
                      opacity={localP > 0.06 ? 0.95 : 0}
                    />
                  </React.Fragment>
                );
              })}
            </g>
          </g>
        );
      }}
      territoryLabels={
        camProg < 0.55
          ? [
              {
                lon: 100.5,
                lat: 8.2,
                text: "ประเทศไทย (13 ม.ค.)",
                subtext: "รายแรกนอกจีน!",
                size: 32,
                color: "#FEF08A",
              },
            ]
          : []
      }
    >
      {(project) => {
        const [wx, wy] = project(114.3, 30.59);
        const [pwx, pwy] = project(planeWestLon, planeWestLat);
        const [psx, psy] = project(planeSouthLon, planeSouthLat);

        return (
          <AbsoluteFill>
            {/* Top Date Header */}
            {frame >= cueWuhanLock && (
              <div
                style={{
                  position: "absolute",
                  top: 165,
                  left: 35,
                  right: 35,
                  textAlign: "center",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 58,
                  color: "#FEF08A",
                  WebkitTextStroke: "13px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                {frame < cueFlights
                  ? "23 ม.ค. 2020 • ปิดเมืองอู่ฮั่น!"
                  : "เที่ยวบินพาไวรัสกระจายทั่วโลก!"}
              </div>
            )}

            {/* Jan 23 Wuhan Lockdown Barrier */}
            {frame >= cueWuhanLock && camProg < 0.75 && (
              <div style={{ position: "absolute", left: wx - 45, top: wy - 105 }}>
                <StudioSprite name="cv_lockdown_barrier" height={120} enterDelay={cueWuhanLock} />
              </div>
            )}

            {/* Westbound Plane (Asia -> Europe -> Americas) */}
            {arcProg > 0.05 && arcProg < 0.96 && (
              <div style={{ position: "absolute", left: pwx - 95, top: pwy - 120 }}>
                <StudioSprite name="cv_airplane" height={145} flipX />
              </div>
            )}

            {/* Southbound Plane (Asia -> Australia) */}
            {arcProg > 0.08 && arcProg < 0.82 && (
              <div style={{ position: "absolute", left: psx - 75, top: psy - 90 }}>
                <StudioSprite name="cv_airplane" height={115} tiltDeg={35} />
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: ITALY CRISIS & MARCH 11, 2020 WHO GLOBAL PANDEMIC DOMINOES!
// ============================================================================
const Shot6ItalyWhoPandemic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueWho = relCue(5, 1);
  const cueDomino = relCue(5, 2);

  const whoPop = spring({
    frame: Math.max(0, frame - cueWho),
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.7 },
  });

  // Zoom out from Italy/Europe (scale 860) to Full World Pandemic Map (scale 195) when WHO declares global pandemic!
  const zoomOutProg = interpolate(frame, [cueWho - 8, cueDomino + 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const centerLon = interpolate(zoomOutProg, [0, 1], [12.0, 18.0]);
  const centerLat = interpolate(zoomOutProg, [0, 1], [45.5, 20.0]);
  const scale = interpolate(zoomOutProg, [0, 1], [860, 195]);

  const worldDominoProg = interpolate(frame, [0, cueWho, cueDomino + 50], [0.42, 0.68, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={centerLon}
      centerLat={centerLat}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      renderCustomSvg={(ctx) => renderGlobalContagionCountries(ctx, worldDominoProg)}
      territoryLabels={
        zoomOutProg < 0.45
          ? [{ lon: 12.6, lat: 42.8, text: "อิตาลี", size: 36, color: "#FEF08A" }]
          : []
      }
    >
      {() => (
        <AbsoluteFill>
          {frame >= cueWho && (
            <div
              style={{
                position: "absolute",
                top: 165,
                left: 35,
                right: 35,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${whoPop})`,
              }}
            >
              <div
                style={{
                  backgroundColor: "#B91C1C",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "14px 28px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 44,
                  color: "#FFFFFF",
                  textAlign: "center",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.8)",
                }}
              >
                11 มี.ค. 2020 • ประกาศระบาดใหญ่ทั่วโลก!
              </div>
            </div>
          )}

          {frame >= cueDomino - 4 && (
            <>
              <div style={{ position: "absolute", left: 65, top: 805 }}>
                <StudioSprite
                  name="cv_lockdown_barrier"
                  height={255}
                  enterDelay={Math.max(0, cueDomino - 4)}
                  label="ปิดพรมแดนโดมิโน!"
                />
              </div>
              <div style={{ position: "absolute", right: 65, top: 720 }}>
                <StudioSprite
                  name="cv_traveler_shock"
                  height={355}
                  enterDelay={cueDomino + 4}
                  label="ล็อกดาวน์ทั้งโลก!"
                />
              </div>
            </>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: LOCKDOWN LIFESTYLE GAG — TOILET PAPER HOARDING & WFH IN BOXERS!
// ============================================================================
const Shot7ToiletPaperWfhGag: React.FC = () => {
  const frame = useCurrentFrame();

  const cueTp = relCue(6, 1);
  const cueWfh = relCue(6, 2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_empty_city_2020.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.04)" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 42%, rgba(8,12,22,0.72) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 170,
          left: 40,
          right: 40,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 64,
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        สีสันยุคกักตัว 2020!
      </div>

      {/* Left: Frantic Shopper Pushing Sky-High Toilet Paper Cart! */}
      {frame >= Math.max(0, cueTp - 6) && (
        <div style={{ position: "absolute", left: 40, top: 770 }}>
          <StudioSprite
            name="cv_panic_shopper"
            height={400}
            enterDelay={Math.max(0, cueTp - 6)}
            label="แห่ตุนทิชชู่เกลี้ยงห้าง!"
          />
        </div>
      )}

      {/* Right: Suit-on-Top, Polka-Dot Boxers-on-Bottom WFH Guy! */}
      {frame >= Math.max(0, cueWfh - 6) && (
        <div style={{ position: "absolute", right: 40, top: 765 }}>
          <StudioSprite
            name="cv_wfh_guy"
            height={405}
            enterDelay={Math.max(0, cueWfh - 6)}
            label="สูทท่อนบน ขาสั้นท่อนล่าง!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: SCIENTIFIC RECORD — VACCINE IN UNDER 1 YEAR!
// ============================================================================
const Shot8VaccineSprint: React.FC = () => {
  const frame = useCurrentFrame();

  const cueTenYrs = relCue(7, 1);
  const cueUnderOne = relCue(7, 2);
  const bgScale = interpolate(frame, [0, 380], [1.0, 1.05], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_vaccine_lab_2020.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(8,16,30,0.32) 0%, rgba(0,0,0,0) 45%, rgba(8,14,26,0.72) 100%)",
        }}
      />

      {frame >= cueTenYrs && (
        <div
          style={{
            position: "absolute",
            top: 170,
            left: 35,
            right: 35,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "#0F766E",
              border: "6px solid #FEF08A",
              borderRadius: 22,
              padding: "14px 34px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 52,
              color: "#FFFFFF",
              boxShadow: "0 16px 38px rgba(0,0,0,0.75)",
            }}
          >
            {frame < cueUnderOne ? "ปกติใช้เวลา 10 ปี..." : "ปกติ 10 ปี → สำเร็จใน < 1 ปี!"}
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 65, top: 755 }}>
        <StudioSprite name="cv_doctor" height={405} label="นักวิจัยทั่วโลกร่วมมือกัน!" />
      </div>

      {frame >= Math.max(0, cueUnderOne - 6) && (
        <div style={{ position: "absolute", right: 60, top: 825 }}>
          <StudioSprite
            name="cv_vaccine_vial"
            height={315}
            enterDelay={Math.max(0, cueUnderOne - 6)}
            label="วัคซีนเร็วที่สุดในประวัติศาสตร์!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: WORLD REOPENS — PERMANENT DIGITAL & MEDICAL SHIFT
// ============================================================================
const Shot9PermanentWorldShift: React.FC = () => {
  const frame = useCurrentFrame();

  const cueShift = relCue(8, 1);

  return (
    <GeoMapCanvas
      centerLon={25.0}
      centerLat={26.0}
      scale={325}
      pitchDeg={8}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.LOCKDOWN_WORLD_WAVE, fill: "#16A34A", opacity: 0.72 }]}
      territoryLabels={[
        { lon: 25.0, lat: 48.0, text: "โลกกลับมาเปิดอีกครั้ง", size: 38, color: "#FEF08A" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {frame >= Math.max(0, cueShift - 6) && (
            <>
              <div style={{ position: "absolute", left: 65, top: 725 }}>
                <StudioSprite
                  name="cv_wfh_guy"
                  height={365}
                  enterDelay={Math.max(0, cueShift - 6)}
                  label="ยุคทำงานออนไลน์"
                />
              </div>
              <div style={{ position: "absolute", right: 65, top: 795 }}>
                <StudioSprite
                  name="cv_vaccine_vial"
                  height={295}
                  enterDelay={cueShift + 4}
                  label="การแพทย์ยุคใหม่"
                />
              </div>
            </>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: CONNECTED EARTH PAYOFF — 8 BILLION PEOPLE LINKED TOGETHER
// ============================================================================
const Shot10ConnectedEarthPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 420], [355, 315], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={55.0}
      centerLat={24.0}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#FACC15", glow: true },
        { ids: ["156", "392", "380", "250", "826", "840"], fill: "#38BDF8", glow: true },
      ]}
      renderCustomSvg={({ projection }) => {
        const bkk = projection([100.5, 13.75]) || [780, 1060];
        const tok = projection([139.69, 35.68]) || [920, 940];
        const lon = projection([-0.12, 51.5]) || [440, 820];
        const nyc = projection([-74.0, 40.7]) || [190, 900];
        return (
          <g>
            <defs>
              <filter id="webEarthGlow" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1800" height="2500">
                <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#38BDF8" floodOpacity="0.9" />
              </filter>
            </defs>
            <g filter="url(#webEarthGlow)" opacity={0.88}>
              <path d={`M ${tok[0]} ${tok[1]} Q 840 990 ${bkk[0]} ${bkk[1]}`} fill="none" stroke="#FEF08A" strokeWidth={4.5} strokeDasharray="12 8" />
              <path d={`M ${bkk[0]} ${bkk[1]} Q 610 860 ${lon[0]} ${lon[1]}`} fill="none" stroke="#38BDF8" strokeWidth={4.5} strokeDasharray="12 8" />
              <path d={`M ${lon[0]} ${lon[1]} Q 315 790 ${nyc[0]} ${nyc[1]}`} fill="none" stroke="#FEF08A" strokeWidth={4.5} strokeDasharray="12 8" />
            </g>
          </g>
        );
      }}
      territoryLabels={[
        {
          lon: 55.0,
          lat: 52.0,
          text: "มนุษยชาติ 8,000 ล้านคน",
          subtext: "เชื่อมโยงถึงกันทั้งโลก!",
          size: 40,
          color: "#FEF08A",
        },
      ]}
    />
  );
};

// ============================================================================
// MASTER COMPOSITION: EP06 COVID-19 90 DAYS THAT STOPPED THE WORLD
// ============================================================================
export const Ep06CovidShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep06_covid19_lockdown_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1GlobalLockdownParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2NinetyDaysHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3WuhanDec2019 />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4SilentSpreadChunyun />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5FlightsGlobalBridge />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6ItalyWhoPandemic />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7ToiletPaperWfhGag />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8VaccineSprint />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9PermanentWorldShift />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10ConnectedEarthPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP06 COVID-19 LOCKDOWN
// ============================================================================
export const Ep06Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <GeoMapCanvas
        centerLon={55.0}
        centerLat={26.0}
        scale={325}
        pitchDeg={8}
        theme="satellite"
        highlights={[{ ids: COUNTRY_IDS.LOCKDOWN_WORLD_WAVE, fill: "#DC2626", glow: true }]}
      >
        {() => (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 130, left: 40, right: 40, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 74,
                  lineHeight: 1.18,
                  color: "#FEF08A",
                  WebkitTextStroke: "16px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 32px rgba(0,0,0,0.85)",
                }}
              >
                แค่ 90 วัน หยุดโลกทั้งใบ!
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 50,
                  lineHeight: 1.25,
                  color: "#FFFFFF",
                  WebkitTextStroke: "13px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.85)",
                  marginTop: 8,
                }}
              >
                ทำไมโควิด-19 ล็อกดาวน์คนครึ่งโลกพร้อมกัน?!
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                top: 575,
                left: 40,
                right: 40,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <StudioSprite name="cv_virus" height={335} staticPose label="ไวรัสโคโรนา" />
              <StudioSprite name="cv_lockdown_barrier" height={275} staticPose />
              <StudioSprite name="cv_traveler_shock" height={390} staticPose label="กักตัว 4,000 ล้านคน!" />
            </div>

            <div
              style={{
                position: "absolute",
                top: 1155,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  backgroundColor: "#B91C1C",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "16px 36px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 48,
                  color: "#FFFFFF",
                  transform: "rotate(-3deg)",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.78)",
                }}
              >
                ย้อนรอยวิกฤตล็อกดาวน์โลก ค.ศ. 2020
              </div>
            </div>
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};
