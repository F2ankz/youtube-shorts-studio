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
import timelineData from "./ep18_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep18Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrTaksinCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#090705", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={101.1}
        centerLat={13.5}
        scale={2650}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.THAILAND, fill: "#B45309", opacity: 0.48, glow: true },
          { ids: COUNTRY_IDS.MYANMAR, fill: "#7F1D1D", opacity: 0.46 },
          { ids: COUNTRY_IDS.CAMBODIA, fill: "#1E293B", opacity: 0.46 },
        ]}
        renderCustomSvg={({ projection }) => {
          const chan = projection([102.10, 12.61]) || [860, 1140];
          const ayu = projection([100.57, 14.35]) || [620, 860];
          return (
            <g>
              <path
                d={`M ${chan[0]} ${chan[1]} Q ${chan[0] - 160} ${chan[1] + 50} ${ayu[0]} ${ayu[1]}`}
                fill="none"
                stroke="#FACC15"
                strokeWidth={8}
                strokeDasharray="18 11"
              />
              {[52, 115, 180].map((r, i) => (
                <circle
                  key={r}
                  cx={ayu[0]}
                  cy={ayu[1]}
                  r={r}
                  fill={i === 0 ? "rgba(250, 204, 21, 0.28)" : "none"}
                  stroke={i % 2 === 0 ? "#FACC15" : "#EF4444"}
                  strokeWidth={5}
                  strokeDasharray={i >= 1 ? "15 10" : undefined}
                  opacity={0.92 - i * 0.2}
                />
              ))}
              <circle cx={ayu[0]} cy={ayu[1]} r={15} fill="#FEF08A" stroke="#7F1D1D" strokeWidth={5} />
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
            "linear-gradient(to bottom, rgba(8,5,4,0.95) 0%, rgba(18,10,6,0.52) 28%, rgba(0,0,0,0.08) 54%, rgba(28,14,6,0.58) 78%, rgba(8,5,4,0.96) 100%)",
        }}
      />

      {/* Top Curiosity Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 88, left: 24, right: 24, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #7F1D1D 0%, #B45309 52%, #991B1B 100%)",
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
            ยุทธศาสตร์กู้ชาติสายฟ้าแลบ • พ.ศ. 2310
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
          ทหารแค่ 500... กู้ชาติใน 7 เดือน!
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
          ความลับแผน “ทุบหม้อข้าว” พลิกแผ่นดินไทย!
        </div>
      </div>

      {/* Golden Aura Behind King Taksin */}
      <div
        style={{
          position: "absolute",
          left: 16,
          top: 585,
          width: 410,
          height: 410,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.48) 0%, rgba(250,204,21,0) 70%)",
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
        <StudioSprite name="tk_king_taksin" height={405} staticPose label="เริ่มจากทหาร 500 นาย!" />
        <StudioSprite name="tk_smashed_rice_pot" height={280} staticPose label="ทุบหม้อข้าวตีเมือง!" />
        <StudioSprite name="tk_burmese_general_shock" height={405} staticPose label="พม่าตั้งตัวไม่ทัน!" />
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
            background: "linear-gradient(135deg, #7F1D1D 0%, #1C1917 100%)",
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
          ปฏิบัติการกู้แผ่นดินที่เร็วที่สุดในประวัติศาสตร์!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: PARADOX — EXPECTED DECADES, RECONQUERED IN 7 MONTHS WITH 500 MEN!
// ============================================================================
const Shot17MonthsImpossibleParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const cueRuin = relCue(0, 1);
  const cueTaksin = relCue(0, 2);

  if (frame < 8) {
    return <HighCtrTaksinCoverContent />;
  }

  const scale = interpolate(frame, [8, 460], [1950, 2650], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={100.8}
      centerLat={14.0}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: frame >= cueTaksin ? "#F59E0B" : "#991B1B", opacity: 0.56, glow: true },
        { ids: COUNTRY_IDS.MYANMAR, fill: "#7F1D1D", opacity: 0.5 },
      ]}
      territoryLabels={[
        {
          lon: 100.6,
          lat: 16.8,
          text: frame >= cueTaksin ? "กู้เอกราชสำเร็จใน 7 เดือน!" : "เมษายน 1767 • กรุงศรีอยุธยาแตก!",
          subtext: frame >= cueTaksin ? "(เริ่มจากทหารกล้าเพียง 500 นาย!)" : "(ต่างชาติคาดว่าต้องใช้เวลาฟื้นนับสิบปี)",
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
            {frame >= cueTaksin
              ? "จากทหาร 500 นาย • กู้แผ่นดินคืนใน 7 เดือน!"
              : "พ.ศ. 2310 • วันที่แผ่นดินสยามล่มสลาย!"}
          </div>

          {frame >= Math.max(8, cueRuin - 6) && (
            <div style={{ position: "absolute", right: 38, top: 695 }}>
              <StudioSprite
                name="tk_burmese_general_shock"
                height={390}
                enterDelay={Math.max(8, cueRuin - 6)}
                label={frame >= cueTaksin ? "พม่าคาดไม่ถึง!" : "คุมจุดยุทธศาสตร์ไว้!"}
              />
            </div>
          )}

          {frame >= Math.max(8, cueTaksin - 6) && (
            <div style={{ position: "absolute", left: 36, top: 685 }}>
              <StudioSprite
                name="tk_king_taksin"
                height={400}
                enterDelay={Math.max(8, cueTaksin - 6)}
                label="สมเด็จพระเจ้าตากสิน!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: HOOK — HOW DID 500 WARRIORS DEFEAT A VAST OCCUPYING ARMY?
// ============================================================================
const Shot2500WarriorsHook: React.FC = () => {
  const frame = useCurrentFrame();
  const cueBlitz = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 400], [1.0, 1.07], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0806", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_chantaburi_night_rain_1767.jpg")}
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
        ยุทธศาสตร์สายฟ้าแลบ พลิกชะตาแผ่นดิน!
      </div>

      <div style={{ position: "absolute", left: 38, top: 680 }}>
        <StudioSprite name="tk_king_taksin" height={405} label="ผู้นำทัพกล้า 500 นาย!" />
      </div>

      {frame >= Math.max(0, cueBlitz - 8) && (
        <div style={{ position: "absolute", right: 38, top: 690 }}>
          <StudioSprite
            name="tk_thai_warrior"
            height={390}
            enterDelay={Math.max(0, cueBlitz - 8)}
            label="สู้ตายไม่ถอยแม้ก้าวเดียว!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: JAN 1767 — MIDNIGHT BREAKOUT EAST FROM AYUTTHAYA TO CHANTHABURI!
// ============================================================================
const Shot3BreakoutFromAyutthaya: React.FC = () => {
  const frame = useCurrentFrame();
  const cueMarch = relCue(2, 1);

  const waypoints: [number, number][] = [
    [100.57, 14.35], // Ayutthaya
    [101.21, 14.20], // Nakhon Nayok
    [101.07, 13.69], // Chachoengsao
    [101.27, 12.68], // Rayong
    [102.10, 12.61], // Chanthaburi
  ];

  return (
    <GeoMapCanvas
      centerLon={101.25}
      centerLat={13.55}
      scale={3250}
      pitchDeg={10}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#D97706", opacity: 0.72, glow: true },
        { ids: COUNTRY_IDS.CAMBODIA, fill: "#475569", opacity: 0.5 },
      ]}
      territoryLabels={[
        { lon: 100.4, lat: 14.75, text: "กรุงศรีอยุธยา", subtext: "(ตีฝ่าวงล้อมกลางดึก!)", size: 30, color: "#FCA5A5" },
        { lon: 102.15, lat: 12.15, text: "ระยอง – จันทบุรี", size: 30, color: "#FEF08A" },
      ]}
      renderCustomSvg={({ projection }) => {
        const pts = waypoints.map((w) => projection(w) || [0, 0]);
        const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
        return (
          <g>
            <path d={d} fill="none" stroke="#7F1D1D" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke="#FACC15" strokeWidth={7} strokeDasharray="16 10" strokeLinecap="round" />
            {pts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={i === 0 || i === 4 ? 14 : 9} fill="#FEF08A" stroke="#991B1B" strokeWidth={4} />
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
            มกราคม 1767 • ตีฝ่าวงล้อมสู่ชายฝั่งตะวันออก!
          </div>

          {frame >= Math.max(0, cueMarch - 10) && (
            <div style={{ position: "absolute", left: 38, top: 720 }}>
              <StudioSprite
                name="tk_thai_warrior"
                height={385}
                enterDelay={Math.max(0, cueMarch - 10)}
                label="ทหารกล้า 500 นายฝ่าทัพพม่า!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: APRIL 1767 — KINGDOM SHATTERED INTO FACTIONS; TARGET CHANTHABURI!
// ============================================================================
const Shot4April1767KingdomShattered: React.FC = () => {
  const frame = useCurrentFrame();
  const cueChan = relCue(3, 1);

  return (
    <GeoMapCanvas
      centerLon={100.85}
      centerLat={14.1}
      scale={2150}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#B45309", opacity: 0.7, glow: true },
        { ids: COUNTRY_IDS.MYANMAR, fill: "#7F1D1D", opacity: 0.65 },
      ]}
      territoryLabels={[
        { lon: 100.3, lat: 17.0, text: "ชุมนุมพิษณุโลก", size: 26, color: "#E2E8F0" },
        { lon: 102.4, lat: 15.3, text: "ชุมนุมพิมาย", size: 26, color: "#E2E8F0" },
        { lon: 102.2, lat: 12.2, text: "เมืองจันทบุรี", subtext: "(อู่ต่อเรือ & คลังเสบียง!)", size: 31, color: "#FEF08A" },
      ]}
      renderCustomSvg={({ projection }) => {
        const chan = projection([102.10, 12.61]) || [820, 1140];
        return (
          <g>
            <circle cx={chan[0]} cy={chan[1]} r={52} fill="rgba(250,204,21,0.28)" stroke="#FACC15" strokeWidth={5} />
            <circle cx={chan[0]} cy={chan[1]} r={13} fill="#FEF08A" stroke="#991B1B" strokeWidth={4} />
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
            แผ่นดินแตกเป็นชุมนุม • ต้องยึดจันทบุรีให้ได้!
          </div>

          {frame >= Math.max(0, cueChan - 8) && (
            <div style={{ position: "absolute", left: 36, top: 715 }}>
              <StudioSprite
                name="tk_chantaburi_guard"
                height={385}
                enterDelay={Math.max(0, cueChan - 8)}
                label="เจ้าเมืองปิดประตูแข็งขืน!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: NIGHT OF JUNE 14, 1767 — SMASH ALL RICE POTS OUTSIDE CHANTHABURI!
// ============================================================================
const Shot5SmashRicePotsChanthaburi: React.FC = () => {
  const frame = useCurrentFrame();
  const cueSmash = relCue(4, 2);
  const bgScale = interpolate(frame, [0, 480], [1.08, 1.0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0806", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_chantaburi_night_rain_1767.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(8,6,4,0.82) 0%, rgba(250,204,21,0.08) 48%, rgba(8,6,4,0.88) 100%)",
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
          fontSize: 46,
          whiteSpace: "nowrap",
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        คืน 14 มิ.ย. 1767 • สั่ง “ทุบหม้อข้าว” ตีเมือง!
      </div>

      {frame >= cueSmash && (
        <div style={{ position: "absolute", top: 248, left: 32, right: 32, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              background: "rgba(153, 27, 27, 0.94)",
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
            พรุ่งนี้ต้องไปกินข้าวเช้าในเมืองจันทบุรีเท่านั้น!
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 36, top: 680 }}>
        <StudioSprite name="tk_king_taksin" height={405} label="ตัดสินใจแบบหลังชนฝา!" />
      </div>

      {frame >= Math.max(0, cueSmash - 8) && (
        <div style={{ position: "absolute", right: 36, top: 745 }}>
          <StudioSprite
            name="tk_smashed_rice_pot"
            height={305}
            enterDelay={Math.max(0, cueSmash - 8)}
            label="ทุบหม้อข้าวหม้อแกงทิ้ง!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 6: WAR ELEPHANT BREAKS GATE + 100 WARSHIPS BUILT IN 3 MONTHS!
// ============================================================================
const Shot6StormFortress100Ships: React.FC = () => {
  const frame = useCurrentFrame();
  const cueFleet = relCue(5, 1);

  return (
    <GeoMapCanvas
      centerLon={102.0}
      centerLat={12.75}
      scale={3350}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#D97706", opacity: 0.48, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 101.8,
          lat: 15.85,
          text: "ฐานทัพกู้ชาติ เมืองจันทบุรี",
          subtext: "(ต่อเรือรบ 100 ลำ • ไพร่พล 5,000 นาย!)",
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
            ยึดเมืองในคืนเดียว • เร่งต่อเรือรบ 100 ลำ!
          </div>

          <div style={{ position: "absolute", left: 34, top: 695 }}>
            <StudioSprite name="tk_war_elephant" height={365} label="ช้างศึกพังประตูเมือง!" />
          </div>

          {frame >= Math.max(0, cueFleet - 8) && (
            <div style={{ position: "absolute", right: 34, top: 705 }}>
              <StudioSprite
                name="tk_royal_war_junk"
                height={355}
                enterDelay={Math.max(0, cueFleet - 8)}
                label="กองเรือรบ 100 ลำพร้อมรบ!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: OCT 1767 — 100 WARSHIPS SAIL ACROSS GULF & UP CHAO PHRAYA RIVER!
// ============================================================================
const Shot7RiverBlitzThonburi: React.FC = () => {
  const frame = useCurrentFrame();
  const cueThonburi = relCue(6, 1);

  const seaRoute: [number, number][] = [
    [102.10, 12.55], // Chanthaburi coast
    [100.88, 12.62], // Sattahip
    [100.58, 13.55], // Pak Nam
    [100.49, 13.75], // Thonburi
    [100.56, 14.35], // Ayutthaya
  ];

  return (
    <GeoMapCanvas
      centerLon={101.15}
      centerLat={13.2}
      scale={3200}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.72, glow: true },
      ]}
      territoryLabels={[
        { lon: 100.25, lat: 13.85, text: "เมืองธนบุรี", subtext: "(ตีป้อมวิไชยประสิทธิ์แตก!)", size: 30, color: "#FEF08A" },
        { lon: 102.05, lat: 12.15, text: "ออกเรือจากจันทบุรี", size: 28, color: "#E0F2FE" },
      ]}
      renderCustomSvg={({ projection }) => {
        const pts = seaRoute.map((w) => projection(w) || [0, 0]);
        const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
        return (
          <g>
            <path d={d} fill="none" stroke="#0F172A" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke="#38BDF8" strokeWidth={7.5} strokeDasharray="16 10" strokeLinecap="round" />
            {pts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={11} fill="#FEF08A" stroke="#0369A1" strokeWidth={4} />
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
            ตุลาคม 1767 • กองเรือ 100 ลำ บุกย้อนเจ้าพระยา!
          </div>

          <div style={{ position: "absolute", left: 36, top: 735 }}>
            <StudioSprite name="tk_royal_war_junk" height={350} label="รุกสายฟ้าแลบตัดอ่าวไทย!" />
          </div>

          {frame >= Math.max(0, cueThonburi - 8) && (
            <div style={{ position: "absolute", right: 38, top: 695 }}>
              <StudioSprite
                name="tk_thai_warrior"
                height={385}
                enterDelay={Math.max(0, cueThonburi - 8)}
                label="ยึดป้อมธนบุรีในพริบตา!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 8: NOV 7, 1767 — CAMP PHO SAM TON FALLS! RECONQUEST IN 7 MONTHS!
// ============================================================================
const Shot8PhoSamTonLiberation: React.FC = () => {
  const frame = useCurrentFrame();
  const cueSuki = relCue(7, 1);

  return (
    <GeoMapCanvas
      centerLon={100.57}
      centerLat={14.15}
      scale={3400}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#D97706", opacity: 0.52, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.57,
          lat: 16.85,
          text: "สมรภูมิค่ายโพธิ์สามต้น (7 พ.ย. 1767)",
          subtext: "(กอบกู้แผ่นดินสำเร็จใน 7 เดือน!)",
          size: 31,
          color: "#FEF08A",
        },
      ]}
      renderCustomSvg={({ projection }) => {
        const pho = projection([100.56, 14.39]) || [660, 900];
        return (
          <g>
            <circle cx={pho[0]} cy={pho[1]} r={62} fill="rgba(250,204,21,0.32)" stroke="#FACC15" strokeWidth={5} />
            <circle cx={pho[0]} cy={pho[1]} r={15} fill="#FEF08A" stroke="#991B1B" strokeWidth={4} />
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
            ตีค่ายโพธิ์สามต้นแตก • กู้ชาติใน 7 เดือน!
          </div>

          <div style={{ position: "absolute", left: 36, top: 680 }}>
            <StudioSprite name="tk_king_taksin" height={405} label="นำทัพบุกทะลวงค่ายเอง!" />
          </div>

          {frame >= Math.max(0, cueSuki - 8) && (
            <div style={{ position: "absolute", right: 36, top: 685 }}>
              <StudioSprite
                name="tk_burmese_general_shock"
                height={400}
                enterDelay={Math.max(0, cueSuki - 8)}
                label="ค่ายใหญ่พม่าแตกพ่าย!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 9: THONBURI NEW ROYAL CAPITAL & REUNIFICATION OF SIAM!
// ============================================================================
const Shot9ThonburiNewCapital: React.FC = () => {
  const frame = useCurrentFrame();
  const cueUnite = relCue(8, 1);

  return (
    <GeoMapCanvas
      centerLon={100.75}
      centerLat={13.95}
      scale={2350}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#10B981", opacity: 0.54, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.65,
          lat: 18.2,
          text: "สถาปนากรุงธนบุรีศรีมหาสมุทร",
          subtext: "(รวมแผ่นดินไทยกลับมาเป็นปึกแผ่น!)",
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
            สถาปนากรุงธนบุรี • รวมแผ่นดินเป็นหนึ่งเดียว!
          </div>

          <div style={{ position: "absolute", left: 38, top: 685 }}>
            <StudioSprite name="tk_king_taksin" height={400} label="สมเด็จพระเจ้าตากสิน" />
          </div>

          {frame >= Math.max(0, cueUnite - 8) && (
            <div style={{ position: "absolute", right: 44, top: 685 }}>
              <StudioSprite
                name="tk_ayutthaya_spire"
                height={390}
                enterDelay={Math.max(0, cueUnite - 8)}
                label="ฟื้นฟูเอกราชชาติไทย!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: TIMELESS PAYOFF — UNYIELDING HEART REBUILDS A NATION!
// ============================================================================
const Shot10TaksinSpiritPayoff: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 420], [1950, 2250], { extrapolateRight: "clamp" });

  return (
    <GeoMapCanvas
      centerLon={100.85}
      centerLat={14.0}
      scale={scale}
      pitchDeg={6}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.THAILAND, fill: "#F59E0B", opacity: 0.82, glow: true },
      ]}
      territoryLabels={[
        {
          lon: 100.75,
          lat: 17.4,
          text: "มหาวีรกรรมกู้เอกราชใน 7 เดือน (พ.ศ. 2310)",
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
            หัวใจที่ไม่ยอมแพ้ สร้างปาฏิหาริย์กู้ชาติได้เสมอ!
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
            <StudioSprite name="tk_thai_warrior" height={380} label="ทหารกล้ากู้แผ่นดิน" />
            <StudioSprite name="tk_ayutthaya_spire" height={355} label="เอกราชไทย" />
            <StudioSprite name="tk_king_taksin" height={395} label="พระเจ้าตากสิน" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

const SCENE_COMPONENTS: React.FC[] = [
  Shot17MonthsImpossibleParadox,
  Shot2500WarriorsHook,
  Shot3BreakoutFromAyutthaya,
  Shot4April1767KingdomShattered,
  Shot5SmashRicePotsChanthaburi,
  Shot6StormFortress100Ships,
  Shot7RiverBlitzThonburi,
  Shot8PhoSamTonLiberation,
  Shot9ThonburiNewCapital,
  Shot10TaksinSpiritPayoff,
];

export const Ep18TaksinReconquestShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep18_taksin_7months_reconquest_master.wav")} />

      {timelineData.scenes.map((sc, idx) => {
        const Comp = SCENE_COMPONENTS[idx] || Shot17MonthsImpossibleParadox;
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

export const Ep18Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontStyles />
      <HighCtrTaksinCoverContent />
    </AbsoluteFill>
  );
};
