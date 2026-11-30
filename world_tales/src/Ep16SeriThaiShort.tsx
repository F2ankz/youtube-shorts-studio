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
import timelineData from "./ep16_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// 9 Simultaneous Japanese Invasion Points on Morning of Dec 8, 1941
const DEC8_LANDINGS: { lon: number; lat: number; fromLon: number; fromLat: number }[] = [
  { lon: 100.62, lat: 13.52, fromLon: 101.25, fromLat: 12.65 }, // Samut Prakan (Bang Pu)
  { lon: 99.80, lat: 11.81, fromLon: 100.95, fromLat: 11.55 },  // Prachuap Khiri Khan
  { lon: 99.18, lat: 10.49, fromLon: 100.55, fromLat: 10.35 },  // Chumphon
  { lon: 99.33, lat: 9.14, fromLon: 100.75, fromLat: 9.35 },    // Surat Thani
  { lon: 100.00, lat: 8.43, fromLon: 101.35, fromLat: 8.65 },   // Nakhon Si Thammarat
  { lon: 100.60, lat: 7.20, fromLon: 101.95, fromLat: 7.55 },   // Songkhla
  { lon: 101.25, lat: 6.87, fromLon: 102.55, fromLat: 7.15 },   // Pattani
  { lon: 102.50, lat: 13.69, fromLon: 103.55, fromLat: 13.45 }, // Aranyaprathet (Overland)
  { lon: 102.51, lat: 12.24, fromLon: 103.35, fromLat: 11.75 }, // Trat
];

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep16Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrSeriThaiCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#070B14", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={100.8}
        centerLat={13.4}
        scale={2050}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.THAILAND, fill: "#1D4ED8", opacity: 0.48, glow: true },
          { ids: COUNTRY_IDS.FRENCH_INDOCHINA, fill: "#991B1B", opacity: 0.45, merge: true },
          { ids: COUNTRY_IDS.MYANMAR, fill: "#991B1B", opacity: 0.42 },
        ]}
        renderCustomSvg={({ projection }) => {
          const bkk = projection([100.50, 13.75]) || [630, 960];
          return (
            <g>
              {[55, 120, 190].map((r, i) => (
                <circle
                  key={r}
                  cx={bkk[0]}
                  cy={bkk[1]}
                  r={r}
                  fill={i === 0 ? "rgba(250, 204, 21, 0.28)" : "none"}
                  stroke={i % 2 === 0 ? "#FACC15" : "#EF4444"}
                  strokeWidth={5}
                  strokeDasharray={i >= 1 ? "16 10" : undefined}
                  opacity={0.92 - i * 0.2}
                />
              ))}
              <circle cx={bkk[0]} cy={bkk[1]} r={14} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={5} />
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
            "linear-gradient(to bottom, rgba(5,8,18,0.95) 0%, rgba(10,16,30,0.52) 28%, rgba(0,0,0,0.08) 54%, rgba(28,16,10,0.56) 78%, rgba(5,8,18,0.96) 100%)",
        }}
      />

      {/* Top Curiosity Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 88, left: 24, right: 24, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #1E3A8A 0%, #B45309 52%, #991B1B 100%)",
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
            ความลับสงครามโลกครั้งที่ 2 • เสรีไทย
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
          ประกาศสงคราม... แต่รอดผู้แพ้?!
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 48,
            lineHeight: 1.24,
            color: "#FFFFFF",
            WebkitTextStroke: "14px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 12px 28px rgba(0,0,0,0.95)",
            marginTop: 10,
            whiteSpace: "nowrap",
          }}
        >
          ความลับ “จดหมายในลิ้นชัก” กู้ชาติไทย!
        </div>
      </div>

      {/* Golden Spotlight Aura Behind Secret Envelope & Envoy */}
      <div
        style={{
          position: "absolute",
          left: 22,
          top: 590,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.45) 0%, rgba(250,204,21,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Cute Full-Body Chibi Hero Trio */}
      <div
        style={{
          position: "absolute",
          top: 585,
          left: 24,
          right: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <StudioSprite name="st_thai_envoy" height={395} staticPose label="ซ่อนจดหมายในลิ้นชัก!" />
        <StudioSprite name="st_secret_envelope" height={285} staticPose label="ไม่ยอมยื่นให้สหรัฐฯ!" />
        <StudioSprite name="st_japan_officer_shock" height={400} staticPose label="ญี่ปุ่นแพ้...แต่ไทยรอด!" />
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
            background: "linear-gradient(135deg, #1E3A8A 0%, #7F1D1D 100%)",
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
          ปฏิบัติการสายลับสองหน้าที่ระทึกที่สุดของไทย!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: WWII PARADOX — DECLARED WAR ON USA/UK YET SURVIVED BY 1 ENVELOPE!
// ============================================================================
const Shot1Ww2LoserParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const cueLoser = relCue(0, 1);
  const cueEnvelope = relCue(0, 2);

  if (frame < 8) {
    return <HighCtrSeriThaiCoverContent />;
  }

  const scale = interpolate(frame, [8, 480], [1350, 1950], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={101.2}
      centerLat={13.8}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.62, glow: true },
        { ids: COUNTRY_IDS.FRENCH_INDOCHINA, fill: "#DC2626", opacity: 0.46, merge: true },
        { ids: COUNTRY_IDS.MYANMAR, fill: "#1D4ED8", opacity: 0.45 },
        { ids: COUNTRY_IDS.MALAYSIA, fill: "#1D4ED8", opacity: 0.45 },
      ]}
      territoryLabels={[
        {
          lon: 100.5,
          lat: 17.8,
          text: "ประเทศไทย (1945)",
          subtext: frame >= cueEnvelope ? "(รอดผู้แพ้สงครามปาฏิหาริย์!)" : "(เคยประกาศสงครามกับสัมพันธมิตร!)",
          size: 33,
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
            {frame >= cueEnvelope
              ? "รอดทั้งประเทศ เพราะ “ซองจดหมายเดียว”!"
              : "สงครามโลกครั้งที่ 2 • วิกฤตผู้แพ้สงคราม!"}
          </div>

          {frame >= Math.max(8, cueLoser - 6) && (
            <div style={{ position: "absolute", left: 36, top: 690 }}>
              <StudioSprite
                name="st_japan_officer_shock"
                height={390}
                enterDelay={Math.max(8, cueLoser - 6)}
                label="ฝ่ายญี่ปุ่นพ่ายแพ้!"
              />
            </div>
          )}

          {frame >= Math.max(8, cueEnvelope - 6) && (
            <div style={{ position: "absolute", right: 36, top: 750 }}>
              <StudioSprite
                name="st_secret_envelope"
                height={300}
                enterDelay={Math.max(8, cueEnvelope - 6)}
                label="ซองลับในลิ้นชัก!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: HOOK — SERI THAI DOUBLE-AGENT GAMBIT!
// ============================================================================
const Shot2SeriThaiHook: React.FC = () => {
  const frame = useCurrentFrame();
  const cueQuestion = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 420], [1.0, 1.07], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D0B14", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_washington_legation_1941.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(8,10,20,0.80) 0%, rgba(0,0,0,0.14) 46%, rgba(8,10,18,0.88) 100%)",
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
        ขบวนการ “เสรีไทย” • หมากสายลับสองหน้า!
      </div>

      <div style={{ position: "absolute", left: 40, top: 680 }}>
        <StudioSprite name="st_thai_envoy" height={400} label="เดิมพันทางการทูต" />
      </div>

      {frame >= Math.max(0, cueQuestion - 8) && (
        <div style={{ position: "absolute", right: 40, top: 690 }}>
          <StudioSprite
            name="st_serithai_agent"
            height={395}
            enterDelay={Math.max(0, cueQuestion - 8)}
            label="สายลับกู้ชาติใต้ดิน!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: DEC 8, 1941 — 9 SIMULTANEOUS JAPANESE LANDINGS ACROSS THAILAND!
// ============================================================================
const Shot3NineLandings1941: React.FC = () => {
  const frame = useCurrentFrame();
  const cueFight = relCue(2, 1);
  const cuePass = relCue(2, 2);

  const scale = interpolate(frame, [0, 480], [2250, 2550], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={100.9}
      centerLat={11.0}
      scale={scale}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#D97706", opacity: 0.72, glow: true },
        { ids: COUNTRY_IDS.FRENCH_INDOCHINA, fill: "#991B1B", opacity: 0.65, merge: true },
      ]}
      territoryLabels={[
        { lon: 100.1, lat: 14.65, text: "กรุงเทพฯ", size: 31, color: "#FFFFFF" },
        { lon: 97.45, lat: 9.2, text: "บุกขึ้นบก 9 จุด!", subtext: "(8 ธ.ค. 1941)", size: 30, color: "#FEF08A" },
      ]}
      renderCustomSvg={({ projection }) => {
        return (
          <g>
            {DEC8_LANDINGS.map((pt, idx) => {
              const pTo = projection([pt.lon, pt.lat]) || [0, 0];
              const pFrom = projection([pt.fromLon, pt.fromLat]) || [0, 0];
              const appear = idx * 4;
              if (frame < appear) return null;
              return (
                <g key={idx}>
                  <line
                    x1={pFrom[0]}
                    y1={pFrom[1]}
                    x2={pTo[0]}
                    y2={pTo[1]}
                    stroke="#7F1D1D"
                    strokeWidth={11}
                    strokeLinecap="round"
                  />
                  <line
                    x1={pFrom[0]}
                    y1={pFrom[1]}
                    x2={pTo[0]}
                    y2={pTo[1]}
                    stroke="#EF4444"
                    strokeWidth={6}
                    strokeDasharray="12 8"
                    strokeLinecap="round"
                  />
                  <circle cx={pTo[0]} cy={pTo[1]} r={22} fill="rgba(239,68,68,0.35)" stroke="#FACC15" strokeWidth={3.5} />
                  <circle cx={pTo[0]} cy={pTo[1]} r={8.5} fill="#FEF08A" stroke="#991B1B" strokeWidth={3} />
                </g>
              );
            })}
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
            {frame >= cuePass
              ? "จำใจเปิดทางผ่าน เพื่อไม่ให้บ้านเมืองพินาศ!"
              : "เช้ามืด 8 ธ.ค. 1941 • ญี่ปุ่นบุกไทย 9 จุด!"}
          </div>

          {frame >= Math.max(0, cueFight - 10) && (
            <div style={{ position: "absolute", right: 28, top: 785 }}>
              <StudioSprite
                name="st_landing_ship"
                height={305}
                enterDelay={Math.max(0, cueFight - 10)}
                label="กองเรือยกพลขึ้นบกอ่าวไทย!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: JAN 1942 — WAR DECLARATION TELEGRAM SENT TO LONDON & WASHINGTON!
// ============================================================================
const Shot4WarDeclaration1942: React.FC = () => {
  const frame = useCurrentFrame();
  const cueTelegram = relCue(3, 1);
  const cueBomb = relCue(3, 1);

  return (
    <GeoMapCanvas
      centerLon={6.0}
      centerLat={28.0}
      scale={225}
      pitchDeg={6}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.85, glow: true },
        { ids: COUNTRY_IDS.JAPAN, fill: "#DC2626", opacity: 0.8 },
        { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#1D4ED8", opacity: 0.8, clipBbox: [-12, 49, 4, 61] },
        { ids: COUNTRY_IDS.USA, fill: "#1D4ED8", opacity: 0.78, clipBbox: [-130, 24, -65, 50] },
      ]}
      territoryLabels={[
        { lon: 100.5, lat: 18.5, text: "ไทย", size: 30, color: "#FEF08A" },
        { lon: -1.5, lat: 56.5, text: "อังกฤษ", size: 30, color: "#BFDBFE" },
        { lon: -82.0, lat: 41.0, text: "สหรัฐฯ", size: 31, color: "#BFDBFE" },
      ]}
      renderCustomSvg={({ projection }) => {
        if (frame < cueTelegram) return null;
        const bkk = projection([100.5, 13.75]) || [890, 1080];
        const lon = projection([-0.1, 51.5]) || [560, 860];
        const dc = projection([-77.0, 38.9]) || [310, 950];
        return (
          <g>
            <path
              d={`M ${bkk[0]} ${bkk[1]} Q ${(bkk[0] + lon[0]) / 2} ${lon[1] - 110} ${lon[0]} ${lon[1]}`}
              fill="none"
              stroke="#EF4444"
              strokeWidth={7}
              strokeDasharray="16 10"
            />
            <path
              d={`M ${bkk[0]} ${bkk[1]} Q ${(bkk[0] + dc[0]) / 2} ${dc[1] - 190} ${dc[0]} ${dc[1]}`}
              fill="none"
              stroke="#FACC15"
              strokeWidth={7.5}
              strokeDasharray="16 10"
            />
            <circle cx={dc[0]} cy={dc[1]} r={20} fill="rgba(250,204,21,0.35)" stroke="#FEF08A" strokeWidth={4} />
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
            มกราคม 1942 • ส่งคำประกาศสงครามข้ามโลก!
          </div>

          {frame >= Math.max(0, cueBomb - 10) && (
            <div style={{ position: "absolute", right: 34, top: 810 }}>
              <StudioSprite
                name="st_japan_officer_shock"
                height={375}
                enterDelay={Math.max(0, cueBomb - 10)}
                label="ผูกชะตาเข้ากับระเบิดเวลา!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: WASHINGTON D.C. — SENI PRAMOJ HIDES THE WAR ENVELOPE IN HIS POCKET/DRAWER!
// ============================================================================
const Shot5SeniPramojDrawer: React.FC = () => {
  const frame = useCurrentFrame();
  const cueDrawer = relCue(4, 1);
  const cueAlly = relCue(4, 2);
  const bgScale = interpolate(frame, [0, 480], [1.08, 1.0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#140E0A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_washington_legation_1941.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(12,9,6,0.82) 0%, rgba(0,0,0,0.12) 48%, rgba(10,8,6,0.88) 100%)",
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
        สถานทูตไทยในวอชิงตัน • ไม่ยอมยื่นซองสงคราม!
      </div>

      {frame >= cueAlly && (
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
            สหรัฐฯ ยอมรับ • ไม่ถือว่าประเทศไทยเป็นศัตรู!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 38, top: 680 }}>
        <StudioSprite name="st_thai_envoy" height={405} label="ม.ร.ว.เสนีย์ ปราโมช" />
      </div>

      {frame >= Math.max(0, cueDrawer - 6) && (
        <div style={{ position: "absolute", right: 38, top: 745 }}>
          <StudioSprite
            name="st_secret_envelope"
            height={305}
            enterDelay={Math.max(0, cueDrawer - 6)}
            label="เก็บซ่อนไว้ในลิ้นชัก!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 6: PRIDI INSIDE BANGKOK — UNDERGROUND NETWORK RIGHT UNDER JAPANESE NOSE!
// ============================================================================
const Shot6PridiInsideBangkok: React.FC = () => {
  const frame = useCurrentFrame();
  const cueRadio = relCue(5, 1);
  const cueDeath = relCue(5, 2);

  const pulseR = interpolate(frame % 60, [0, 60], [35, 220]);

  return (
    <GeoMapCanvas
      centerLon={100.55}
      centerLat={14.05}
      scale={3100}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#1E3A8A", opacity: 0.48, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.50,
          lat: 14.35,
          text: "ศูนย์บัญชาการลับ กรุงเทพฯ",
          subtext: "(นายปรีดี พนมยงค์ — รหัส “รูธ”)",
          size: 32,
          color: "#FEF08A",
        },
      ]}
      renderCustomSvg={({ projection }) => {
        const bkk = projection([100.50, 13.75]) || [640, 1020];
        const india = projection([96.5, 18.2]) || [320, 620];
        const china = projection([101.8, 20.5]) || [740, 480];
        return (
          <g>
            <circle cx={bkk[0]} cy={bkk[1]} r={pulseR} fill="none" stroke="#38BDF8" strokeWidth={5} opacity={0.75} />
            <circle cx={bkk[0]} cy={bkk[1]} r={pulseR * 0.55} fill="rgba(56,189,248,0.22)" stroke="#FEF08A" strokeWidth={4} />
            {frame >= cueRadio && (
              <>
                <line x1={bkk[0]} y1={bkk[1]} x2={india[0]} y2={india[1]} stroke="#38BDF8" strokeWidth={6} strokeDasharray="14 9" />
                <line x1={bkk[0]} y1={bkk[1]} x2={china[0]} y2={china[1]} stroke="#38BDF8" strokeWidth={6} strokeDasharray="14 9" />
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
            ตั้งเครือข่ายสายลับใต้จมูกกองทัพญี่ปุ่น!
          </div>

          <div style={{ position: "absolute", left: 38, top: 690 }}>
            <StudioSprite name="st_serithai_agent" height={395} label="ส่งพิกัดลับให้สัมพันธมิตร!" />
          </div>

          {frame >= Math.max(0, cueDeath - 8) && (
            <div style={{ position: "absolute", right: 38, top: 685 }}>
              <StudioSprite
                name="st_japan_officer_shock"
                height={395}
                enterDelay={Math.max(0, cueDeath - 8)}
                label="พลาดนิดเดียว = ประหาร!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: THAI STUDENTS PARACHUTE INTO NORTHERN & ISAN JUNGLES!
// ============================================================================
const Shot7ParachuteJungleSpies: React.FC = () => {
  const frame = useCurrentFrame();
  const cueDrop = relCue(6, 1);
  const cueGuerrilla = relCue(6, 2);

  const dropZones: { lon: number; lat: number; labelLon: number; labelLat: number; name: string }[] = [
    { lon: 100.15, lat: 18.15, labelLon: 99.85, labelLat: 19.05, name: "ค่ายลับแพร่" },
    { lon: 103.95, lat: 17.05, labelLon: 104.25, labelLat: 17.95, name: "เทือกเขาภูพาน" },
    { lon: 101.72, lat: 17.48, labelLon: 101.55, labelLat: 16.45, name: "ค่ายลับเลย" },
  ];

  return (
    <GeoMapCanvas
      centerLon={102.0}
      centerLat={16.8}
      scale={2450}
      pitchDeg={10}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#15803D", opacity: 0.36, glow: true },
      ]}
      territoryLabels={dropZones.map((dz) => ({
        lon: dz.labelLon,
        lat: dz.labelLat,
        text: dz.name,
        size: 28,
        color: "#FEF08A",
      }))}
      renderCustomSvg={({ projection }) => {
        return (
          <g>
            {dropZones.map((dz, idx) => {
              const pt = projection([dz.lon, dz.lat]) || [0, 0];
              return (
                <g key={idx}>
                  <circle cx={pt[0]} cy={pt[1]} r={38} fill="rgba(34,197,94,0.28)" stroke="#4ADE80" strokeWidth={4} strokeDasharray="10 7" />
                  <circle cx={pt[0]} cy={pt[1]} r={11} fill="#FEF08A" stroke="#14532D" strokeWidth={4} />
                </g>
              );
            })}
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
            นักเรียนไทยโดดร่มกู้ชาติกลางป่าลึก!
          </div>

          {frame >= Math.max(0, cueDrop - 12) && (
            <div style={{ position: "absolute", left: 42, top: 665 }}>
              <StudioSprite
                name="st_supply_chute"
                height={395}
                enterDelay={Math.max(0, cueDrop - 12)}
                label="ส่งอาวุธและวิทยุลงป่า!"
              />
            </div>
          )}

          {frame >= Math.max(0, cueGuerrilla - 8) && (
            <div style={{ position: "absolute", right: 40, top: 690 }}>
              <StudioSprite
                name="st_serithai_agent"
                height={390}
                enterDelay={Math.max(0, cueGuerrilla - 8)}
                label="ฝึกพลพรรคเสรีไทยนับหมื่น!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 8: AUG 1945 — PEACE PROCLAMATION VOIDS THE WAR DECLARATION!
// ============================================================================
const Shot8August1945Crisis: React.FC = () => {
  const frame = useCurrentFrame();
  const cueVoid = relCue(7, 1);

  return (
    <GeoMapCanvas
      centerLon={100.7}
      centerLat={13.6}
      scale={1850}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.78, glow: true },
        { ids: COUNTRY_IDS.MYANMAR, fill: "#1D4ED8", opacity: 0.62 },
        { ids: COUNTRY_IDS.MALAYSIA, fill: "#1D4ED8", opacity: 0.62 },
      ]}
      territoryLabels={[
        {
          lon: 100.6,
          lat: 18.2,
          text: frame >= cueVoid ? "ประกาศสันติภาพ 16 ส.ค. 1945!" : "สิงหาคม 1945 • ญี่ปุ่นยอมจำนน!",
          subtext: frame >= cueVoid ? "(คำประกาศสงครามเป็นโมฆะ!)" : "(อังกฤษเตรียมยึดคุมกองทัพไทย!)",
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
            {frame >= cueVoid
              ? "หมากเด็ด! ประกาศสงครามเป็น “โมฆะ” ทันที!"
              : "วิกฤต 1945 • อังกฤษจ่อยึดคุมประเทศไทย!"}
          </div>

          <div style={{ position: "absolute", left: 38, top: 685 }}>
            <StudioSprite name="st_thai_envoy" height={400} label="ทูตไม่เคยยื่นหนังสือ!" />
          </div>

          {frame >= Math.max(0, cueVoid - 6) && (
            <div style={{ position: "absolute", right: 38, top: 720 }}>
              <StudioSprite
                name="st_peace_medal"
                height={335}
                enterDelay={Math.max(0, cueVoid - 6)}
                label="ประกาศสันติภาพกู้ชาติ!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 9: AMERICA BACKS THAILAND — INDEPENDENCE & UN MEMBERSHIP SAVED!
// ============================================================================
const Shot9AmericaBacksThailand: React.FC = () => {
  const frame = useCurrentFrame();
  const cueSaved = relCue(8, 1);

  return (
    <GeoMapCanvas
      centerLon={100.8}
      centerLat={13.6}
      scale={2100}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#10B981", opacity: 0.56, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.6,
          lat: 18.0,
          text: "ประเทศไทยรอดพ้นผู้แพ้สงคราม!",
          subtext: "(รักษาเอกราชครบถ้วน • เข้าสหประชาชาติ)",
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
            สหรัฐฯ ออกโรงหนุน • อังกฤษยอมถอย!
          </div>

          <div style={{ position: "absolute", left: 40, top: 685 }}>
            <StudioSprite name="st_allied_commander" height={400} label="สหรัฐฯ ยืนยันผลงานเสรีไทย!" />
          </div>

          {frame >= Math.max(0, cueSaved - 8) && (
            <div style={{ position: "absolute", right: 38, top: 720 }}>
              <StudioSprite
                name="st_peace_medal"
                height={335}
                enterDelay={Math.max(0, cueSaved - 8)}
                label="เอกราชไทยอยู่รอดสง่างาม!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: TIMELESS PAYOFF — COURAGE & DIPLOMATIC WIT SAVE A SMALL NATION!
// ============================================================================
const Shot10SeriThaiPayoff: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 460], [1950, 2250], { extrapolateRight: "clamp" });

  return (
    <GeoMapCanvas
      centerLon={100.9}
      centerLat={13.5}
      scale={scale}
      pitchDeg={6}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.82, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.7,
          lat: 18.2,
          text: "วีรกรรมขบวนการเสรีไทย (1941–1945)",
          size: 33,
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
            ไหวพริบและความเสียสละ ที่กู้เอกราชชาติไทย!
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
            <StudioSprite name="st_thai_envoy" height={385} label="การทูตเหนือชั้น" />
            <StudioSprite name="st_peace_medal" height={295} label="เอกราชไทย" />
            <StudioSprite name="st_serithai_agent" height={385} label="หัวใจผู้เสียสละ" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MAIN COMPOSITION & THUMBNAIL EXPORT
// ============================================================================
const SCENE_COMPONENTS: React.FC[] = [
  Shot1Ww2LoserParadox,
  Shot2SeriThaiHook,
  Shot3NineLandings1941,
  Shot4WarDeclaration1942,
  Shot5SeniPramojDrawer,
  Shot6PridiInsideBangkok,
  Shot7ParachuteJungleSpies,
  Shot8August1945Crisis,
  Shot9AmericaBacksThailand,
  Shot10SeriThaiPayoff,
];

export const Ep16SeriThaiShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#070B14" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep16_seri_thai_ww2_master.wav")} />

      {timelineData.scenes.map((sc, idx) => {
        const Comp = SCENE_COMPONENTS[idx] || Shot1Ww2LoserParadox;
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

export const Ep16Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontStyles />
      <HighCtrSeriThaiCoverContent />
    </AbsoluteFill>
  );
};
