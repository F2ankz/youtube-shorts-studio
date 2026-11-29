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
import timelineData from "./ep14_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep14Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrChernobylCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060A12", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={24.8}
        centerLat={53.2}
        scale={980}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.USSR, fill: "#B91C1C", merge: true, clipBbox: [18, 35, 190, 78], opacity: 0.86 },
          { ids: COUNTRY_IDS.POLAND, fill: "#EA580C", opacity: 0.76 },
          { ids: COUNTRY_IDS.GERMANY, fill: "#D97706", opacity: 0.72 },
          { ids: COUNTRY_IDS.SWEDEN, fill: "#FACC15", glow: true, opacity: 0.85 },
        ]}
        renderCustomSvg={({ projection }) => {
          const chernobyl = projection([30.1, 51.39]) || [735, 1020];
          const sweden = projection([18.17, 60.4]) || [470, 690];
          return (
            <g>
              {/* Fallout Vector Toward Scandinavia */}
              <line
                x1={chernobyl[0]}
                y1={chernobyl[1]}
                x2={sweden[0]}
                y2={sweden[1]}
                stroke="#FEF08A"
                strokeWidth={6}
                strokeDasharray="16 12"
                opacity={0.85}
              />
              {/* Concentric Toxic Radiation Shockwave Rings */}
              {[65, 135, 215, 300].map((r, i) => (
                <circle
                  key={r}
                  cx={chernobyl[0]}
                  cy={chernobyl[1]}
                  r={r}
                  fill={i === 0 ? "rgba(239, 68, 68, 0.38)" : "none"}
                  stroke={i % 2 === 0 ? "#FACC15" : "#EF4444"}
                  strokeWidth={i === 0 ? 6 : 4.5}
                  strokeDasharray={i >= 2 ? "14 10" : undefined}
                  opacity={0.92 - i * 0.16}
                />
              ))}
              <circle cx={chernobyl[0]} cy={chernobyl[1]} r={16} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={5} />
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
            "linear-gradient(to bottom, rgba(5,8,16,0.95) 0%, rgba(12,18,28,0.52) 28%, rgba(0,0,0,0.08) 54%, rgba(28,16,8,0.52) 78%, rgba(4,8,16,0.96) 100%)",
        }}
      />

      {/* Top Curiosity Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 88, left: 24, right: 24, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #991B1B 0%, #B45309 52%, #1E3A8A 100%)",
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
            มหันตภัยนิวเคลียร์เปลี่ยนโลก • 26 เม.ย. 1986
          </div>
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 63,
            lineHeight: 1.16,
            color: "#FEF08A",
            WebkitTextStroke: "17px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 10px 32px rgba(239,68,68,0.65), 0 16px 36px rgba(0,0,0,0.95)",
            whiteSpace: "nowrap",
          }}
        >
          พลาดแค่ 40 วินาที... รังสีพุ่ง 400 เท่า!
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 49,
            lineHeight: 1.24,
            color: "#FFFFFF",
            WebkitTextStroke: "14px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 12px 28px rgba(0,0,0,0.95)",
            marginTop: 10,
            whiteSpace: "nowrap",
          }}
        >
          ความลับ “3 นักประดาน้ำ” ที่เซฟทวีปยุโรป!
        </div>
      </div>

      {/* Golden-Cyan Spotlight Aura Behind Chernobyl Diver */}
      <div
        style={{
          position: "absolute",
          right: 18,
          top: 605,
          width: 390,
          height: 390,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.46) 0%, rgba(56,189,248,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Dramatic Hero Trio */}
      <div
        style={{
          position: "absolute",
          top: 600,
          left: 24,
          right: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <StudioSprite name="ch_liquidator_hazmat" height={385} staticPose label="กัมมันตรังสีรั่วไหล!" />
        <StudioSprite name="ch_reactor_ruin" height={320} staticPose label="เตาหมายเลข 4 ระเบิด!" />
        <StudioSprite name="ch_suicide_diver" height={385} flipX staticPose label="3 นักประดาน้ำอาสา!" />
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
            fontSize: 43,
            color: "#FFFFFF",
            transform: "rotate(-2deg)",
            boxShadow: "0 18px 42px rgba(0,0,0,0.92)",
            whiteSpace: "nowrap",
          }}
        >
          ภารกิจมืดสนิทใต้น้ำ ที่หยุดระเบิดล้างทวีป!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: 40-SECOND TEST -> 400X HIROSHIMA RADIATION PARADOX!
// ============================================================================
const Shot1Paradox40SecHiroshima: React.FC = () => {
  const frame = useCurrentFrame();

  const cueWorst = relCue(0, 1);
  const cue400x = relCue(0, 2);

  if (frame < 8) {
    return <HighCtrChernobylCoverContent />;
  }

  const scale = interpolate(frame, [8, 480], [1680, 2350], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={30.1}
      centerLat={51.1}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.UKRAINE, fill: "#DC2626", glow: true, opacity: 0.84 },
        { ids: COUNTRY_IDS.BELARUS, fill: "#991B1B", opacity: 0.68 },
      ]}
      territoryLabels={[
        {
          lon: 30.1,
          lat: 52.45,
          text: "โรงไฟฟ้าเชอร์โนบิล",
          subtext: frame >= cue400x ? "(รังสี 400 เท่าฮิโรชิม่า!)" : "(26 เม.ย. 1986)",
          size: 33,
          color: "#FEF08A",
        },
        { lon: 30.52, lat: 49.55, text: "กรุงเคียฟ (ยูเครน)", size: 28, color: "#FCA5A5" },
      ]}
      renderCustomSvg={({ projection }) => {
        const ch = projection([30.1, 51.39]) || [660, 960];
        const pulse = (frame % 45) / 45;
        return (
          <g>
            {[0, 1, 2].map((idx) => {
              const p = (pulse + idx / 3) % 1;
              return (
                <circle
                  key={idx}
                  cx={ch[0]}
                  cy={ch[1]}
                  r={26 + p * 235}
                  fill="none"
                  stroke={idx === 0 ? "#FACC15" : "#EF4444"}
                  strokeWidth={5.5 * (1 - p * 0.6)}
                  opacity={1 - p}
                />
              );
            })}
            <circle cx={ch[0]} cy={ch[1]} r={15} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={4} />
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 148,
              left: 30,
              right: 30,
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
            {frame >= cue400x
              ? "ปล่อยรังสีมากกว่าฮิโรชิม่า 400 เท่า!"
              : "26 เม.ย. 1986 • การทดลองแค่ 40 วินาที!"}
          </div>

          {frame >= Math.max(8, cueWorst - 6) && (
            <div style={{ position: "absolute", right: 38, top: 720 }}>
              <StudioSprite
                name="ch_reactor_ruin"
                height={340}
                enterDelay={Math.max(8, cueWorst - 6)}
                label={frame >= cue400x ? "พุ่งขึ้นสู่ชั้นบรรยากาศ!" : "หายนะนิวเคลียร์อันดับ 1"}
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: HOOK — SECOND EXPLOSION THREAT & THE 3 VOLUNTEER DIVERS!
// ============================================================================
const Shot2SecondExplosionDiverHook: React.FC = () => {
  const frame = useCurrentFrame();
  const cueDivers = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 440], [1.0, 1.07], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060C14", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_reactor_flooded_corridor_1986.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(4,10,18,0.78) 0%, rgba(0,0,0,0.14) 46%, rgba(4,8,14,0.86) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 148,
          left: 30,
          right: 30,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 53,
          whiteSpace: "nowrap",
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        ระเบิดครั้งที่ 2 vs 3 นักประดาน้ำอาสา!
      </div>

      <div style={{ position: "absolute", left: 38, top: 730 }}>
        <StudioSprite name="ch_radiation_cloud" height={325} label="เมฆรังสีคลุมยุโรป!" />
      </div>

      {frame >= Math.max(0, cueDivers - 6) && (
        <>
          <div
            style={{
              position: "absolute",
              right: 20,
              top: 665,
              width: 390,
              height: 390,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(250,204,21,0.44) 0%, rgba(56,189,248,0) 70%)",
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "absolute", right: 42, top: 695 }}>
            <StudioSprite
              name="ch_suicide_diver"
              height={385}
              flipX
              enterDelay={Math.max(0, cueDivers - 6)}
              label="ดำลุยน้ำมืดสนิทเซฟทวีป!"
            />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: REWIND — REACTOR NO. 4 TURBINE TEST NEAR PRIPYAT (USSR)!
// ============================================================================
const Shot3RewindReactor4Test: React.FC = () => {
  const frame = useCurrentFrame();
  const cueFlaw = relCue(2, 2);

  return (
    <GeoMapCanvas
      centerLon={30.2}
      centerLat={51.3}
      scale={2750}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.USSR, fill: "#B45309", merge: true, clipBbox: [18, 35, 190, 78], opacity: 0.78 },
      ]}
      territoryLabels={[
        { lon: 30.1, lat: 52.15, text: "เมืองพริเพียต", subtext: "(เตาปฏิกรณ์หมายเลข 4)", size: 33, color: "#FEF08A" },
        { lon: 31.35, lat: 50.05, text: "สหภาพโซเวียต (1986)", size: 29, color: "#FDE68A" },
      ]}
      renderCustomSvg={({ projection }) => {
        const pripyat = projection([30.1, 51.39]) || [660, 950];
        return (
          <g>
            <circle
              cx={pripyat[0]}
              cy={pripyat[1]}
              r={frame >= cueFlaw ? 86 : 52}
              fill={frame >= cueFlaw ? "rgba(239, 68, 68, 0.34)" : "rgba(250, 204, 21, 0.22)"}
              stroke="#FEF08A"
              strokeWidth={5.5}
              strokeDasharray="14 10"
            />
            <circle cx={pripyat[0]} cy={pripyat[1]} r={13} fill="#EF4444" stroke="#181310" strokeWidth={4} />
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 148,
              left: 30,
              right: 30,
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
            {frame >= cueFlaw
              ? "จุดอ่อนร้ายแรง • พลังงานพุ่งทะลุเพดาน!"
              : "คืนจำลองเหตุไฟดับ • เตาหมายเลข 4"}
          </div>

          <div style={{ position: "absolute", left: 42, top: 700 }}>
            <StudioSprite
              name="ch_control_engineer"
              height={385}
              label={frame >= cueFlaw ? "ควบคุมปฏิกิริยาไม่อยู่!" : "ปิดระบบนิรภัยทดสอบเตา"}
            />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: 01:23 AM — AZ-5 GRAPHITE TIP SPIKE & 1,000-TON LID EXPLOSION!
// ============================================================================
const Shot4Az5LidExplosion: React.FC = () => {
  const frame = useCurrentFrame();
  const cueGraphite = relCue(3, 1);
  const cueBlast = relCue(3, 2);

  const shakeX = frame >= cueBlast && frame < cueBlast + 45 ? Math.sin(frame * 1.9) * 6 : 0;
  const shakeY = frame >= cueBlast && frame < cueBlast + 45 ? Math.cos(frame * 2.3) * 5 : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#120908",
        overflow: "hidden",
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      <Img
        src={staticFile("images/bg_pripyat_ghost_city_1986.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            frame >= cueBlast
              ? "linear-gradient(to bottom, rgba(153,27,27,0.76) 0%, rgba(124,45,18,0.34) 48%, rgba(8,10,18,0.88) 100%)"
              : "linear-gradient(to bottom, rgba(10,14,24,0.78) 0%, rgba(15,23,42,0.28) 48%, rgba(8,10,18,0.88) 100%)",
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
          fontSize: 50,
          whiteSpace: "nowrap",
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        01:23 น. • แรงดันระเบิดฝาคอนกรีต 1,000 ตัน!
      </div>

      {frame >= cueGraphite && (
        <div
          style={{
            position: "absolute",
            top: 248,
            left: 42,
            right: 42,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "rgba(127, 29, 29, 0.92)",
              border: "3.5px solid #FACC15",
              borderRadius: 999,
              padding: "10px 28px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 32,
              color: "#FEF08A",
              boxShadow: "0 10px 26px rgba(0,0,0,0.75)",
              whiteSpace: "nowrap",
            }}
          >
            ปลายแท่งกราไฟต์ ยิ่งเร่งไอน้ำระเบิดเตา!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 42, top: 705 }}>
        <StudioSprite name="ch_control_engineer" height={380} label="กดปุ่มหยุดฉุกเฉิน!" />
      </div>

      {frame >= Math.max(0, cueBlast - 8) && (
        <div style={{ position: "absolute", right: 36, top: 720 }}>
          <StudioSprite
            name="ch_reactor_ruin"
            height={345}
            enterDelay={Math.max(0, cueBlast - 8)}
            label="ฝา 1,000 ตันกระเด็นเปิด!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 5: SOVIET SILENCE BROKEN BY RADIATION ALARMS IN SWEDEN (1,100 KM)!
// ============================================================================
const Shot5SwedenAlarmCoverup: React.FC = () => {
  const frame = useCurrentFrame();
  const cueSweden = relCue(4, 1);
  const cueAdmit = relCue(4, 2);

  const windProg = interpolate(frame, [0, Math.max(45, cueSweden + 25)], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={23.8}
      centerLat={55.8}
      scale={1060}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.USSR, fill: "#991B1B", merge: true, clipBbox: [18, 35, 190, 78], opacity: 0.78 },
        ...(frame >= cueSweden
          ? [{ ids: COUNTRY_IDS.SWEDEN, fill: "#FACC15", glow: true, opacity: 0.9 }]
          : []),
      ]}
      territoryLabels={[
        { lon: 31.2, lat: 50.8, text: "เชอร์โนบิล (ปิดข่าวเงียบ!)", size: 29, color: "#FCA5A5" },
        ...(frame >= cueSweden
          ? [
              {
                lon: 16.2,
                lat: 60.4,
                text: "สวีเดน (ห่าง 1,100 กม.!)",
                subtext: "(สัญญาณเตือนรังสีดัง!)",
                size: 30,
                color: "#FEF08A",
              },
            ]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const ch = projection([30.1, 51.39]) || [755, 1140];
        const sw = projection([18.17, 60.4]) || [505, 760];
        const curX = ch[0] + (sw[0] - ch[0]) * windProg;
        const curY = ch[1] + (sw[1] - ch[1]) * windProg;
        return (
          <g>
            <line
              x1={ch[0]}
              y1={ch[1]}
              x2={curX}
              y2={curY}
              stroke="#090A0F"
              strokeWidth={13}
              strokeLinecap="round"
            />
            <line
              x1={ch[0]}
              y1={ch[1]}
              x2={curX}
              y2={curY}
              stroke="#A3E635"
              strokeWidth={7.5}
              strokeDasharray="16 10"
              strokeLinecap="round"
            />
            <circle cx={ch[0]} cy={ch[1]} r={14} fill="#EF4444" stroke="#090A0F" strokeWidth={4} />
            {frame >= cueSweden && (
              <circle cx={sw[0]} cy={sw[1]} r={32} fill="rgba(250, 204, 21, 0.35)" stroke="#FEF08A" strokeWidth={5} />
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
              top: 148,
              left: 30,
              right: 30,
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
            {frame >= cueAdmit
              ? "หลักฐานทิศทางลมมัดตัว จนต้องยอมรับ!"
              : "ความลับแตกที่ “สวีเดน” ไกล 1,100 กม.!"}
          </div>

          <div style={{ position: "absolute", left: 38, top: 735 }}>
            <StudioSprite name="ch_radiation_cloud" height={310} label="ลมหอบรังสีข้ามประเทศ" />
          </div>

          {frame >= Math.max(0, cueSweden - 8) && (
            <div style={{ position: "absolute", right: 40, top: 700 }}>
              <StudioSprite
                name="ch_swedish_scientist"
                height={380}
                enterDelay={Math.max(0, cueSweden - 8)}
                label="ตรวจพบรังสีพุ่งสูง!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: 1,200 BUSES EVACUATE PRIPYAT — 30KM GHOST CITY FOREVER!
// ============================================================================
const Shot6PripyatGhostCity: React.FC = () => {
  const frame = useCurrentFrame();
  const cue3Days = relCue(5, 1);
  const cueZone = relCue(5, 2);

  const bgScale = interpolate(frame, [0, 500], [1.07, 1.0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0F17", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_pripyat_ghost_city_1986.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(6,10,18,0.8) 0%, rgba(12,18,28,0.2) 48%, rgba(6,10,18,0.86) 100%)",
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
        อพยพ 50,000 คน • เมืองร้างพริเพียต!
      </div>

      {frame >= cue3Days && (
        <div
          style={{
            position: "absolute",
            top: 248,
            left: 38,
            right: 38,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "rgba(15, 23, 42, 0.92)",
              border: "3.5px solid #FACC15",
              borderRadius: 999,
              padding: "10px 28px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 32,
              color: "#FEF08A",
              boxShadow: "0 10px 26px rgba(0,0,0,0.75)",
              whiteSpace: "nowrap",
            }}
          >
            ให้เก็บของแค่ 3 วัน • ไม่ได้กลับบ้านตลอดกาล!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 42, top: 705 }}>
        <StudioSprite
          name="ch_pripyat_ferris"
          height={355}
          label={frame >= cueZone ? "เขตหวงห้ามรัศมี 30 กม." : "สวนสนุกที่ไม่เคยได้เปิด"}
        />
      </div>

      <div style={{ position: "absolute", right: 42, top: 700 }}>
        <StudioSprite name="ch_liquidator_hazmat" height={380} label="เมืองหยุดเวลาตั้งแต่ปี 1986" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 7: 2,000°C RADIOACTIVE CORIUM LAVA THREATENS EUROPE-WIDE STEAM BLAST!
// ============================================================================
const Shot7CoriumSteamBombThreat: React.FC = () => {
  const frame = useCurrentFrame();
  const cueEurope = relCue(6, 2);

  const dangerRadius = interpolate(frame, [0, 480], [95, 290], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={23.2}
      centerLat={51.5}
      scale={920}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.USSR, fill: "#DC2626", merge: true, clipBbox: [18, 35, 190, 78], opacity: 0.82 },
        { ids: COUNTRY_IDS.POLAND, fill: "#EA580C", opacity: 0.78 },
        { ids: COUNTRY_IDS.GERMANY, fill: "#D97706", opacity: 0.74 },
      ]}
      territoryLabels={[
        {
          lon: 30.2,
          lat: 53.3,
          text: "ลาวารังสี 2,000°C!",
          subtext: "(กัดทะลุพื้นหาบ่อน้ำใต้ดิน)",
          size: 31,
          color: "#FEF08A",
        },
        ...(frame >= cueEurope
          ? [{ lon: 28.5, lat: 46.8, text: "เสี่ยงพ่นพิษคลุมยุโรปนับร้อยปี!", size: 29, color: "#FCA5A5" }]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const ch = projection([30.1, 51.39]) || [755, 960];
        return (
          <g>
            <circle
              cx={ch[0]}
              cy={ch[1]}
              r={dangerRadius}
              fill="rgba(239, 68, 68, 0.24)"
              stroke="#FEF08A"
              strokeWidth={5.5}
              strokeDasharray="18 12"
            />
            <circle cx={ch[0]} cy={ch[1]} r={55} fill="rgba(249, 115, 22, 0.45)" stroke="#EF4444" strokeWidth={5} />
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 148,
              left: 28,
              right: 28,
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
            วิกฤตลาวา 2,000°C จ่อถล่มบ่อน้ำใต้เตา!
          </div>

          <div style={{ position: "absolute", left: 40, top: 725 }}>
            <StudioSprite name="ch_reactor_ruin" height={335} label="แกนปฏิกรณ์หลอมละลาย!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 8: CLIMAX — THE 3 DIVERS IN PITCH-BLACK RADIOACTIVE WATER!
// ============================================================================
const Shot8ThreeDiversMission: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueDark = relCue(7, 1);
  const cueSuccess = relCue(7, 2);

  const bgScale = interpolate(frame, [0, 520], [1.0, 1.08], { extrapolateRight: "clamp" });
  const darkDim =
    frame >= cueDark && frame < cueSuccess
      ? 0.48 + 0.22 * Math.sin(frame * 0.65)
      : 0.22;

  const badgePop = spring({
    frame: Math.max(0, frame - cueSuccess),
    fps,
    config: { damping: 12, stiffness: 205, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#04080E", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_reactor_flooded_corridor_1986.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `rgba(2, 6, 14, ${darkDim})`,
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
        ภารกิจมืดสนิท • 3 วิศวกรประดาน้ำอาสา!
      </div>

      {frame >= cueSuccess && (
        <div
          style={{
            position: "absolute",
            top: 248,
            left: 36,
            right: 36,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${badgePop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, rgba(6,95,70,0.95) 0%, rgba(15,23,42,0.95) 100%)",
              border: "4.5px solid #34D399",
              borderRadius: 22,
              padding: "12px 28px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 35,
              color: "#ECFDF5",
              boxShadow: "0 14px 34px rgba(0,0,0,0.85)",
              whiteSpace: "nowrap",
            }}
          >
            หมุนวาล์วระบายน้ำสำเร็จ • หยุดระเบิดครั้งที่ 2!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 42, top: 705 }}>
        <StudioSprite name="ch_control_engineer" height={375} label="รู้ตำแหน่งวาล์วใต้น้ำ" />
      </div>

      <div style={{ position: "absolute", right: 42, top: 690 }}>
        <StudioSprite
          name="ch_suicide_diver"
          height={395}
          flipX
          label={frame >= cueSuccess ? "เซฟชีวิตคนนับล้าน!" : "คลำท่อเปิดวาล์วในความมืด!"}
        />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: 600,000 LIQUIDATORS & THE TWIST — ALL 3 DIVERS SURVIVED FOR DECADES!
// ============================================================================
const Shot9LiquidatorsAndMiracle: React.FC = () => {
  const frame = useCurrentFrame();
  const cueSurvived = relCue(8, 2);

  return (
    <GeoMapCanvas
      centerLon={30.1}
      centerLat={51.35}
      scale={2600}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.UKRAINE, fill: "#0284C7", opacity: 0.76 },
      ]}
      territoryLabels={[
        {
          lon: 30.1,
          lat: 52.32,
          text: "ผู้กล้าเก็บกวาด 600,000 คน",
          subtext: "(สร้างโลงคอนกรีตคลุมเตา)",
          size: 31,
          color: "#FEF08A",
        },
      ]}
      renderCustomSvg={({ projection }) => {
        const ch = projection([30.1, 51.39]) || [660, 960];
        return (
          <g>
            <circle
              cx={ch[0]}
              cy={ch[1]}
              r={105}
              fill="rgba(52, 211, 153, 0.22)"
              stroke="#34D399"
              strokeWidth={5.5}
              strokeDasharray="16 10"
            />
            <circle cx={ch[0]} cy={ch[1]} r={14} fill="#FEF08A" stroke="#065F46" strokeWidth={4} />
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 148,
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
            {frame >= cueSurvived
              ? "ปาฏิหาริย์จริง • ทั้ง 3 คนรอดชีวิตครบ!"
              : "ระดมผู้กล้า 600,000 คน เข้ากู้วิกฤต!"}
          </div>

          <div style={{ position: "absolute", left: 42, top: 700 }}>
            <StudioSprite name="ch_liquidator_hazmat" height={380} label="กู้ภัยกัมมันตรังสี" />
          </div>

          <div style={{ position: "absolute", right: 42, top: 695 }}>
            <StudioSprite
              name="ch_suicide_diver"
              height={390}
              flipX
              label={frame >= cueSurvived ? "อายุยืนต่อมาหลายสิบปี!" : "3 นักประดาน้ำผู้กล้า"}
            />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: PAYOFF — 36,000-TON STEEL ARCH & TIMELESS HUMANITY WARNING!
// ============================================================================
const Shot10SarcophagusPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 400], [2850, 2050], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={30.1}
      centerLat={51.35}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.UKRAINE, fill: "#FACC15", glow: true, opacity: 0.88 },
      ]}
      territoryLabels={[
        { lon: 30.1, lat: 52.32, text: "โดมเหล็กเชอร์โนบิล (36,000 ตัน)", size: 31, color: "#FEF08A" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 148,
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
            ประมาท 40 วินาที • บาดแผลยาวนานนับพันปี!
          </div>

          <div style={{ position: "absolute", left: 38, top: 735 }}>
            <StudioSprite name="ch_sarcophagus_arch" height={310} label="โดมเหล็กครอบปิดตาย" />
          </div>

          <div style={{ position: "absolute", right: 42, top: 705 }}>
            <StudioSprite name="ch_pripyat_ferris" height={350} label="อนุสรณ์เตือนใจโลก" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP14 CHERNOBYL 1986
// ============================================================================
export const Ep14ChernobylShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060A12" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep14_chernobyl_1986_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1Paradox40SecHiroshima />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2SecondExplosionDiverHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3RewindReactor4Test />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4Az5LidExplosion />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5SwedenAlarmCoverup />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6PripyatGhostCity />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7CoriumSteamBombThreat />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8ThreeDiversMission />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9LiquidatorsAndMiracle />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10SarcophagusPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP14 CHERNOBYL 1986
// ============================================================================
export const Ep14Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060A12" }}>
      <FontStyles />
      <HighCtrChernobylCoverContent />
    </AbsoluteFill>
  );
};
