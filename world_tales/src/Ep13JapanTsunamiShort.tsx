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
import timelineData from "./ep13_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

const CHILE_ID = ["152"];
const ANTARCTICA_ID = ["010"];

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep13Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrTsunamiCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={139.6}
        centerLat={37.6}
        scale={1880}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.JAPAN, fill: "#EF4444", glow: true, opacity: 0.94 },
        ]}
        renderCustomSvg={({ projection }) => {
          const epi = projection([142.37, 38.3]) || [780, 960];
          const t1 = projection([144.4, 41.2]) || [880, 760];
          const t2 = projection([143.6, 38.2]) || [840, 965];
          const t3 = projection([142.2, 35.0]) || [770, 1180];
          return (
            <g>
              {/* Japan Trench Subduction Line */}
              <path
                d={`M ${t1[0]} ${t1[1]} Q ${t2[0]} ${t2[1]} ${t3[0]} ${t3[1]}`}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={7}
                strokeDasharray="16 12"
                opacity={0.85}
              />
              {/* Concentric 9.1 Epicenter Shockwave Rings */}
              {[65, 130, 205, 285].map((r, i) => (
                <circle
                  key={r}
                  cx={epi[0]}
                  cy={epi[1]}
                  r={r}
                  fill={i === 0 ? "rgba(239, 68, 68, 0.34)" : "none"}
                  stroke={i % 2 === 0 ? "#FEF08A" : "#EF4444"}
                  strokeWidth={i === 0 ? 6 : 4.5}
                  strokeDasharray={i >= 2 ? "14 10" : undefined}
                  opacity={0.92 - i * 0.16}
                />
              ))}
              <circle cx={epi[0]} cy={epi[1]} r={16} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={5} />
            </g>
          );
        }}
      />

      {/* Full-Bleed Edge-to-Edge Cinema Contrast Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(4,8,18,0.94) 0%, rgba(8,16,30,0.52) 28%, rgba(0,0,0,0.08) 54%, rgba(6,28,44,0.52) 78%, rgba(4,8,16,0.96) 100%)",
        }}
      />

      {/* Top Curiosity Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 90, left: 26, right: 26, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #991B1B 0%, #C2410C 52%, #0369A1 100%)",
              border: "4px solid #FEF08A",
              borderRadius: 999,
              padding: "8px 30px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 33,
              color: "#FEF08A",
              boxShadow: "0 8px 26px rgba(239,68,68,0.5)",
            }}
          >
            มหาภัยพิบัติเปลี่ยนโลก • 11 มี.ค. 2011
          </div>
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 65,
            lineHeight: 1.16,
            color: "#FEF08A",
            WebkitTextStroke: "17px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 10px 32px rgba(239,68,68,0.65), 0 16px 36px rgba(0,0,0,0.95)",
          }}
        >
          คลื่นยักษ์ 40 เมตร... ขยับแกนโลก!
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 50,
            lineHeight: 1.24,
            color: "#FFFFFF",
            WebkitTextStroke: "14px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 12px 28px rgba(0,0,0,0.95)",
            marginTop: 10,
          }}
        >
          ความลับ “หินโบราณ” ที่ช่วยทั้งหมู่บ้าน!
        </div>
      </div>

      {/* Golden Spotlight Aura Behind 600-Year Tsunami Stone */}
      <div
        style={{
          position: "absolute",
          right: 18,
          top: 615,
          width: 390,
          height: 390,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.46) 0%, rgba(250,204,21,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Dramatic Hero Trio */}
      <div
        style={{
          position: "absolute",
          top: 605,
          left: 26,
          right: 26,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <StudioSprite name="jp_rescue_worker" height={385} staticPose label="แผ่นดินไหว 9.1!" />
        <StudioSprite name="jp_tsunami_wave" height={315} staticPose label="สึนามิตึก 13 ชั้น!" />
        <StudioSprite name="jp_tsunami_stone" height={365} staticPose label="หินเตือนภัย 600 ปี" />
      </div>

      {/* Bottom High-Contrast Banner */}
      <div
        style={{
          position: "absolute",
          top: 1230,
          left: 24,
          right: 24,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #991B1B 0%, #0F172A 100%)",
            border: "6px solid #FEF08A",
            borderRadius: 24,
            padding: "16px 32px",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 44,
            color: "#FFFFFF",
            transform: "rotate(-2deg)",
            boxShadow: "0 18px 42px rgba(0,0,0,0.92)",
            whiteSpace: "nowrap",
          }}
        >
          คำเตือนบรรพบุรุษ ที่หยุดความตาย 100%!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: 9.1 EARTHQUAKE — SHIFTED HONSHU +2.4M & EARTH'S AXIS!
// ============================================================================
const Shot1AxisShiftParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueRecord = relCue(0, 1);
  const cueAxis = relCue(0, 2);

  if (frame < 8) {
    return <HighCtrTsunamiCoverContent />;
  }

  const scale = interpolate(frame, [8, 480], [1520, 1980], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Subtle seismic camera tremor during the 6-minute quake cue!
  const shakeX = frame >= cueRecord && frame < cueAxis ? Math.sin(frame * 1.45) * 4.5 : 0;
  const shakeY = frame >= cueRecord && frame < cueAxis ? Math.cos(frame * 1.85) * 3.5 : 0;

  const axisPop = spring({
    frame: Math.max(0, frame - cueAxis),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
      <GeoMapCanvas
        centerLon={139.8}
        centerLat={37.8}
        scale={scale}
        pitchDeg={8}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.JAPAN, fill: "#EF4444", glow: true, opacity: 0.9 },
        ]}
        territoryLabels={[
          { lon: 138.6, lat: 36.3, text: "เกาะฮอนชู", subtext: frame >= cueAxis ? "(ขยับ +2.4 เมตร!)" : "(ญี่ปุ่น)", size: 33, color: "#FEF08A" },
          { lon: 143.2, lat: 39.5, text: "จุดศูนย์กลาง 9.1", size: 28, color: "#FCA5A5" },
        ]}
        renderCustomSvg={({ projection }) => {
          const epi = projection([142.37, 38.3]) || [760, 920];
          const honshu = projection([139.8, 37.8]) || [640, 960];
          const honshuEast = projection([141.6, 37.8]) || [735, 960];
          const pulse = (frame % 45) / 45;
          return (
            <g>
              {[0, 1, 2].map((idx) => {
                const p = (pulse + idx / 3) % 1;
                return (
                  <circle
                    key={idx}
                    cx={epi[0]}
                    cy={epi[1]}
                    r={28 + p * 230}
                    fill="none"
                    stroke={idx === 0 ? "#FEF08A" : "#EF4444"}
                    strokeWidth={5.5 * (1 - p * 0.6)}
                    opacity={1 - p}
                  />
                );
              })}
              <circle cx={epi[0]} cy={epi[1]} r={14} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={4} />

              {frame >= cueAxis && (
                <g opacity={axisPop}>
                  <line
                    x1={honshu[0]}
                    y1={honshu[1]}
                    x2={honshuEast[0]}
                    y2={honshuEast[1]}
                    stroke="#090A0F"
                    strokeWidth={16}
                    strokeLinecap="round"
                  />
                  <line
                    x1={honshu[0]}
                    y1={honshu[1]}
                    x2={honshuEast[0]}
                    y2={honshuEast[1]}
                    stroke="#FACC15"
                    strokeWidth={9}
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${honshuEast[0] + 18},${honshuEast[1]} ${honshuEast[0] - 8},${honshuEast[1] - 15} ${honshuEast[0] - 8},${honshuEast[1] + 15}`}
                    fill="#FACC15"
                    stroke="#090A0F"
                    strokeWidth={3}
                  />
                </g>
              )}
            </g>
          );
        }}
      >
        {() => (
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                top: 150,
                left: 34,
                right: 34,
                textAlign: "center",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 56,
                color: "#FEF08A",
                WebkitTextStroke: "14px #181310",
                paintOrder: "stroke fill",
              }}
            >
              {frame >= cueAxis
                ? "ขยับเกาะฮอนชู 2.4 ม. • แกนโลกเอียง!"
                : "11 มี.ค. 2011 • แผ่นดินไหว 9.1 นาน 6 นาที!"}
            </div>

            {frame >= Math.max(8, cueRecord - 6) && (
              <div style={{ position: "absolute", right: 42, top: 710 }}>
                <StudioSprite
                  name="jp_seismologist"
                  height={375}
                  enterDelay={Math.max(8, cueRecord - 6)}
                  label={frame >= cueAxis ? "แรงจนแกนโลกเอียง!" : "รุนแรงสุดในประวัติศาสตร์!"}
                />
              </div>
            )}
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 2: HOOK — 13-STORY TSUNAMI VS 600-YEAR ANCIENT STONE!
// ============================================================================
const Shot2WaveAndStoneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const cueStone = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 440], [1.0, 1.07], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B131E", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_tohoku_seawall_storm_2011.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(4,10,20,0.68) 0%, rgba(0,0,0,0.12) 45%, rgba(5,10,18,0.84) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 150,
          left: 34,
          right: 34,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 58,
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        คลื่นสูงตึก 13 ชั้น vs หินโบราณ 600 ปี!
      </div>

      <div style={{ position: "absolute", left: 38, top: 735 }}>
        <StudioSprite name="jp_tsunami_wave" height={330} label="ซัดถล่มใน 30 นาที!" />
      </div>

      {frame >= Math.max(0, cueStone - 6) && (
        <>
          <div
            style={{
              position: "absolute",
              right: 22,
              top: 675,
              width: 390,
              height: 390,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(250,204,21,0.44) 0%, rgba(250,204,21,0) 70%)",
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "absolute", right: 44, top: 705 }}>
            <StudioSprite
              name="jp_tsunami_stone"
              height={360}
              enterDelay={Math.max(0, cueStone - 6)}
              label="ช่วยรอดยกหมู่บ้าน!"
            />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: REWIND — JAPAN TRENCH SUBDUCTION & MEGATHRUST SPRING REBOUND!
// ============================================================================
const Shot3RewindJapanTrench: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueTrench = relCue(2, 1);
  const cueSpring = relCue(2, 2);

  const springBurst = spring({
    frame: Math.max(0, frame - cueSpring),
    fps,
    config: { damping: 11, stiffness: 200, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={141.6}
      centerLat={38.2}
      scale={1960}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.JAPAN, fill: "#D97706", opacity: 0.86 },
      ]}
      territoryLabels={[
        { lon: 138.0, lat: 36.5, text: "หมู่เกาะญี่ปุ่น", size: 33, color: "#FEF08A" },
        { lon: 146.6, lat: 38.6, text: "ร่องลึกญี่ปุ่น", subtext: "(ลึก 24 กม. ใต้ทะเล)", size: 28, color: "#7DD3FC" },
      ]}
      renderCustomSvg={({ projection }) => {
        const p1 = projection([144.6, 41.6]) || [860, 720];
        const p2 = projection([143.8, 38.4]) || [820, 950];
        const p3 = projection([142.3, 34.8]) || [750, 1210];
        const a1From = projection([146.4, 39.6]) || [960, 860];
        const a1To = projection([144.3, 39.6]) || [845, 860];
        const a2From = projection([145.9, 36.9]) || [935, 1055];
        const a2To = projection([143.6, 36.9]) || [810, 1055];
        const epi = projection([142.37, 38.3]) || [765, 955];

        return (
          <g>
            {/* Japan Trench Fault Line */}
            <path
              d={`M ${p1[0]} ${p1[1]} Q ${p2[0]} ${p2[1]} ${p3[0]} ${p3[1]}`}
              fill="none"
              stroke="#0F172A"
              strokeWidth={14}
              strokeLinecap="round"
            />
            <path
              d={`M ${p1[0]} ${p1[1]} Q ${p2[0]} ${p2[1]} ${p3[0]} ${p3[1]}`}
              fill="none"
              stroke="#EF4444"
              strokeWidth={7.5}
              strokeDasharray="18 12"
              strokeLinecap="round"
            />

            {/* Pacific Plate Subduction Arrows */}
            {frame >= cueTrench &&
              [
                [a1From, a1To],
                [a2From, a2To],
              ].map(([fromPt, toPt], idx) => (
                <g key={idx}>
                  <line
                    x1={fromPt[0]}
                    y1={fromPt[1]}
                    x2={toPt[0]}
                    y2={toPt[1]}
                    stroke="#0F172A"
                    strokeWidth={14}
                    strokeLinecap="round"
                  />
                  <line
                    x1={fromPt[0]}
                    y1={fromPt[1]}
                    x2={toPt[0]}
                    y2={toPt[1]}
                    stroke="#2563EB"
                    strokeWidth={8}
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${toPt[0] - 16},${toPt[1]} ${toPt[0] + 8},${toPt[1] - 14} ${toPt[0] + 8},${toPt[1] + 14}`}
                    fill="#38BDF8"
                    stroke="#0F172A"
                    strokeWidth={3}
                  />
                </g>
              ))}

            {/* Megathrust Seafloor Rebound Burst */}
            {frame >= cueSpring && (
              <g transform={`translate(${epi[0]}, ${epi[1]}) scale(${springBurst})`}>
                <circle cx={0} cy={0} r={95} fill="rgba(56, 189, 248, 0.28)" stroke="#FEF08A" strokeWidth={6} />
                <circle cx={0} cy={0} r={46} fill="rgba(239, 68, 68, 0.55)" stroke="#FFFFFF" strokeWidth={4} />
              </g>
            )}
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 150,
              left: 34,
              right: 34,
              textAlign: "center",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 56,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            {frame >= cueSpring
              ? "เปลือกโลกดีดตัวกลับ ดันมวลน้ำพุ่งขึ้น!"
              : "แผ่นแปซิฟิกมุดตัวสะสมพลังนับร้อยปี!"}
          </div>

          <div style={{ position: "absolute", left: 42, top: 720 }}>
            <StudioSprite name="jp_seismologist" height={370} label="ลึก 24 กม. ใต้ก้นทะเล" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: 800 KM/H JET SPEED -> 40.5M BLACK WATER WALL AT TOHOKU!
// ============================================================================
const Shot4JetSpeed40mWave: React.FC = () => {
  const frame = useCurrentFrame();

  const cueTohoku = relCue(3, 1);
  const cue40m = relCue(3, 2);

  const scale = interpolate(frame, [0, 480], [2500, 3050], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const waveProg = interpolate(frame, [0, Math.max(60, cueTohoku + 35)], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={141.4}
      centerLat={38.85}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.JAPAN, fill: "#991B1B", opacity: 0.72 },
      ]}
      territoryLabels={[
        { lon: 137.8, lat: 39.6, text: "ภูมิภาคโทโฮคุ", size: 34, color: "#FEF08A" },
        ...(frame >= cue40m
          ? [
              { lon: 143.5, lat: 40.25, text: "มิยาโกะ (สูง 40.5 ม.!)", size: 28, color: "#67E8F9" },
              { lon: 139.1, lat: 37.55, text: "เซนได (ลึก 10 กม.!)", size: 28, color: "#FCA5A5" },
            ]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const startLon = 143.4 - waveProg * 1.65;
        const wTop = projection([startLon, 40.2]) || [820, 740];
        const wMid = projection([startLon - 0.35, 38.8]) || [790, 960];
        const wBot = projection([startLon - 0.1, 37.4]) || [810, 1180];
        const miyako = projection([141.95, 39.64]) || [720, 830];
        const sendai = projection([140.98, 38.26]) || [640, 1045];

        return (
          <g>
            {/* Sweeping Tsunami Wavefront Arcs */}
            {[0, 26, 52].map((offsetPx, i) => (
              <path
                key={i}
                d={`M ${wTop[0] + offsetPx} ${wTop[1]} Q ${wMid[0] + offsetPx} ${wMid[1]} ${wBot[0] + offsetPx} ${wBot[1]}`}
                fill="none"
                stroke={i === 0 ? "#E0F2FE" : "#38BDF8"}
                strokeWidth={i === 0 ? 10 : 6}
                strokeLinecap="round"
                opacity={0.95 - i * 0.25}
              />
            ))}

            {frame >= cue40m && (
              <g>
                <circle cx={miyako[0]} cy={miyako[1]} r={36} fill="rgba(56, 189, 248, 0.35)" stroke="#FEF08A" strokeWidth={5} />
                <circle cx={sendai[0]} cy={sendai[1]} r={42} fill="rgba(239, 68, 68, 0.38)" stroke="#FCA5A5" strokeWidth={5} />
              </g>
            )}
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 150,
              left: 34,
              right: 34,
              textAlign: "center",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 56,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            {frame >= cue40m
              ? "พุ่งสูง 40.5 เมตร • ทะลวงลึก 10 กม.!"
              : "เร็ว 800 กม./ชม. พอๆ กับเครื่องบินเจ็ต!"}
          </div>

          <div style={{ position: "absolute", right: 38, top: 755 }}>
            <StudioSprite
              name="jp_tsunami_wave"
              height={325}
              label={frame >= cue40m ? "กำแพงน้ำสูง 40.5 ม.!" : "พุ่งเร็ว 800 กม./ชม.!"}
            />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: KAMAISHI WORLD-RECORD SEAWALL OVERTOPPED IN MINUTES!
// ============================================================================
const Shot5SeawallOvertopped: React.FC = () => {
  const frame = useCurrentFrame();
  const cueGuinness = relCue(4, 1);
  const cueOvertop = relCue(4, 2);

  const bgScale = interpolate(frame, [0, 480], [1.08, 1.01], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#09111B", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_tohoku_seawall_storm_2011.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(6,12,24,0.78) 0%, rgba(10,20,34,0.22) 48%, rgba(6,10,18,0.86) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 145,
          left: 30,
          right: 30,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 51,
          whiteSpace: "nowrap",
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        กำแพงกันคลื่นสถิติโลก • คามาอิชิ
      </div>

      {frame >= cueGuinness && (
        <div
          style={{
            position: "absolute",
            top: 252,
            left: 50,
            right: 50,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "rgba(15, 23, 42, 0.9)",
              border: "3.5px solid #38BDF8",
              borderRadius: 999,
              padding: "10px 28px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 32,
              color: "#E0F2FE",
              boxShadow: "0 10px 26px rgba(0,0,0,0.7)",
            }}
          >
            บันทึกสถิติโลกกินเนสส์บุ๊ก (ลึก 63 เมตร • ยาว 2 กม.)
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 42, top: 710 }}>
        <StudioSprite name="jp_rescue_worker" height={380} label="ป้องกันระดับสูงสุด!" />
      </div>

      {frame >= Math.max(0, cueOvertop - 8) && (
        <div style={{ position: "absolute", right: 38, top: 725 }}>
          <StudioSprite
            name="jp_tsunami_wave"
            height={340}
            enterDelay={Math.max(0, cueOvertop - 8)}
            label="ทะลักข้ามกำแพงคอนกรีต!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 6: FUKUSHIMA DAIICHI NUCLEAR CRISIS & 150,000 EVACUEES!
// ============================================================================
const Shot6FukushimaCrisis: React.FC = () => {
  const frame = useCurrentFrame();
  const cueBlackout = relCue(5, 1);
  const cueEvac = relCue(5, 2);

  const scale = interpolate(frame, [0, 520], [3100, 3550], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.22);

  return (
    <GeoMapCanvas
      centerLon={140.75}
      centerLat={37.42}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.JAPAN, fill: "#7F1D1D", opacity: 0.68 },
      ]}
      territoryLabels={[
        { lon: 141.25, lat: 38.62, text: "ฟุกุชิมะ ไดอิจิ", subtext: "(คลื่นซัดสูง 14 เมตร!)", size: 32, color: "#FDE047" },
        ...(frame >= cueEvac
          ? [{ lon: 140.85, lat: 36.12, text: "อพยพ 150,000 คน!", size: 29, color: "#FCA5A5" }]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const plant = projection([141.03, 37.42]) || [735, 960];
        const evacWest = projection([140.15, 37.48]) || [560, 945];
        return (
          <g>
            {/* 20km & 30km Exclusion Zone Rings */}
            <circle
              cx={plant[0]}
              cy={plant[1]}
              r={135}
              fill={`rgba(234, 179, 8, ${0.18 * pulse})`}
              stroke="#FACC15"
              strokeWidth={4.5}
              strokeDasharray="16 10"
            />
            <circle
              cx={plant[0]}
              cy={plant[1]}
              r={82}
              fill={`rgba(239, 68, 68, ${0.32 * pulse})`}
              stroke="#EF4444"
              strokeWidth={5.5}
            />
            <circle cx={plant[0]} cy={plant[1]} r={14} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={4} />

            {frame >= cueEvac && (
              <g>
                <line
                  x1={plant[0] - 50}
                  y1={plant[1]}
                  x2={evacWest[0]}
                  y2={evacWest[1]}
                  stroke="#090A0F"
                  strokeWidth={14}
                  strokeLinecap="round"
                />
                <line
                  x1={plant[0] - 50}
                  y1={plant[1]}
                  x2={evacWest[0]}
                  y2={evacWest[1]}
                  stroke="#FACC15"
                  strokeWidth={8}
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 150,
              left: 34,
              right: 34,
              textAlign: "center",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 56,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            {frame >= cueEvac
              ? "สั่งอพยพด่วนกว่า 150,000 คน!"
              : "วิกฤตโรงไฟฟ้านิวเคลียร์ ฟุกุชิมะ ไดอิจิ!"}
          </div>

          <div style={{ position: "absolute", left: 40, top: 735 }}>
            <StudioSprite
              name="jp_nuclear_plant"
              height={325}
              label={frame >= cueBlackout ? "ระบบหล่อเย็นหยุดทำงาน!" : "คลื่น 14 ม. ท่วมโรงไฟฟ้า"}
            />
          </div>

          {frame >= Math.max(0, cueEvac - 10) && (
            <div style={{ position: "absolute", right: 42, top: 700 }}>
              <StudioSprite
                name="jp_hazmat_tech"
                height={375}
                enterDelay={Math.max(0, cueEvac - 10)}
                label="รัศมีอันตรายรอบเตาปฏิกรณ์"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: TRANS-PACIFIC REACH — HAWAII, CALIFORNIA, CHILE & ANTARCTICA!
// ============================================================================
const Shot7PacificOceanReach: React.FC = () => {
  const frame = useCurrentFrame();

  const cueAmericas = relCue(6, 1);
  const cueAntarctica = relCue(6, 2);

  const reachProg = interpolate(frame, [0, Math.max(90, cueAntarctica + 35)], [0.1, 1.0], {
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={-114.0}
      centerLat={-15.0}
      scale={265}
      pitchDeg={6}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.USA, fill: "#0284C7", clipBbox: [-168, 16, -65, 52], opacity: 0.85 },
        ...(frame >= cueAmericas
          ? [{ ids: CHILE_ID, fill: "#EA580C", glow: true, opacity: 0.9 }]
          : []),
        ...(frame >= cueAntarctica
          ? [{ ids: ANTARCTICA_ID, fill: "#E0F2FE", glow: true, opacity: 0.92 }]
          : []),
      ]}
      territoryLabels={[
        { lon: -157.8, lat: 24.5, text: "ฮาวาย", size: 28, color: "#FEF08A" },
        ...(frame >= cueAmericas
          ? [
              { lon: -114.0, lat: 37.5, text: "แคลิฟอร์เนีย", size: 28, color: "#7DD3FC" },
              { lon: -66.0, lat: -33.0, text: "ชิลี (17,000 กม.!)", size: 28, color: "#FDBA74" },
            ]
          : []),
        ...(frame >= cueAntarctica
          ? [
              { lon: -112.0, lat: -65.5, text: "แอนตาร์กติกา (หิ้งน้ำแข็งแตก!)", size: 28, color: "#FFFFFF" },
            ]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const origin = projection([-176.0, 32.0]) || [220, 620];
        const hawaii = projection([-157.8, 21.3]) || [355, 710];
        const cali = projection([-121.5, 36.2]) || [595, 585];
        const chile = projection([-72.5, -35.5]) || [920, 1170];
        const antarctica = projection([-122.0, -68.5]) || [590, 1540];

        const targets = [
          { pt: hawaii, show: true, color: "#FEF08A" },
          { pt: cali, show: frame >= cueAmericas, color: "#38BDF8" },
          { pt: chile, show: frame >= cueAmericas, color: "#FB923C" },
          { pt: antarctica, show: frame >= cueAntarctica, color: "#E0F2FE" },
        ];

        return (
          <g>
            {/* Expanding Trans-Pacific Tsunami Wave Arcs */}
            {[160, 320, 500, 700].map((r, idx) => (
              <circle
                key={idx}
                cx={origin[0]}
                cy={origin[1]}
                r={r * reachProg}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={4.5}
                strokeDasharray="16 12"
                opacity={0.7 - idx * 0.12}
              />
            ))}

            {targets.map(
              (t, idx) =>
                t.show && (
                  <g key={idx}>
                    <line
                      x1={origin[0]}
                      y1={origin[1]}
                      x2={t.pt[0]}
                      y2={t.pt[1]}
                      stroke="#090A0F"
                      strokeWidth={9}
                      strokeDasharray="12 10"
                    />
                    <line
                      x1={origin[0]}
                      y1={origin[1]}
                      x2={t.pt[0]}
                      y2={t.pt[1]}
                      stroke={t.color}
                      strokeWidth={5}
                      strokeDasharray="12 10"
                    />
                    <circle cx={t.pt[0]} cy={t.pt[1]} r={15} fill={t.color} stroke="#090A0F" strokeWidth={4} />
                  </g>
                )
            )}
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 150,
              left: 34,
              right: 34,
              textAlign: "center",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 56,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            {frame >= cueAntarctica
              ? "กระแทกหิ้งน้ำแข็งแอนตาร์กติกาแตกออก!"
              : "คลื่นข้ามแปซิฟิกไกลกว่า 17,000 กม.!"}
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 8: MIRACLE OF ANEYOSHI — 600-YEAR-OLD TSUNAMI WARNING STONE!
// ============================================================================
const Shot8Aneyoshi600YrStone: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueStoneRule = relCue(7, 1);
  const cue90m = relCue(7, 2);

  const bgScale = interpolate(frame, [0, 520], [1.0, 1.06], { extrapolateRight: "clamp" });
  const rulePop = spring({
    frame: Math.max(0, frame - cueStoneRule),
    fps,
    config: { damping: 12, stiffness: 205, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1712", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_aneyoshi_hillside_shrine.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(8,14,12,0.72) 0%, rgba(0,0,0,0.08) 46%, rgba(8,14,10,0.82) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 145,
          left: 28,
          right: 28,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 52,
          whiteSpace: "nowrap",
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        หมู่บ้าน “อาเนโยชิ” รอดชีวิตครบ 100%!
      </div>

      {frame >= cueStoneRule && (
        <div
          style={{
            position: "absolute",
            top: 252,
            left: 38,
            right: 38,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${rulePop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, rgba(120,53,15,0.95) 0%, rgba(24,24,27,0.95) 100%)",
              border: "4.5px solid #FACC15",
              borderRadius: 22,
              padding: "14px 30px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 38,
              color: "#FEF08A",
              boxShadow: "0 14px 34px rgba(0,0,0,0.8)",
            }}
          >
            “ห้ามสร้างบ้านต่ำกว่าหินก้อนนี้เด็ดขาด!”
          </div>
        </div>
      )}

      {/* Golden Aura Behind Ancient Tsunami Stone */}
      <div
        style={{
          position: "absolute",
          left: 18,
          top: 680,
          width: 390,
          height: 390,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.45) 0%, rgba(250,204,21,0) 70%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "absolute", left: 46, top: 715 }}>
        <StudioSprite
          name="jp_tsunami_stone"
          height={360}
          label={frame >= cue90m ? "คลื่นหยุดห่างไม่ถึง 90 ม.!" : "ศิลาเตือนภัยอายุ 600 ปี"}
        />
      </div>

      <div style={{ position: "absolute", right: 42, top: 690 }}>
        <StudioSprite name="jp_safe_family" height={390} label="รอดชีวิตยกหมู่บ้าน!" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: JAPANESE CALM DISCIPLINE & DEEP-OCEAN WARNING BUOY NETWORK!
// ============================================================================
const Shot9DisciplineAndWarning: React.FC = () => {
  const frame = useCurrentFrame();

  const cueDiscipline = relCue(8, 1);
  const cueBuoys = relCue(8, 2);

  const sonarPulse = (frame % 42) / 42;

  return (
    <GeoMapCanvas
      centerLon={140.4}
      centerLat={37.9}
      scale={1920}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.JAPAN, fill: "#0284C7", glow: true, opacity: 0.86 },
      ]}
      territoryLabels={[
        { lon: 138.5, lat: 36.7, text: "ญี่ปุ่น", subtext: "(ระเบียบวินัยที่โลกยกย่อง)", size: 32, color: "#FEF08A" },
        ...(frame >= cueBuoys
          ? [{ lon: 144.3, lat: 38.2, text: "เครือข่ายทุ่นเตือนภัยทะเลลึก", size: 27, color: "#67E8F9" }]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        if (frame < cueBuoys) return null;
        const buoys: [number, number][] = [
          [143.6, 40.8],
          [143.2, 39.2],
          [142.8, 37.6],
          [142.0, 35.9],
          [140.2, 34.3],
        ];
        const pts = buoys.map((b) => projection(b) || [0, 0]);
        const polyStr = pts.map((p) => `${p[0]},${p[1]}`).join(" ");
        return (
          <g>
            <polyline
              points={polyStr}
              fill="none"
              stroke="#22D3EE"
              strokeWidth={5.5}
              strokeDasharray="14 10"
            />
            {pts.map((p, idx) => (
              <g key={idx}>
                <circle
                  cx={p[0]}
                  cy={p[1]}
                  r={18 + sonarPulse * 48}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth={3.5}
                  opacity={1 - sonarPulse}
                />
                <circle cx={p[0]} cy={p[1]} r={11} fill="#34D399" stroke="#090A0F" strokeWidth={3.5} />
              </g>
            ))}
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 150,
              left: 34,
              right: 34,
              textAlign: "center",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 55,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            {frame >= cueBuoys
              ? "ยกระดับทุ่นเตือนภัยใต้ทะเลลึกตลอดฝั่ง!"
              : "ความสงบและมีวินัย ที่ทำให้คนทั้งโลกทึ่ง!"}
          </div>

          {frame >= Math.max(0, cueDiscipline - 12) && (
            <div style={{ position: "absolute", left: 42, top: 705 }}>
              <StudioSprite
                name="jp_rescue_worker"
                height={380}
                enterDelay={Math.max(0, cueDiscipline - 12)}
                label="แบ่งปันด้วยระเบียบวินัย"
              />
            </div>
          )}

          {frame >= Math.max(0, cueBuoys - 8) && (
            <div style={{ position: "absolute", right: 40, top: 735 }}>
              <StudioSprite
                name="jp_warning_buoy"
                height={330}
                enterDelay={Math.max(0, cueBuoys - 8)}
                label="เตือนภัยล่วงหน้าระดับวินาที!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: PAYOFF — ANCESTRAL MEMORY IS HUMANITY'S TRUE SHIELD!
// ============================================================================
const Shot10NatureMemoryPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 400], [2080, 1580], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={139.2}
      centerLat={37.5}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.JAPAN, fill: "#FACC15", glow: true, opacity: 0.9 },
      ]}
      territoryLabels={[
        { lon: 138.6, lat: 36.6, text: "บทเรียนสึนามิ 2011", size: 35, color: "#FEF08A" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 150,
              left: 34,
              right: 34,
              textAlign: "center",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 55,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            คำเตือนจากอดีต คือเกราะช่วยชีวิตที่แท้จริง!
          </div>

          <div style={{ position: "absolute", left: 46, top: 725 }}>
            <StudioSprite name="jp_tsunami_stone" height={350} label="มรดกเตือนภัย 600 ปี" />
          </div>

          <div style={{ position: "absolute", right: 44, top: 695 }}>
            <StudioSprite name="jp_safe_family" height={385} label="ความไม่ประมาทช่วยชีวิต!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP13 JAPAN TSUNAMI 2011
// ============================================================================
export const Ep13JapanTsunamiShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep13_japan_tsunami_2011_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1AxisShiftParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2WaveAndStoneHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3RewindJapanTrench />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4JetSpeed40mWave />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5SeawallOvertopped />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6FukushimaCrisis />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7PacificOceanReach />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8Aneyoshi600YrStone />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9DisciplineAndWarning />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10NatureMemoryPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP13 JAPAN TSUNAMI 2011
// ============================================================================
export const Ep13Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14" }}>
      <FontStyles />
      <HighCtrTsunamiCoverContent />
    </AbsoluteFill>
  );
};
