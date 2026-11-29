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
import timelineData from "./ep11_timeline.json";

const MAINLAND_USA_BBOX: [number, number, number, number] = [-128, 24, -65, 50];

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHARED HIGH-CTR POSTER COVER (Used for Ep11Thumbnail AND Frames 0..7 for /shorts Grid!)
// ============================================================================
const HighCtrCubanCoverContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060B16", overflow: "hidden" }}>
      <GeoMapCanvas
        centerLon={-80.2}
        centerLat={24.8}
        scale={2350}
        pitchDeg={0}
        theme="satellite"
        highlights={[
          { ids: COUNTRY_IDS.USA, fill: "#1D4ED8", clipBbox: MAINLAND_USA_BBOX, opacity: 0.78 },
          { ids: COUNTRY_IDS.CUBA, fill: "#EF4444", glow: true, opacity: 0.96 },
        ]}
        renderCustomSvg={({ projection }) => {
          const cubaPt = projection([-79.5, 22.1]) || [640, 1220];
          return (
            <g>
              {[135, 265, 405].map((r, idx) => (
                <g key={idx}>
                  <circle
                    cx={cubaPt[0]}
                    cy={cubaPt[1]}
                    r={r}
                    fill={idx === 0 ? "rgba(239, 68, 68, 0.26)" : "none"}
                    stroke="#090A0F"
                    strokeWidth={8}
                    opacity={0.8}
                  />
                  <circle
                    cx={cubaPt[0]}
                    cy={cubaPt[1]}
                    r={r}
                    fill="none"
                    stroke={idx === 0 ? "#FEF08A" : "#EF4444"}
                    strokeWidth={5}
                    strokeDasharray={idx === 0 ? undefined : "18 11"}
                    opacity={0.95}
                  />
                </g>
              ))}
              <line
                x1={cubaPt[0] - 440}
                y1={cubaPt[1]}
                x2={cubaPt[0] + 440}
                y2={cubaPt[1]}
                stroke="rgba(254, 240, 138, 0.35)"
                strokeWidth={2.5}
              />
              <line
                x1={cubaPt[0]}
                y1={cubaPt[1] - 440}
                x2={cubaPt[0]}
                y2={cubaPt[1] + 440}
                stroke="rgba(254, 240, 138, 0.35)"
                strokeWidth={2.5}
              />
            </g>
          );
        }}
      />

      {/* Full-Bleed Edge-to-Edge High-Contrast Cinema Vignette (Outside GeoMapCanvas so 0 tilt seam!) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(5,8,18,0.92) 0%, rgba(10,15,28,0.52) 28%, rgba(0,0,0,0.06) 54%, rgba(115,12,12,0.50) 78%, rgba(5,8,16,0.95) 100%)",
        }}
      />

      {/* Top Urgent Danger Pill + Giant 2-Line 3D Headline */}
      <div style={{ position: "absolute", top: 96, left: 32, right: 32, textAlign: "center" }}>
        <div style={{ display: "inline-block", marginBottom: 16 }}>
          <div
            style={{
              background: "linear-gradient(90deg, #991B1B 0%, #DC2626 50%, #991B1B 100%)",
              border: "4px solid #FEF08A",
              borderRadius: 999,
              padding: "8px 30px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 34,
              color: "#FEF08A",
              boxShadow: "0 8px 26px rgba(239,68,68,0.65)",
            }}
          >
            วิกฤตการณ์เฉียดล้างโลก • ค.ศ. 1962
          </div>
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 76,
            lineHeight: 1.15,
            color: "#FEF08A",
            WebkitTextStroke: "18px #090A0F",
            paintOrder: "stroke fill",
            textShadow: "0 10px 34px rgba(220,38,38,0.85), 0 16px 36px rgba(0,0,0,0.95)",
          }}
        >
          เหลือแค่ 1 โหวต... โลกแตก!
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
          ชายคนเดียวที่สั่ง “ห้ามยิงนิวเคลียร์!”
        </div>
      </div>

      {/* Golden Hero Spotlight Aura Behind Vasili Arkhipov */}
      <div
        style={{
          position: "absolute",
          right: 25,
          top: 605,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.42) 0%, rgba(250,204,21,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Dramatic Hero Trio */}
      <div
        style={{
          position: "absolute",
          top: 600,
          left: 28,
          right: 28,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <StudioSprite name="cm_jfk_tense" height={370} staticPose label="ปธน. เคนเนดี" />
        <StudioSprite name="cm_nuclear_missile" height={340} staticPose label="จ่ออเมริกา 145 กม.!" />
        <StudioSprite name="cm_arkhipov_hero" height={415} staticPose label="วาซิลี อาร์คิปอฟ" />
      </div>

      {/* Bottom High-Contrast Banner */}
      <div
        style={{
          position: "absolute",
          top: 1225,
          left: 28,
          right: 28,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #B91C1C 0%, #7F1D1D 100%)",
            border: "6px solid #FEF08A",
            borderRadius: 24,
            padding: "16px 36px",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 46,
            color: "#FFFFFF",
            transform: "rotate(-2deg)",
            boxShadow: "0 18px 42px rgba(0,0,0,0.92)",
            whiteSpace: "nowrap",
          }}
        >
          ความลับในเรือดำน้ำ ที่ช่วยชีวิตคนทั้งโลก!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 1: PARADOX — CUBA NUCLEAR MISSILES JUST 145 KM FROM FLORIDA!
// ============================================================================
const Shot1CubaDoorstepParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueOneVote = relCue(0, 1);
  const cue145Km = relCue(0, 2);

  // Frames 0..7 display the full High-CTR Poster Cover so YouTube /shorts grid grabs it cleanly!
  if (frame < 8) {
    return <HighCtrCubanCoverContent />;
  }

  const scale = interpolate(frame, [8, 420], [1850, 2450], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const badgePop = spring({
    frame: Math.max(0, frame - cueOneVote),
    fps,
    config: { damping: 12, stiffness: 215, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={-80.5}
      centerLat={25.5}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.USA, fill: "#2563EB", clipBbox: MAINLAND_USA_BBOX, opacity: 0.76 },
        { ids: COUNTRY_IDS.CUBA, fill: "#EF4444", glow: true, opacity: 0.94 },
      ]}
      territoryLabels={[
        { lon: -81.8, lat: 28.6, text: "สหรัฐอเมริกา", subtext: "(รัฐฟลอริดา)", size: 34, color: "#FFFBEB" },
        { lon: -78.8, lat: 21.6, text: "เกาะคิวบา", size: 36, color: "#FEF08A" },
      ]}
      renderCustomSvg={({ projection }) => {
        const cubaXY = projection([-82.3, 23.1]) || [560, 1180];
        const keyWestXY = projection([-81.78, 24.55]) || [580, 1080];
        return (
          <g>
            {frame >= cueOneVote &&
              [140, 275, 420].map((r, i) => (
                <circle
                  key={i}
                  cx={cubaXY[0]}
                  cy={cubaXY[1]}
                  r={r}
                  fill="none"
                  stroke={i === 0 ? "#FEF08A" : "#EF4444"}
                  strokeWidth={4}
                  strokeDasharray="16 10"
                  opacity={0.85}
                />
              ))}
            {frame >= cue145Km && (
              <>
                <line
                  x1={cubaXY[0]}
                  y1={cubaXY[1]}
                  x2={keyWestXY[0]}
                  y2={keyWestXY[1]}
                  stroke="#090A0F"
                  strokeWidth={12}
                  strokeLinecap="round"
                />
                <line
                  x1={cubaXY[0]}
                  y1={cubaXY[1]}
                  x2={keyWestXY[0]}
                  y2={keyWestXY[1]}
                  stroke="#FEF08A"
                  strokeWidth={6}
                  strokeDasharray="10 8"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>
        );
      }}
    >
      {(project) => {
        const [kx, ky] = project(-81.8, 24.1);
        return (
          <AbsoluteFill>
            {frame >= cueOneVote && (
              <div
                style={{
                  position: "absolute",
                  top: 155,
                  left: 35,
                  right: 35,
                  textAlign: "center",
                  transform: `scale(${badgePop})`,
                }}
              >
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 64,
                    color: "#FEF08A",
                    WebkitTextStroke: "14px #181310",
                    paintOrder: "stroke fill",
                  }}
                >
                  เฉียดสงครามล้างโลก แค่ 1 โหวต!
                </div>
              </div>
            )}

            {frame >= cue145Km && (
              <>
                <div
                  style={{
                    position: "absolute",
                    left: kx + 28,
                    top: ky - 24,
                    backgroundColor: "#991B1B",
                    border: "4px solid #FEF08A",
                    borderRadius: 16,
                    padding: "8px 20px",
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 30,
                    color: "#FFFFFF",
                    whiteSpace: "nowrap",
                    boxShadow: "0 10px 24px rgba(0,0,0,0.85)",
                  }}
                >
                  ห่างอเมริกาแค่ 145 กม.!
                </div>
                <div style={{ position: "absolute", left: 55, top: 760 }}>
                  <StudioSprite
                    name="cm_nuclear_missile"
                    height={285}
                    enterDelay={cue145Km}
                    label="หัวรบนิวเคลียร์โซเวียต!"
                  />
                </div>
              </>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: HOOK — 13 DAYS OF TERROR & 1 MAN INSIDE A SOVIET SUBMARINE!
// ============================================================================
const Shot2SubmarineOneVoteHook: React.FC = () => {
  const frame = useCurrentFrame();

  const cueTorpedo = relCue(1, 1);
  const cueHero = relCue(1, 2);
  const bgScale = interpolate(frame, [0, 420], [1.0, 1.06], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#081018", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_b59_submarine_interior.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.08) 45%, rgba(6,10,16,0.78) 100%)",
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
          fontSize: 64,
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        13 วันที่โลกหยุดหายใจ!
      </div>

      {frame >= Math.max(0, cueTorpedo - 6) && (
        <div style={{ position: "absolute", left: 40, top: 775 }}>
          <StudioSprite
            name="cm_b59_submarine"
            height={255}
            enterDelay={Math.max(0, cueTorpedo - 6)}
            label="เรือดำน้ำติดตอร์ปิโดนิวเคลียร์!"
          />
        </div>
      )}

      {frame >= Math.max(0, cueHero - 6) && (
        <div style={{ position: "absolute", right: 45, top: 695 }}>
          <StudioSprite
            name="cm_arkhipov_hero"
            height={385}
            enterDelay={Math.max(0, cueHero - 6)}
            label="ค้านคำสั่งยิงเพียงคนเดียว!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: REWIND 1961 — US JUPITER NUCLEAR MISSILES IN TURKEY AIMED AT MOSCOW!
// ============================================================================
const Shot3RewindTurkeyMissiles: React.FC = () => {
  const frame = useCurrentFrame();

  const cueTurkey = relCue(2, 1);
  const cueMoscow = relCue(2, 2);

  const arcProg = interpolate(frame, [cueMoscow, cueMoscow + 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={34.5}
      centerLat={46.5}
      scale={1150}
      pitchDeg={8}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.USSR, fill: "#DC2626", merge: true, opacity: 0.78 },
        ...(frame >= cueTurkey ? [{ ids: COUNTRY_IDS.TURKEY, fill: "#2563EB", glow: true, opacity: 0.9 }] : []),
      ]}
      territoryLabels={[
        { lon: 45.5, lat: 53.5, text: "สหภาพโซเวียต", subtext: "(กรุงมอสโก)", size: 36, color: "#FEF08A" },
        ...(frame >= cueTurkey ? [{ lon: 35.0, lat: 39.0, text: "ประเทศตุรกี", subtext: "(ฐานขีปนาวุธสหรัฐฯ)", size: 32, color: "#FFFBEB" }] : []),
      ]}
      renderCustomSvg={({ projection }) => {
        if (frame < cueMoscow) return null;
        const tXY = projection([35.2, 39.2]) || [620, 1280];
        const mXY = projection([37.62, 55.75]) || [660, 820];
        const curX = tXY[0] + (mXY[0] - tXY[0]) * arcProg;
        const curY = tXY[1] + (mXY[1] - tXY[1]) * arcProg;
        return (
          <g>
            <line x1={tXY[0]} y1={tXY[1]} x2={curX} y2={curY} stroke="#181310" strokeWidth={11} strokeLinecap="round" />
            <line
              x1={tXY[0]}
              y1={tXY[1]}
              x2={curX}
              y2={curY}
              stroke="#FEF08A"
              strokeWidth={5.5}
              strokeDasharray="14 9"
              strokeLinecap="round"
            />
            <circle cx={mXY[0]} cy={mXY[1]} r={24} fill="#EF4444" stroke="#FEF08A" strokeWidth={4} />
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
              ค.ศ. 1961
            </div>
          </div>

          {frame >= cueTurkey && (
            <div style={{ position: "absolute", left: 45, top: 765 }}>
              <StudioSprite
                name="cm_nuclear_missile"
                height={285}
                enterDelay={cueTurkey}
                label="ขีปนาวุธจูปิเตอร์ที่ตุรกี!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: KHRUSHCHEV & CASTRO'S SECRET RETALIATION — SNEAKING MISSILES TO CUBA!
// ============================================================================
const Shot4KhrushchevCubaGambit: React.FC = () => {
  const frame = useCurrentFrame();

  const cueKhrushchev = relCue(3, 1);
  const cueShip = relCue(3, 2);

  const shipProg = interpolate(frame, [cueShip, cueShip + 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <GeoMapCanvas
      centerLon={-32.0}
      centerLat={34.0}
      scale={430}
      pitchDeg={7}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.USA, fill: "#2563EB", clipBbox: MAINLAND_USA_BBOX, opacity: 0.75 },
        { ids: COUNTRY_IDS.USSR, fill: "#DC2626", merge: true, opacity: 0.78 },
        { ids: COUNTRY_IDS.CUBA, fill: "#FACC15", glow: true, opacity: 0.95 },
      ]}
      territoryLabels={[
        { lon: -96.0, lat: 38.5, text: "สหรัฐฯ", size: 32 },
        { lon: -79.0, lat: 21.5, text: "คิวบา!", size: 34, color: "#FEF08A" },
      ]}
      renderCustomSvg={({ projection }) => {
        if (frame < cueShip) return null;
        const startXY = projection([28.0, 45.0]) || [1020, 820];
        const endXY = projection([-79.0, 22.0]) || [360, 1180];
        const curX = startXY[0] + (endXY[0] - startXY[0]) * shipProg;
        const curY = startXY[1] + (endXY[1] - startXY[1]) * shipProg;
        return (
          <g>
            <line x1={startXY[0]} y1={startXY[1]} x2={curX} y2={curY} stroke="#181310" strokeWidth={10} strokeLinecap="round" />
            <line
              x1={startXY[0]}
              y1={startXY[1]}
              x2={curX}
              y2={curY}
              stroke="#EF4444"
              strokeWidth={5.5}
              strokeDasharray="16 10"
              strokeLinecap="round"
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
            แผนเอาคืนแบบ ตาต่อตา ฟันต่อฟัน!
          </div>

          <div style={{ position: "absolute", left: 40, top: 720 }}>
            <StudioSprite name="cm_castro" height={355} flipX label="ฟิเดล คาสโตร (คิวบา)" />
          </div>

          {frame >= Math.max(0, cueKhrushchev - 6) && (
            <div style={{ position: "absolute", right: 40, top: 710 }}>
              <StudioSprite
                name="cm_khrushchev"
                height={365}
                enterDelay={Math.max(0, cueKhrushchev - 6)}
                label="นิกิตา ครุสชอฟ"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 5: OCT 14, 1962 — U-2 SPY PLANE DISCOVERS NUCLEAR BASES IN CUBA!
// ============================================================================
const Shot5U2SpyplaneDiscovery: React.FC = () => {
  const frame = useCurrentFrame();

  const cueFound = relCue(4, 1);
  const cueRange = relCue(4, 2);

  const planeX = interpolate(frame, [0, 260], [180, 760], { extrapolateRight: "clamp" });

  return (
    <GeoMapCanvas
      centerLon={-79.8}
      centerLat={29.2}
      scale={1350}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.USA, fill: "#1D4ED8", clipBbox: MAINLAND_USA_BBOX, opacity: 0.72 },
        { ids: COUNTRY_IDS.CUBA, fill: "#EF4444", glow: true, opacity: 0.94 },
      ]}
      territoryLabels={[
        { lon: -77.04, lat: 38.9, text: "กรุงวอชิงตัน ดี.ซี.!", size: 32, color: "#FEF08A" },
        { lon: -79.2, lat: 21.8, text: "ฐานขีปนาวุธคิวบา", size: 32, color: "#FFFBEB" },
      ]}
      renderCustomSvg={({ projection }) => {
        const cubaXY = projection([-80.0, 22.4]) || [650, 1420];
        const dcXY = projection([-77.04, 38.9]) || [720, 760];
        return (
          <g>
            {frame >= cueRange && (
              <>
                <circle
                  cx={cubaXY[0]}
                  cy={cubaXY[1]}
                  r={Math.hypot(dcXY[0] - cubaXY[0], dcXY[1] - cubaXY[1]) + 35}
                  fill="rgba(239, 68, 68, 0.20)"
                  stroke="#FEF08A"
                  strokeWidth={4.5}
                  strokeDasharray="18 10"
                />
                <line x1={cubaXY[0]} y1={cubaXY[1]} x2={dcXY[0]} y2={dcXY[1]} stroke="#FEF08A" strokeWidth={4.5} strokeDasharray="12 8" />
                <circle cx={dcXY[0]} cy={dcXY[1]} r={20} fill="#EF4444" stroke="#FEF08A" strokeWidth={4} />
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
            14 ต.ค. 1962 • เครื่องบิน U-2 จับภาพได้!
          </div>

          <div style={{ position: "absolute", left: planeX, top: 470 }}>
            <StudioSprite name="cm_u2_spyplane" height={185} label="เครื่องบินสอดแนม U-2" />
          </div>

          {frame >= cueFound && (
            <div style={{ position: "absolute", left: 45, top: 760 }}>
              <StudioSprite name="cm_nuclear_missile" height={285} enterDelay={cueFound} label="รัศมีถึงวอชิงตัน ดี.ซี.!" />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: OCT 22, 1962 — JFK WHITE HOUSE WAR ROOM & NAVAL QUARANTINE RING!
// ============================================================================
const Shot6JfkNavalQuarantine: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBlockade = relCue(5, 1);
  const cueDefcon = relCue(5, 2);

  if (frame < cueBlockade) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#120D08", overflow: "hidden" }}>
        <Img
          src={staticFile("images/bg_whitehouse_war_room_1962.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.08) 45%, rgba(10,8,6,0.78) 100%)",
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
          ทำเนียบขาวเครียดจัด!
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" }}>
          <StudioSprite name="cm_jfk_tense" height={425} label="ปธน. จอห์น เอฟ. เคนเนดี" />
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <GeoMapCanvas
      centerLon={-79.2}
      centerLat={22.2}
      scale={2850}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.USA, fill: "#2563EB", clipBbox: MAINLAND_USA_BBOX, opacity: 0.74 },
        { ids: COUNTRY_IDS.CUBA, fill: "#EF4444", glow: true, opacity: 0.94 },
      ]}
      renderCustomSvg={({ projection }) => {
        const cXY = projection([-79.3, 21.8]) || [650, 1020];
        return (
          <g>
            <ellipse
              cx={cXY[0]}
              cy={cXY[1]}
              rx={330}
              ry={185}
              fill="none"
              stroke="#090A0F"
              strokeWidth={12}
            />
            <ellipse
              cx={cXY[0]}
              cy={cXY[1]}
              rx={330}
              ry={185}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={6}
              strokeDasharray="18 11"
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
            22 ต.ค. 1962 • กองเรือปิดล้อมคิวบา!
          </div>

          {frame >= cueDefcon && (
            <div style={{ position: "absolute", top: 265, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  backgroundColor: "#DC2626",
                  border: "5px solid #FEF08A",
                  borderRadius: 20,
                  padding: "10px 34px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 48,
                  color: "#FFFFFF",
                  boxShadow: "0 14px 32px rgba(0,0,0,0.85)",
                }}
              >
                เตือนภัยสูงสุด DEFCON 2!
              </div>
            </div>
          )}

          <div style={{ position: "absolute", right: 45, top: 730 }}>
            <StudioSprite name="cm_jfk_tense" height={355} label="สั่งสกัดกองเรือโซเวียต!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: BLACK SATURDAY OCT 27, 1962 — SOVIET SUB B-59 UNDER DEPTH CHARGES!
// ============================================================================
const Shot7BlackSaturdayB59: React.FC = () => {
  const frame = useCurrentFrame();

  const cue45C = relCue(6, 2);
  const shakeX = Math.sin(frame * 0.9) * 5;

  return (
    <GeoMapCanvas
      centerLon={-75.5}
      centerLat={23.5}
      scale={2700}
      pitchDeg={9}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.CUBA, fill: "#DC2626", glow: true, opacity: 0.9 }]}
      renderCustomSvg={({ projection }) => {
        const subXY = projection([-73.8, 24.4]) || [760, 920];
        const pulseR = 60 + ((frame * 3.5) % 160);
        return (
          <g>
            <circle cx={subXY[0]} cy={subXY[1]} r={pulseR} fill="none" stroke="#FEF08A" strokeWidth={4.5} opacity={0.75} />
            <circle cx={subXY[0]} cy={subXY[1]} r={pulseR * 0.6} fill="rgba(239,68,68,0.22)" stroke="#EF4444" strokeWidth={4} />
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
              fontSize: 60,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            เสาร์ทมิฬ 27 ต.ค. • เรือดำน้ำ B-59!
          </div>

          {frame >= cue45C && (
            <div style={{ position: "absolute", top: 265, left: 35, right: 35, display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  backgroundColor: "#991B1B",
                  border: "4px solid #FEF08A",
                  borderRadius: 18,
                  padding: "10px 28px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 42,
                  color: "#FFFFFF",
                }}
              >
                ร้อนระอุ 45°C • คิดว่าสงครามโลกเริ่มแล้ว!
              </div>
            </div>
          )}

          <div style={{ position: "absolute", left: 160 + shakeX, top: 685 }}>
            <StudioSprite name="cm_b59_submarine" height={315} label="ถูกระเบิดน้ำลึกซ้อมเตือนถล่มรอบลำ!" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 8: CLIMAX — 2 OFFICERS VOTE FIRE, VASILI ARKHIPOV VOTES "NO!" ALONE!
// ============================================================================
const Shot8ArkhipovSaysNo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueThree = relCue(7, 1);
  const cueNo = relCue(7, 2);

  const noPop = spring({
    frame: Math.max(0, frame - cueNo),
    fps,
    config: { damping: 11, stiffness: 225, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0E14", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_b59_submarine_interior.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.12) 45%, rgba(6,10,16,0.82) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 145,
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
        ตอร์ปิโดนิวเคลียร์ แรงเท่าฮิโรชิมา!
      </div>

      {/* 3-Officer Vote Board */}
      {frame >= cueThree && (
        <div
          style={{
            position: "absolute",
            top: 255,
            left: 36,
            right: 36,
            display: "flex",
            justifyContent: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              backgroundColor: "#B91C1C",
              border: "4px solid #FCA5A5",
              borderRadius: 18,
              padding: "10px 24px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            <div style={{ fontSize: 27, color: "#FEE2E2" }}>กัปตันเรือ</div>
            <div style={{ fontSize: 42, color: "#FFFFFF" }}>สั่งยิง!</div>
          </div>
          <div
            style={{
              backgroundColor: "#B91C1C",
              border: "4px solid #FCA5A5",
              borderRadius: 18,
              padding: "10px 24px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            <div style={{ fontSize: 27, color: "#FEE2E2" }}>นายทหารการเมือง</div>
            <div style={{ fontSize: 42, color: "#FFFFFF" }}>สั่งยิง!</div>
          </div>
          {frame >= cueNo && (
            <div
              style={{
                backgroundColor: "#15803D",
                border: "5px solid #FEF08A",
                borderRadius: 18,
                padding: "10px 28px",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                textAlign: "center",
                whiteSpace: "nowrap",
                transform: `scale(${noPop})`,
                boxShadow: "0 12px 30px rgba(21,128,61,0.85)",
              }}
            >
              <div style={{ fontSize: 27, color: "#DCFCE7" }}>อาร์คิปอฟ</div>
              <div style={{ fontSize: 42, color: "#FEF08A" }}>ห้ามยิง!</div>
            </div>
          )}
        </div>
      )}

      <div style={{ position: "absolute", left: 0, right: 0, top: 660, display: "flex", justifyContent: "center" }}>
        <StudioSprite name="cm_arkhipov_hero" height={455} label="วาซิลี อาร์คิปอฟ (1 โหวตที่เซฟโลก!)" />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: OCT 28, 1962 — SECRET CUBA & TURKEY MISSILE WITHDRAWAL DEAL!
// ============================================================================
const Shot9SecretTurkeyCubaDeal: React.FC = () => {
  const frame = useCurrentFrame();

  const cueTurkeySwap = relCue(8, 2);

  return (
    <GeoMapCanvas
      centerLon={-22.0}
      centerLat={34.5}
      scale={410}
      pitchDeg={7}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.USA, fill: "#2563EB", clipBbox: MAINLAND_USA_BBOX, opacity: 0.74 },
        { ids: COUNTRY_IDS.CUBA, fill: "#22C55E", glow: true, opacity: 0.92 },
        { ids: COUNTRY_IDS.USSR, fill: "#DC2626", merge: true, opacity: 0.72 },
        ...(frame >= cueTurkeySwap ? [{ ids: COUNTRY_IDS.TURKEY, fill: "#22C55E", glow: true, opacity: 0.92 }] : []),
      ]}
      territoryLabels={[
        { lon: -79.0, lat: 21.5, text: "ถอนจากคิวบา!", size: 32, color: "#FEF08A" },
        ...(frame >= cueTurkeySwap ? [{ lon: 35.0, lat: 39.0, text: "ถอนจากตุรกี (ดีลลับ!)", size: 30, color: "#FEF08A" }] : []),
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
              fontSize: 60,
              color: "#FEF08A",
              WebkitTextStroke: "14px #181310",
              paintOrder: "stroke fill",
            }}
          >
            28 ต.ค. 1962 • ดีลลับถอนขีปนาวุธคู่!
          </div>

          <div style={{ position: "absolute", left: 45, top: 720 }}>
            <StudioSprite name="cm_jfk_tense" height={355} label="สหรัฐฯ ถอนจากตุรกี" />
          </div>

          <div style={{ position: "absolute", right: 45, top: 715 }}>
            <StudioSprite name="cm_khrushchev" height={355} label="โซเวียตถอนจากคิวบา" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: PAYOFF — MOSCOW-WASHINGTON RED HOTLINE & ARKHIPOV SAVED HUMANITY!
// ============================================================================
const Shot10RedHotlinePayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const cueHero = relCue(9, 2);

  return (
    <GeoMapCanvas
      centerLon={-18.0}
      centerLat={46.0}
      scale={430}
      pitchDeg={7}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.USA, fill: "#2563EB", clipBbox: MAINLAND_USA_BBOX, opacity: 0.72 },
        { ids: COUNTRY_IDS.USSR, fill: "#DC2626", merge: true, opacity: 0.72 },
      ]}
      renderCustomSvg={({ projection }) => {
        const dcXY = projection([-77.04, 38.9]) || [360, 1080];
        const mXY = projection([37.62, 55.75]) || [940, 820];
        return (
          <g>
            <path
              d={`M ${dcXY[0]} ${dcXY[1]} Q ${(dcXY[0] + mXY[0]) / 2} ${dcXY[1] - 240} ${mXY[0]} ${mXY[1]}`}
              fill="none"
              stroke="#090A0F"
              strokeWidth={12}
              strokeLinecap="round"
            />
            <path
              d={`M ${dcXY[0]} ${dcXY[1]} Q ${(dcXY[0] + mXY[0]) / 2} ${dcXY[1] - 240} ${mXY[0]} ${mXY[1]}`}
              fill="none"
              stroke="#EF4444"
              strokeWidth={6.5}
              strokeDasharray="16 10"
              strokeLinecap="round"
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
            กำเนิด “สายด่วนสีแดง” วอชิงตัน–มอสโก!
          </div>

          <div style={{ position: "absolute", left: 50, top: 755 }}>
            <StudioSprite name="cm_red_hotline" height={285} label="สายด่วนโทรศัพท์สีแดง" />
          </div>

          {frame >= Math.max(0, cueHero - 10) && (
            <div style={{ position: "absolute", right: 45, top: 695 }}>
              <StudioSprite
                name="cm_arkhipov_hero"
                height={390}
                enterDelay={Math.max(0, cueHero - 10)}
                label="วีรบุรุษผู้ช่วยชีวิตคนทั้งโลก!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP11 CUBAN MISSILE CRISIS
// ============================================================================
export const Ep11CubanMissileShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B16" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep11_cuban_missile_crisis_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1CubaDoorstepParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2SubmarineOneVoteHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3RewindTurkeyMissiles />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4KhrushchevCubaGambit />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5U2SpyplaneDiscovery />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6JfkNavalQuarantine />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7BlackSaturdayB59 />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8ArkhipovSaysNo />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9SecretTurkeyCubaDeal />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10RedHotlinePayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP11 CUBAN MISSILE CRISIS
// ============================================================================
export const Ep11Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060B16" }}>
      <FontStyles />
      <HighCtrCubanCoverContent />
    </AbsoluteFill>
  );
};
