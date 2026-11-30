import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { COUNTRY_IDS, GeoMapCanvas } from "./GeoMapCanvas";
import { StudioSprite } from "./StudioSprite";
import { FontStyles, ThaiSubtitleOverlay } from "./ThaiSubtitle";
import timelineData from "./ep17_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep17Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrThamLuangCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060D16", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={99.87}
        centerLat={19.6}
        scale={2750}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.THAILAND, fill: "#0284C7", opacity: 0.45, glow: true },
          { ids: COUNTRY_IDS.MYANMAR, fill: "#1E293B", opacity: 0.5 },
          { ids: COUNTRY_IDS.LAOS, fill: "#1E293B", opacity: 0.5 },
        ]}
        renderCustomSvg={({ projection }) => {
          const cave = projection([99.869, 20.382]) || [660, 860];
          return (
            <g>
              {[55, 120, 190].map((r, i) => (
                <circle
                  key={r}
                  cx={cave[0]}
                  cy={cave[1]}
                  r={r}
                  fill={i === 0 ? "rgba(56, 189, 248, 0.28)" : "none"}
                  stroke={i % 2 === 0 ? "#38BDF8" : "#FACC15"}
                  strokeWidth={5}
                  strokeDasharray={i >= 1 ? "16 10" : undefined}
                  opacity={0.92 - i * 0.2}
                />
              ))}
              <circle cx={cave[0]} cy={cave[1]} r={15} fill="#FEF08A" stroke="#0369A1" strokeWidth={5} />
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
            "linear-gradient(to bottom, rgba(4,9,18,0.95) 0%, rgba(8,18,32,0.52) 28%, rgba(0,0,0,0.08) 54%, rgba(8,24,36,0.58) 78%, rgba(4,9,18,0.96) 100%)",
        }}
      />

      {/* Top Curiosity Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 88, left: 24, right: 24, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #0369A1 0%, #0F766E 52%, #B45309 100%)",
              border: "4px solid #FEF08A",
              borderRadius: 999,
              padding: "8px 30px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 33,
              color: "#FEF08A",
              boxShadow: "0 8px 26px rgba(56,189,248,0.45)",
            }}
          >
            ภารกิจที่เป็นไปไม่ได้ • 18 วันถ้ำหลวง
          </div>
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 61,
            lineHeight: 1.16,
            color: "#FEF08A",
            WebkitTextStroke: "17px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 10px 32px rgba(234,179,8,0.6), 0 16px 36px rgba(0,0,0,0.95)",
            whiteSpace: "nowrap",
          }}
        >
          โอกาสรอด 0%... ติดลึก 4 กม.!
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 47,
            lineHeight: 1.24,
            color: "#FFFFFF",
            WebkitTextStroke: "14px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 12px 28px rgba(0,0,0,0.95)",
            marginTop: 10,
            whiteSpace: "nowrap",
          }}
        >
          ความลับพา 13 หมูป่า ดำลอดช่อง 38 ซม.!
        </div>
      </div>

      {/* Cyan Headlamp Aura Behind Cave Diver */}
      <div
        style={{
          position: "absolute",
          right: 18,
          top: 590,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(56,189,248,0.46) 0%, rgba(56,189,248,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Cute Full-Body Chibi Hero Trio */}
      <div
        style={{
          position: "absolute",
          top: 590,
          left: 24,
          right: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <StudioSprite name="tl_wild_boar_boy" height={390} staticPose label="ว่ายน้ำไม่เป็น!" />
        <StudioSprite name="tl_narrow_squeeze" height={305} staticPose label="ช่องแคบมืด 38 ซม.!" />
        <StudioSprite name="tl_british_diver" height={400} staticPose label="ดำกู้ภัยระดับโลก!" />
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
            background: "linear-gradient(135deg, #0369A1 0%, #0F172A 100%)",
            border: "6px solid #FEF08A",
            borderRadius: 24,
            padding: "16px 32px",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 42,
            color: "#FFFFFF",
            transform: "rotate(-2deg)",
            boxShadow: "0 18px 42px rgba(0,0,0,0.92)",
            whiteSpace: "nowrap",
          }}
        >
          เบื้องหลังแผนวางยาสลบใต้น้ำที่โลกต้องจารึก!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: IMPOSSIBLE ODDS PARADOX — 4KM DEEP UNDER DOINANGNON MOUNTAIN!
// ============================================================================
const Shot1ImpossibleOddsParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const cueDeep = relCue(0, 1);
  const cueMiracle = relCue(0, 2);

  if (frame < 8) {
    return <HighCtrThamLuangCoverContent />;
  }

  const scale = interpolate(frame, [8, 460], [2100, 3050], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={99.87}
      centerLat={19.85}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#0284C7", opacity: 0.44, glow: true },
        { ids: COUNTRY_IDS.MYANMAR, fill: "#334155", opacity: 0.48 },
      ]}
      territoryLabels={[
        {
          lon: 99.87,
          lat: 20.52,
          text: "ถ้ำหลวง-ขุนน้ำนางนอน (จ.เชียงราย)",
          subtext: frame >= cueMiracle ? "(ปาฏิหาริย์ 18 วัน รอดครบ 13 ชีวิต!)" : "(ติดลึกในภูเขา 4 กิโลเมตร!)",
          size: 31,
          color: "#FEF08A",
        },
      ]}
      renderCustomSvg={({ projection }) => {
        const cave = projection([99.869, 20.382]) || [660, 880];
        return (
          <g>
            <circle cx={cave[0]} cy={cave[1]} r={58} fill="rgba(239,68,68,0.28)" stroke="#FACC15" strokeWidth={5} />
            <circle cx={cave[0]} cy={cave[1]} r={14} fill="#FEF08A" stroke="#991B1B" strokeWidth={4} />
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
            {frame >= cueMiracle
              ? "ปาฏิหาริย์ 18 วัน • รอดชีวิตครบทุกคน!"
              : "ปี 2018 • ภารกิจที่โอกาสรอดแทบเป็นศูนย์!"}
          </div>

          {frame >= Math.max(8, cueDeep - 6) && (
            <div style={{ position: "absolute", left: 40, top: 695 }}>
              <StudioSprite
                name="tl_wild_boar_boy"
                height={385}
                enterDelay={Math.max(8, cueDeep - 6)}
                label="ติดลึก 4 กม. กลางน้ำป่า!"
              />
            </div>
          )}

          {frame >= Math.max(8, cueMiracle - 6) && (
            <div style={{ position: "absolute", right: 40, top: 690 }}>
              <StudioSprite
                name="tl_thai_navy_seal"
                height={390}
                enterDelay={Math.max(8, cueMiracle - 6)}
                label="รวมพลังกู้ชีพสำเร็จ!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: CAVE TRAP HOOK — BOYS CANNOT SWIM OR SCUBA DIVE!
// ============================================================================
const Shot2CaveTrapHook: React.FC = () => {
  const frame = useCurrentFrame();
  const cueHow = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 400], [1.0, 1.07], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B12", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_tham_luang_flooded_cave.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(6,10,20,0.82) 0%, rgba(0,0,0,0.14) 46%, rgba(6,10,18,0.88) 100%)",
        }}
      />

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
        โจทย์สุดหิน • ว่ายน้ำไม่เป็นแต่ต้องดำน้ำ 4 กม.!
      </div>

      <div style={{ position: "absolute", left: 40, top: 690 }}>
        <StudioSprite name="tl_wild_boar_boy" height={395} label="ไม่เคยดำน้ำมาก่อน!" />
      </div>

      {frame >= Math.max(0, cueHow - 8) && (
        <div style={{ position: "absolute", right: 40, top: 685 }}>
          <StudioSprite
            name="tl_british_diver"
            height={400}
            enterDelay={Math.max(0, cueHow - 8)}
            label="ฝ่าน้ำเชี่ยวมืดสนิทยังไง?!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: JUNE 23, 2018 — FLASH MONSOON FLOODS SEAL 4KM TO NOEN NOM SAO!
// ============================================================================
const Shot3June23MonsoonFlood: React.FC = () => {
  const frame = useCurrentFrame();
  const cueFlood = relCue(2, 1);
  const cueShelf = relCue(2, 2);

  const floodProgress = interpolate(frame, [Math.max(0, cueFlood - 10), Math.max(40, cueShelf + 30)], [0.1, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={99.88}
      centerLat={19.95}
      scale={3350}
      pitchDeg={10}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#D97706", opacity: 0.68, glow: true },
        { ids: COUNTRY_IDS.MYANMAR, fill: "#475569", opacity: 0.55 },
      ]}
      territoryLabels={[
        { lon: 99.87, lat: 20.48, text: "แม่สาย • ดอยนางนอน", size: 32, color: "#FEF08A" },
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
              fontSize: 51,
              whiteSpace: "nowrap",
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            23 มิ.ย. 2018 • น้ำป่าทะลักปิดตายปากถ้ำ!
          </div>

          {/* Crisp 4km Cave Cross-Section Diagram Card */}
          <div
            style={{
              position: "absolute",
              top: 300,
              left: 48,
              right: 48,
              height: 310,
              background: "rgba(15, 23, 42, 0.92)",
              border: "4px solid #38BDF8",
              borderRadius: 28,
              padding: "18px 26px",
              boxShadow: "0 18px 42px rgba(0,0,0,0.8)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 28,
                color: "#7DD3FC",
                marginBottom: 8,
              }}
            >
              แผนผังตัดขวางถ้ำหลวง (ระยะทางลึก 4 กิโลเมตร)
            </div>
            <svg width="920" height="210" viewBox="0 0 920 210">
              {/* Limestone Mountain Profile */}
              <path d="M 10 190 L 60 40 L 290 15 L 560 35 L 820 10 L 905 70 L 905 195 L 10 195 Z" fill="#334155" stroke="#94A3B8" strokeWidth="3" />
              {/* Winding Cave Tunnel */}
              <path
                d="M 35 150 Q 190 165 320 125 T 575 158 T 805 95"
                fill="none"
                stroke="#0F172A"
                strokeWidth="44"
                strokeLinecap="round"
              />
              {/* Rising Monsoon Floodwater */}
              <path
                d="M 35 150 Q 190 165 320 125 T 575 158 T 745 125"
                fill="none"
                stroke="#0EA5E9"
                strokeWidth={34 * floodProgress}
                strokeLinecap="round"
                opacity={0.88}
              />
              {/* Cave Entrance & Noen Nom Sao Markers */}
              <circle cx="45" cy="150" r="11" fill="#38BDF8" stroke="#FFF" strokeWidth="3" />
              <text x="28" y="112" fill="#E0F2FE" fontSize="24" fontWeight="700" fontFamily="IBM Plex Sans Thai">
                ปากถ้ำ
              </text>
              <circle cx="808" cy="92" r="14" fill="#FACC15" stroke="#991B1B" strokeWidth="4" />
              <text x="685" y="64" fill="#FEF08A" fontSize="26" fontWeight="700" fontFamily="IBM Plex Sans Thai">
                เนินนมสาว (4 กม.)
              </text>
            </svg>
          </div>

          {frame >= Math.max(0, cueShelf - 8) && (
            <div style={{ position: "absolute", right: 42, top: 705 }}>
              <StudioSprite
                name="tl_wild_boar_boy"
                height={385}
                enterDelay={Math.max(0, cueShelf - 8)}
                label="หนีน้ำขึ้นเนินนมสาว!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: GLOBAL RESCUE TEAMS FLY IN + BILLION-LITER PUMPING!
// ============================================================================
const Shot4WorldConvergesChiangrai: React.FC = () => {
  const frame = useCurrentFrame();
  const cuePumps = relCue(3, 1);

  return (
    <GeoMapCanvas
      centerLon={88.0}
      centerLat={20.0}
      scale={300}
      pitchDeg={6}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.85, glow: true },
        { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#38BDF8", opacity: 0.78, clipBbox: [-12, 49, 4, 61] },
        { ids: COUNTRY_IDS.AUSTRALIA, fill: "#38BDF8", opacity: 0.72 },
        { ids: COUNTRY_IDS.CHINA, fill: "#38BDF8", opacity: 0.65 },
        { ids: COUNTRY_IDS.JAPAN, fill: "#38BDF8", opacity: 0.78 },
      ]}
      territoryLabels={[
        { lon: 100.5, lat: 15.0, text: "เชียงราย", size: 30, color: "#FEF08A" },
        { lon: -2.0, lat: 54.0, text: "อังกฤษ", size: 28, color: "#E0F2FE" },
        { lon: 120.5, lat: -27.0, text: "ออสเตรเลีย", size: 28, color: "#E0F2FE" },
        { lon: 135.0, lat: 45.0, text: "ญี่ปุ่น", size: 28, color: "#E0F2FE" },
      ]}
      renderCustomSvg={({ projection }) => {
        const cr = projection([99.87, 20.38]) || [690, 960];
        const origins: [number, number][] = [
          [-0.1, 51.5],   // UK
          [138.6, -34.9], // Adelaide, Australia (Dr. Harris)
          [116.4, 39.9],  // China
          [139.7, 35.7],  // Japan
        ];
        return (
          <g>
            {origins.map((orig, idx) => {
              const p0 = projection(orig) || [0, 0];
              return (
                <path
                  key={idx}
                  d={`M ${p0[0]} ${p0[1]} Q ${(p0[0] + cr[0]) / 2} ${Math.min(p0[1], cr[1]) - 90} ${cr[0]} ${cr[1]}`}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={6.5}
                  strokeDasharray="14 9"
                />
              );
            })}
            <circle cx={cr[0]} cy={cr[1]} r={24} fill="rgba(250,204,21,0.35)" stroke="#FEF08A" strokeWidth={4.5} />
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
            ทีมดำน้ำมือหนึ่งทั่วโลก บินด่วนช่วยไทย!
          </div>

          <div style={{ position: "absolute", right: 38, top: 690 }}>
            <StudioSprite name="tl_thai_navy_seal" height={390} label="หน่วยซีลไทย & จิตอาสา!" />
          </div>

          {frame >= Math.max(0, cuePumps - 8) && (
            <div style={{ position: "absolute", left: 36, top: 735 }}>
              <StudioSprite
                name="tl_water_pump"
                height={310}
                enterDelay={Math.max(0, cuePumps - 8)}
                label="สูบน้ำออกกว่าพันล้านลิตร!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: NIGHT OF JULY 2 (DAY 10) — BRITISH DIVERS SURFACE & FIND ALL 13 ALIVE!
// ============================================================================
const Shot5Day10BritishDiversFind: React.FC = () => {
  const frame = useCurrentFrame();
  const cueFind = relCue(4, 1);
  const cueCheer = relCue(4, 2);
  const bgScale = interpolate(frame, [0, 480], [1.08, 1.0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#070E16", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_tham_luang_flooded_cave.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(6,12,20,0.80) 0%, rgba(250,204,21,0.10) 48%, rgba(6,12,20,0.88) 100%)",
        }}
      />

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
        คืนวันที่ 10 • ปาฏิหาริย์ที่เนินนมสาว!
      </div>

      {frame >= cueCheer && (
        <div style={{ position: "absolute", top: 248, left: 32, right: 32, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              background: "rgba(21, 128, 61, 0.94)",
              border: "3.5px solid #FEF08A",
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
            พบทั้ง 13 ชีวิตปลอดภัยครบทุกคน!
          </div>
        </div>
      )}

      {frame >= Math.max(0, cueFind - 12) && (
        <div style={{ position: "absolute", left: 38, top: 685 }}>
          <StudioSprite
            name="tl_british_diver"
            height={400}
            enterDelay={Math.max(0, cueFind - 12)}
            label="จอห์น & ริก นักดำน้ำอังกฤษ"
          />
        </div>
      )}

      {frame >= Math.max(0, cueCheer - 8) && (
        <div style={{ position: "absolute", right: 38, top: 695 }}>
          <StudioSprite
            name="tl_wild_boar_boy"
            height={390}
            enterDelay={Math.max(0, cueCheer - 8)}
            label="ทั้ง 13 ชีวิตยังมีลมหายใจ!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 6: OXYGEN DROPS TO 15% & PETTY OFFICER SAMAN KUNAN'S SACRIFICE!
// ============================================================================
const Shot6OxygenDropSamanSacrifice: React.FC = () => {
  const frame = useCurrentFrame();
  const cueSaman = relCue(5, 1);

  return (
    <GeoMapCanvas
      centerLon={99.87}
      centerLat={20.05}
      scale={3250}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#991B1B", opacity: 0.45, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 99.87,
          lat: 22.8,
          text: "ออกซิเจนในถ้ำลดเหลือ 15%!",
          subtext: "(พายุลูกใหม่กำลังจ่อถล่มซ้ำ!)",
          size: 32,
          color: "#FCA5A5",
        },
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
              fontSize: 51,
              whiteSpace: "nowrap",
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            ออกซิเจนลดฮวบ • ความเสียสละของ “จ่าแซม”
          </div>

          <div style={{ position: "absolute", left: 42, top: 705 }}>
            <StudioSprite name="tl_oxygen_tank" height={355} label="วางถังอากาศใต้น้ำตลอดทาง" />
          </div>

          {frame >= Math.max(0, cueSaman - 8) && (
            <div style={{ position: "absolute", right: 40, top: 685 }}>
              <StudioSprite
                name="tl_thai_navy_seal"
                height={395}
                enterDelay={Math.max(0, cueSaman - 8)}
                label="จ่าเอกสมาน กุนัน (วีรบุรุษ)"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: THE 38CM NARROW SQUEEZE DILEMMA!
// ============================================================================
const Shot738cmSqueezeDilemma: React.FC = () => {
  const frame = useCurrentFrame();
  const cueThreeHours = relCue(6, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: "#040810", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_tham_luang_flooded_cave.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.68) contrast(1.12)" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(4,8,18,0.86) 0%, rgba(127,29,29,0.18) 50%, rgba(4,8,18,0.90) 100%)",
        }}
      />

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
        จุดเสี่ยงตาย • ช่องแคบใต้น้ำกว้างแค่ 38 ซม.!
      </div>

      <div style={{ position: "absolute", left: 36, top: 685 }}>
        <StudioSprite name="tl_narrow_squeeze" height={385} label="ช่องหินแคบมืดสนิท 38 ซม.!" />
      </div>

      {frame >= Math.max(0, cueThreeHours - 8) && (
        <div style={{ position: "absolute", right: 38, top: 685 }}>
          <StudioSprite
            name="tl_british_diver"
            height={395}
            enterDelay={Math.max(0, cueThreeHours - 8)}
            label="ถอดถังดันลอดนาน 3 ชม.!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: DR. RICHARD HARRIS & UNDERWATER ANESTHESIA + STRETCHER POD!
// ============================================================================
const Shot8AnesthesiaSecretPlan: React.FC = () => {
  const frame = useCurrentFrame();
  const cueStretcher = relCue(7, 1);

  return (
    <GeoMapCanvas
      centerLon={99.88}
      centerLat={20.0}
      scale={3200}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#0284C7", opacity: 0.65, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 99.88,
          lat: 22.85,
          text: "แผนเดิมพันประวัติศาสตร์ (วางยาสลบใต้น้ำ!)",
          subtext: "(ประคองส่งต่อกันเป็นทอดๆ ตลอด 4 กม.)",
          size: 31,
          color: "#FEF08A",
        },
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
              fontSize: 51,
              whiteSpace: "nowrap",
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            วางยาสลบ + หน้ากากเต็มหน้า มัดลงเปลพิเศษ!
          </div>

          <div style={{ position: "absolute", left: 40, top: 690 }}>
            <StudioSprite name="tl_doctor_diver" height={395} label="หมอริชาร์ด แฮร์ริส" />
          </div>

          {frame >= Math.max(0, cueStretcher - 8) && (
            <div style={{ position: "absolute", right: 34, top: 745 }}>
              <StudioSprite
                name="tl_rescue_stretcher"
                height={300}
                enterDelay={Math.max(0, cueStretcher - 8)}
                label="ประคองลอดใต้น้ำ 4 กม.!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 9: JULY 8–10 — ALL 13 SAVED JUST HOURS BEFORE PUMPS FAIL!
// ============================================================================
const Shot918DaysAll13Saved: React.FC = () => {
  const frame = useCurrentFrame();
  const cuePumpFail = relCue(8, 1);

  return (
    <GeoMapCanvas
      centerLon={99.95}
      centerLat={19.65}
      scale={2650}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#10B981", opacity: 0.54, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 99.95,
          lat: 22.4,
          text: "8–10 ก.ค. 2018 • ครบทั้ง 13 ชีวิต!",
          subtext: frame >= cuePumpFail ? "(ออกทันก่อนปั๊มพังน้ำท่วมฉิวเฉียด!)" : "(ภารกิจสำเร็จ 100%!)",
          size: 32,
          color: "#FEF08A",
        },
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
              fontSize: 51,
              whiteSpace: "nowrap",
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            รอดครบ 13 ชีวิต ก่อนเครื่องสูบน้ำพังฉิวเฉียด!
          </div>

          <div style={{ position: "absolute", left: 40, top: 690 }}>
            <StudioSprite name="tl_wild_boar_boy" height={390} label="หมูป่าปลอดภัยครบ 13 คน!" />
          </div>

          {frame >= Math.max(0, cuePumpFail - 8) && (
            <div style={{ position: "absolute", right: 36, top: 735 }}>
              <StudioSprite
                name="tl_water_pump"
                height={310}
                enterDelay={Math.max(0, cuePumpFail - 8)}
                label="ปั๊มพังหลังคนสุดท้ายออก!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: HUMANITY UNITED PAYOFF!
// ============================================================================
const Shot10HumanityUnitedPayoff: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 420], [1850, 2150], { extrapolateRight: "clamp" });

  return (
    <GeoMapCanvas
      centerLon={100.7}
      centerLat={14.8}
      scale={scale}
      pitchDeg={6}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.82, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.5,
          lat: 17.6,
          text: "ตำนาน 18 วันถ้ำหลวง (มิถุนายน–กรกฎาคม 2018)",
          size: 32,
          color: "#FEF08A",
        },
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
              fontSize: 51,
              whiteSpace: "nowrap",
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            เมื่อคนทั้งโลกรวมใจเป็นหนึ่งเดียว!
          </div>

          <div
            style={{
              position: "absolute",
              top: 685,
              left: 24,
              right: 24,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <StudioSprite name="tl_thai_navy_seal" height={385} label="ผู้เสียสละ" />
            <StudioSprite name="tl_wild_boar_boy" height={375} label="13 หมูป่า" />
            <StudioSprite name="tl_doctor_diver" height={380} label="ทีมกู้ภัยโลก" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

const SCENE_COMPONENTS: React.FC[] = [
  Shot1ImpossibleOddsParadox,
  Shot2CaveTrapHook,
  Shot3June23MonsoonFlood,
  Shot4WorldConvergesChiangrai,
  Shot5Day10BritishDiversFind,
  Shot6OxygenDropSamanSacrifice,
  Shot738cmSqueezeDilemma,
  Shot8AnesthesiaSecretPlan,
  Shot918DaysAll13Saved,
  Shot10HumanityUnitedPayoff,
];

export const Ep17ThamLuangShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060D16" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep17_tham_luang_18days_master.wav")} />

      {timelineData.scenes.map((sc, idx) => {
        const Comp = SCENE_COMPONENTS[idx] || Shot1ImpossibleOddsParadox;
        return (
          <Sequence key={sc.id} from={sc.startFrame} durationInFrames={sc.durationInFrames}>
            <Comp />
          </Sequence>
        );
      })}

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

export const Ep17Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontStyles />
      <HighCtrThamLuangCoverContent />
    </AbsoluteFill>
  );
};
