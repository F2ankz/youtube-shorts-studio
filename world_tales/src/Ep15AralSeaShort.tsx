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
import timelineData from "./ep15_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// Historical 1960 Full Aral Sea shoreline (~68,000 sq km) in [lon, lat]
const ARAL_1960_COORDS: [number, number][] = [
  [58.42, 45.95],
  [59.35, 46.78],
  [60.55, 46.68],
  [61.52, 46.32],
  [61.78, 45.35],
  [61.22, 44.15],
  [60.15, 43.48],
  [58.95, 43.68],
  [58.35, 44.45],
  [58.28, 45.25],
];

// Restored North Aral Sea above Kok-Aral Dam (post-2005)
const NORTH_ARAL_COORDS: [number, number][] = [
  [59.55, 46.35],
  [60.25, 46.78],
  [61.42, 46.52],
  [61.38, 46.08],
  [60.45, 46.02],
  [59.75, 46.12],
];

function coordsToSvgPath(coords: [number, number][], projection: (pt: [number, number]) => [number, number] | null): string {
  const pts = coords.map((c) => projection(c) || [0, 0]);
  if (!pts.length) return "";
  return pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + " Z";
}

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep15Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrAralCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#070C14", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={60.1}
        centerLat={45.0}
        scale={2250}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.KAZAKHSTAN, fill: "#0369A1", opacity: 0.42 },
          { ids: COUNTRY_IDS.UZBEKISTAN, fill: "#B45309", opacity: 0.52 },
        ]}
        renderCustomSvg={({ projection }) => {
          const sea1960Path = coordsToSvgPath(ARAL_1960_COORDS, projection);
          const voz = projection([59.18, 45.15]) || [595, 960];
          return (
            <g>
              {/* Ghostly 1960 Vanished Shoreline */}
              <path
                d={sea1960Path}
                fill="rgba(14, 165, 233, 0.22)"
                stroke="#38BDF8"
                strokeWidth={6}
                strokeDasharray="18 12"
              />
              {/* Secret Bio-Weapons Island Bullseye */}
              {[58, 125, 195].map((r, i) => (
                <circle
                  key={r}
                  cx={voz[0]}
                  cy={voz[1]}
                  r={r}
                  fill={i === 0 ? "rgba(239, 68, 68, 0.34)" : "none"}
                  stroke={i % 2 === 0 ? "#FACC15" : "#EF4444"}
                  strokeWidth={5}
                  strokeDasharray={i >= 1 ? "14 10" : undefined}
                  opacity={0.9 - i * 0.2}
                />
              ))}
              <circle cx={voz[0]} cy={voz[1]} r={15} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={5} />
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
            "linear-gradient(to bottom, rgba(5,8,16,0.95) 0%, rgba(10,16,28,0.52) 28%, rgba(0,0,0,0.08) 54%, rgba(36,22,8,0.52) 78%, rgba(5,8,16,0.96) 100%)",
        }}
      />

      {/* Top Curiosity Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 88, left: 24, right: 24, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #0369A1 0%, #B45309 52%, #991B1B 100%)",
              border: "4px solid #FEF08A",
              borderRadius: 999,
              padding: "8px 30px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 33,
              color: "#FEF08A",
              boxShadow: "0 8px 26px rgba(234,179,8,0.45)",
            }}
          >
            หายนะเปลี่ยนแผนที่โลก • ทะเลอารัล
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
            textShadow: "0 10px 32px rgba(234,179,8,0.6), 0 16px 36px rgba(0,0,0,0.95)",
            whiteSpace: "nowrap",
          }}
        >
          ทะเลใหญ่อันดับ 4... หายไป 90%!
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
          ความลับ “เกาะเชื้อโรคลับ” ที่โผล่กลางทราย!
        </div>
      </div>

      {/* Amber Biohazard Spotlight Aura Behind Scientist */}
      <div
        style={{
          position: "absolute",
          right: 18,
          top: 605,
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
          top: 600,
          left: 24,
          right: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <StudioSprite name="ar_stranded_captain" height={380} staticPose label="ทะเลกลายเป็นผืนทราย!" />
        <StudioSprite name="ar_rusted_ship" height={320} staticPose label="สุสานเรือกลางทะเลทราย!" />
        <StudioSprite name="ar_bioweapon_scientist" height={385} staticPose label="เกาะอาวุธชีวภาพลับ!" />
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
            background: "linear-gradient(135deg, #92400E 0%, #0F172A 100%)",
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
          เมื่อแผนปลูกฝ้าย ลบทั้งทะเลออกจากแผนที่โลก!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: PARADOX — 4TH LARGEST INLAND SEA VANISHES 90% INTO SHIP GRAVEYARD!
// ============================================================================
const Shot1FourthSeaVanishedParadox: React.FC = () => {
  const frame = useCurrentFrame();

  const cue70k = relCue(0, 1);
  const cueVanish = relCue(0, 2);

  if (frame < 8) {
    return <HighCtrAralCoverContent />;
  }

  const scale = interpolate(frame, [8, 460], [1850, 2450], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Dissolve the 1960 blue water fill when cueVanish hits, revealing the real dried satellite desert!
  const waterOpacity = interpolate(frame, [Math.max(9, cueVanish - 10), cueVanish + 45], [0.85, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={60.1}
      centerLat={45.1}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.KAZAKHSTAN, fill: "#0369A1", opacity: 0.36 },
        { ids: COUNTRY_IDS.UZBEKISTAN, fill: "#B45309", opacity: 0.44 },
      ]}
      territoryLabels={[
        {
          lon: 60.05,
          lat: 45.25,
          text: "ทะเลอารัล",
          subtext: frame >= cueVanish ? "(น้ำเหือดแห้งหายไป 90%!)" : "(อดีตใหญ่อันดับ 4 ของโลก)",
          size: 34,
          color: "#FEF08A",
        },
        ...(frame >= cue70k
          ? [{ lon: 60.1, lat: 43.1, text: "เดิมกว้างเกือบ 70,000 ตร.กม.", size: 28, color: "#7DD3FC" }]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const sea1960 = coordsToSvgPath(ARAL_1960_COORDS, projection);
        return (
          <g>
            <path
              d={sea1960}
              fill={`rgba(14, 165, 233, ${waterOpacity})`}
              stroke="#38BDF8"
              strokeWidth={5.5}
              strokeDasharray={frame >= cueVanish ? "18 12" : undefined}
            />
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
            {frame >= cueVanish
              ? "น้ำหายไป 90% • กลายเป็นสุสานเรือกลางทราย!"
              : "ปี 1960 • ทะเลในแผ่นดินใหญ่อันดับ 4 ของโลก!"}
          </div>

          {frame >= Math.max(8, cueVanish - 6) && (
            <div style={{ position: "absolute", right: 38, top: 725 }}>
              <StudioSprite
                name="ar_rusted_ship"
                height={330}
                enterDelay={Math.max(8, cueVanish - 6)}
                label="ซากเรือเกยตื้นกลางทะเลทราย!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: HOOK — SOVIET COTTON PLAN & SECRET BIO-WEAPONS ISLAND EXPOSED!
// ============================================================================
const Shot2BioweaponIslandHook: React.FC = () => {
  const frame = useCurrentFrame();
  const cueBio = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 440], [1.0, 1.07], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D0B14", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_vozrozhdeniya_desert_lab.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(8,10,20,0.78) 0%, rgba(0,0,0,0.12) 46%, rgba(8,10,18,0.86) 100%)",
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
          fontSize: 52,
          whiteSpace: "nowrap",
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        แผนปลูกฝ้ายโซเวียต & เกาะเชื้อโรคลับ!
      </div>

      <div style={{ position: "absolute", left: 38, top: 725 }}>
        <StudioSprite name="ar_cotton_harvest" height={330} label="ต้นเหตุจากทองคำสีขาว!" />
      </div>

      {frame >= Math.max(0, cueBio - 6) && (
        <>
          <div
            style={{
              position: "absolute",
              right: 20,
              top: 665,
              width: 390,
              height: 390,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(250,204,21,0.44) 0%, rgba(250,204,21,0) 70%)",
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "absolute", right: 44, top: 695 }}>
            <StudioSprite
              name="ar_bioweapon_scientist"
              height={385}
              enterDelay={Math.max(0, cueBio - 6)}
              label="ฐานทดลองเชื้อโรคลับโผล่!"
            />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: REWIND 1960 — KAZAKHSTAN, UZBEKISTAN & THE 2 SNOW-FED RIVERS!
// ============================================================================
const Shot3RewindTwoGreatRivers: React.FC = () => {
  const frame = useCurrentFrame();
  const cueRivers = relCue(2, 1);
  const cueCotton = relCue(2, 2);

  return (
    <GeoMapCanvas
      centerLon={63.2}
      centerLat={44.2}
      scale={1350}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.KAZAKHSTAN, fill: "#0284C7", opacity: 0.62 },
        { ids: COUNTRY_IDS.UZBEKISTAN, fill: "#D97706", opacity: 0.72 },
      ]}
      territoryLabels={[
        { lon: 63.5, lat: 48.6, text: "คาซัคสถาน", size: 33, color: "#E0F2FE" },
        { lon: 64.2, lat: 41.2, text: "อุซเบกิสถาน", size: 33, color: "#FEF08A" },
        { lon: 59.8, lat: 45.3, text: "ทะเลอารัล (1960)", size: 29, color: "#FFFFFF" },
      ]}
      renderCustomSvg={({ projection }) => {
        const sea1960 = coordsToSvgPath(ARAL_1960_COORDS, projection);
        const syrSrc = projection([68.5, 42.8]) || [890, 1120];
        const syrEnd = projection([61.3, 46.1]) || [640, 880];
        const amuSrc = projection([66.8, 38.6]) || [840, 1340];
        const amuEnd = projection([59.6, 43.6]) || [590, 1060];

        return (
          <g>
            <path d={sea1960} fill="rgba(2, 132, 199, 0.88)" stroke="#0F172A" strokeWidth={4} />
            {frame >= cueRivers && (
              <g>
                {/* Syr Darya & Amu Darya River Inflow Vectors */}
                {[
                  [syrSrc, syrEnd],
                  [amuSrc, amuEnd],
                ].map(([fromPt, toPt], idx) => (
                  <g key={idx}>
                    <line
                      x1={fromPt[0]}
                      y1={fromPt[1]}
                      x2={toPt[0]}
                      y2={toPt[1]}
                      stroke="#0F172A"
                      strokeWidth={13}
                      strokeLinecap="round"
                    />
                    <line
                      x1={fromPt[0]}
                      y1={fromPt[1]}
                      x2={toPt[0]}
                      y2={toPt[1]}
                      stroke="#38BDF8"
                      strokeWidth={7.5}
                      strokeDasharray="16 10"
                      strokeLinecap="round"
                    />
                  </g>
                ))}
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
            {frame >= cueCotton
              ? "ปี 1960 • แผนเนรมิตทะเลทรายเป็นทุ่งฝ้าย!"
              : "แม่น้ำใหญ่ 2 สาย หล่อเลี้ยงทะเลมานับพันปี"}
          </div>

          {frame >= Math.max(0, cueCotton - 10) && (
            <div style={{ position: "absolute", left: 42, top: 700 }}>
              <StudioSprite
                name="ar_soviet_planner"
                height={385}
                enterDelay={Math.max(0, cueCotton - 10)}
                label="เร่งผลิตฝ้ายส่งออกอันดับ 1!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: UNLINED DESERT CANALS LEAK >50% & DRAIN THE ARAL SEA!
// ============================================================================
const Shot4CottonCanalLeak: React.FC = () => {
  const frame = useCurrentFrame();
  const cueLeak = relCue(3, 1);
  const cueShrink = relCue(3, 2);

  const shrinkOpacity = interpolate(frame, [0, Math.max(60, cueShrink + 35)], [0.8, 0.12], {
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={61.8}
      centerLat={43.8}
      scale={1650}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.UZBEKISTAN, fill: "#B45309", opacity: 0.55 },
        { ids: COUNTRY_IDS.TURKMENISTAN, fill: "#92400E", opacity: 0.5 },
      ]}
      territoryLabels={[
        {
          lon: 60.0,
          lat: 45.6,
          text: "ทะเลอารัลหดตัวรุนแรง!",
          size: 32,
          color: "#FEF08A",
        },
        ...(frame >= cueLeak
          ? [
              {
                lon: 63.4,
                lat: 40.2,
                text: "คลองขุดบนทราย (รั่วซึมกว่า 50%!)",
                size: 29,
                color: "#FCA5A5",
              },
            ]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const sea1960 = coordsToSvgPath(ARAL_1960_COORDS, projection);
        const amuMid = projection([63.5, 40.5]) || [720, 1180];
        const canalWest = projection([59.2, 38.4]) || [520, 1310];
        const canalEast = projection([66.2, 41.6]) || [840, 1110];
        return (
          <g>
            <path
              d={sea1960}
              fill={`rgba(14, 165, 233, ${shrinkOpacity})`}
              stroke="#38BDF8"
              strokeWidth={5}
              strokeDasharray="16 10"
            />
            {/* Red Diversion Canals Draining the Rivers */}
            <line x1={amuMid[0]} y1={amuMid[1]} x2={canalWest[0]} y2={canalWest[1]} stroke="#EF4444" strokeWidth={8} strokeDasharray="14 8" />
            <line x1={amuMid[0]} y1={amuMid[1]} x2={canalEast[0]} y2={canalEast[1]} stroke="#EF4444" strokeWidth={8} strokeDasharray="14 8" />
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
            ผันน้ำเข้าไร่ฝ้าย • รั่วซึมกลางทะเลทรายกว่าครึ่ง!
          </div>

          <div style={{ position: "absolute", left: 40, top: 725 }}>
            <StudioSprite name="ar_cotton_harvest" height={325} label="สูบน้ำเลี้ยงไร่ฝ้ายนับล้านไร่" />
          </div>

          <div style={{ position: "absolute", right: 42, top: 700 }}>
            <StudioSprite name="ar_soviet_planner" height={380} label="น้ำไปไม่ถึงทะเลอารัล!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: MOYNAQ PORT — WATER RETREATS 100+ KM LEAVING RUSTED FLEET!
// ============================================================================
const Shot5MoynaqShipGraveyard: React.FC = () => {
  const frame = useCurrentFrame();
  const cueCollapse = relCue(4, 1);
  const bgScale = interpolate(frame, [0, 480], [1.07, 1.0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#171109", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_moynaq_ship_graveyard.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(16,10,6,0.78) 0%, rgba(0,0,0,0.08) 46%, rgba(12,8,4,0.84) 100%)",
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
        เมืองท่า “มอยนัค” • ทะเลถอยห่างกว่า 100 กม.!
      </div>

      {frame >= cueCollapse && (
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
              background: "rgba(120, 53, 15, 0.92)",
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
            น้ำเค็มจัดหลายเท่า • ฝูงปลาตายเกลี้ยงทั้งทะเล!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 40, top: 705 }}>
        <StudioSprite name="ar_stranded_captain" height={375} label="อาชีพประมงล่มสลาย!" />
      </div>

      <div style={{ position: "absolute", right: 38, top: 725 }}>
        <StudioSprite name="ar_rusted_ship" height={330} label="จมกองทรายแตกระแหง" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 6: 50,000 SQ KM ARALKUM TOXIC PESTICIDE & SALT DUST STORMS!
// ============================================================================
const Shot6ToxicSaltSandstorms: React.FC = () => {
  const frame = useCurrentFrame();
  const cueStorm = relCue(5, 2);

  const dustRadius = interpolate(frame, [0, 480], [90, 290], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={60.2}
      centerLat={44.8}
      scale={2100}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.UZBEKISTAN, fill: "#92400E", opacity: 0.55 },
        { ids: COUNTRY_IDS.KAZAKHSTAN, fill: "#78350F", opacity: 0.45 },
      ]}
      territoryLabels={[
        {
          lon: 60.2,
          lat: 45.4,
          text: "ทะเลทรายใหม่ (อารัลคุม)",
          subtext: "(กว้างกว่า 50,000 ตร.กม.!)",
          size: 32,
          color: "#FEF08A",
        },
        ...(frame >= cueStorm
          ? [{ lon: 60.3, lat: 43.1, text: "พายุฝุ่นเกลือและยาฆ่าแมลงพิษ!", size: 29, color: "#FCA5A5" }]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const center = projection([60.1, 44.8]) || [660, 960];
        return (
          <g>
            <circle
              cx={center[0]}
              cy={center[1]}
              r={dustRadius}
              fill="rgba(234, 179, 8, 0.24)"
              stroke="#FACC15"
              strokeWidth={5}
              strokeDasharray="18 12"
            />
            <circle
              cx={center[0]}
              cy={center[1]}
              r={dustRadius * 0.58}
              fill="rgba(239, 68, 68, 0.24)"
              stroke="#EF4444"
              strokeWidth={4.5}
            />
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
            ก้นทะเลกลายเป็นพายุฝุ่นเกลือพิษลูกยักษ์!
          </div>

          <div style={{ position: "absolute", left: 40, top: 730 }}>
            <StudioSprite name="ar_rusted_ship" height={325} label="คราบเกลือและสารเคมีตกค้าง" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: VOZROZHDENIYA SECRET ANTHRAX ISLAND CONNECTS TO MAINLAND (2001)!
// ============================================================================
const Shot7VozrozhdeniyaBioweaponIsland: React.FC = () => {
  const frame = useCurrentFrame();
  const cueAnthrax = relCue(6, 1);
  const cueLandBridge = relCue(6, 2);

  return (
    <GeoMapCanvas
      centerLon={59.35}
      centerLat={45.05}
      scale={2950}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.UZBEKISTAN, fill: "#7F1D1D", opacity: 0.58 },
      ]}
      territoryLabels={[
        {
          lon: 59.8,
          lat: 45.85,
          text: "เกาะโวซรอจเดนีเย",
          subtext: "(ฐานลับทดลองเชื้อแอนแทรกซ์!)",
          size: 32,
          color: "#FEF08A",
        },
        ...(frame >= cueLandBridge
          ? [{ lon: 61.65, lat: 43.45, text: "ปี 2001 • เชื่อมติดแผ่นดินใหญ่!", size: 29, color: "#FCA5A5" }]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const sea1960 = coordsToSvgPath(ARAL_1960_COORDS, projection);
        const voz = projection([59.18, 45.15]) || [630, 940];
        const southShore = projection([59.22, 44.15]) || [635, 1140];
        return (
          <g>
            <path d={sea1960} fill="none" stroke="#38BDF8" strokeWidth={4} strokeDasharray="14 10" opacity={0.55} />
            <circle cx={voz[0]} cy={voz[1]} r={74} fill="rgba(239, 68, 68, 0.34)" stroke="#FACC15" strokeWidth={5.5} />
            <circle cx={voz[0]} cy={voz[1]} r={14} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={4} />
            {frame >= cueLandBridge && (
              <g>
                <line
                  x1={voz[0]}
                  y1={voz[1] + 20}
                  x2={southShore[0]}
                  y2={southShore[1]}
                  stroke="#090A0F"
                  strokeWidth={15}
                  strokeLinecap="round"
                />
                <line
                  x1={voz[0]}
                  y1={voz[1] + 20}
                  x2={southShore[0]}
                  y2={southShore[1]}
                  stroke="#EF4444"
                  strokeWidth={8.5}
                  strokeDasharray="14 8"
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
            {frame >= cueLandBridge
              ? "น้ำแห้งจนเกาะเชื้อโรคลับ เชื่อมติดแผ่นดิน!"
              : "ความลับสงครามเย็น • เกาะทดลองอาวุธชีวภาพ!"}
          </div>

          {frame >= Math.max(0, cueAnthrax - 8) && (
            <div style={{ position: "absolute", left: 40, top: 735 }}>
              <StudioSprite
                name="ar_biohazard_drum"
                height={315}
                enterDelay={Math.max(0, cueAnthrax - 8)}
                label="เชื้อแอนแทรกซ์และกาฬโรค!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 8: EMERGENCY INTERNATIONAL ANTHRAX SPORE CLEANUP MISSION!
// ============================================================================
const Shot8AnthraxCleanupOperation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueSafe = relCue(7, 2);
  const bgScale = interpolate(frame, [0, 480], [1.0, 1.07], { extrapolateRight: "clamp" });

  const safePop = spring({
    frame: Math.max(0, frame - cueSafe),
    fps,
    config: { damping: 12, stiffness: 205, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0D14", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_vozrozhdeniya_desert_lab.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(6,10,18,0.8) 0%, rgba(0,0,0,0.14) 46%, rgba(6,10,18,0.86) 100%)",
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
        ปฏิบัติการกู้วิกฤต • ขุดทำลายเชื้อแอนแทรกซ์!
      </div>

      {frame >= cueSafe && (
        <div
          style={{
            position: "absolute",
            top: 248,
            left: 36,
            right: 36,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${safePop})`,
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
              fontSize: 34,
              color: "#ECFDF5",
              boxShadow: "0 14px 34px rgba(0,0,0,0.85)",
              whiteSpace: "nowrap",
            }}
          >
            กำจัดเชื้อร้ายนับร้อยตันทันเวลา ก่อนระบาดสู่เมือง!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 42, top: 730 }}>
        <StudioSprite name="ar_biohazard_drum" height={315} label="ถังสปอร์เชื้อโรคใต้ผืนทราย" />
      </div>

      <div style={{ position: "absolute", right: 44, top: 695 }}>
        <StudioSprite name="ar_bioweapon_scientist" height={385} label="ทำลายเชื้อด้วยสารเคมีเข้มข้น" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: 2005 KAZAKHSTAN MIRACLE — 13KM KOK-ARAL DAM REVIVES NORTH SEA!
// ============================================================================
const Shot9KazakhstanKokaralMiracle: React.FC = () => {
  const frame = useCurrentFrame();
  const cueDam = relCue(8, 1);
  const cueRevive = relCue(8, 2);

  const reviveFill = interpolate(frame, [cueDam, Math.max(cueDam + 30, cueRevive + 25)], [0.25, 0.88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={60.55}
      centerLat={46.15}
      scale={3100}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.KAZAKHSTAN, fill: "#0284C7", opacity: 0.45 },
      ]}
      territoryLabels={[
        {
          lon: 60.55,
          lat: 47.25,
          text: "ทะเลอารัลเหนือ (คาซัคสถาน)",
          subtext: frame >= cueRevive ? "(น้ำและฝูงปลาฟื้นคืนชีพ!)" : "(เริ่มฟื้นฟูปี 2005)",
          size: 32,
          color: "#FEF08A",
        },
        ...(frame >= cueDam
          ? [{ lon: 61.45, lat: 45.12, text: "เขื่อนค็อก-อารัล (ยาว 13 กม.)", size: 29, color: "#67E8F9" }]
          : []),
      ]}
      renderCustomSvg={({ projection }) => {
        const northSea = coordsToSvgPath(NORTH_ARAL_COORDS, projection);
        const damW = projection([60.55, 46.08]) || [620, 995];
        const damE = projection([61.18, 46.08]) || [715, 995];
        return (
          <g>
            <path d={northSea} fill={`rgba(14, 165, 233, ${reviveFill})`} stroke="#7DD3FC" strokeWidth={5} />
            {frame >= cueDam && (
              <g>
                <line x1={damW[0]} y1={damW[1]} x2={damE[0]} y2={damE[1]} stroke="#090A0F" strokeWidth={16} strokeLinecap="round" />
                <line x1={damW[0]} y1={damW[1]} x2={damE[0]} y2={damE[1]} stroke="#FACC15" strokeWidth={9} strokeLinecap="round" />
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
            {frame >= cueRevive
              ? "ปาฏิหาริย์ปี 2005 • ทะเลและฝูงปลากลับคืนมา!"
              : "คาซัคสถานไม่ยอมแพ้ • สร้างเขื่อนกู้ทะเล!"}
          </div>

          <div style={{ position: "absolute", left: 38, top: 730 }}>
            <StudioSprite name="ar_kokaral_dam" height={315} label="เขื่อนค็อก-อารัลกักน้ำไว้!" />
          </div>

          <div style={{ position: "absolute", right: 42, top: 695 }}>
            <StudioSprite name="ar_kazakh_engineer" height={385} label="ชุบชีวิตทะเลฝั่งเหนือสำเร็จ!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: PAYOFF — SPACE-VISIBLE LESSON OF NATURE'S WARNING & RECOVERY!
// ============================================================================
const Shot10AralSeaPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 400], [2550, 1880], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={60.15}
      centerLat={45.1}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.KAZAKHSTAN, fill: "#0284C7", opacity: 0.42 },
        { ids: COUNTRY_IDS.UZBEKISTAN, fill: "#B45309", opacity: 0.48 },
      ]}
      territoryLabels={[
        { lon: 60.2, lat: 45.2, text: "บทเรียนทะเลอารัล", subtext: "(เห็นชัดจากอวกาศ)", size: 34, color: "#FEF08A" },
      ]}
      renderCustomSvg={({ projection }) => {
        const sea1960 = coordsToSvgPath(ARAL_1960_COORDS, projection);
        const northSea = coordsToSvgPath(NORTH_ARAL_COORDS, projection);
        return (
          <g>
            <path d={sea1960} fill="none" stroke="#FACC15" strokeWidth={4.5} strokeDasharray="16 12" opacity={0.75} />
            <path d={northSea} fill="rgba(14, 165, 233, 0.85)" stroke="#E0F2FE" strokeWidth={4} />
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
            ถ้าแก้ไขถูกจุด ธรรมชาติก็พร้อมฟื้นคืนชีวิต!
          </div>

          <div style={{ position: "absolute", left: 38, top: 730 }}>
            <StudioSprite name="ar_rusted_ship" height={320} label="คำเตือนจากการฝืนธรรมชาติ" />
          </div>

          <div style={{ position: "absolute", right: 42, top: 695 }}>
            <StudioSprite name="ar_kazakh_engineer" height={385} label="ความหวังแห่งการฟื้นฟู!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP15 ARAL SEA VANISHED
// ============================================================================
export const Ep15AralSeaShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070C14" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep15_aral_sea_vanished_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1FourthSeaVanishedParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2BioweaponIslandHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3RewindTwoGreatRivers />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4CottonCanalLeak />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5MoynaqShipGraveyard />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6ToxicSaltSandstorms />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7VozrozhdeniyaBioweaponIsland />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8AnthraxCleanupOperation />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9KazakhstanKokaralMiracle />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10AralSeaPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP15 ARAL SEA VANISHED
// ============================================================================
export const Ep15Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#070C14" }}>
      <FontStyles />
      <HighCtrAralCoverContent />
    </AbsoluteFill>
  );
};
