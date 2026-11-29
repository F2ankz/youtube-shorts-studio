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
import timelineData from "./ep07_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHOT 1: SMARTPHONE IN YOUR HAND > APOLLO 11 MOON COMPUTER BY MILLIONS OF TIMES!
// ============================================================================
const Shot1SmartphoneVsApollo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueApollo = relCue(0, 1);
  const cueMillions = relCue(0, 2);

  const scale = interpolate(frame, [0, 360], [720, 840], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const gtPop = spring({
    frame: Math.max(0, frame - cueMillions),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={-81.0}
      centerLat={28.5}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.USA, fill: "#2563EB", glow: true }]}
      territoryLabels={[
        { lon: -88.0, lat: 39.0, text: "สหรัฐอเมริกา", size: 36, color: "#FEF08A" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {/* Left: Smartphone + Chip */}
          <div style={{ position: "absolute", left: 55, top: 655 }}>
            <StudioSprite name="cp_smartphone_chip" height={355} label="มือถือในมือคุณ" />
          </div>

          {/* Center: > Millions of Times Faster Badge */}
          {frame >= cueMillions && (
            <div
              style={{
                position: "absolute",
                left: 425,
                top: 455,
                width: 230,
                textAlign: "center",
                transform: `scale(${gtPop})`,
              }}
            >
              <div
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontWeight: 900,
                  fontSize: 132,
                  lineHeight: 1,
                  color: "#FACC15",
                  WebkitTextStroke: "10px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                &gt;
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 34,
                  color: "#FEF08A",
                  WebkitTextStroke: "7px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                แรงกว่าล้านเท่า!
              </div>
            </div>
          )}

          {/* Right: Apollo 11 Rocket */}
          {frame >= Math.max(0, cueApollo - 6) && (
            <div style={{ position: "absolute", right: 55, top: 530 }}>
              <StudioSprite
                name="cp_apollo_rocket"
                height={475}
                bobAmplitude={7}
                enterDelay={Math.max(0, cueApollo - 6)}
                label="ยานอะพอลโล 11!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: 80 YEARS AGO = 27-TON ROOM-SIZED MONSTER HOOK!
// ============================================================================
const Shot2TwentySevenTonHook: React.FC = () => {
  const frame = useCurrentFrame();

  const cueHow = relCue(1, 1);
  const bgScale = interpolate(frame, [0, 340], [1.0, 1.05], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110F", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_eniac_room_1946.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 45%, rgba(10,8,6,0.72) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 170,
          left: 35,
          right: 35,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 68,
          color: "#FEF08A",
          WebkitTextStroke: "14px #181310",
          paintOrder: "stroke fill",
        }}
      >
        80 ปีก่อน • หนักถึง 27 ตัน!
      </div>

      <div style={{ position: "absolute", left: 50, top: 735 }}>
        <StudioSprite name="cp_eniac" height={395} label="คอมพิวเตอร์ใหญ่เต็มห้อง!" />
      </div>

      {frame >= Math.max(0, cueHow - 6) && (
        <div style={{ position: "absolute", right: 55, top: 745 }}>
          <StudioSprite
            name="cp_engineer_shock"
            height={390}
            enterDelay={Math.max(0, cueHow - 6)}
            label="ย่อลงฝ่ามือได้ยังไง?!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 3: WW2 1943–1945 — ALAN TURING (UK) & ENIAC (USA, 17,000 VACUUM TUBES!)
// ============================================================================
const Shot3Ww2TuringEniac: React.FC = () => {
  const frame = useCurrentFrame();

  const cueMachines = relCue(2, 1);
  const cueTubes = relCue(2, 2);

  return (
    <GeoMapCanvas
      centerLon={-38.0}
      centerLat={44.5}
      scale={355}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#DC2626", glow: true },
        { ids: COUNTRY_IDS.USA, fill: "#2563EB", glow: frame >= cueMachines },
      ]}
      territoryLabels={[
        { lon: -2.0, lat: 57.5, text: "อังกฤษ (ถอดรหัสลับ)", size: 30, color: "#FEF08A" },
        { lon: -77.5, lat: 41.0, text: "เพนซิลเวเนีย (ENIAC)", size: 30, color: "#FEF08A" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {/* Rewind 1943–1945 Header */}
          <div
            style={{
              position: "absolute",
              top: 165,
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
                fontSize: 108,
                color: "#FFFFFF",
                WebkitTextStroke: "8px #181310",
                paintOrder: "stroke fill",
              }}
            >
              1943–1945
            </div>
          </div>

          {frame >= Math.max(0, cueMachines - 6) && (
            <div style={{ position: "absolute", right: 55, top: 735 }}>
              <StudioSprite
                name="cp_turing"
                height={365}
                flipX
                enterDelay={Math.max(0, cueMachines - 6)}
                label="อลัน ทัวริง (อังกฤษ)"
              />
            </div>
          )}

          {frame >= cueTubes - 10 && (
            <div style={{ position: "absolute", left: 50, top: 735 }}>
              <StudioSprite
                name="cp_eniac"
                height={365}
                enterDelay={Math.max(0, cueTubes - 10)}
                label="ENIAC • 17,000 หลอดแก้ว!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: 1947 LITERAL MOTH IN THE RELAY — ORIGIN OF "COMPUTER BUG"!
// ============================================================================
const Shot4MothFirstBugGag: React.FC = () => {
  const frame = useCurrentFrame();

  const cueTape = relCue(3, 1);
  const cueBugWord = relCue(3, 2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110F", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_eniac_room_1946.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.04)" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 42%, rgba(10,8,6,0.74) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 165,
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
        {frame < cueBugWord ? "ค.ศ. 1947 • แมลงเม่าช็อตวงจร!" : "กำเนิดคำว่า “บั๊กคอมพิวเตอร์!”"}
      </div>

      <div style={{ position: "absolute", left: 55, top: 755 }}>
        <StudioSprite name="cp_engineer_shock" height={395} label="ทำไมเครื่องค้าง?!" />
      </div>

      {frame >= Math.max(0, cueTape - 6) && (
        <div style={{ position: "absolute", right: 50, top: 795 }}>
          <StudioSprite
            name="cp_bug_moth_log"
            height={340}
            enterDelay={Math.max(0, cueTape - 6)}
            label="แมลงตัวแรกในสมุดบันทึก!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 5: TRANSISTOR & BIRTH OF SILICON VALLEY IN CALIFORNIA!
// ============================================================================
const Shot5TransistorSiliconValley: React.FC = () => {
  const frame = useCurrentFrame();

  const cueSilicon = relCue(4, 1);
  const cueValley = relCue(4, 2);

  return (
    <GeoMapCanvas
      centerLon={-118.5}
      centerLat={37.0}
      scale={980}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.USA, fill: "#EA580C", glow: true }]}
      territoryLabels={
        frame >= cueValley - 6
          ? [
              {
                lon: -118.5,
                lat: 41.8,
                text: "ซิลิคอนแวลลีย์ (แคลิฟอร์เนีย)",
                size: 36,
                color: "#FEF08A",
              },
            ]
          : []
      }
    >
      {(project) => {
        const [sx, sy] = project(-122.0, 37.35);

        return (
          <AbsoluteFill>
            {frame >= cueValley - 6 && (
              <div style={{ position: "absolute", left: sx, top: sy, transform: "translate(-50%, -50%)" }}>
                <svg width={210} height={210} viewBox="-105 -105 210 210">
                  <circle cx={0} cy={0} r={74} fill="none" stroke="#181310" strokeWidth={12} />
                  <circle cx={0} cy={0} r={74} fill="none" stroke="#FEF08A" strokeWidth={6} strokeDasharray="20 12" />
                </svg>
              </div>
            )}

            <div style={{ position: "absolute", left: 55, top: 735 }}>
              <StudioSprite name="cp_engineer_shock" height={365} label="แทนที่หลอดแก้วเทอะทะ!" />
            </div>

            {frame >= Math.max(0, cueSilicon - 6) && (
              <div style={{ position: "absolute", right: 55, top: 735 }}>
                <StudioSprite
                  name="cp_smartphone_chip"
                  height={355}
                  enterDelay={Math.max(0, cueSilicon - 6)}
                  label="ย่อวงจรลงแผ่นซิลิคอน!"
                />
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 6: 1969 APOLLO 11 MOON LANDING — ONLY 70 KB OF MEMORY!
// ============================================================================
const Shot6Apollo70KbMoon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cue70Kb = relCue(5, 1);

  const badgePop = spring({
    frame: Math.max(0, frame - cue70Kb),
    fps,
    config: { damping: 13, stiffness: 205, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={-80.5}
      centerLat={28.5}
      scale={680}
      pitchDeg={9}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.USA, fill: "#2563EB", glow: true }]}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 155,
              left: 0,
              right: 0,
              textAlign: "center",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontWeight: 700,
              fontSize: 122,
              color: "#FEF08A",
              WebkitTextStroke: "8px #181310",
              paintOrder: "stroke fill",
            }}
          >
            1969
          </div>

          {frame >= cue70Kb && (
            <div
              style={{
                position: "absolute",
                top: 315,
                left: 35,
                right: 35,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${badgePop})`,
              }}
            >
              <div
                style={{
                  backgroundColor: "#1D4ED8",
                  border: "5px solid #FEF08A",
                  borderRadius: 20,
                  padding: "12px 30px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 44,
                  color: "#FFFFFF",
                  boxShadow: "0 14px 34px rgba(0,0,0,0.8)",
                }}
              >
                ความจุแค่ 70 KB (เล็กกว่ารูปถ่าย 1 รูป!)
              </div>
            </div>
          )}

          <div style={{ position: "absolute", left: 75, top: 565 }}>
            <StudioSprite name="cp_apollo_rocket" height={470} bobAmplitude={8} label="พามนุษย์ลงดวงจันทร์!" />
          </div>

          {frame >= Math.max(0, cue70Kb - 4) && (
            <div style={{ position: "absolute", right: 65, top: 725 }}>
              <StudioSprite
                name="cp_smartphone_chip"
                height={335}
                enterDelay={Math.max(0, cue70Kb - 4)}
                label="รูปมือถือ = 3,000+ KB!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: 1970s–1980s SILICON VALLEY GARAGE -> PERSONAL COMPUTER REVOLUTION!
// ============================================================================
const Shot7GaragePcRevolution: React.FC = () => {
  const frame = useCurrentFrame();

  const cuePc = relCue(6, 1);
  const bgScale = interpolate(frame, [0, 360], [1.0, 1.05], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#1C140D", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_silicon_garage_1976.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 44%, rgba(12,9,6,0.72) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 170,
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
        ยุค 1970–1980 • ปฏิวัติจากโรงจอดรถ!
      </div>

      <div style={{ position: "absolute", left: 55, top: 745 }}>
        <StudioSprite name="cp_garage_inventor" height={405} label="นักประดิษฐ์รุ่นใหม่" />
      </div>

      {frame >= Math.max(0, cuePc - 6) && (
        <div style={{ position: "absolute", right: 50, top: 780 }}>
          <StudioSprite
            name="cp_retro_pc"
            height={365}
            enterDelay={Math.max(0, cuePc - 6)}
            label="คอมพิวเตอร์ตั้งโต๊ะประจำบ้าน!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: 1990s GLOBAL INTERNET CABLES -> 2007 TOUCHSCREEN SMARTPHONE!
// ============================================================================
const Shot8InternetAndSmartphone: React.FC = () => {
  const frame = useCurrentFrame();

  const cue2007 = relCue(7, 1);

  const webProg = interpolate(frame, [6, 95], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={18.0}
      centerLat={20.0}
      scale={198}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        {
          ids: ["840", "124", "826", "250", "276", "392", "410", "156", "764", "036", "076"],
          fill: "#0284C7",
          glow: true,
        },
      ]}
      renderCustomSvg={({ projection }) => {
        const sf = projection([-122.4, 37.7]) || [150, 900];
        const ny = projection([-74.0, 40.7]) || [270, 890];
        const lon = projection([-0.1, 51.5]) || [480, 840];
        const bkk = projection([100.5, 13.75]) || [760, 1040];
        const tok = projection([139.7, 35.7]) || [890, 920];
        const syd = projection([151.2, -33.8]) || [920, 1210];
        const cables = [
          `M ${sf[0]} ${sf[1]} Q 210 860 ${ny[0]} ${ny[1]}`,
          `M ${ny[0]} ${ny[1]} Q 375 810 ${lon[0]} ${lon[1]}`,
          `M ${lon[0]} ${lon[1]} Q 630 920 ${bkk[0]} ${bkk[1]}`,
          `M ${bkk[0]} ${bkk[1]} Q 830 980 ${tok[0]} ${tok[1]}`,
          `M ${bkk[0]} ${bkk[1]} Q 845 1130 ${syd[0]} ${syd[1]}`,
        ];
        return (
          <g>
            <defs>
              <filter id="fiberGlow" filterUnits="userSpaceOnUse" x="-300" y="-300" width="2000" height="2600">
                <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#38BDF8" floodOpacity="0.95" />
              </filter>
            </defs>
            <g filter="url(#fiberGlow)" opacity={webProg}>
              {cables.map((d, idx) => (
                <path
                  key={`cbl-${idx}`}
                  d={d}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={5}
                  strokeDasharray="12 8"
                  strokeLinecap="round"
                />
              ))}
            </g>
          </g>
        );
      }}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 170,
              left: 35,
              right: 35,
              textAlign: "center",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 58,
              color: "#FEF08A",
              WebkitTextStroke: "13px #181310",
              paintOrder: "stroke fill",
            }}
          >
            {frame < cue2007 ? "ยุค 1990 • อินเทอร์เน็ตเชื่อมทั้งโลก!" : "ค.ศ. 2007 • สมาร์ตโฟนเปลี่ยนโลก!"}
          </div>

          <div style={{ position: "absolute", left: 60, top: 760 }}>
            <StudioSprite name="cp_retro_pc" height={315} label="ออนไลน์ทั่วโลก" />
          </div>

          {frame >= Math.max(0, cue2007 - 4) && (
            <div style={{ position: "absolute", right: 60, top: 720 }}>
              <StudioSprite
                name="cp_smartphone_chip"
                height={365}
                enterDelay={Math.max(0, cue2007 - 4)}
                label="รวมทุกอย่างไว้ในฝ่ามือ!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 9: MODERN GEOPOLITICAL HEART — TAIWAN & NANOMETER AI CHIPS!
// ============================================================================
const Shot9TaiwanNanometerAi: React.FC = () => {
  const frame = useCurrentFrame();

  const cueTaiwan = relCue(8, 1);

  const scale = interpolate(frame, [0, 340], [1850, 2450], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={122.4}
      centerLat={23.6}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.TAIWAN, fill: "#FACC15", glow: true },
        { ids: COUNTRY_IDS.CHINA, fill: "#475569", opacity: 0.45 },
      ]}
    >
      {(project) => {
        const [tx, ty] = project(121.0, 23.7);

        return (
          <AbsoluteFill>
            {frame >= cueTaiwan - 8 && (
              <>
                <div style={{ position: "absolute", left: tx, top: ty, transform: "translate(-50%, -50%)" }}>
                  <svg width={240} height={240} viewBox="-120 -120 240 240">
                    <circle cx={0} cy={0} r={92} fill="none" stroke="#181310" strokeWidth={12} />
                    <circle cx={0} cy={0} r={92} fill="none" stroke="#FEF08A" strokeWidth={6} strokeDasharray="22 12" />
                  </svg>
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: tx,
                    top: ty - 168,
                    transform: "translate(-50%, -50%)",
                    textAlign: "center",
                    zIndex: 10,
                    whiteSpace: "nowrap",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'IBM Plex Sans Thai', sans-serif",
                      fontWeight: 700,
                      fontSize: 44,
                      color: "#FEF08A",
                      WebkitTextStroke: "10px #181310",
                      paintOrder: "stroke fill",
                      textShadow: "0 6px 16px rgba(0,0,0,0.85)",
                    }}
                  >
                    เกาะไต้หวัน
                  </div>
                  <div
                    style={{
                      fontFamily: "'IBM Plex Sans Thai', sans-serif",
                      fontWeight: 700,
                      fontSize: 30,
                      color: "#FFFFFF",
                      WebkitTextStroke: "8px #181310",
                      paintOrder: "stroke fill",
                      textShadow: "0 4px 12px rgba(0,0,0,0.85)",
                      marginTop: 2,
                    }}
                  >
                    ผลิตชิปล้ำสุดกว่า 90%!
                  </div>
                </div>
              </>
            )}

            <div style={{ position: "absolute", right: 38, top: 825 }}>
              <StudioSprite name="cp_smartphone_chip" height={330} label="ทรานซิสเตอร์หมื่นล้านชิ้น!" />
            </div>
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: 80-YEAR EVOLUTION TIMELINE PAYOFF (27 TONS -> DESKTOP -> AI)
// ============================================================================
const Shot10EightyYearsFuturePayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 420], [235, 198], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={25.0}
      centerLat={22.0}
      scale={scale}
      pitchDeg={8}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.TAIWAN, fill: "#FACC15", glow: true },
        { ids: ["840", "826", "392", "410", "764"], fill: "#38BDF8", glow: true },
      ]}
    >
      {() => (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: 170,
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
            ทั้งหมดนี้เกิดขึ้นในเวลาแค่ 80 ปี!
          </div>

          <div
            style={{
              position: "absolute",
              top: 660,
              left: 35,
              right: 35,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <StudioSprite name="cp_eniac" height={285} label="1945 (27 ตัน)" />
            <StudioSprite name="cp_retro_pc" height={265} enterDelay={12} label="1980 (ตั้งโต๊ะ)" />
            <StudioSprite name="cp_smartphone_chip" height={305} enterDelay={24} label="ยุค AI (ในฝ่ามือ!)" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP07 EVOLUTION OF COMPUTERS (80 YEARS)
// ============================================================================
export const Ep07ComputerShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep07_computer_evolution_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1SmartphoneVsApollo />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2TwentySevenTonHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3Ww2TuringEniac />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4MothFirstBugGag />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5TransistorSiliconValley />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6Apollo70KbMoon />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7GaragePcRevolution />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8InternetAndSmartphone />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9TaiwanNanometerAi />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10EightyYearsFuturePayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP07 COMPUTER EVOLUTION
// ============================================================================
export const Ep07Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <GeoMapCanvas
        centerLon={119.5}
        centerLat={24.0}
        scale={1150}
        pitchDeg={9}
        theme="satellite"
        highlights={[{ ids: COUNTRY_IDS.TAIWAN, fill: "#FACC15", glow: true }]}
      >
        {() => (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 130, left: 40, right: 40, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 72,
                  lineHeight: 1.18,
                  color: "#FEF08A",
                  WebkitTextStroke: "16px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 32px rgba(0,0,0,0.85)",
                }}
              >
                แรงกว่ายานไปดวงจันทร์!
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 50,
                  lineHeight: 1.25,
                  color: "#FFFFFF",
                  WebkitTextStroke: "13px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.85)",
                  marginTop: 8,
                }}
              >
                ย่อเครื่องยักษ์ 27 ตัน ลงในมือถือได้ยังไง?!
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                top: 545,
                left: 35,
                right: 35,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <StudioSprite name="cp_eniac" height={355} staticPose label="1945 (27 ตัน!)" />
              <StudioSprite name="cp_apollo_rocket" height={410} staticPose />
              <StudioSprite name="cp_smartphone_chip" height={355} staticPose label="แรงกว่าล้านเท่า!" />
            </div>

            <div
              style={{
                position: "absolute",
                top: 1155,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  backgroundColor: "#1D4ED8",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "16px 36px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 48,
                  color: "#FFFFFF",
                  transform: "rotate(-3deg)",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.78)",
                }}
              >
                วิวัฒนการคอมพิวเตอร์เปลี่ยนโลก 80 ปี
              </div>
            </div>
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};
