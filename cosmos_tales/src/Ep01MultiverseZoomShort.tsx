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
import { CosmicMetricCard, CosmicSceneHeader, CosmosSceneBackdrop, ParallaxStarfield } from "./CosmosEngine";
import { FontStyles, ThaiSubtitleOverlay } from "./ThaiSubtitle";
import timelineData from "./ep01_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHARED HIGH-CTR COSMOS POSTER COVER (Used for Ep01Thumbnail AND Frames 0..7!)
// ============================================================================
export const HighCtrCosmosCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#03050C", overflow: "hidden" }}>
      <Img
        src={staticFile("images/plate_cover_multiverse.jpg")}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />

      {/* Edge-to-Edge Cinema Vignette (Dark top/bottom, radiant center!) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(3,5,14,0.94) 0%, rgba(7,12,28,0.48) 26%, rgba(0,0,0,0.02) 50%, rgba(6,10,26,0.48) 76%, rgba(3,5,14,0.96) 100%)",
        }}
      />

      {/* Top 3-Layer High-CTR Headline */}
      <div style={{ position: "absolute", top: 82, left: 22, right: 22, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #581C87 0%, #1D4ED8 52%, #0E7490 100%)",
              border: "4px solid #FEF08A",
              borderRadius: 999,
              padding: "8px 30px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 33,
              color: "#FEF08A",
              boxShadow: "0 8px 28px rgba(168,85,247,0.55)",
              whiteSpace: "nowrap",
            }}
          >
            จักรวาลวิทยา • ความลับระดับมัลติเวิร์ส
          </div>
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 51,
            lineHeight: 1.18,
            color: "#FEF08A",
            WebkitTextStroke: "16px #05070E",
            paintOrder: "stroke fill",
            textShadow: "0 10px 34px rgba(168,85,247,0.68), 0 16px 36px rgba(0,0,0,0.95)",
            whiteSpace: "nowrap",
          }}
        >
          อายุ 1.38 หมื่นล้านปี... กว้าง 9.3 หมื่นล้าน?!
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 52,
            lineHeight: 1.24,
            color: "#FFFFFF",
            WebkitTextStroke: "14px #05070E",
            paintOrder: "stroke fill",
            textShadow: "0 12px 28px rgba(0,0,0,0.95)",
            marginTop: 10,
            whiteSpace: "nowrap",
          }}
        >
          ซูมจากโลกสู่ “มัลติเวิร์ส 4 ระดับ”!
        </div>
      </div>

      {/* Mid-Band Scale Contrast Chips (cleanly framing left & right of central sphere) */}
      <div
        style={{
          position: "absolute",
          top: 565,
          left: 28,
          background: "rgba(9, 13, 28, 0.86)",
          border: "3px solid #F59E0B",
          borderRadius: 18,
          padding: "8px 18px",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 28,
          color: "#FEF08A",
          boxShadow: "0 8px 24px rgba(0,0,0,0.85)",
          whiteSpace: "nowrap",
        }}
      >
        หลุมดำ 100× สุริยะ
      </div>

      <div
        style={{
          position: "absolute",
          top: 565,
          right: 28,
          background: "rgba(9, 13, 28, 0.86)",
          border: "3px solid #38BDF8",
          borderRadius: 18,
          padding: "8px 18px",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 28,
          color: "#BAE6FD",
          boxShadow: "0 8px 24px rgba(0,0,0,0.85)",
          whiteSpace: "nowrap",
        }}
      >
        กาแล็กซี 2 ล้านล้าน+
      </div>

      <div
        style={{
          position: "absolute",
          top: 446,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "rgba(6, 12, 28, 0.88)",
            border: "3px solid #38BDF8",
            borderRadius: 999,
            padding: "6px 26px",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 29,
            color: "#FFFFFF",
            boxShadow: "0 8px 24px rgba(0,0,0,0.88)",
            whiteSpace: "nowrap",
          }}
        >
          โลกของเรา → ขอบฟ้าแสง → LEVEL 1–4
        </div>
      </div>

      {/* Bottom High-Contrast Tilted Banner (Cleanly BELOW Glowing Earth!) */}
      <div
        style={{
          position: "absolute",
          top: 1368,
          left: 24,
          right: 24,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #6D28D9 0%, #0F172A 100%)",
            border: "6px solid #FEF08A",
            borderRadius: 24,
            padding: "16px 32px",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 44,
            color: "#FFFFFF",
            transform: "rotate(-2deg)",
            boxShadow: "0 18px 44px rgba(0,0,0,0.95), 0 0 30px rgba(168,85,247,0.45)",
            whiteSpace: "nowrap",
          }}
        >
          อาจมี “ตัวคุณอีกคน” อยู่เลยขอบฟ้าแสง!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: PARADOX (13.8B YEARS OLD vs 93B LIGHT-YEARS WIDE!)
// ============================================================================
const Shot1Paradox93Bly: React.FC = () => {
  const frame = useCurrentFrame();
  const cueBubble = relCue(0, 1);

  if (frame < 8) {
    return <HighCtrCosmosCoverContent />;
  }

  const ringProgress = ((frame - 8) % 75) / 75;

  return (
    <AbsoluteFill>
      <CosmosSceneBackdrop
        src="images/plate_01_observable_sphere.jpg"
        zoomFrom={1.0}
        zoomTo={1.16}
        durationFrames={timelineData.scenes[0].durationInFrames}
      />

      {/* Animated Expanding Light Horizon Rings */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 25 }}
      >
        {[0, 0.33, 0.66].map((offset, i) => {
          const p = (ringProgress + offset) % 1;
          return (
            <circle
              key={i}
              cx={540}
              cy={960}
              r={260 + p * 270}
              fill="none"
              stroke={i === 0 ? "#FEF08A" : "#38BDF8"}
              strokeWidth={4 * (1 - p * 0.6)}
              strokeDasharray="16 14"
              opacity={0.75 * (1 - p)}
            />
          );
        })}
      </svg>

      <CosmicSceneHeader
        scaleLabel="93,000 ล้านปีแสง (ขอบฟ้าจักรวาล)"
        scaleMeterPct={66}
        headline="ปริศนาขนาดจักรวาลที่ขัดสามัญสำนึก!"
        subBadge="อายุ 13,800 ล้านปี ≠ กว้าง 27,600 ล้านปีแสง"
        accentColor="#FACC15"
      />

      <CosmicMetricCard
        top={430}
        left={48}
        title="อายุจริงของจักรวาล"
        value="13,800 ล้านปี"
        accent="#38BDF8"
        delayFrames={12}
        align="left"
      />

      <CosmicMetricCard
        top={1035}
        right={48}
        title={frame >= cueBubble ? "หรือนี่คือแค่ 1 ฟองสบู่?" : "เส้นผ่านศูนย์กลางที่สังเกตได้"}
        value={frame >= cueBubble ? "มัลติเวิร์ส ∞" : "93,000 ล้านปีแสง!"}
        subtitle={frame >= cueBubble ? "สมมติฐานฟิสิกส์ทฤษฎี" : "กว้างกว่าอายุจักรวาลเกือบ 7 เท่า"}
        accent={frame >= cueBubble ? "#C084FC" : "#FACC15"}
        delayFrames={24}
        align="right"
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 2: ZOOM-OUT HOOK + MAX TEGMARK 4 LEVELS PREVIEW
// ============================================================================
const Shot2CosmicZoomHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cueLevels = relCue(1, 1);

  const levels = [
    { lv: "LEVEL 1", title: "เลยขอบฟ้าแสง", color: "#38BDF8" },
    { lv: "LEVEL 2", title: "ฟองจักรวาลนิรันดร์", color: "#F59E0B" },
    { lv: "LEVEL 3", title: "โลกคู่ขนานควอนตัม", color: "#EC4899" },
    { lv: "LEVEL 4", title: "จักรวาลคณิตศาสตร์", color: "#A855F7" },
  ];

  return (
    <AbsoluteFill>
      <CosmosSceneBackdrop
        src="images/plate_02_cosmic_ladder.jpg"
        zoomFrom={1.04}
        zoomTo={1.18}
        panYFrom={30}
        panYTo={-35}
        durationFrames={timelineData.scenes[1].durationInFrames}
      />

      <CosmicSceneHeader
        scaleLabel="โลก → ดาวเคราะห์ → กาแล็กซี → มัลติเวิร์ส"
        scaleMeterPct={interpolate(frame, [0, timelineData.scenes[1].durationInFrames], [10, 95], {
          extrapolateRight: "clamp",
        })}
        headline="ซูมออกข้ามสเกลสู่ “มัลติเวิร์ส 4 ระดับ”"
        subBadge="การจัดลำดับของนักฟิสิกส์ Max Tegmark"
        accentColor="#C084FC"
      />

      {/* 4-Level Multiverse Ladder Cards appearing cleanly on Cue 2 */}
      {frame >= cueLevels ? (
        <div
          style={{
            position: "absolute",
            top: 420,
            left: 54,
            right: 54,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
            zIndex: 50,
          }}
        >
          {levels.map((item, idx) => {
            const local = frame - cueLevels - idx * 8;
            const pop = spring({
              frame: Math.max(0, local),
              fps,
              config: { damping: 14, stiffness: 220, mass: 0.6 },
            });
            return (
              <div
                key={item.lv}
                style={{
                  transform: `scale(${local < 0 ? 0.7 : 0.85 + 0.15 * pop})`,
                  opacity: local < 0 ? 0 : interpolate(pop, [0, 1], [0, 1]),
                  background: "rgba(7, 11, 26, 0.88)",
                  border: `3px solid ${item.color}`,
                  borderRadius: 20,
                  padding: "14px 18px",
                  boxShadow: `0 10px 26px rgba(0,0,0,0.82), 0 0 18px ${item.color}35`,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 26,
                    color: item.color,
                  }}
                >
                  {item.lv}
                </div>
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 31,
                    color: "#FFFFFF",
                    marginTop: 4,
                  }}
                >
                  {item.title}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: SOLAR SYSTEM (99.86%) -> 6,400+ EXOPLANETS -> HD 189733 b GLASS RAIN
// ============================================================================
const Shot3PlanetsExoplanets: React.FC = () => {
  const frame = useCurrentFrame();
  const cueExo = relCue(2, 1);
  const cueGlass = relCue(2, 2);

  return (
    <AbsoluteFill>
      <CosmosSceneBackdrop
        src="images/plate_03_exoplanet_glass_rain.jpg"
        zoomFrom={1.03}
        zoomTo={1.17}
        panXFrom={-16}
        panXTo={18}
        durationFrames={timelineData.scenes[2].durationInFrames}
      />

      <CosmicSceneHeader
        scaleLabel={frame >= cueExo ? "64.5 ปีแสง (ดาวเคราะห์นอกระบบ)" : "150 ล้าน กม. (ระบบสุริยะ)"}
        scaleMeterPct={frame >= cueExo ? 24 : 12}
        headline={frame >= cueGlass ? "HD 189733 b: โลกสีฟ้าฝนเศษแก้ว!" : "จากระบบสุริยะ สู่โลกนอกระบบ 6,400+ ดวง"}
        subBadge={frame >= cueGlass ? "ลมพัด 8,700 กม./ชม. (7 เท่าความเร็วเสียง!)" : "ดวงอาทิตย์ครองมวล 99.86% ของทั้งระบบ"}
        accentColor="#38BDF8"
      />

      {frame < cueExo ? (
        <CosmicMetricCard
          top={450}
          left={50}
          right={50}
          title="สัดส่วนมวลในระบบสุริยะ"
          value="ดวงอาทิตย์ 99.86%"
          subtitle="ดาวเคราะห์ทั้ง 8 ดวงรวมกันมีแค่ 0.14%"
          accent="#FACC15"
          delayFrames={8}
        />
      ) : null}

      {frame >= cueExo && frame < cueGlass ? (
        <CosmicMetricCard
          top={450}
          left={50}
          right={50}
          title="ข้อมูลสด NASA Exoplanet Archive (2026)"
          value="ยืนยันแล้ว 6,473 ดวง!"
          subtitle="ในทางช้างเผือกอาจมีดาวเคราะห์นับแสนล้านดวง"
          accent="#22D3EE"
          delayFrames={cueExo}
        />
      ) : null}

      {frame >= cueGlass ? (
        <CosmicMetricCard
          top={1000}
          left={48}
          right={48}
          title="ดาวเคราะห์นอกระบบ HD 189733 b"
          value="ฝนเศษแก้วหลอมเหลว!"
          subtitle="อุณหภูมิ ~936°C • ห่างจากโลก 64.5 ปีแสง"
          accent="#FB923C"
          delayFrames={cueGlass}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 4: MILKY WAY -> PHOENIX A* BLACK HOLE -> ANDROMEDA 50/50 (NASA HUBBLE!)
// ============================================================================
const Shot4BlackHoleAndromeda: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cuePhoenix = relCue(3, 1);
  const cueAndromeda = relCue(3, 2);

  const androPop = spring({
    frame: Math.max(0, frame - cueAndromeda),
    fps,
    config: { damping: 15, stiffness: 180, mass: 0.7 },
  });

  return (
    <AbsoluteFill>
      <CosmosSceneBackdrop
        src="images/plate_04_phoenix_blackhole.jpg"
        zoomFrom={1.02}
        zoomTo={1.19}
        durationFrames={timelineData.scenes[3].durationInFrames}
        credit={frame >= cueAndromeda ? "Inset: NASA/ESA Hubble M31" : undefined}
      />

      <CosmicSceneHeader
        scaleLabel={frame >= cueAndromeda ? "2.5 ล้านปีแสง (แอนโดรเมดา)" : "100,000 ปีแสง (ทางช้างเผือก & หลุมดำ)"}
        scaleMeterPct={frame >= cueAndromeda ? 42 : 34}
        headline={frame >= cueAndromeda ? "อัปเดต 2025: แอนโดรเมดาอาจไม่ชนเรา!" : "ฟีนิกซ์ เอ สตาร์: หลุมดำใหญ่กว่าสุริยะ 100×"}
        subBadge={
          frame >= cueAndromeda
            ? "Nature Astronomy (2025) • โอกาสชนเหลือ 50/50"
            : "มวลประเมิน ~100,000 ล้านเท่าดวงอาทิตย์!"
        }
        accentColor="#F59E0B"
      />

      {frame >= cuePhoenix && frame < cueAndromeda ? (
        <CosmicMetricCard
          top={1030}
          left={48}
          right={48}
          title="หลุมดำมวลมหึมายิ่งยวด Phoenix A*"
          value="100× ระบบสุริยะ"
          subtitle="แสงต้องวิ่งข้ามขอบฟ้าเหตุการณ์นานถึง 23 วันเต็ม!"
          accent="#F59E0B"
          delayFrames={cuePhoenix}
        />
      ) : null}

      {/* Real NASA Hubble Panoramic Andromeda Cutaway Card on Cue 3! */}
      {frame >= cueAndromeda ? (
        <div
          style={{
            position: "absolute",
            top: 430,
            left: 56,
            right: 56,
            zIndex: 52,
            transform: `scale(${0.86 + 0.14 * androPop})`,
            opacity: interpolate(androPop, [0, 1], [0, 1]),
            background: "rgba(6, 10, 24, 0.92)",
            border: "4px solid #38BDF8",
            borderRadius: 28,
            overflow: "hidden",
            boxShadow: "0 20px 50px rgba(0,0,0,0.92), 0 0 32px rgba(56,189,248,0.4)",
          }}
        >
          <Img
            src={staticFile("nasa/02_GSFC_20171208_Archive_e000839.jpg")}
            style={{ width: "100%", height: 360, objectFit: "cover" }}
          />
          <div style={{ padding: "18px 24px", textAlign: "center" }}>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 34,
                color: "#FEF08A",
              }}
            >
              กาแล็กซีแอนโดรเมดา (ภาพจริงกล้อง Hubble)
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 600,
                fontSize: 27,
                color: "#E2E8F0",
                marginTop: 6,
              }}
            >
              แรงดึงเมฆแมเจลแลนใหญ่ ทำโอกาสชนใน 1 หมื่นล้านปีเหลือ 50/50!
            </div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 5: LANIAKEA -> QUIPU SUPERSTRUCTURE (2025) -> BOOTES VOID -> COSMIC WEB
// ============================================================================
const Shot5CosmicWebQuipu: React.FC = () => {
  const frame = useCurrentFrame();
  const cueBrain = relCue(4, 1);

  return (
    <AbsoluteFill>
      <CosmosSceneBackdrop
        src="images/plate_05_cosmic_web_void.jpg"
        zoomFrom={1.0}
        zoomTo={1.16}
        durationFrames={timelineData.scenes[4].durationInFrames}
      />

      {/* Glowing Scientific Telemetry Annotation over Bootes Void cavity & Quipu Filament */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 28 }}
      >
        <circle
          cx={705}
          cy={905}
          r={235}
          fill="none"
          stroke="#EC4899"
          strokeWidth={4}
          strokeDasharray="14 12"
          opacity={0.78}
        />
        <circle cx={265} cy={960} r={24} fill="#FEF08A" opacity={0.85} />
        <line x1={265} y1={960} x2={265} y2={620} stroke="#FEF08A" strokeWidth={3.5} strokeDasharray="8 8" opacity={0.8} />
      </svg>

      <CosmicSceneHeader
        scaleLabel="1,400 ล้านปีแสง (เส้นใยจักรวาล)"
        scaleMeterPct={56}
        headline="เส้นใยจักรวาล: โครงข่ายคล้ายสมองมนุษย์!"
        subBadge="Quipu (2025) • Boötes Void • 2 ล้านล้านกาแล็กซี"
        accentColor="#EC4899"
      />

      <CosmicMetricCard
        top={455}
        left={44}
        title="โครงสร้างยักษ์ กีปู (ค้นพบปี 2025)"
        value="1,400 ล้านปีแสง"
        subtitle="มวลเท่าทางช้างเผือก 200,000 แห่ง!"
        accent="#FEF08A"
        delayFrames={10}
        align="left"
      />

      <CosmicMetricCard
        top={1035}
        right={44}
        title={frame >= cueBrain ? "ภาพรวมสเกลพันล้านปีแสง" : "มหาสุญญากาศ Boötes Void"}
        value={frame >= cueBrain ? "The Cosmic Web" : "กว้าง 330 ล้านปีแสง"}
        subtitle={frame >= cueBrain ? "เส้นใยสสารมืดร้อยเรียงกาแล็กซีนับล้านล้านแห่ง" : "พื้นที่ว่างหลอน พบเพียง ~60 กาแล็กซี!"}
        accent="#EC4899"
        delayFrames={24}
        align="right"
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 6: OBSERVABLE HORIZON 93 BLY EXPLAINED (EXPANDING SPACETIME!)
// ============================================================================
const Shot6Horizon93Bly: React.FC = () => {
  const frame = useCurrentFrame();
  const cueBeyond = relCue(5, 1);

  const stretch = interpolate(frame, [0, 200], [180, 420], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      <CosmosSceneBackdrop
        src="images/plate_06_expanding_spacetime.jpg"
        zoomFrom={1.02}
        zoomTo={1.16}
        durationFrames={timelineData.scenes[5].durationInFrames}
      />

      {/* Animated Rubber-Band Expansion Indicator */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 30 }}
      >
        <line
          x1={540 - stretch}
          y1={980}
          x2={540 + stretch}
          y2={980}
          stroke="#22D3EE"
          strokeWidth={6}
          strokeDasharray="16 10"
        />
        <circle cx={540 - stretch} cy={980} r={16} fill="#FEF08A" />
        <circle cx={540 + stretch} cy={980} r={16} fill="#EF4444" />
      </svg>

      <CosmicSceneHeader
        scaleLabel="93,000 ล้านปีแสง (ขอบฟ้าแสง)"
        scaleMeterPct={68}
        headline="ทำไมจักรวาลกว้างกว่าอายุของมันเอง?"
        subBadge="อวกาศยืดขยายตลอด 13,800 ล้านปีที่แสงเดินทาง!"
        accentColor="#22D3EE"
      />

      <CosmicMetricCard
        top={455}
        left={52}
        right={52}
        title={frame >= cueBeyond ? "คำถามที่นักจักรวาลวิทยาอยากรู้ที่สุด" : "กฎการยืดตัวของกาลอวกาศ"}
        value={frame >= cueBeyond ? "นอกขอบฟ้าแสงมีอะไร?" : "รัศมี 46.5 พันล้านปีแสง"}
        subtitle={
          frame >= cueBeyond
            ? "จักรวาลทั้งหมดอาจใหญ่กว่าที่เห็นอย่างน้อย 250 เท่า... หรือเป็นอนันต์!"
            : "แสงเดินทางมา 13.8 พันล้านปี แต่อวกาศดันเจ้าของแสงถอยห่างออกตลอดเวลา"
        }
        accent={frame >= cueBeyond ? "#C084FC" : "#22D3EE"}
        delayFrames={10}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 7: MULTIVERSE LEVEL 1 (INFINITE HORIZON & COSMIC TWIN)
// ============================================================================
const Shot7MultiverseLevel1: React.FC = () => {
  const frame = useCurrentFrame();
  const cueTwin = relCue(6, 1);

  return (
    <AbsoluteFill>
      <CosmosSceneBackdrop
        src="images/plate_07_level1_horizon_twin.jpg"
        zoomFrom={1.03}
        zoomTo={1.15}
        durationFrames={timelineData.scenes[6].durationInFrames}
      />

      {/* Glowing Center Horizon Divider */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 28 }}
      >
        <line
          x1={540}
          y1={460}
          x2={540}
          y2={1250}
          stroke="#38BDF8"
          strokeWidth={4}
          strokeDasharray="14 14"
          opacity={0.78}
        />
      </svg>

      <CosmicSceneHeader
        scaleLabel="เลยขอบฟ้าแสง → ∞ (Level 1)"
        scaleMeterPct={76}
        headline="มัลติเวิร์สระดับ 1: ตัวคุณอีกคนสุดขอบฟ้า!"
        subBadge="กฎฟิสิกส์เหมือนเดิมทุกประการ • แค่ไกลเกินแสงจะถึง"
        accentColor="#38BDF8"
        tierBadge="ทฤษฎีฟิสิกส์ (Tier 3)"
      />

      <CosmicMetricCard
        top={1035}
        left={44}
        title="ขอบฟ้าจักรวาลเรา"
        value="ตัวคุณที่นี่"
        accent="#38BDF8"
        delayFrames={10}
        align="left"
      />

      {frame >= cueTwin ? (
        <CosmicMetricCard
          top={1035}
          right={44}
          title="หากอวกาศเป็นอนันต์ (∞)"
          value="ตัวคุณอีกคน!"
          subtitle="อะตอมเรียงซ้ำตามความน่าจะเป็น"
          accent="#FEF08A"
          delayFrames={cueTwin}
          align="right"
        />
      ) : null}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: MULTIVERSE LEVEL 2 (ETERNAL INFLATION BUBBLE UNIVERSES)
// ============================================================================
const Shot8MultiverseLevel2: React.FC = () => {
  const frame = useCurrentFrame();
  const cueLaws = relCue(7, 1);

  return (
    <AbsoluteFill>
      <CosmosSceneBackdrop
        src="images/plate_08_level2_bubble_multiverse.jpg"
        zoomFrom={1.0}
        zoomTo={1.16}
        durationFrames={timelineData.scenes[7].durationInFrames}
      />

      <CosmicSceneHeader
        scaleLabel="ทะเลฟองจักรวาล (Level 2)"
        scaleMeterPct={84}
        headline="มัลติเวิร์สระดับ 2: ฟองจักรวาลนับไม่ถ้วน!"
        subBadge="ทฤษฎีการพองตัวนิรันดร์ (Eternal Inflation)"
        accentColor="#F59E0B"
        tierBadge="ทฤษฎีฟิสิกส์ (Tier 3)"
      />

      <CosmicMetricCard
        top={440}
        left={52}
        right={52}
        title={frame >= cueLaws ? "String Theory Landscape" : "บิ๊กแบงอาจไม่เคยหยุดลงเลย!"}
        value={frame >= cueLaws ? "กฎฟิสิกส์ต่างกันสิ้นเชิง!" : "ฟองสบู่ในหม้อน้ำเดือด"}
        subtitle={
          frame >= cueLaws
            ? "ค่าแรงโน้มถ่วง มวลอิเล็กตรอน และพลังงานมืดเปลี่ยนไปทุกฟอง (10⁵⁰⁰ แบบ)"
            : "แต่ละฟองที่หยุดพองตัว จะระเบิดเป็นบิ๊กแบงสร้างจักรวาลใหม่ตลอดกาล"
        }
        accent={frame >= cueLaws ? "#EC4899" : "#F59E0B"}
        delayFrames={10}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: LEVEL 3 (MANY-WORLDS QUANTUM) & LEVEL 4 (LIVE 4D TESSERACT!)
// ============================================================================
const Rotating4DTesseract: React.FC<{ cx: number; cy: number; size: number; frame: number }> = ({
  cx,
  cy,
  size,
  frame,
}) => {
  // 16 vertices of a true 4D hypercube (-1/+1 in x, y, z, w)
  const verts4D: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 16; i++) {
    verts4D.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1,
    ]);
  }
  // 32 edges connecting vertices that differ in exactly 1 bit
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < 16; i++) {
    for (let bit = 0; bit < 4; bit++) {
      const j = i ^ (1 << bit);
      if (j > i) edges.push([i, j]);
    }
  }

  const a = frame * 0.024 + 0.55;
  const b = frame * 0.017 + 0.42;
  const c = frame * 0.013 + 0.35;
  const d = frame * 0.012 + 0.48;

  const projected = verts4D.map(([x0, y0, z0, w0]) => {
    // Rotate in XW plane
    const x1 = x0 * Math.cos(a) - w0 * Math.sin(a);
    const w1 = x0 * Math.sin(a) + w0 * Math.cos(a);
    // Rotate in YZ plane
    const y1 = y0 * Math.cos(b) - z0 * Math.sin(b);
    const z1 = y0 * Math.sin(b) + z0 * Math.cos(b);
    // Rotate in ZW plane
    const z2 = z1 * Math.cos(c) - w1 * Math.sin(c);
    const w2 = z1 * Math.sin(c) + w1 * Math.cos(c);
    // Rotate in XY plane for unmistakable hypercube-inside-hypercube silhouette
    const x2 = x1 * Math.cos(d) - y1 * Math.sin(d);
    const y2 = x1 * Math.sin(d) + y1 * Math.cos(d);

    // 4D -> 3D perspective
    const d4 = 2.75 / (3.35 - w2);
    const px3 = x2 * d4;
    const py3 = y2 * d4;
    const pz3 = z2 * d4;

    // 3D -> 2D perspective
    const d3 = 2.55 / (3.85 - pz3);
    return {
      x: cx + px3 * d3 * size,
      y: cy + py3 * d3 * size,
      depth: w2,
    };
  });

  return (
    <g>
      <circle cx={cx} cy={cy} r={size * 1.12} fill="url(#tesseractGlow)" opacity={0.55} />
      {edges.map(([i, j], idx) => {
        const p1 = projected[i];
        const p2 = projected[j];
        const avgW = (p1.depth + p2.depth) * 0.5;
        const strokeCol = avgW > 0.25 ? "#FEF08A" : avgW > -0.25 ? "#38BDF8" : "#C084FC";
        return (
          <line
            key={idx}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke={strokeCol}
            strokeWidth={avgW > 0 ? 4.2 : 2.6}
            opacity={0.45 + (avgW + 1.4) * 0.22}
          />
        );
      })}
      {projected.map((p, idx) => (
        <circle
          key={idx}
          cx={p.x}
          cy={p.y}
          r={p.depth > 0 ? 7 : 4.5}
          fill={p.depth > 0 ? "#FEF08A" : "#E879F9"}
          opacity={0.9}
        />
      ))}
    </g>
  );
};

const Shot9MultiverseLevel3And4: React.FC = () => {
  const frame = useCurrentFrame();
  const cueBranch = relCue(8, 1);
  const cueLevel4 = relCue(8, 2);

  const isLv4 = frame >= cueLevel4;
  const branchProgress = interpolate(frame, [0, 38], [0.15, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      {/* Real NASA/ESA Hubble Deep Field Backdrop */}
      <CosmosSceneBackdrop
        src="nasa/01_hubble-sees-a-legion-of-galaxies_25608651281_o.jpg"
        zoomFrom={1.05}
        zoomTo={1.22}
        durationFrames={timelineData.scenes[8].durationInFrames}
        tintOverlay="radial-gradient(circle at 50% 50%, rgba(88,28,135,0.28) 0%, rgba(3,5,14,0.72) 78%)"
        credit="Backdrop: NASA/ESA Hubble Deep Field"
      />

      {/* Live Animated Quantum Branching Tree (Level 3) -> True 4D Tesseract (Level 4)! */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 32 }}
      >
        <defs>
          <radialGradient id="tesseractGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.62" />
            <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#03050C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {!isLv4 ? (
          <g>
            <circle cx={540} cy={1120} r={22} fill="#FEF08A" />
            <circle cx={540} cy={1120} r={48 + (frame % 30) * 2.2} fill="none" stroke="#FEF08A" strokeWidth={3} opacity={0.55} />
            {[
              { x2: 240, y2: 760, col: "#38BDF8", sub: [130, 310] },
              { x2: 540, y2: 720, col: "#FEF08A", sub: [440, 640] },
              { x2: 840, y2: 760, col: "#EC4899", sub: [770, 950] },
            ].map((br, idx) => (
              <g key={idx}>
                <path
                  d={`M 540 1120 Q ${(540 + br.x2) / 2} 960 ${br.x2} ${br.y2}`}
                  fill="none"
                  stroke={br.col}
                  strokeWidth={7}
                  strokeDasharray={600}
                  strokeDashoffset={600 * (1 - branchProgress)}
                  opacity={0.92}
                />
                <circle cx={br.x2} cy={br.y2} r={16} fill={br.col} opacity={branchProgress} />
                {frame >= cueBranch
                  ? br.sub.map((sx, sIdx) => (
                      <g key={sIdx}>
                        <path
                          d={`M ${br.x2} ${br.y2} Q ${(br.x2 + sx) / 2} 620 ${sx} 525`}
                          fill="none"
                          stroke={br.col}
                          strokeWidth={4.5}
                          opacity={0.85}
                        />
                        <circle cx={sx} cy={525} r={11} fill="#FFFFFF" />
                      </g>
                    ))
                  : null}
              </g>
            ))}
          </g>
        ) : (
          <Rotating4DTesseract cx={540} cy={745} size={220} frame={frame - cueLevel4 + 40} />
        )}
      </svg>

      <CosmicSceneHeader
        scaleLabel={isLv4 ? "โครงสร้างคณิตศาสตร์ทั้งหมด (Level 4)" : "ปริภูมิควอนตัมซ้อนทับ (Level 3)"}
        scaleMeterPct={isLv4 ? 100 : 92}
        headline={isLv4 ? "มัลติเวิร์สระดับ 4: จักรวาลต่างคณิตศาสตร์!" : "มัลติเวิร์สระดับ 3: โลกคู่ขนานควอนตัม!"}
        subBadge={isLv4 ? "Mathematical Universe Hypothesis" : "Many-Worlds • แยกสาขาทุกเสี้ยววินาทีตรงนี้!"}
        accentColor={isLv4 ? "#A855F7" : "#EC4899"}
        tierBadge={isLv4 ? "ปรัชญาฟิสิกส์ (Tier 4)" : "ทฤษฎีควอนตัม (Tier 3)"}
      />

      {isLv4 ? (
        <CosmicMetricCard
          top={1060}
          left={48}
          right={48}
          title="ระดับสูงสุดของ Max Tegmark"
          value="สมการฟิสิกส์ใหม่ทั้งหมด"
          subtitle="ทุกโครงสร้างคณิตศาสตร์ที่สมบูรณ์ อาจมีตัวตนจริงเป็นอีกจักรวาล!"
          accent="#A855F7"
          delayFrames={cueLevel4}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 10: TIMELESS PAYOFF — REAL NASA LRO EARTHRISE + QUESTION CTA
// ============================================================================
const Shot10PayoffEarthrise: React.FC = () => {
  const frame = useCurrentFrame();
  const cueQuestion = relCue(9, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: "#02040A", overflow: "hidden" }}>
      <ParallaxStarfield intensity={0.85} speed={0.55} />

      {/* Real NASA LRO Earthrise framed majestically in the center */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${interpolate(frame, [0, timelineData.scenes[9].durationInFrames], [1.02, 1.14], {
            extrapolateRight: "clamp",
          })})`,
        }}
      >
        <Img
          src={staticFile("nasa/01_GSFC_20171208_Archive_e000496.png")}
          style={{
            width: 1080,
            height: 1080,
            objectFit: "cover",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
          }}
        />
      </div>

      {/* Subtle Golden Sunbeam Ray Across Earth */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(122deg, rgba(254,240,138,0) 34%, rgba(254,240,138,0.11) 48%, rgba(56,189,248,0.08) 54%, rgba(0,0,0,0) 68%)",
          pointerEvents: "none",
          zIndex: 18,
        }}
      />

      <CosmicSceneHeader
        scaleLabel="บ้านของเรา • โลกสีฟ้า (12,742 กม.)"
        scaleMeterPct={100}
        headline="จากความไพศาลอนันต์... สู่ดาวสีฟ้าดวงเดียว"
        subBadge="ภาพจริงยาน LRO ของ NASA • จักรวาลยังคงรอการพิสูจน์"
        accentColor="#38BDF8"
      />

      {frame >= cueQuestion ? (
        <CosmicMetricCard
          top={1035}
          left={44}
          right={44}
          title="ชวนคุยท้ายคลิป"
          value="ตัวคุณในอีกจักรวาล..."
          subtitle="คุณคิดว่าเขาเลือกชีวิตต่างจากคุณตรงไหน? คอมเมนต์เลย!"
          accent="#FEF08A"
          delayFrames={cueQuestion}
        />
      ) : null}

      <div
        style={{
          position: "absolute",
          right: 34,
          bottom: 42,
          zIndex: 60,
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 600,
          fontSize: 22,
          color: "rgba(226, 232, 240, 0.72)",
          backgroundColor: "rgba(3, 7, 18, 0.62)",
          border: "1px solid rgba(148, 163, 184, 0.35)",
          borderRadius: 999,
          padding: "4px 16px",
        }}
      >
        Credit: NASA/GSFC LRO
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// MAIN EP.01 COMPOSITION & STILL THUMBNAIL EXPORTS
// ============================================================================
export const Ep01CosmosThumbnail: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontStyles />
      <HighCtrCosmosCoverContent />
    </AbsoluteFill>
  );
};

export const Ep01MultiverseZoomShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#03050C" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep01_multiverse_cosmic_zoom_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1Paradox93Bly />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2CosmicZoomHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3PlanetsExoplanets />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4BlackHoleAndromeda />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5CosmicWebQuipu />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6Horizon93Bly />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7MultiverseLevel1 />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8MultiverseLevel2 />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9MultiverseLevel3And4 />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10PayoffEarthrise />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};
