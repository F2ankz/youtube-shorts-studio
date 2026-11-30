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
import timelineData from "./ep20_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep20Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrColdWarCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060B08", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={102.6}
        centerLat={13.9}
        scale={2250}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.THAILAND, fill: "#15803D", opacity: 0.48, glow: true },
          { ids: COUNTRY_IDS.CAMBODIA, fill: "#991B1B", opacity: 0.52 },
          { ids: COUNTRY_IDS.VIETNAM, fill: "#7F1D1D", opacity: 0.48 },
          { ids: COUNTRY_IDS.LAOS, fill: "#7F1D1D", opacity: 0.45 },
        ]}
        renderCustomSvg={({ projection }) => {
          const aran = projection([102.50, 13.69]) || [650, 990];
          const bkk = projection([100.50, 13.75]) || [490, 985];
          const cb = projection([105.22, 14.32]) || [865, 935];
          return (
            <g>
              <line x1={aran[0]} y1={aran[1]} x2={bkk[0]} y2={bkk[1]} stroke="#EF4444" strokeWidth={7} strokeDasharray="15 10" />
              {[52, 115, 180].map((r, i) => (
                <circle
                  key={r}
                  cx={cb[0]}
                  cy={cb[1]}
                  r={r}
                  fill={i === 0 ? "rgba(250, 204, 21, 0.28)" : "none"}
                  stroke={i % 2 === 0 ? "#FACC15" : "#EF4444"}
                  strokeWidth={5}
                  strokeDasharray={i >= 1 ? "15 10" : undefined}
                  opacity={0.92 - i * 0.2}
                />
              ))}
              <circle cx={aran[0]} cy={aran[1]} r={15} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={5} />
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
            "linear-gradient(to bottom, rgba(5,10,7,0.95) 0%, rgba(10,20,14,0.52) 28%, rgba(0,0,0,0.08) 54%, rgba(28,14,8,0.58) 78%, rgba(5,10,7,0.96) 100%)",
        }}
      />

      {/* Top Curiosity Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 88, left: 24, right: 24, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #14532D 0%, #B45309 52%, #7F1D1D 100%)",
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
            สมรภูมิเดือดสงครามเย็น • ชายแดนไทย
          </div>
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 59,
            lineHeight: 1.16,
            color: "#FEF08A",
            WebkitTextStroke: "17px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 10px 32px rgba(234,179,8,0.6), 0 16px 36px rgba(0,0,0,0.95)",
            whiteSpace: "nowrap",
          }}
        >
          เคยขู่จะยึดกรุงเทพฯ... ใน 7 วัน!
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
          ศึกเดือด “ช่องบก” หยุดทัพประชิดชายแดน!
        </div>
      </div>

      {/* Golden Aura Behind Thai Ranger */}
      <div
        style={{
          position: "absolute",
          left: 18,
          top: 585,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.46) 0%, rgba(250,204,21,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Cute Full-Body Chibi Hero Trio */}
      <div
        style={{
          position: "absolute",
          top: 585,
          left: 22,
          right: 22,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <StudioSprite name="cb_thai_ranger" height={405} staticPose label="ทหารพรานไทยยืนหยัด!" />
        <StudioSprite name="cb_t54_tank" height={275} staticPose label="หยุดรถถังที่ชายแดน!" />
        <StudioSprite name="cb_invading_general_shock" height={400} staticPose label="เจาะแนวรับไทยไม่เข้า!" />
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
            background: "linear-gradient(135deg, #14532D 0%, #7F1D1D 100%)",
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
          10 ปีที่ทหารกล้าและการทูตไทยปกป้องแผ่นดิน!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: PARADOX — THREAT TO SEIZE BANGKOK IN 7 DAYS ONLY 250KM AWAY!
// ============================================================================
const Shot1Bangkok7DaysThreatParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const cue250km = relCue(0, 1);
  const cueStopped = relCue(0, 2);

  if (frame < 8) {
    return <HighCtrColdWarCoverContent />;
  }

  const scale = interpolate(frame, [8, 460], [2050, 2750], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={102.1}
      centerLat={14.0}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#15803D", opacity: 0.48, glow: true },
        { ids: COUNTRY_IDS.CAMBODIA, fill: "#991B1B", opacity: 0.55 },
      ]}
      territoryLabels={[
        {
          lon: 101.8,
          lat: 16.9,
          text: frame >= cueStopped ? "ไทยสกัดกั้นอยู่หมัดนาน 10 ปี!" : "อรัญประเทศ → กรุงเทพฯ (เพียง 250 กม.!)",
          subtext: frame >= cueStopped ? "(ไม่เสียอธิปไตยแม้แต่ตารางนิ้วเดียว!)" : "(คำขู่บุกยึดกรุงเทพฯ ใน 7 วัน!)",
          size: 31,
          color: "#FEF08A",
        },
      ]}
      renderCustomSvg={({ projection }) => {
        const aran = projection([102.50, 13.69]) || [710, 1020];
        const bkk = projection([100.50, 13.75]) || [520, 1010];
        return (
          <g>
            <line x1={aran[0]} y1={aran[1]} x2={bkk[0]} y2={bkk[1]} stroke="#EF4444" strokeWidth={8} strokeDasharray="16 10" />
            <circle cx={aran[0]} cy={aran[1]} r={42} fill="rgba(250,204,21,0.32)" stroke="#FACC15" strokeWidth={5} />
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
            {frame >= cueStopped
              ? "สกัดอยู่หมัด 10 ปี • รักษาแผ่นดินไทย!"
              : "ยุคสงครามเย็น • คำขู่ยึดกรุงเทพฯ ใน 7 วัน!"}
          </div>

          {frame >= Math.max(8, cue250km - 6) && (
            <div style={{ position: "absolute", right: 36, top: 690 }}>
              <StudioSprite
                name="cb_invading_general_shock"
                height={395}
                enterDelay={Math.max(8, cue250km - 6)}
                label={frame >= cueStopped ? "บุกผ่านแนวไทยไม่ได้!" : "ทัพใหญ่ประชิดชายแดน!"}
              />
            </div>
          )}

          {frame >= Math.max(8, cueStopped - 6) && (
            <div style={{ position: "absolute", left: 36, top: 685 }}>
              <StudioSprite
                name="cb_thai_ranger"
                height={400}
                enterDelay={Math.max(8, cueStopped - 6)}
                label="ปราการเหล็กชายแดนไทย!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: HOOK — LAST DOMINO FRONTLINE AT NON MAK MUN & CHONG BOK!
// ============================================================================
const Shot2DominoFrontlineHook: React.FC = () => {
  const frame = useCurrentFrame();
  const cueBattle = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 400], [1.0, 1.07], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#070C08", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_chong_bok_jungle_hill_1987.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(6,12,8,0.82) 0%, rgba(0,0,0,0.14) 46%, rgba(6,12,8,0.88) 100%)",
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
        ด่านหน้าสุดท้าย • โนนหมากมุ่น & ช่องบก!
      </div>

      <div style={{ position: "absolute", left: 38, top: 685 }}>
        <StudioSprite name="cb_thai_ranger" height={400} label="ทหารพรานชุดดำแนวหน้า!" />
      </div>

      {frame >= Math.max(0, cueBattle - 8) && (
        <div style={{ position: "absolute", right: 38, top: 690 }}>
          <StudioSprite
            name="cb_artillery_crew"
            height={395}
            enterDelay={Math.max(0, cueBattle - 8)}
            label="ปืนใหญ่ไทยพร้อมยิงสกัด!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: LATE 1978 — INVASION OF CAMBODIA PUSHES TANKS TO THAI BORDER!
// ============================================================================
const Shot3Dec1978CambodiaInvasion: React.FC = () => {
  const frame = useCurrentFrame();
  const cueTanks = relCue(2, 1);

  return (
    <GeoMapCanvas
      centerLon={103.6}
      centerLat={13.5}
      scale={1750}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#15803D", opacity: 0.72, glow: true },
        { ids: COUNTRY_IDS.CAMBODIA, fill: "#DC2626", opacity: 0.72 },
        { ids: COUNTRY_IDS.VIETNAM, fill: "#991B1B", opacity: 0.72 },
        { ids: COUNTRY_IDS.LAOS, fill: "#7F1D1D", opacity: 0.65 },
      ]}
      territoryLabels={[
        { lon: 100.8, lat: 16.5, text: "ประเทศไทย", size: 31, color: "#FEF08A" },
        { lon: 103.6, lat: 10.1, text: "กัมพูชา (1979)", size: 29, color: "#FCA5A5" },
      ]}
      renderCustomSvg={({ projection }) => {
        const sgn = projection([106.6, 10.8]) || [880, 1180];
        const pnh = projection([104.9, 11.55]) || [780, 1130];
        const bor = projection([102.55, 13.69]) || [640, 990];
        return (
          <g>
            <path
              d={`M ${sgn[0]} ${sgn[1]} L ${pnh[0]} ${pnh[1]} L ${bor[0]} ${bor[1]}`}
              fill="none"
              stroke="#7F1D1D"
              strokeWidth={13}
              strokeLinecap="round"
            />
            <path
              d={`M ${sgn[0]} ${sgn[1]} L ${pnh[0]} ${pnh[1]} L ${bor[0]} ${bor[1]}`}
              fill="none"
              stroke="#EF4444"
              strokeWidth={7}
              strokeDasharray="15 9"
              strokeLinecap="round"
            />
            <circle cx={bor[0]} cy={bor[1]} r={24} fill="rgba(239,68,68,0.35)" stroke="#FEF08A" strokeWidth={4} />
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
            ปี 1979 • กองทัพรถถังรุกประชิดชายแดนไทย!
          </div>

          {frame >= Math.max(0, cueTanks - 8) && (
            <div style={{ position: "absolute", right: 34, top: 735 }}>
              <StudioSprite
                name="cb_t54_tank"
                height={310}
                enterDelay={Math.max(0, cueTanks - 8)}
                label="รถถังประชิดชายแดนตะวันออก!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: ARANYAPRATHET FLAT CORRIDOR — ANTI-TANK DITCHES & ARTILLERY WALL!
// ============================================================================
const Shot4Aranyaprathet250kmDanger: React.FC = () => {
  const frame = useCurrentFrame();
  const cueDefense = relCue(3, 1);

  return (
    <GeoMapCanvas
      centerLon={101.6}
      centerLat={13.85}
      scale={3350}
      pitchDeg={10}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#15803D", opacity: 0.44, glow: true },
        { ids: COUNTRY_IDS.CAMBODIA, fill: "#991B1B", opacity: 0.48 },
      ]}
      territoryLabels={[
        {
          lon: 101.6,
          lat: 16.85,
          text: "แนวป้องกันอรัญประเทศ (ห่างกรุงเทพฯ 250 กม.)",
          subtext: "(ขุดคูต่อสู้รถถัง & วางแนวปืนใหญ่สกัดกั้น!)",
          size: 30,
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
            อรัญประเทศ • ที่ราบเปิดโล่งสู่กรุงเทพฯ!
          </div>

          <div style={{ position: "absolute", right: 34, top: 745 }}>
            <StudioSprite name="cb_t54_tank" height={305} label="สกัดรถถังด้วยคูต่อสู้รถถัง!" />
          </div>

          {frame >= Math.max(0, cueDefense - 8) && (
            <div style={{ position: "absolute", left: 38, top: 690 }}>
              <StudioSprite
                name="cb_artillery_crew"
                height={395}
                enterDelay={Math.max(0, cueDefense - 8)}
                label="ระดมปืนใหญ่คุมพื้นที่!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: THAI-CHINA-ASEAN DIPLOMATIC PINCER FORCES A TWO-FRONT DILEMMA!
// ============================================================================
const Shot5ThaiChinaStrategicHandshake: React.FC = () => {
  const frame = useCurrentFrame();
  const cueNorth = relCue(4, 1);

  return (
    <GeoMapCanvas
      centerLon={104.5}
      centerLat={19.5}
      scale={950}
      pitchDeg={7}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.82, glow: true },
        { ids: COUNTRY_IDS.CHINA, fill: "#0284C7", opacity: 0.68 },
        { ids: COUNTRY_IDS.VIETNAM, fill: "#DC2626", opacity: 0.78 },
        { ids: COUNTRY_IDS.CAMBODIA, fill: "#B91C1C", opacity: 0.7 },
      ]}
      territoryLabels={[
        { lon: 104.5, lat: 26.5, text: "จีน (กดดันแนวรบด้านเหนือ!)", size: 30, color: "#E0F2FE" },
        { lon: 100.8, lat: 15.8, text: "ไทย & อาเซียน", size: 30, color: "#FEF08A" },
      ]}
      renderCustomSvg={({ projection }) => {
        if (frame < cueNorth) return null;
        const cn = projection([106.8, 23.6]) || [710, 740];
        const vn = projection([105.8, 21.0]) || [685, 810];
        return (
          <g>
            <line x1={cn[0]} y1={cn[1]} x2={vn[0]} y2={vn[1]} stroke="#38BDF8" strokeWidth={9} strokeDasharray="14 8" />
            <circle cx={vn[0]} cy={vn[1]} r={26} fill="rgba(56,189,248,0.32)" stroke="#FEF08A" strokeWidth={4} />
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
            หมากการทูตไทย-จีน • บีบให้พะวงศึก 2 ด้าน!
          </div>

          <div style={{ position: "absolute", left: 38, top: 685 }}>
            <StudioSprite name="cb_thai_diplomat" height={400} label="ผนึกกำลังจีน-อาเซียน-UN!" />
          </div>

          {frame >= Math.max(0, cueNorth - 8) && (
            <div style={{ position: "absolute", right: 36, top: 685 }}>
              <StudioSprite
                name="cb_invading_general_shock"
                height={395}
                enterDelay={Math.max(0, cueNorth - 8)}
                label="ถูกบีบทั้งเหนือและตะวันตก!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: JUNE 1980 — BATTLE OF BAN NON MAK MUN REPELLED BY THAI FORCES & JETS!
// ============================================================================
const Shot6NonMakMunRepelled: React.FC = () => {
  const frame = useCurrentFrame();
  const cueJets = relCue(5, 1);

  return (
    <GeoMapCanvas
      centerLon={102.55}
      centerLat={13.95}
      scale={3350}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#15803D", opacity: 0.48, glow: true },
        { ids: COUNTRY_IDS.CAMBODIA, fill: "#991B1B", opacity: 0.48 },
      ]}
      territoryLabels={[
        {
          lon: 102.45,
          lat: 15.65,
          text: "สมรภูมิบ้านโนนหมากมุ่น (มิ.ย. 1980)",
          subtext: "(ทหารไทยและฝูงบินรบผลักดันพ้นชายแดน!)",
          size: 30,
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
            มิถุนายน 1980 • ปะทะเดือดที่บ้านโนนหมากมุ่น!
          </div>

          <div style={{ position: "absolute", left: 36, top: 685 }}>
            <StudioSprite name="cb_thai_ranger" height={400} label="ตอบโต้ผู้รุกล้ำอธิปไตย!" />
          </div>

          {frame >= Math.max(0, cueJets - 8) && (
            <div style={{ position: "absolute", right: 34, top: 700 }}>
              <StudioSprite
                name="cb_f5_jet"
                height={345}
                enterDelay={Math.max(0, cueJets - 8)}
                label="ฝูงบินรบไทยสนับสนุนเต็มกำลัง!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: 1985–1987 — FIERCE JUNGLE HILLTOP ASSAULTS AT CHONG BOK!
// ============================================================================
const Shot7ChongBokHilltopHell: React.FC = () => {
  const frame = useCurrentFrame();
  const cueClimb = relCue(6, 2);
  const bgScale = interpolate(frame, [0, 480], [1.08, 1.0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B08", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_chong_bok_jungle_hill_1987.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(6,10,8,0.82) 0%, rgba(0,0,0,0.12) 48%, rgba(6,10,8,0.88) 100%)",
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
        สมรภูมิช่องบก • ไต่หน้าผาฝ่าดงระเบิดชิงเนิน!
      </div>

      <div style={{ position: "absolute", left: 34, top: 735 }}>
        <StudioSprite name="cb_bunker_sandbag" height={310} label="บังเกอร์และอุโมงค์บนยอดเนิน!" />
      </div>

      {frame >= Math.max(0, cueClimb - 8) && (
        <div style={{ position: "absolute", right: 36, top: 685 }}>
          <StudioSprite
            name="cb_thai_ranger"
            height={400}
            enterDelay={Math.max(0, cueClimb - 8)}
            label="ทหารหลัก & ทหารพรานบุกชิงคืน!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: 1987 — HILL 500 RECAPTURED & SOVEREIGNTY FULLY RESTORED!
// ============================================================================
const Shot8Hill500Victory: React.FC = () => {
  const frame = useCurrentFrame();
  const cueHill500 = relCue(7, 1);

  return (
    <GeoMapCanvas
      centerLon={104.9}
      centerLat={14.55}
      scale={3250}
      pitchDeg={10}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#10B981", opacity: 0.5, glow: true },
        { ids: COUNTRY_IDS.LAOS, fill: "#475569", opacity: 0.45 },
        { ids: COUNTRY_IDS.CAMBODIA, fill: "#475569", opacity: 0.45 },
      ]}
      territoryLabels={[
        {
          lon: 104.7,
          lat: 17.3,
          text: "สมรภูมิช่องบก • เนิน 500 (จ.อุบลราชธานี)",
          subtext: "(ปี 1987 ผลักดันผู้รุกรานพ้นแผ่นดินไทยสำเร็จ!)",
          size: 30,
          color: "#FEF08A",
        },
      ]}
      renderCustomSvg={({ projection }) => {
        const cb = projection([105.22, 14.32]) || [710, 1020];
        return (
          <g>
            <circle cx={cb[0]} cy={cb[1]} r={58} fill="rgba(250,204,21,0.32)" stroke="#FACC15" strokeWidth={5} />
            <circle cx={cb[0]} cy={cb[1]} r={15} fill="#FEF08A" stroke="#14532D" strokeWidth={4} />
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
            ปี 1987 • ยึด “เนิน 500” ทวงคืนแผ่นดินไทย!
          </div>

          <div style={{ position: "absolute", left: 36, top: 685 }}>
            <StudioSprite name="cb_thai_ranger" height={400} label="สดุดีวีรบุรุษผู้สละชีพ!" />
          </div>

          {frame >= Math.max(0, cueHill500 - 8) && (
            <div style={{ position: "absolute", right: 36, top: 700 }}>
              <StudioSprite
                name="cb_border_marker"
                height={375}
                enterDelay={Math.max(0, cueHill500 - 8)}
                label="พิทักษ์หลักเขตแดนไทย!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 9: 1989 — FOREIGN TROOPS WITHDRAW; BATTLEFIELDS BECOME MARKETPLACES!
// ============================================================================
const Shot91989WithdrawalMarketplace: React.FC = () => {
  const frame = useCurrentFrame();
  const cueMarket = relCue(8, 1);

  return (
    <GeoMapCanvas
      centerLon={102.3}
      centerLat={14.0}
      scale={1850}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#10B981", opacity: 0.56, glow: true },
        { ids: COUNTRY_IDS.CAMBODIA, fill: "#0284C7", opacity: 0.45 },
        { ids: COUNTRY_IDS.VIETNAM, fill: "#0284C7", opacity: 0.45 },
        { ids: COUNTRY_IDS.LAOS, fill: "#0284C7", opacity: 0.45 },
      ]}
      territoryLabels={[
        {
          lon: 101.8,
          lat: 20.4,
          text: "ปี 1989 • เปลี่ยนสนามรบเป็นสนามการค้า!",
          subtext: "(กองกำลังต่างชาติถอนทัพกลับทั้งหมด)",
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
              fontSize: 47,
              whiteSpace: "nowrap",
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            ปี 1989 ถอนทหาร • เปลี่ยนสนามรบเป็นสนามการค้า!
          </div>

          <div style={{ position: "absolute", left: 38, top: 685 }}>
            <StudioSprite name="cb_thai_diplomat" height={400} label="เปิดยุคเศรษฐกิจรุ่งเรือง!" />
          </div>

          {frame >= Math.max(0, cueMarket - 8) && (
            <div style={{ position: "absolute", right: 36, top: 700 }}>
              <StudioSprite
                name="cb_border_marker"
                height={375}
                enterDelay={Math.max(0, cueMarket - 8)}
                label="ชายแดนไทยกลับสู่สันติสุข!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: COLD WAR SHIELD PAYOFF — PEACE BOUGHT BY BRAVERY & DIPLOMACY!
// ============================================================================
const Shot10ColdWarShieldPayoff: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 420], [1950, 2250], { extrapolateRight: "clamp" });

  return (
    <GeoMapCanvas
      centerLon={100.9}
      centerLat={13.9}
      scale={scale}
      pitchDeg={6}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.82, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.8,
          lat: 17.5,
          text: "สดุดีทหารกล้าชายแดนไทย (1979–1989)",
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
            สันติภาพวันนี้ แลกมาด้วยหัวใจผู้กล้าและการทูต!
          </div>

          <div
            style={{
              position: "absolute",
              top: 685,
              left: 22,
              right: 22,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <StudioSprite name="cb_thai_ranger" height={390} label="ทหารกล้าแนวหน้า" />
            <StudioSprite name="cb_border_marker" height={350} label="อธิปไตยไทย" />
            <StudioSprite name="cb_thai_diplomat" height={390} label="การทูตเฉียบคม" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

const SCENE_COMPONENTS: React.FC[] = [
  Shot1Bangkok7DaysThreatParadox,
  Shot2DominoFrontlineHook,
  Shot3Dec1978CambodiaInvasion,
  Shot4Aranyaprathet250kmDanger,
  Shot5ThaiChinaStrategicHandshake,
  Shot6NonMakMunRepelled,
  Shot7ChongBokHilltopHell,
  Shot8Hill500Victory,
  Shot91989WithdrawalMarketplace,
  Shot10ColdWarShieldPayoff,
];

export const Ep20ColdWarBorderShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060B08" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep20_coldwar_thailand_frontline_master.wav")} />

      {timelineData.scenes.map((sc, idx) => {
        const Comp = SCENE_COMPONENTS[idx] || Shot1Bangkok7DaysThreatParadox;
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

export const Ep20Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontStyles />
      <HighCtrColdWarCoverContent />
    </AbsoluteFill>
  );
};
