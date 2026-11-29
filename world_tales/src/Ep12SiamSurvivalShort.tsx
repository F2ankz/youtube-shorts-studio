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
import timelineData from "./ep12_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep12Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrSiamCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#070B14", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={101.2}
        centerLat={13.8}
        scale={1650}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.BRITISH_BURMA_INDIA, fill: "#DC2626", merge: true, opacity: 0.78 },
          { ids: COUNTRY_IDS.BRITISH_MALAYA, fill: "#DC2626", merge: true, opacity: 0.78 },
          { ids: COUNTRY_IDS.FRENCH_INDOCHINA, fill: "#2563EB", merge: true, opacity: 0.80 },
          { ids: COUNTRY_IDS.THAILAND, fill: "#FACC15", glow: true, opacity: 0.96 },
        ]}
        renderCustomSvg={({ projection }) => {
          const siamPt = projection([100.8, 15.0]) || [640, 1080];
          const westPt = projection([95.2, 17.5]) || [360, 960];
          const eastPt = projection([106.8, 15.8]) || [920, 1040];
          return (
            <g>
              {/* Protective Golden Sovereignty Ring Around Siam */}
              <circle
                cx={siamPt[0]}
                cy={siamPt[1]}
                r={185}
                fill="rgba(250, 204, 21, 0.18)"
                stroke="#FEF08A"
                strokeWidth={5.5}
                strokeDasharray="16 10"
              />
              {/* Left British Pincer Arrow */}
              <line x1={westPt[0]} y1={westPt[1]} x2={siamPt[0] - 85} y2={siamPt[1] - 20} stroke="#090A0F" strokeWidth={15} strokeLinecap="round" />
              <line x1={westPt[0]} y1={westPt[1]} x2={siamPt[0] - 85} y2={siamPt[1] - 20} stroke="#EF4444" strokeWidth={8} strokeLinecap="round" />
              {/* Right French Pincer Arrow */}
              <line x1={eastPt[0]} y1={eastPt[1]} x2={siamPt[0] + 85} y2={siamPt[1] - 10} stroke="#090A0F" strokeWidth={15} strokeLinecap="round" />
              <line x1={eastPt[0]} y1={eastPt[1]} x2={siamPt[0] + 85} y2={siamPt[1] - 10} stroke="#3B82F6" strokeWidth={8} strokeLinecap="round" />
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
            "linear-gradient(to bottom, rgba(5,8,18,0.93) 0%, rgba(10,15,28,0.50) 28%, rgba(0,0,0,0.06) 54%, rgba(90,45,8,0.48) 78%, rgba(5,8,16,0.95) 100%)",
        }}
      />

      {/* Top Curiosity Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 94, left: 28, right: 28, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #991B1B 0%, #B45309 50%, #1D4ED8 100%)",
              border: "4px solid #FEF08A",
              borderRadius: 999,
              padding: "8px 30px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 33,
              color: "#FEF08A",
              boxShadow: "0 8px 26px rgba(250,204,21,0.45)",
            }}
          >
            ความลับภูมิรัฐศาสตร์ • ยุคล่าอาณานิคม
          </div>
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 68,
            lineHeight: 1.16,
            color: "#FEF08A",
            WebkitTextStroke: "17px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 10px 32px rgba(234,179,8,0.65), 0 16px 36px rgba(0,0,0,0.95)",
          }}
        >
          ถูกล้อมทุกด้าน... แต่รอดชาติเดียว!
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 52,
            lineHeight: 1.24,
            color: "#FFFFFF",
            WebkitTextStroke: "14px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 12px 28px rgba(0,0,0,0.95)",
            marginTop: 10,
          }}
        >
          ทำไม “สยาม” ไม่ตกเป็นเมืองขึ้นฝรั่ง?!
        </div>
      </div>

      {/* Golden Spotlight Aura Behind Siamese Statesman */}
      <div
        style={{
          position: "absolute",
          right: 25,
          top: 600,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.45) 0%, rgba(250,204,21,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Dramatic Hero Trio */}
      <div
        style={{
          position: "absolute",
          top: 600,
          left: 26,
          right: 26,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <StudioSprite name="sm_british_general" height={370} staticPose label="จักรวรรดิอังกฤษ" />
        <StudioSprite name="sm_french_gunboat" height={285} staticPose label="วิกฤต ร.ศ. 112!" />
        <StudioSprite name="sm_siam_statesman" height={415} staticPose label="หมากการทูตสยาม" />
      </div>

      {/* Bottom High-Contrast Banner */}
      <div
        style={{
          position: "absolute",
          top: 1225,
          left: 26,
          right: 26,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #991B1B 0%, #78350F 100%)",
            border: "6px solid #FEF08A",
            borderRadius: 24,
            padding: "16px 34px",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 45,
            color: "#FFFFFF",
            transform: "rotate(-2deg)",
            boxShadow: "0 18px 42px rgba(0,0,0,0.92)",
            whiteSpace: "nowrap",
          }}
        >
          3 หมากการเมืองระดับโลก ที่ช่วยรักษาเอกราช!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: PARADOX — EVERY NEIGHBOR COLONIZED EXCEPT SIAM!
// ============================================================================
const Shot1ColonizedNeighborsParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueNeighbors = relCue(0, 1);
  const cueSiam = relCue(0, 2);

  if (frame < 8) {
    return <HighCtrSiamCoverContent />;
  }

  const scale = interpolate(frame, [8, 420], [880, 1280], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const siamPop = spring({
    frame: Math.max(0, frame - cueSiam),
    fps,
    config: { damping: 12, stiffness: 215, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={103.5}
      centerLat={11.8}
      scale={scale}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        ...(frame >= cueNeighbors
          ? [
              { ids: COUNTRY_IDS.BRITISH_BURMA_INDIA, fill: "#DC2626", merge: true, opacity: 0.76 },
              { ids: COUNTRY_IDS.BRITISH_MALAYA, fill: "#DC2626", merge: true, opacity: 0.76 },
              { ids: COUNTRY_IDS.FRENCH_INDOCHINA, fill: "#2563EB", merge: true, opacity: 0.78 },
              { ids: COUNTRY_IDS.INDONESIA, fill: "#EA580C", opacity: 0.72 },
              { ids: COUNTRY_IDS.PHILIPPINES, fill: "#7C3AED", opacity: 0.72 },
            ]
          : []),
        { ids: COUNTRY_IDS.THAILAND, fill: "#FACC15", glow: true, opacity: 0.96 },
      ]}
      territoryLabels={[
        { lon: 100.2, lat: 15.0, text: "สยาม", subtext: "(เอกราช!)", size: 34, color: "#FEF08A" },
        ...(frame >= cueNeighbors
          ? [
              { lon: 94.8, lat: 21.8, text: "พม่า (อังกฤษ)", size: 26 },
              { lon: 108.4, lat: 12.8, text: "อินโดจีน (ฝรั่งเศส)", size: 26 },
              { lon: 102.5, lat: 3.5, text: "มลายู (อังกฤษ)", size: 25 },
              { lon: 113.5, lat: -3.2, text: "หมู่เกาะอินเดียตะวันออก (ดัตช์)", size: 24 },
            ]
          : []),
      ]}
    >
      {() => (
        <AbsoluteFill>
          {frame >= cueSiam && (
            <div
              style={{
                position: "absolute",
                top: 155,
                left: 35,
                right: 35,
                textAlign: "center",
                transform: `scale(${siamPop})`,
              }}
            >
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 62,
                  color: "#FEF08A",
                  WebkitTextStroke: "14px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                รอดเป็นเอกราชอยู่ชาติเดียวในภูมิภาค!
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: HOOK — 1893 FRENCH GUNBOATS AT CHAO PHRAYA RIVER!
// ============================================================================
const Shot2PaknamGunboatHook: React.FC = () => {
  const frame = useCurrentFrame();

  const cueHow = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 420], [1.0, 1.06], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#140E0A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_chaophraya_paknam_1893.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.06) 45%, rgba(10,8,6,0.78) 100%)",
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
        พ.ศ. 2436 • เรือรบฝรั่งเศสบุกเจ้าพระยา!
      </div>

      <div style={{ position: "absolute", left: 45, top: 755 }}>
        <StudioSprite name="sm_french_gunboat" height={275} label="เรือปืนบุกถึงพระนคร!" />
      </div>

      {frame >= Math.max(0, cueHow - 6) && (
        <div style={{ position: "absolute", right: 45, top: 695 }}>
          <StudioSprite
            name="sm_siam_statesman"
            height={395}
            enterDelay={Math.max(0, cueHow - 6)}
            label="เดินหมากการทูตเหนือชั้น!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: REWIND 1885 — BRITISH & FRENCH IRON PINCER AROUND SIAM!
// ============================================================================
const Shot3RewindPincer1885: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBritain = relCue(2, 1);
  const cueFrance = relCue(2, 2);

  return (
    <GeoMapCanvas
      centerLon={100.8}
      centerLat={14.5}
      scale={1580}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#FACC15", glow: true, opacity: 0.94 },
        ...(frame >= cueBritain
          ? [
              { ids: COUNTRY_IDS.BRITISH_BURMA_INDIA, fill: "#DC2626", merge: true, opacity: 0.78 },
              { ids: COUNTRY_IDS.BRITISH_MALAYA, fill: "#DC2626", merge: true, opacity: 0.78 },
            ]
          : []),
        ...(frame >= cueFrance ? [{ ids: COUNTRY_IDS.FRENCH_INDOCHINA, fill: "#2563EB", merge: true, opacity: 0.80 }] : []),
      ]}
      territoryLabels={[
        { lon: 100.4, lat: 15.4, text: "สยาม", size: 38, color: "#FEF08A" },
        ...(frame >= cueBritain ? [{ lon: 94.8, lat: 21.2, text: "อังกฤษ", subtext: "(พม่า–มลายู)", size: 28, color: "#FFFBEB" }] : []),
        ...(frame >= cueFrance ? [{ lon: 107.8, lat: 12.6, text: "ฝรั่งเศส", subtext: "(อินโดจีน)", size: 28, color: "#FFFBEB" }] : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const siamXY = projection([100.6, 15.0]) || [640, 1080];
        const bXY = projection([95.5, 17.5]) || [380, 960];
        const fXY = projection([106.5, 15.0]) || [900, 1080];
        return (
          <g>
            {frame >= cueBritain && (
              <>
                <line x1={bXY[0]} y1={bXY[1]} x2={siamXY[0] - 75} y2={siamXY[1]} stroke="#181310" strokeWidth={13} strokeLinecap="round" />
                <line x1={bXY[0]} y1={bXY[1]} x2={siamXY[0] - 75} y2={siamXY[1]} stroke="#EF4444" strokeWidth={7} strokeDasharray="14 9" strokeLinecap="round" />
              </>
            )}
            {frame >= cueFrance && (
              <>
                <line x1={fXY[0]} y1={fXY[1]} x2={siamXY[0] + 75} y2={siamXY[1]} stroke="#181310" strokeWidth={13} strokeLinecap="round" />
                <line x1={fXY[0]} y1={fXY[1]} x2={siamXY[0] + 75} y2={siamXY[1]} stroke="#3B82F6" strokeWidth={7} strokeDasharray="14 9" strokeLinecap="round" />
              </>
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
              ค.ศ. 1885
            </div>
          </div>

          {frame >= cueBritain && (
            <div style={{ position: "absolute", left: 35, top: 725 }}>
              <StudioSprite name="sm_british_general" height={345} enterDelay={cueBritain} label="อังกฤษขนาบตะวันตก!" />
            </div>
          )}

          {frame >= cueFrance && (
            <div style={{ position: "absolute", right: 35, top: 725 }}>
              <StudioSprite name="sm_french_admiral" height={345} flipX enterDelay={cueFrance} label="ฝรั่งเศสขนาบตะวันออก!" />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: JULY 1893 (R.S. 112) — 48-HOUR ULTIMATUM & LEFT BANK OF MEKONG!
// ============================================================================
const Shot4Rs112Crisis1893: React.FC = () => {
  const frame = useCurrentFrame();

  const cue48h = relCue(3, 1);
  const cueMekong = relCue(3, 2);

  return (
    <GeoMapCanvas
      centerLon={102.2}
      centerLat={15.2}
      scale={2150}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#FACC15", glow: true, opacity: 0.92 },
        { ids: ["418"], fill: frame >= cueMekong ? "#2563EB" : "#F59E0B", glow: true, opacity: 0.88 },
        { ids: ["704", "116"], fill: "#1D4ED8", merge: true, opacity: 0.72 },
      ]}
      territoryLabels={[
        { lon: 100.5, lat: 13.8, text: "พระนคร (อ่าวสยาม)", size: 30, color: "#FEF08A" },
        ...(frame >= cueMekong ? [{ lon: 103.8, lat: 18.2, text: "ฝั่งซ้ายแม่น้ำโขง!", size: 32, color: "#FFFBEB" }] : []),
      ]}
    >
      {() => (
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
            วิกฤตการณ์ ร.ศ. 112 (ค.ศ. 1893)!
          </div>

          {frame >= cue48h && (
            <div style={{ position: "absolute", top: 265, left: 35, right: 35, display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  backgroundColor: "#B91C1C",
                  border: "5px solid #FEF08A",
                  borderRadius: 20,
                  padding: "10px 30px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 44,
                  color: "#FFFFFF",
                }}
              >
                ปิดอ่าวไทย • ยื่นคำขาดใน 48 ชั่วโมง!
              </div>
            </div>
          )}

          <div style={{ position: "absolute", left: 45, top: 755 }}>
            <StudioSprite name="sm_french_gunboat" height={275} label="เรือปืนฝรั่งเศสปิดปากน้ำ!" />
          </div>

          <div style={{ position: "absolute", right: 45, top: 715 }}>
            <StudioSprite name="sm_french_admiral" height={355} flipX label="เรียกค่าปรับ 3 ล้านฟรังก์!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: MOVE 1 — RED BAG TREASURY (`เงินถุงแดง`) & SURGICAL CONCESSION!
// ============================================================================
const Shot5Move1SurgicalConcession: React.FC = () => {
  const frame = useCurrentFrame();

  const cueRedBag = relCue(4, 2);

  return (
    <GeoMapCanvas
      centerLon={100.8}
      centerLat={14.5}
      scale={1950}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#FACC15", glow: true, opacity: 0.95 },
        { ids: COUNTRY_IDS.BRITISH_BURMA_INDIA, fill: "#DC2626", merge: true, opacity: 0.65 },
        { ids: COUNTRY_IDS.FRENCH_INDOCHINA, fill: "#2563EB", merge: true, opacity: 0.65 },
      ]}
      territoryLabels={[
        { lon: 100.6, lat: 15.2, text: "รักษาเอกราชแผ่นดินหลัก!", size: 34, color: "#FEF08A" },
      ]}
    >
      {() => (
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
              fontSize: 58,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            หมากที่ 1: เสียส่วนน้อย รักษาส่วนใหญ่!
          </div>

          <div style={{ position: "absolute", right: 45, top: 695 }}>
            <StudioSprite name="sm_siam_statesman" height={390} label="ไม่หลงกลเปิดศึกแตกหัก!" />
          </div>

          {frame >= Math.max(0, cueRedBag - 8) && (
            <div style={{ position: "absolute", left: 45, top: 750 }}>
              <StudioSprite
                name="sm_red_bag_gold"
                height={295}
                enterDelay={Math.max(0, cueRedBag - 8)}
                label="เงินถุงแดงกู้วิกฤตแผ่นดิน!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: MOVE 2 — RAPID MODERNIZATION (RAILWAYS, TELEGRAPH, ABOLISHING SLAVERY)!
// ============================================================================
const Shot6Move2Modernization: React.FC = () => {
  const frame = useCurrentFrame();

  const railProg = interpolate(frame, [20, 180], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={100.8}
      centerLat={14.2}
      scale={2150}
      pitchDeg={8}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.THAILAND, fill: "#22C55E", glow: true, opacity: 0.85 }]}
      renderCustomSvg={({ projection }) => {
        const bkk = projection([100.5, 13.75]) || [640, 1140];
        const targets: [number, number][] = [
          [98.98, 18.79], // Chiang Mai Northern Line
          [102.1, 14.97], // Korat Northeastern Line
          [100.47, 7.01], // Southern Line
        ];
        return (
          <g>
            {targets.map((tg, idx) => {
              const p = projection(tg) || bkk;
              const cx = bkk[0] + (p[0] - bkk[0]) * railProg;
              const cy = bkk[1] + (p[1] - bkk[1]) * railProg;
              return (
                <g key={idx}>
                  <line x1={bkk[0]} y1={bkk[1]} x2={cx} y2={cy} stroke="#090A0F" strokeWidth={9} strokeLinecap="round" />
                  <line
                    x1={bkk[0]}
                    y1={bkk[1]}
                    x2={cx}
                    y2={cy}
                    stroke="#FEF08A"
                    strokeWidth={5}
                    strokeDasharray="12 8"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
            <circle cx={bkk[0]} cy={bkk[1]} r={16} fill="#EF4444" stroke="#FEF08A" strokeWidth={4} />
          </g>
        );
      }}
    >
      {() => (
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
              fontSize: 58,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            หมากที่ 2: ปฏิรูปสยามสู่รัฐสมัยใหม่!
          </div>

          <div style={{ position: "absolute", left: 45, top: 755 }}>
            <StudioSprite name="sm_steam_train" height={285} label="สร้างทางรถไฟ–สายโทรเลข!" />
          </div>

          <div style={{ position: "absolute", right: 45, top: 695 }}>
            <StudioSprite name="sm_siam_statesman" height={385} label="เลิกทาส & ปฏิรูปศาลสากล!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: MOVE 3 — 1897 EUROPEAN TOUR & RUSSIAN TSAR NICHOLAS II ALLIANCE!
// ============================================================================
const Shot7Move3RussiaEurope1897: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cuePhoto = relCue(6, 2);
  const badgePop = spring({
    frame: Math.max(0, frame - cuePhoto),
    fps,
    config: { damping: 12, stiffness: 215, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#140E0A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_europe_palace_diplomacy_1897.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.06) 45%, rgba(10,8,6,0.78) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 150,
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
        หมากที่ 3: เสด็จประพาสยุโรป ค.ศ. 1897!
      </div>

      {frame >= cuePhoto && (
        <div
          style={{
            position: "absolute",
            top: 262,
            left: 35,
            right: 35,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${badgePop})`,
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
              fontSize: 42,
              color: "#FFFFFF",
              boxShadow: "0 14px 32px rgba(0,0,0,0.85)",
            }}
          >
            ทั่วยุโรปยอมรับ “สยาม” ในฐานะรัฐเอกราช!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 65, top: 695 }}>
        <StudioSprite name="sm_siam_statesman" height={405} flipX label="การทูตสยามบนเวทีโลก" />
      </div>

      <div style={{ position: "absolute", right: 65, top: 695 }}>
        <StudioSprite name="sm_tsar_russia" height={405} label="พระเจ้าซาร์นิโคลัสที่ 2 (รัสเซีย)" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: THE BUFFER STATE MASTERSTROKE (`รัฐกันชน` BETWEEN BRITAIN & FRANCE)!
// ============================================================================
const Shot8BufferState1896: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBuffer = relCue(7, 2);

  return (
    <GeoMapCanvas
      centerLon={100.8}
      centerLat={14.5}
      scale={1680}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.BRITISH_BURMA_INDIA, fill: "#DC2626", merge: true, opacity: 0.76 },
        { ids: COUNTRY_IDS.BRITISH_MALAYA, fill: "#DC2626", merge: true, opacity: 0.76 },
        { ids: COUNTRY_IDS.FRENCH_INDOCHINA, fill: "#2563EB", merge: true, opacity: 0.78 },
        { ids: COUNTRY_IDS.THAILAND, fill: "#FACC15", glow: true, opacity: 0.96 },
      ]}
      territoryLabels={[
        { lon: 100.7, lat: 15.2, text: "รัฐกันชน (Buffer State)", size: 34, color: "#FEF08A" },
      ]}
      renderCustomSvg={({ projection }) => {
        const w1 = projection([98.5, 20.5]) || [540, 820];
        const w2 = projection([98.8, 10.0]) || [550, 1340];
        const e1 = projection([103.0, 20.0]) || [760, 840];
        const e2 = projection([103.0, 11.5]) || [760, 1260];
        return (
          <g>
            {frame >= cueBuffer && (
              <>
                <line x1={w1[0]} y1={w1[1]} x2={w2[0]} y2={w2[1]} stroke="#FEF08A" strokeWidth={7} strokeDasharray="14 9" />
                <line x1={e1[0]} y1={e1[1]} x2={e2[0]} y2={e2[1]} stroke="#FEF08A" strokeWidth={7} strokeDasharray="14 9" />
              </>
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
            เปลี่ยนสยามเป็น “รัฐกันชน” คั่นสองมหาอำนาจ!
          </div>

          <div style={{ position: "absolute", left: 35, top: 725 }}>
            <StudioSprite name="sm_british_general" height={345} label="อังกฤษไม่อยากชนฝรั่งเศส" />
          </div>

          <div style={{ position: "absolute", right: 35, top: 725 }}>
            <StudioSprite name="sm_french_admiral" height={345} flipX label="ฝรั่งเศสไม่อยากชนอังกฤษ" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 9: 1907–1909 FINAL BORDER TREATIES — FULL JUDICIAL SOVEREIGNTY!
// ============================================================================
const Shot9BorderSwapSovereignty: React.FC = () => {
  const frame = useCurrentFrame();

  const cueCourts = relCue(8, 2);

  return (
    <GeoMapCanvas
      centerLon={101.0}
      centerLat={13.5}
      scale={1980}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: ["116"], fill: "#3B82F6", opacity: 0.70 },
        { ids: ["458"], fill: "#EF4444", opacity: 0.70 },
        { ids: COUNTRY_IDS.THAILAND, fill: "#22C55E", glow: true, opacity: 0.94 },
      ]}
      territoryLabels={[
        { lon: 100.8, lat: 15.2, text: "อธิปไตยและอำนาจศาลสมบูรณ์!", size: 34, color: "#FEF08A" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 155,
              left: 35,
              right: 35,
              textAlign: "center",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontWeight: 700,
              fontSize: 106,
              color: "#FEF08A",
              WebkitTextStroke: "8px #181310",
              paintOrder: "stroke fill",
            }}
          >
            ค.ศ. 1907–1909
          </div>

          <div style={{ position: "absolute", left: 45, top: 755 }}>
            <StudioSprite name="sm_treaty_scroll" height={285} label="ยกเลิกสิทธิสภาพนอกอาณาเขต!" />
          </div>

          {frame >= Math.max(0, cueCourts - 10) && (
            <div style={{ position: "absolute", right: 45, top: 695 }}>
              <StudioSprite
                name="sm_siam_statesman"
                height={385}
                enterDelay={Math.max(0, cueCourts - 10)}
                label="ปักปันเขตแดนไทยยุคใหม่!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: PAYOFF — UNBROKEN SOVEREIGNTY, LANGUAGE & IDENTITY TODAY!
// ============================================================================
const Shot10SovereigntyPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 380], [1850, 1450], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={101.0}
      centerLat={13.8}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.THAILAND, fill: "#FACC15", glow: true, opacity: 0.92 }]}
      territoryLabels={[{ lon: 100.8, lat: 15.2, text: "ราชอาณาจักรไทย", size: 40, color: "#FEF08A" }]}
    >
      {() => (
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
              fontSize: 58,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            บทเรียนการทูตระดับตำนานของโลก!
          </div>

          <div style={{ position: "absolute", left: 45, top: 755 }}>
            <StudioSprite name="sm_treaty_scroll" height={280} label="รักษาเอกราชสืบเนื่อง" />
          </div>

          <div style={{ position: "absolute", right: 45, top: 695 }}>
            <StudioSprite name="sm_siam_statesman" height={390} label="ภูมิปัญญาการทูตสยาม!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP12 SIAM COLONIAL SURVIVAL
// ============================================================================
export const Ep12SiamSurvivalShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070B14" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep12_siam_colonial_survival_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1ColonizedNeighborsParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2PaknamGunboatHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3RewindPincer1885 />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4Rs112Crisis1893 />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5Move1SurgicalConcession />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6Move2Modernization />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7Move3RussiaEurope1897 />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8BufferState1896 />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9BorderSwapSovereignty />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10SovereigntyPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP12 SIAM COLONIAL SURVIVAL
// ============================================================================
export const Ep12Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#070B14" }}>
      <FontStyles />
      <HighCtrSiamCoverContent />
    </AbsoluteFill>
  );
};
