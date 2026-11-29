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
import timelineData from "./ep04_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// ============================================================================
// SHOT 1: 1 TULIP BULB > ENTIRE LUXURY MANSION PARADOX (0.00s -> 7.68s)
// ============================================================================
const Shot1MansionParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueBulb = relCue(0, 1);
  const cueMansion = relCue(0, 2);

  const scale = interpolate(frame, [0, 210], [2050, 2550], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const gtPop = spring({
    frame: Math.max(0, frame - (cueBulb + 8)),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={5.05}
      centerLat={52.15}
      scale={scale}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.NETHERLANDS, fill: "#EA580C", glow: true }]}
      territoryLabels={[
        {
          lon: 5.55,
          lat: 52.28,
          text: "เนเธอร์แลนด์",
          size: 38,
          color: "#FEF08A",
        },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {/* Left: Single Tulip Bulb */}
          {frame >= Math.max(0, cueBulb - 4) && (
            <div style={{ position: "absolute", left: 85, top: 610 }}>
              <StudioSprite
                name="tm_tulip_bulb"
                height={260}
                enterDelay={Math.max(0, cueBulb - 4)}
                label="ดอกไม้แค่ 1 หัว"
              />
            </div>
          )}

          {/* Center: Bold '>' Inequality Badge (positioned cleanly above Netherlands!) */}
          {frame >= cueBulb + 8 && (
            <div
              style={{
                position: "absolute",
                left: 435,
                top: 495,
                width: 195,
                textAlign: "center",
                transform: `scale(${gtPop})`,
              }}
            >
              <div
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontWeight: 900,
                  fontSize: 138,
                  lineHeight: 1,
                  color: "#FACC15",
                  WebkitTextStroke: "10px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 26px rgba(0,0,0,0.78)",
                }}
              >
                &gt;
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 32,
                  color: "#FEF08A",
                  WebkitTextStroke: "7px #181310",
                  paintOrder: "stroke fill",
                  marginTop: -6,
                }}
              >
                แพงกว่า!
              </div>
            </div>
          )}

          {/* Right: Grand Amsterdam Canal Mansion */}
          {frame >= cueMansion - 2 && (
            <div style={{ position: "absolute", right: 70, top: 500 }}>
              <StudioSprite
                name="tm_canal_mansion"
                height={390}
                enterDelay={Math.max(0, cueMansion - 2)}
                label="คฤหาสน์หรูทั้งหลัง!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: 1637 TULIP MANIA — WORLD'S FIRST FINANCIAL BUBBLE HOOK (7.68s -> 17.89s)
// ============================================================================
const Shot2BubbleHook: React.FC = () => {
  const frame = useCurrentFrame();

  const cue1637 = relCue(1, 1);
  const cueMadness = relCue(1, 2);

  const riseProg = interpolate(frame, [6, Math.max(30, cueMadness - 6)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const crashProg = interpolate(frame, [cueMadness, cueMadness + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Rising curve points (x: 135 -> 610, y: 960 -> 410)
  const risePts = [
    [135, 960],
    [255, 920],
    [365, 835],
    [455, 690],
    [535, 535],
    [610, 405],
  ];
  const visibleCount = Math.max(2, Math.round(riseProg * risePts.length));
  const activeRise = risePts.slice(0, visibleCount);
  const risePath = activeRise.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");

  const crashEndX = 610 + 150 * crashProg;
  const crashEndY = 405 + 585 * crashProg;

  return (
    <GeoMapCanvas
      centerLon={4.95}
      centerLat={52.2}
      scale={2450}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        {
          ids: COUNTRY_IDS.NETHERLANDS,
          fill: frame >= cueMadness + 12 ? "#DC2626" : "#EA580C",
          glow: true,
        },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {/* Historical Year 1637 */}
          {frame >= cue1637 - 4 && (
            <div
              style={{
                position: "absolute",
                top: 165,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontWeight: 700,
                fontSize: 136,
                color: "#FEF08A",
                WebkitTextStroke: "9px #181310",
                paintOrder: "stroke fill",
                textShadow: "0 12px 28px rgba(0,0,0,0.8)",
              }}
            >
              1637
            </div>
          )}

          {/* Animated Bubble Surge & Crash Graph */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <filter id="ep04ChartGlow" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="2300">
                <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#FEF08A" floodOpacity="0.85" />
              </filter>
            </defs>
            <g filter="url(#ep04ChartGlow)">
              <path
                d={risePath}
                fill="none"
                stroke="#181310"
                strokeWidth={18}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={risePath}
                fill="none"
                stroke="#22C55E"
                strokeWidth={10}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {crashProg > 0 && (
                <>
                  <line
                    x1={610}
                    y1={405}
                    x2={crashEndX}
                    y2={crashEndY}
                    stroke="#181310"
                    strokeWidth={18}
                    strokeLinecap="round"
                  />
                  <line
                    x1={610}
                    y1={405}
                    x2={crashEndX}
                    y2={crashEndY}
                    stroke="#EF4444"
                    strokeWidth={11}
                    strokeLinecap="round"
                  />
                </>
              )}
            </g>
          </svg>

          {/* Left: Merchant swapping from smug to jaw-dropped shock on crash! */}
          <div style={{ position: "absolute", left: 65, top: 580 }}>
            <StudioSprite
              name={frame >= cueMadness + 10 ? "tm_dutch_merchant_shock" : "tm_dutch_merchant"}
              height={370}
              label="ฟองสบู่ทิวลิป!"
            />
          </div>

          {/* Right: Rare Semper Augustus Tulip */}
          <div style={{ position: "absolute", right: 75, top: 610 }}>
            <StudioSprite name="tm_tulip_augustus" height={340} label="ดอกไม้เจ้าปัญหา" />
          </div>
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 3: REWIND TO 1593 — OTTOMAN EMPIRE TO LEIDEN, NETHERLANDS (17.89s -> 27.56s)
// ============================================================================
const Shot3OttomanOrigin: React.FC = () => {
  const frame = useCurrentFrame();

  const cueRoute = relCue(2, 1);
  const cueHolland = relCue(2, 2);

  const routeProg = interpolate(frame, [cueRoute, Math.max(cueRoute + 25, cueHolland + 28)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const bulbLon = interpolate(routeProg, [0, 0.5, 1], [28.97, 16.37, 4.49]);
  const bulbLat = interpolate(routeProg, [0, 0.5, 1], [41.01, 48.21, 52.16]);

  return (
    <GeoMapCanvas
      centerLon={16.5}
      centerLat={46.5}
      scale={760}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.OTTOMAN, fill: "#DC2626" },
        { ids: COUNTRY_IDS.NETHERLANDS, fill: "#EA580C", glow: frame >= cueHolland },
      ]}
      renderCustomSvg={({ projection }) => {
        const p0 = projection([28.97, 41.01]) || [900, 1200];
        const p1 = projection([16.37, 48.21]) || [660, 960];
        const p2 = projection([4.49, 52.16]) || [430, 810];
        const d = `M ${p0[0]} ${p0[1]} Q ${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`;
        return (
          <g>
            <defs>
              <filter id="ottomanRouteGlow" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1800" height="2500">
                <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#FACC15" floodOpacity="0.9" />
              </filter>
            </defs>
            {routeProg > 0.02 && (
              <g filter="url(#ottomanRouteGlow)">
                <path
                  d={d}
                  fill="none"
                  stroke="#181310"
                  strokeWidth={11}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={`${routeProg} 2`}
                />
                <path
                  d={d}
                  fill="none"
                  stroke="#FEF08A"
                  strokeWidth={6}
                  strokeDasharray="16 12"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDashoffset={0}
                  opacity={routeProg > 0.05 ? 1 : 0}
                />
              </g>
            )}
          </g>
        );
      }}
    >
      {(project) => {
        const [ox, oy] = project(31.5, 39.2);
        const [nx, ny] = project(4.5, 52.2);
        const [bx, by] = project(bulbLon, bulbLat);

        return (
          <AbsoluteFill>
            {/* Rewind 1593 Header */}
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
                  fontSize: 126,
                  color: "#FFFFFF",
                  WebkitTextStroke: "8px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                1593
              </div>
            </div>

            {/* Ottoman Sultan at Bottom-Right */}
            <div style={{ position: "absolute", left: ox - 115, top: oy - 250 }}>
              <StudioSprite name="tm_sultan" height={285} flipX label="จักรวรรดิออตโตมัน" />
            </div>

            {/* Botanist at Leiden (Netherlands) */}
            {frame >= cueHolland - 6 && (
              <div style={{ position: "absolute", left: nx - 155, top: ny - 285 }}>
                <StudioSprite
                  name="tm_botanist"
                  height={275}
                  enterDelay={Math.max(0, cueHolland - 6)}
                  label="เมืองไลเดน (เนเธอร์แลนด์)"
                />
              </div>
            )}

            {/* Moving Tulip Bulb Along the Silk/Europe Trade Route */}
            {routeProg > 0.04 && routeProg < 0.96 && (
              <div style={{ position: "absolute", left: bx - 60, top: by - 90 }}>
                <StudioSprite name="tm_tulip_bulb" height={135} />
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 4: DUTCH GOLDEN AGE — VOC MARITIME WEALTH & STATUS SYMBOL (27.56s -> 36.65s)
// ============================================================================
const Shot4VocGoldenAge: React.FC = () => {
  const frame = useCurrentFrame();

  const cueLuxury = relCue(3, 1);

  const shipProg = interpolate(frame, [0, 150], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const shipLon = interpolate(shipProg, [0, 1], [-0.4, 3.85]);
  const shipLat = interpolate(shipProg, [0, 1], [51.2, 52.45]);

  return (
    <GeoMapCanvas
      centerLon={3.8}
      centerLat={52.05}
      scale={1950}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.NETHERLANDS, fill: "#EA580C", glow: true }]}
      territoryLabels={[
        {
          lon: 5.55,
          lat: 52.15,
          text: "ยุคทองเนเธอร์แลนด์",
          size: 34,
          color: "#FEF08A",
        },
      ]}
    >
      {(project) => {
        const [sx, sy] = project(shipLon, shipLat);

        return (
          <AbsoluteFill>
            {/* VOC Ship Sailing Into Amsterdam Port */}
            <div style={{ position: "absolute", left: sx - 150, top: sy - 210 }}>
              <StudioSprite name="tm_voc_ship" height={265} flipX label="กองเรือค้าเครื่องเทศ VOC" />
            </div>

            {/* Overflowing Spice/Gold Chest */}
            <div style={{ position: "absolute", left: 430, top: 830 }}>
              <StudioSprite name="td_spice_chest" height={195} enterDelay={16} />
            </div>

            {/* Wealthy Amsterdam Merchant Looking for Rare Status Symbol */}
            {frame >= cueLuxury - 4 && (
              <div style={{ position: "absolute", right: 65, top: 575 }}>
                <StudioSprite
                  name="tm_dutch_merchant"
                  height={370}
                  flipX
                  enterDelay={Math.max(0, cueLuxury - 4)}
                  label="เศรษฐีอัมสเตอร์ดัม"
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
// SHOT 5: MOSAIC VIRUS & SEMPER AUGUSTUS CUTAWAY (36.65s -> 49.12s)
// ============================================================================
const Shot5MosaicVirusAugustus: React.FC = () => {
  const frame = useCurrentFrame();

  const cueVirus = relCue(4, 1);
  const cueAugustus = relCue(4, 2);

  const bgScale = interpolate(frame, [0, 375], [1.0, 1.06], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_holland_tulip_windmill.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${bgScale})`,
        }}
      />

      {/* Soft dark gradient at bottom so subtitles pop crisply */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 45%, rgba(10,14,20,0.62) 100%)",
        }}
      />

      {/* Botanist Inspecting Virus-Infected Tulip */}
      {frame >= Math.max(0, cueVirus - 8) && (
        <div style={{ position: "absolute", left: 65, top: 650 }}>
          <StudioSprite
            name="tm_botanist"
            height={365}
            enterDelay={Math.max(0, cueVirus - 8)}
            label="ติดไวรัสโมเสก!"
          />
        </div>
      )}

      {/* Legendary Semper Augustus Showcase with Golden Sunburst Halo */}
      {frame >= cueAugustus - 6 && (
        <div style={{ position: "absolute", right: 75, top: 515, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div
            style={{
              position: "absolute",
              top: 35,
              width: 340,
              height: 340,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(254,240,138,0.68) 0%, rgba(250,204,21,0) 70%)",
              pointerEvents: "none",
            }}
          />
          <StudioSprite
            name="tm_tulip_augustus"
            height={445}
            enterDelay={Math.max(0, cueAugustus - 6)}
            label="พันธุ์ เซมเปอร์ ออกัสตัส"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 6: 1634–1636 TAVERN FUTURES FRENZY ("WINDHANDEL") (49.12s -> 63.15s)
// ============================================================================
const Shot6TavernFuturesFrenzy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueUnderground = relCue(5, 1);
  const cuePaper = relCue(5, 2);

  const bgScale = interpolate(frame, [0, 421], [1.0, 1.05], { extrapolateRight: "clamp" });
  const badgePop = spring({
    frame: Math.max(0, frame - cuePaper),
    fps,
    config: { damping: 13, stiffness: 200, mass: 0.7 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#1C140D", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_amsterdam_tavern_1636.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${bgScale})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 48%, rgba(0,0,0,0.08) 35%, rgba(12,9,6,0.68) 100%)",
        }}
      />

      {/* Year 1634 Header */}
      <div
        style={{
          position: "absolute",
          top: 155,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontWeight: 700,
          fontSize: 126,
          color: "#FEF08A",
          WebkitTextStroke: "8px #181310",
          paintOrder: "stroke fill",
        }}
      >
        1634
      </div>

      {/* Left: Excited Tavern Trader Waving Futures Scrolls & Gold (grounded on wooden floor) */}
      <div style={{ position: "absolute", left: 55, top: 790 }}>
        <StudioSprite name="tm_tavern_trader" height={385} label="ปั่นใบสัญญาในโรงเตี๊ยม!" />
      </div>

      {/* Center: Buried Bulb Underground Badge */}
      {frame >= cueUnderground && (
        <div
          style={{
            position: "absolute",
            left: 425,
            top: 420,
            width: 230,
            padding: "14px 16px",
            borderRadius: 22,
            backgroundColor: "rgba(41, 29, 20, 0.92)",
            border: "4px solid #FACC15",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            boxShadow: "0 14px 32px rgba(0,0,0,0.7)",
          }}
        >
          <StudioSprite name="tm_tulip_bulb" height={135} enterDelay={cueUnderground} />
          <div
            style={{
              marginTop: 6,
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 24,
              color: "#FDE68A",
              textAlign: "center",
            }}
          >
            ฝังดินข้ามฤดูหนาว
          </div>
        </div>
      )}

      {/* Right: Merchant Flipping Paper Contracts + Price Surge Tag */}
      {frame >= cuePaper - 4 && (
        <>
          <div style={{ position: "absolute", right: 55, top: 780 }}>
            <StudioSprite
              name="tm_dutch_merchant"
              height={390}
              flipX
              enterDelay={Math.max(0, cuePaper - 4)}
              label="เก็งกำไรล่วงหน้า!"
            />
          </div>
          <div
            style={{
              position: "absolute",
              left: 395,
              top: 690,
              transform: `scale(${badgePop}) rotate(-5deg)`,
              backgroundColor: "#15803D",
              border: "5px solid #FEF08A",
              borderRadius: 18,
              padding: "10px 24px",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 36,
              color: "#FFFFFF",
              boxShadow: "0 12px 26px rgba(0,0,0,0.75)",
            }}
          >
            กำไรพุ่ง 10 เท่า!
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 7: JAN 1637 MANSION EQUIVALENT + SAILOR EATING THE ONION GAG! (63.15s -> 81.32s)
// ============================================================================
const Shot7MansionAndOnionGag: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueMansion = relCue(6, 1);
  const cueOnion = relCue(6, 2);

  // Part A: Peak Price Comparison Over Amsterdam Map
  if (frame < cueOnion) {
    const eqPop = spring({
      frame: Math.max(0, frame - cueMansion),
      fps,
      config: { damping: 13, stiffness: 195, mass: 0.7 },
    });

    return (
      <GeoMapCanvas
        centerLon={4.9}
        centerLat={52.35}
        scale={3100}
        pitchDeg={9}
        theme="vintage"
        highlights={[{ ids: COUNTRY_IDS.NETHERLANDS, fill: "#EA580C", glow: true }]}
        territoryLabels={[
          {
            lon: 4.9,
            lat: 52.38,
            text: "อัมสเตอร์ดัม",
            size: 36,
            color: "#FEF08A",
          },
        ]}
      >
        {() => (
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                top: 165,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 66,
                color: "#FEF08A",
                WebkitTextStroke: "13px #181310",
                paintOrder: "stroke fill",
              }}
            >
              ต้นปี ค.ศ. 1637 • จุดพีคสุดขีด!
            </div>

            <div style={{ position: "absolute", left: 75, top: 560 }}>
              <StudioSprite name="tm_tulip_augustus" height={375} label="1 หัว (5,500 กิลเดอร์)" />
            </div>

            {frame >= cueMansion && (
              <>
                <div
                  style={{
                    position: "absolute",
                    left: 455,
                    top: 685,
                    width: 170,
                    textAlign: "center",
                    transform: `scale(${eqPop})`,
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontWeight: 900,
                    fontSize: 132,
                    color: "#FEF08A",
                    WebkitTextStroke: "10px #181310",
                    paintOrder: "stroke fill",
                  }}
                >
                  =
                </div>
                <div style={{ position: "absolute", right: 65, top: 530 }}>
                  <StudioSprite
                    name="tm_canal_mansion"
                    height={405}
                    enterDelay={cueMansion}
                    label="คฤหาสน์หรูทั้งหลัง!"
                  />
                </div>
              </>
            )}
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    );
  }

  // Part B: Sailor Eating the Mansion-Priced Tulip Bulb Like an Onion!
  return (
    <AbsoluteFill style={{ backgroundColor: "#1C140D", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_amsterdam_tavern_1636.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.06)" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.06) 35%, rgba(12,9,6,0.72) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 175,
          left: 40,
          right: 40,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 60,
          color: "#FEF08A",
          WebkitTextStroke: "13px #181310",
          paintOrder: "stroke fill",
        }}
      >
        กินบ้านทั้งหลังเข้าไปคำเดียว!
      </div>

      {/* Clueless Sailor Chomping the Bulb with Salted Herring (grounded on tavern floor!) */}
      <div style={{ position: "absolute", left: 75, top: 795 }}>
        <StudioSprite
          name="tm_sailor_onion"
          height={405}
          enterDelay={cueOnion}
          label="กะลาสี: นึกว่าหัวหอม!"
        />
      </div>

      {/* Horrified Dutch Merchant */}
      <div style={{ position: "absolute", right: 65, top: 785 }}>
        <StudioSprite
          name="tm_dutch_merchant_shock"
          height={415}
          enterDelay={cueOnion + 8}
          label="หัวละ 1 คฤหาสน์นะเว้ย!!"
        />
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: FEB 3, 1637 — HAARLEM AUCTION DEAD SILENCE (81.32s -> 94.12s)
// ============================================================================
const Shot8HaarlemAuctionSilence: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueAuction = relCue(7, 1);
  const cueSilence = relCue(7, 2);

  const silencePop = spring({
    frame: Math.max(0, frame - cueSilence),
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={4.9}
      centerLat={52.2}
      scale={4600}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.NETHERLANDS, fill: "#EA580C", glow: true }]}
      territoryLabels={[
        {
          lon: 4.63,
          lat: 52.39,
          text: "เมืองฮาร์เลม",
          size: 38,
          color: "#FEF08A",
        },
      ]}
    >
      {(project) => {
        const [hx, hy] = project(4.63, 52.39);

        return (
          <AbsoluteFill>
            {/* Date Stamp: 3 ก.พ. 1637 */}
            <div
              style={{
                position: "absolute",
                top: 165,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 82,
                color: "#FFFFFF",
                WebkitTextStroke: "14px #181310",
                paintOrder: "stroke fill",
              }}
            >
              3 ก.พ. 1637
            </div>

            {/* Yellow Callout Ring Around Haarlem */}
            <div style={{ position: "absolute", left: hx, top: hy, transform: "translate(-50%, -50%)" }}>
              <svg width={270} height={270} viewBox="-135 -135 270 270">
                <circle cx={0} cy={0} r={108} fill="none" stroke="#181310" strokeWidth={13} />
                <circle cx={0} cy={0} r={108} fill="none" stroke="#FACC15" strokeWidth={7} strokeDasharray="24 14" />
              </svg>
            </div>

            {/* Sweating Haarlem Auctioneer */}
            {frame >= Math.max(0, cueAuction - 8) && (
              <div style={{ position: "absolute", left: 60, top: 660 }}>
                <StudioSprite
                  name="tm_auctioneer"
                  height={405}
                  enterDelay={Math.max(0, cueAuction - 8)}
                  label="เปิดประมูลหัวทิวลิป..."
                />
              </div>
            )}

            {/* Dead Silence Bubble (placed cleanly in upper-right above Haarlem!) */}
            {frame >= cueSilence && (
              <div
                style={{
                  position: "absolute",
                  right: 55,
                  top: 410,
                  transform: `scale(${silencePop})`,
                  backgroundColor: "#FFFBEB",
                  border: "6px solid #181310",
                  borderRadius: 28,
                  padding: "24px 36px",
                  textAlign: "center",
                  boxShadow: "0 16px 36px rgba(0,0,0,0.75)",
                }}
              >
                <div
                  style={{
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontWeight: 900,
                    fontSize: 74,
                    lineHeight: 1,
                    color: "#181310",
                    letterSpacing: "0.14em",
                  }}
                >
                  . . .
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 38,
                    color: "#DC2626",
                  }}
                >
                  เงียบกริบ! ไร้คนซื้อ!
                </div>
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 9: PANIC ACROSS HOLLAND — 95% CRASH OVERNIGHT! (94.12s -> 108.58s)
// ============================================================================
const Shot9Crash95Percent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueCrash = relCue(8, 1);
  const cueWorthless = relCue(8, 2);

  const plungeProg = interpolate(frame, [cueCrash, cueCrash + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const crashBadgePop = spring({
    frame: Math.max(0, frame - (cueCrash + 12)),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });

  const endX = 240 + 600 * plungeProg;
  const endY = 320 + 640 * plungeProg;

  return (
    <GeoMapCanvas
      centerLon={5.1}
      centerLat={52.15}
      scale={3800}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.NETHERLANDS, fill: "#DC2626", glow: true }]}
      territoryLabels={[
        {
          lon: 5.45,
          lat: 52.18,
          text: "เนเธอร์แลนด์",
          subtext: "ตลาดพังทลาย!",
          size: 38,
          color: "#FEF08A",
        },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {/* Plunging Red Crash Arrow */}
          {plungeProg > 0 && (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <defs>
                <filter id="crashRedNeon" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="2300">
                  <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor="#EF4444" floodOpacity="0.9" />
                </filter>
              </defs>
              <g filter="url(#crashRedNeon)">
                <line
                  x1={240}
                  y1={320}
                  x2={endX}
                  y2={endY}
                  stroke="#181310"
                  strokeWidth={22}
                  strokeLinecap="round"
                />
                <line
                  x1={240}
                  y1={320}
                  x2={endX}
                  y2={endY}
                  stroke="#EF4444"
                  strokeWidth={13}
                  strokeLinecap="round"
                />
              </g>
            </svg>
          )}

          {/* Giant -95% Crash Stamp */}
          {frame >= cueCrash + 12 && (
            <div
              style={{
                position: "absolute",
                top: 235,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${crashBadgePop}) rotate(-4deg)`,
              }}
            >
              <div
                style={{
                  backgroundColor: "#B91C1C",
                  border: "6px solid #FEF08A",
                  borderRadius: 24,
                  padding: "14px 42px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 78,
                  color: "#FFFFFF",
                  boxShadow: "0 16px 40px rgba(0,0,0,0.8)",
                }}
              >
                ราคาร่วง -95%!
              </div>
            </div>
          )}

          {/* Left: Shocked Merchant */}
          <div style={{ position: "absolute", left: 55, top: 620 }}>
            <StudioSprite name="tm_dutch_merchant_shock" height={375} label="ฟองสบู่แตก!" />
          </div>

          {/* Right: Crying Speculator Kneeling With Worthless Paper */}
          {frame >= cueWorthless - 6 && (
            <div style={{ position: "absolute", right: 55, top: 660 }}>
              <StudioSprite
                name="tm_crying_speculator"
                height={345}
                enterDelay={Math.max(0, cueWorthless - 6)}
                label="ใบสัญญาไร้ค่า!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: MODERN NETHERLANDS SATELLITE PAYOFF & TIMELESS LESSON (108.58s -> 124.78s)
// ============================================================================
const Shot10ModernHollandPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const cueLesson = relCue(9, 1);
  const cueFinal = relCue(9, 2);

  const scale = interpolate(frame, [0, 460], [2350, 1950], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={5.15}
      centerLat={52.2}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.NETHERLANDS, fill: "#F97316", glow: true }]}
      territoryLabels={[
        {
          lon: 5.35,
          lat: 52.35,
          text: "เนเธอร์แลนด์",
          subtext: "ผู้ส่งออกทิวลิปอันดับ 1 ของโลก",
          size: 42,
          color: "#FEF08A",
        },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {frame >= cueLesson && (
            <div style={{ position: "absolute", left: 75, top: 640 }}>
              <StudioSprite
                name="tm_tulip_augustus"
                height={335}
                enterDelay={cueLesson}
                label="ของจริง = ดอกไม้"
              />
            </div>
          )}

          {frame >= cueFinal - 4 && (
            <div style={{ position: "absolute", right: 65, top: 655 }}>
              <StudioSprite
                name="tm_crying_speculator"
                height={330}
                enterDelay={Math.max(0, cueFinal - 4)}
                label="บทเรียนปี 1637!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP04 TULIP MANIA 1637
// ============================================================================
export const Ep04TulipManiaShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep04_tulip_mania_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1MansionParadox />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2BubbleHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3OttomanOrigin />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4VocGoldenAge />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5MosaicVirusAugustus />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6TavernFuturesFrenzy />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7MansionAndOnionGag />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8HaarlemAuctionSilence />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9Crash95Percent />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10ModernHollandPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP04 TULIP MANIA 1637
// ============================================================================
export const Ep04Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <GeoMapCanvas
        centerLon={5.05}
        centerLat={52.15}
        scale={2350}
        pitchDeg={9}
        theme="vintage"
        highlights={[{ ids: COUNTRY_IDS.NETHERLANDS, fill: "#EA580C", glow: true }]}
      >
        {() => (
          <AbsoluteFill>
            {/* Dramatic Green Surge -> Red Crash Line Behind Characters */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <defs>
                <filter id="thumbBubbleGlow" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="2300">
                  <feDropShadow dx="0" dy="0" stdDeviation="9" floodColor="#FEF08A" floodOpacity="0.9" />
                </filter>
              </defs>
              <g filter="url(#thumbBubbleGlow)">
                <path
                  d="M 110 1010 L 310 850 L 540 460"
                  fill="none"
                  stroke="#181310"
                  strokeWidth={20}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 110 1010 L 310 850 L 540 460"
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth={12}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 540 460 L 790 1040"
                  fill="none"
                  stroke="#181310"
                  strokeWidth={20}
                  strokeLinecap="round"
                />
                <path
                  d="M 540 460 L 790 1040"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth={12}
                  strokeLinecap="round"
                />
              </g>
            </svg>

            {/* Top Hook Headline */}
            <div style={{ position: "absolute", top: 130, left: 40, right: 40, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 78,
                  lineHeight: 1.18,
                  color: "#FEF08A",
                  WebkitTextStroke: "16px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 32px rgba(0,0,0,0.85)",
                }}
              >
                ดอกไม้แค่ 1 หัว
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 56,
                  lineHeight: 1.25,
                  color: "#FFFFFF",
                  WebkitTextStroke: "13px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.85)",
                  marginTop: 8,
                }}
              >
                แพงกว่าคฤหาสน์หรูทั้งหลัง?!
              </div>
            </div>

            {/* Center Character & Prop Trio */}
            <div
              style={{
                position: "absolute",
                top: 560,
                left: 45,
                right: 45,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <StudioSprite name="tm_dutch_merchant_shock" height={385} staticPose label="เศรษฐีดัตช์" />
              <StudioSprite name="tm_tulip_augustus" height={360} staticPose />
              <StudioSprite name="tm_canal_mansion" height={385} staticPose label="คฤหาสน์ทั้งหลัง!" />
            </div>

            {/* Angled Crisis Stamp */}
            <div
              style={{
                position: "absolute",
                top: 1150,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  backgroundColor: "#B91C1C",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "16px 38px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 52,
                  color: "#FFFFFF",
                  transform: "rotate(-3deg)",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.78)",
                }}
              >
                วิกฤตฟองสบู่ทิวลิป ค.ศ. 1637
              </div>
            </div>
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};
