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
import timelineData from "./ep19_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep19Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrAyutthaya1688CoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#09070B", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={100.55}
        centerLat={13.85}
        scale={2850}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.THAILAND, fill: "#B45309", opacity: 0.48, glow: true },
          { ids: COUNTRY_IDS.MYANMAR, fill: "#334155", opacity: 0.45 },
        ]}
        renderCustomSvg={({ projection }) => {
          const bkk = projection([100.49, 13.74]) || [640, 1020];
          return (
            <g>
              {[56, 122, 192].map((r, i) => (
                <circle
                  key={r}
                  cx={bkk[0]}
                  cy={bkk[1]}
                  r={r}
                  fill={i === 0 ? "rgba(239, 68, 68, 0.30)" : "none"}
                  stroke={i % 2 === 0 ? "#FACC15" : "#EF4444"}
                  strokeWidth={5}
                  strokeDasharray={i >= 1 ? "16 10" : undefined}
                  opacity={0.92 - i * 0.2}
                />
              ))}
              <circle cx={bkk[0]} cy={bkk[1]} r={15} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={5} />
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
            "linear-gradient(to bottom, rgba(8,6,14,0.95) 0%, rgba(16,12,26,0.52) 28%, rgba(0,0,0,0.08) 54%, rgba(28,14,8,0.58) 78%, rgba(8,6,14,0.96) 100%)",
        }}
      />

      {/* Top Curiosity Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 88, left: 24, right: 24, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #1E3A8A 0%, #B45309 52%, #7F1D1D 100%)",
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
            วิกฤตเสียเมืองให้ยุโรป • พ.ศ. 2231
          </div>
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 60,
            lineHeight: 1.16,
            color: "#FEF08A",
            WebkitTextStroke: "17px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 10px 32px rgba(234,179,8,0.6), 0 16px 36px rgba(0,0,0,0.95)",
            whiteSpace: "nowrap",
          }}
        >
          เมื่อฝรั่งเศส... ยึดป้อมบางกอก!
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
          ศึกปิดล้อม 4 เดือน สกัดแผนฮุบอยุธยา!
        </div>
      </div>

      {/* Golden Aura Behind Siamese Commander */}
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
        <StudioSprite name="ay_phetracha_commander" height={405} staticPose label="ทัพไทยล้อม 4 เดือน!" />
        <StudioSprite name="ay_bangkok_star_fort" height={275} staticPose label="ป้อมดาวที่บางกอก!" />
        <StudioSprite name="ay_french_general_shock" height={400} staticPose label="ทัพฝรั่งเศสยอมถอย!" />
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
          วันที่สยามขับไล่กองทัพพระเจ้าหลุยส์ที่ 14!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: PARADOX — LOUIS XIV SEIZES BANGKOK FORTRESS ON CHAO PHRAYA RIVER!
// ============================================================================
const Shot1LouisXivBangkokParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const cueLouis = relCue(0, 1);
  const cueSiege = relCue(0, 2);

  if (frame < 8) {
    return <HighCtrAyutthaya1688CoverContent />;
  }

  const scale = interpolate(frame, [8, 460], [2200, 3100], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={100.55}
      centerLat={13.95}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#B45309", opacity: 0.52, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.55,
          lat: 16.4,
          text: "ป้อมบางกอก • ปากทางสู่กรุงศรีอยุธยา",
          subtext: frame >= cueSiege ? "(ศึกปิดล้อมนาน 4 เดือนเต็ม!)" : "(พ.ศ. 2230–2231 ทัพฝรั่งเศสเข้ายึด!)",
          size: 31,
          color: "#FEF08A",
        },
      ]}
      renderCustomSvg={({ projection }) => {
        const bkk = projection([100.49, 13.74]) || [640, 1020];
        return (
          <g>
            <circle cx={bkk[0]} cy={bkk[1]} r={56} fill="rgba(239,68,68,0.32)" stroke="#FACC15" strokeWidth={5} />
            <circle cx={bkk[0]} cy={bkk[1]} r={14} fill="#FEF08A" stroke="#991B1B" strokeWidth={4} />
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
            {frame >= cueSiege
              ? "มหาศึกปิดล้อม 4 เดือน ชี้ชะตาเอกราชไทย!"
              : "เมื่อ 330 ปีก่อน • ฝรั่งเศสบุกยึดป้อมบางกอก!"}
          </div>

          {frame >= Math.max(8, cueLouis - 6) && (
            <div style={{ position: "absolute", left: 36, top: 695 }}>
              <StudioSprite
                name="ay_french_manowar"
                height={365}
                enterDelay={Math.max(8, cueLouis - 6)}
                label="กองเรือพระเจ้าหลุยส์ที่ 14!"
              />
            </div>
          )}

          {frame >= Math.max(8, cueSiege - 6) && (
            <div style={{ position: "absolute", right: 36, top: 685 }}>
              <StudioSprite
                name="ay_phetracha_commander"
                height={400}
                enterDelay={Math.max(8, cueSiege - 6)}
                label="อยุธยาลุกขึ้นปกป้องแผ่นดิน!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: TROJAN HORSE HOOK — FROM DIPLOMATIC ALLY TO COLONIAL TAKEOVER!
// ============================================================================
const Shot2TrojanHorseHook: React.FC = () => {
  const frame = useCurrentFrame();
  const cueHow = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 400], [1.0, 1.07], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C0806", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_bangkok_star_fort_1688.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(10,8,6,0.82) 0%, rgba(0,0,0,0.14) 46%, rgba(10,8,6,0.88) 100%)",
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
        จากมิตรประเทศ กลายเป็นแผนยึดแผ่นดิน!
      </div>

      <div style={{ position: "absolute", left: 38, top: 685 }}>
        <StudioSprite name="ay_phaulkon_nervous" height={395} label="ดีลลับชักศึกเข้าบ้าน?!" />
      </div>

      {frame >= Math.max(0, cueHow - 8) && (
        <div style={{ position: "absolute", right: 38, top: 685 }}>
          <StudioSprite
            name="ay_siamese_musketeer"
            height={395}
            enterDelay={Math.max(0, cueHow - 8)}
            label="ทัพอยุธยาขับไล่ได้ยังไง?!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: KING NARAI BALANCES DUTCH VOC WITH FRANCE VIA PHAULKON!
// ============================================================================
const Shot3NaraiFranceDiplomacy: React.FC = () => {
  const frame = useCurrentFrame();
  const cuePhaulkon = relCue(2, 2);

  return (
    <GeoMapCanvas
      centerLon={52.0}
      centerLat={26.0}
      scale={310}
      pitchDeg={6}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.85, glow: true },
        { ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8", opacity: 0.8, clipBbox: [-6, 41, 10, 52] },
        { ids: COUNTRY_IDS.NETHERLANDS, fill: "#EA580C", opacity: 0.85, clipBbox: [3, 50, 8, 54] },
      ]}
      territoryLabels={[
        { lon: 88.0, lat: 24.5, text: "กรุงศรีอยุธยา", size: 30, color: "#FEF08A" },
        { lon: 2.0, lat: 55.5, text: "ฝรั่งเศส", size: 29, color: "#BFDBFE" },
      ]}
      renderCustomSvg={({ projection }) => {
        const ayu = projection([100.57, 14.35]) || [860, 1060];
        const par = projection([2.35, 48.85]) || [360, 820];
        return (
          <g>
            <path
              d={`M ${par[0]} ${par[1]} Q ${(par[0] + ayu[0]) / 2} ${ayu[1] + 150} ${ayu[0]} ${ayu[1]}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={7}
              strokeDasharray="16 10"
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
              fontSize: 51,
              whiteSpace: "nowrap",
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            ยุคสมเด็จพระนารายณ์ • ดึงฝรั่งเศสคานดัตช์!
          </div>

          <div style={{ position: "absolute", left: 40, top: 735 }}>
            <StudioSprite name="ay_royal_letter" height={305} label="พระราชสาส์นเชื่อมไมตรี" />
          </div>

          {frame >= Math.max(0, cuePhaulkon - 8) && (
            <div style={{ position: "absolute", right: 38, top: 690 }}>
              <StudioSprite
                name="ay_phaulkon_nervous"
                height={395}
                enterDelay={Math.max(0, cuePhaulkon - 8)}
                label="ออกญาวิไชเยนทร์ (ฟอลคอน)"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: OCT 1687 — 6 FRENCH WARSHIPS & 600 TROOPS DEMAND MERGUI & BANGKOK!
// ============================================================================
const Shot41687FrenchFleetArrives: React.FC = () => {
  const frame = useCurrentFrame();
  const cueForts = relCue(3, 1);

  return (
    <GeoMapCanvas
      centerLon={100.2}
      centerLat={12.8}
      scale={2600}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#D97706", opacity: 0.72, glow: true },
        { ids: COUNTRY_IDS.MYANMAR, fill: "#64748B", opacity: 0.55 },
      ]}
      territoryLabels={[
        { lon: 101.0, lat: 17.8, text: "ป้อมบางกอก (ปากเจ้าพระยา)", size: 30, color: "#FEF08A" },
        { lon: 96.8, lat: 16.2, text: "เมืองท่ามะริด", size: 29, color: "#FCA5A5" },
      ]}
      renderCustomSvg={({ projection }) => {
        const bkk = projection([100.49, 13.74]) || [690, 940];
        const mer = projection([98.60, 12.44]) || [470, 1080];
        return (
          <g>
            {[bkk, mer].map((pt, i) => (
              <g key={i}>
                <circle cx={pt[0]} cy={pt[1]} r={42} fill="rgba(29,78,216,0.35)" stroke="#EF4444" strokeWidth={5} />
                <circle cx={pt[0]} cy={pt[1]} r={12} fill="#FEF08A" stroke="#1E3A8A" strokeWidth={4} />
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
            ตุลาคม 1687 • เรือรบ 6 ลำ บีบยึด 2 จุดตาย!
          </div>

          <div style={{ position: "absolute", right: 34, top: 695 }}>
            <StudioSprite name="ay_french_manowar" height={365} label="ทหารฝรั่งเศสกว่า 600 นาย!" />
          </div>

          {frame >= Math.max(0, cueForts - 8) && (
            <div style={{ position: "absolute", left: 36, top: 745 }}>
              <StudioSprite
                name="ay_bangkok_star_fort"
                height={295}
                enterDelay={Math.max(0, cueForts - 8)}
                label="เข้ายึดป้อมบางกอก!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: STAR FORT CHOKEHOLD ON CHAO PHRAYA + LOPBURI THRONE PLOT!
// ============================================================================
const Shot5BangkokStarFortChokehold: React.FC = () => {
  const frame = useCurrentFrame();
  const cueLopburi = relCue(4, 2);

  return (
    <GeoMapCanvas
      centerLon={100.55}
      centerLat={14.15}
      scale={3500}
      pitchDeg={10}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#991B1B", opacity: 0.45, glow: true },
      ]}
      territoryLabels={[
        { lon: 100.62, lat: 15.25, text: "เมืองลพบุรี", size: 30, color: "#FEF08A" },
        { lon: 100.57, lat: 14.42, text: "กรุงศรีอยุธยา", size: 29, color: "#FFFFFF" },
        { lon: 100.49, lat: 13.45, text: "ป้อมดาวบางกอก (ปิดปากน้ำ!)", size: 30, color: "#FCA5A5" },
      ]}
      renderCustomSvg={({ projection }) => {
        const bkk = projection([100.49, 13.74]) || [640, 1080];
        const lop = projection([100.65, 14.80]) || [670, 860];
        return (
          <g>
            <line x1={bkk[0]} y1={bkk[1]} x2={lop[0]} y2={lop[1]} stroke="#EF4444" strokeWidth={8} strokeDasharray="14 9" />
            <circle cx={bkk[0]} cy={bkk[1]} r={44} fill="rgba(239,68,68,0.32)" stroke="#FACC15" strokeWidth={4.5} />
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
            ป้อมดาวจ่อคอหอยแม่น้ำเจ้าพระยา!
          </div>

          <div style={{ position: "absolute", left: 34, top: 735 }}>
            <StudioSprite name="ay_bangkok_star_fort" height={300} label="คุมเส้นเลือดใหญ่อยุธยา!" />
          </div>

          {frame >= Math.max(0, cueLopburi - 8) && (
            <div style={{ position: "absolute", right: 36, top: 690 }}>
              <StudioSprite
                name="ay_phaulkon_nervous"
                height={395}
                enterDelay={Math.max(0, cueLopburi - 8)}
                label="แผนดึงฝรั่งเศสขึ้นลพบุรี!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: MAY 1688 — PHETRACHA ACTS AT LOPBURI TO STOP THE PLOT!
// ============================================================================
const Shot6NaraiIllnessPhetrachaMoves: React.FC = () => {
  const frame = useCurrentFrame();
  const cueMove = relCue(5, 1);

  return (
    <GeoMapCanvas
      centerLon={100.62}
      centerLat={14.35}
      scale={3300}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#D97706", opacity: 0.72, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.62,
          lat: 17.6,
          text: "พฤษภาคม 1688 • สกัดแผนลับที่เมืองลพบุรี!",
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
            แผนลับแตก! ออกพระเพทราชาชิงสกัดทันที!
          </div>

          <div style={{ position: "absolute", right: 38, top: 690 }}>
            <StudioSprite name="ay_phaulkon_nervous" height={395} label="แผนลับถูกเปิดโปง!" />
          </div>

          {frame >= Math.max(0, cueMove - 8) && (
            <div style={{ position: "absolute", left: 36, top: 680 }}>
              <StudioSprite
                name="ay_phetracha_commander"
                height={405}
                enterDelay={Math.max(0, cueMove - 8)}
                label="ออกพระเพทราชาคุมสถานการณ์!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: DESFARGES BARRICADES IN BANGKOK FORT; 40,000 SIAMESE TROOPS ENCIRCLE!
// ============================================================================
const Shot7DesfargesRetreatsToFort: React.FC = () => {
  const frame = useCurrentFrame();
  const cue40k = relCue(6, 2);
  const bgScale = interpolate(frame, [0, 460], [1.07, 1.0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D0806", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_bangkok_star_fort_1688.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(10,7,5,0.82) 0%, rgba(0,0,0,0.12) 48%, rgba(10,7,5,0.88) 100%)",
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
        กองทัพอยุธยา 40,000 นาย ปิดล้อมป้อมบางกอก!
      </div>

      <div style={{ position: "absolute", right: 36, top: 685 }}>
        <StudioSprite name="ay_french_general_shock" height={400} label="นายพลเดฟาร์จถอยเข้าป้อม!" />
      </div>

      {frame >= Math.max(0, cue40k - 8) && (
        <div style={{ position: "absolute", left: 36, top: 685 }}>
          <StudioSprite
            name="ay_siamese_musketeer"
            height={395}
            enterDelay={Math.max(0, cue40k - 8)}
            label="ล้อมป้อมดาวทุกทิศทาง!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: THE 4-MONTH SIEGE — RIVER CHAIN BLOCKADE & SIAMESE CANNONS!
// ============================================================================
const Shot8FourMonthSiege1688: React.FC = () => {
  const frame = useCurrentFrame();
  const cueChain = relCue(7, 1);
  const cueStarve = relCue(7, 2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D0806", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_bangkok_star_fort_1688.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.08) brightness(0.86)" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(12,8,6,0.84) 0%, rgba(180,83,9,0.12) 48%, rgba(12,8,6,0.90) 100%)",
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
        ระดมปืนใหญ่ & ขึงโซ่ขวางแม่น้ำนาน 4 เดือน!
      </div>

      {frame >= cueChain && (
        <div style={{ position: "absolute", top: 248, left: 32, right: 32, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              background: "rgba(146, 64, 14, 0.94)",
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
            ตอกเสา-ขึงโซ่ปิดปากน้ำ • ตัดเสบียงฝรั่งเศสสิ้นเชิง!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 36, top: 725 }}>
        <StudioSprite name="ay_bronze_cannon" height={325} label="ปืนใหญ่ไทยกดดันป้อมดาว!" />
      </div>

      {frame >= Math.max(0, cueStarve - 8) && (
        <div style={{ position: "absolute", right: 36, top: 685 }}>
          <StudioSprite
            name="ay_french_general_shock"
            height={400}
            enterDelay={Math.max(0, cueStarve - 8)}
            label="ขาดเสบียง • ขอยอมเจรจา!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: NOV 1688 — FRENCH FORCES WITHDRAW FOREVER; SIAM STAYS FREE!
// ============================================================================
const Shot9FrenchExpelledSovereignty: React.FC = () => {
  const frame = useCurrentFrame();
  const cueFree = relCue(8, 1);

  return (
    <GeoMapCanvas
      centerLon={100.75}
      centerLat={13.55}
      scale={2350}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#10B981", opacity: 0.54, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.7,
          lat: 18.6,
          text: "พฤศจิกายน 1688 • ฝรั่งเศสถอนทัพพ้นสยาม!",
          subtext: "(อยุธยารอดพ้นการเป็นฐานอาณานิคมตะวันตก!)",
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
            ขับไล่ทัพต่างชาติพ้นป้อมบางกอกสำเร็จ!
          </div>

          <div style={{ position: "absolute", left: 36, top: 685 }}>
            <StudioSprite name="ay_phetracha_commander" height={400} label="รักษาเอกราชกรุงศรีอยุธยา!" />
          </div>

          {frame >= Math.max(0, cueFree - 8) && (
            <div style={{ position: "absolute", right: 36, top: 695 }}>
              <StudioSprite
                name="ay_french_manowar"
                height={355}
                flipX
                enterDelay={Math.max(0, cueFree - 8)}
                label="แล่นเรือถอนทัพกลับยุโรป!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: TIMELESS LESSON PAYOFF — NEVER HAND OVER THE KEYS TO YOUR KINGDOM!
// ============================================================================
const Shot101688LessonPayoff: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 420], [1950, 2250], { extrapolateRight: "clamp" });

  return (
    <GeoMapCanvas
      centerLon={100.8}
      centerLat={13.9}
      scale={scale}
      pitchDeg={6}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.82, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.75,
          lat: 17.2,
          text: "บทเรียนป้อมบางกอก (พ.ศ. 2231 / ค.ศ. 1688)",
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
            ห้ามยกกุญแจบ้านเมืองให้มหาอำนาจถือเด็ดขาด!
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
            <StudioSprite name="ay_phetracha_commander" height={390} label="ความเด็ดขาด" />
            <StudioSprite name="ay_bangkok_star_fort" height={265} label="ป้อมปราการชาติ" />
            <StudioSprite name="ay_siamese_musketeer" height={385} label="ทหารกล้าอยุธยา" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

const SCENE_COMPONENTS: React.FC[] = [
  Shot1LouisXivBangkokParadox,
  Shot2TrojanHorseHook,
  Shot3NaraiFranceDiplomacy,
  Shot41687FrenchFleetArrives,
  Shot5BangkokStarFortChokehold,
  Shot6NaraiIllnessPhetrachaMoves,
  Shot7DesfargesRetreatsToFort,
  Shot8FourMonthSiege1688,
  Shot9FrenchExpelledSovereignty,
  Shot101688LessonPayoff,
];

export const Ep19Ayutthaya1688Short: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#09070B" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep19_ayutthaya_1688_siege_master.wav")} />

      {timelineData.scenes.map((sc, idx) => {
        const Comp = SCENE_COMPONENTS[idx] || Shot1LouisXivBangkokParadox;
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

export const Ep19Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontStyles />
      <HighCtrAyutthaya1688CoverContent />
    </AbsoluteFill>
  );
};
