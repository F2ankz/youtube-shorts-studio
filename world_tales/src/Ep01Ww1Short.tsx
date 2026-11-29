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
import timelineData from "./ep01_timeline.json";

// ============================================================================
// REUSABLE GEOGLOBETALES HAND-DRAWN CALLOUTS (ZERO EMOJIS, ZERO BULKY BOXES)
// ============================================================================
const DrawnYellowCircle: React.FC<{
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  startFrame?: number;
  label?: string;
}> = ({ x, y, rx = 86, ry = 58, startFrame = 0, label }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - startFrame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  if (progress <= 0) return null;
  const perim = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);

  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      <svg
        width={rx * 2 + 40}
        height={ry * 2 + 40}
        viewBox={`${-rx - 20} ${-ry - 20} ${rx * 2 + 40} ${ry * 2 + 40}`}
        style={{
          transform: "translate(-50%, -50%) rotate(-6deg)",
          filter: "drop-shadow(0px 4px 10px rgba(0,0,0,0.65))",
          overflow: "visible",
        }}
      >
        <ellipse
          cx={0}
          cy={0}
          rx={rx}
          ry={ry}
          fill="none"
          stroke="#FACC15"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={perim}
          strokeDashoffset={perim * (1 - progress)}
        />
      </svg>
      {label && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -ry - 34,
            transform: `translate(-50%, -50%) scale(${progress})`,
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 34,
            color: "#FEF08A",
            WebkitTextStroke: "8px #181310",
            paintOrder: "stroke fill",
            textShadow: "0 6px 16px rgba(0,0,0,0.8)",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

const CurvedBattleArrow: React.FC<{
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  color?: string;
  startFrame?: number;
}> = ({ x1, y1, cx, cy, x2, y2, color = "#EF4444", startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - startFrame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  if (progress <= 0) return null;

  // Interpolate endpoint along quadratic Bezier so arrow head leads the stroke smoothly!
  const t = progress;
  const curX = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
  const curY = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
  const ctrlX = (1 - t) * x1 + t * cx;
  const ctrlY = (1 - t) * y1 + t * cy;
  const angleRad = Math.atan2(curY - ctrlY, curX - ctrlX);
  const angleDeg = (angleRad * 180) / Math.PI;

  return (
    <svg
      width={1080}
      height={1920}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        filter: "drop-shadow(0px 6px 12px rgba(0,0,0,0.6))",
      }}
    >
      <path
        d={`M ${x1} ${y1} Q ${ctrlX} ${ctrlY} ${curX} ${curY}`}
        fill="none"
        stroke="#181310"
        strokeWidth={18}
        strokeLinecap="round"
      />
      <path
        d={`M ${x1} ${y1} Q ${ctrlX} ${ctrlY} ${curX} ${curY}`}
        fill="none"
        stroke={color}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <g transform={`translate(${curX}, ${curY}) rotate(${angleDeg})`}>
        <polygon
          points="-6,-18 22,0 -6,18"
          fill={color}
          stroke="#181310"
          strokeWidth={4}
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};

// ============================================================================
// SCENE 1: PARADOX HOOK (0.00s -> 8.71s)
// ============================================================================
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = interpolate(frame, [0, 155, 260], [1220, 1680, 2080], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const lon = interpolate(frame, [0, 210], [14.0, 16.8], { extrapolateRight: "clamp" });
  const lat = interpolate(frame, [0, 210], [49.8, 46.2], { extrapolateRight: "clamp" });

  const isShocked = frame >= 145;
  const showCar = frame >= 148;
  const showSandwich = frame >= 192;

  const statPop = spring({
    frame: Math.max(0, frame - 40),
    fps,
    config: { damping: 13, stiffness: 190 },
  });

  const carSlide = interpolate(frame, [148, 178], [-380, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.15)),
  });

  return (
    <GeoMapCanvas
      centerLon={lon}
      centerLat={lat}
      scale={scale}
      pitchDeg={10}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.GERMANY, fill: "#475569" },
        { ids: COUNTRY_IDS.AUSTRIA_HUNGARY_1914, fill: "#D97706" },
        { ids: COUNTRY_IDS.BOSNIA, fill: "#DC2626", glow: true },
        { ids: COUNTRY_IDS.RUSSIA_1914, fill: "#15803D" },
        { ids: COUNTRY_IDS.FRANCE, fill: "#2563EB" },
        { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#B91C1C" },
        { ids: COUNTRY_IDS.OTTOMAN, fill: "#9A3412" },
      ]}
    >
      {() => (
        <AbsoluteFill>
          {/* Floating GeoGlobeTales Kinetic Stats (No Heavy Dashboard Box!) */}
          {frame >= 40 && (
            <div
              style={{
                position: "absolute",
                top: 165,
                left: 0,
                right: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transform: `scale(${statPop})`,
              }}
            >
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 74,
                  color: "#FEF08A",
                  WebkitTextStroke: "14px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.75)",
                  lineHeight: 1.1,
                }}
              >
                20,000,000+ ชีวิต
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 38,
                  color: "#FFFFFF",
                  WebkitTextStroke: "9px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 8px 18px rgba(0,0,0,0.75)",
                  marginTop: 6,
                }}
              >
                4 จักรวรรดิยักษ์ใหญ่ล่มสลาย
              </div>
            </div>
          )}

          {/* Three Detailed Illustrated Imperial Leaders Swapping to Shocked Jaw-Drop! */}
          <div
            style={{
              position: "absolute",
              top: 390,
              left: 55,
              right: 55,
              display: "flex",
              justifyContent: "space-around",
              alignItems: "flex-end",
            }}
          >
            <StudioSprite
              name={isShocked ? "char_germany_shock" : "char_germany"}
              height={265}
              enterDelay={14}
              label="เยอรมนี"
            />
            <StudioSprite
              name={isShocked ? "char_archduke_shock" : "char_austria"}
              height={265}
              enterDelay={22}
              label="ออสเตรีย-ฮังการี"
            />
            <StudioSprite
              name={isShocked ? "char_russia_shock" : "char_russia"}
              height={270}
              flipX={!isShocked}
              enterDelay={30}
              label="รัสเซีย"
            />
          </div>

          {/* Detailed 1914 Touring Car + Wrought-Iron U-Turn Sign + Illustrated Deli Sandwich! */}
          {showCar && (
            <div
              style={{
                position: "absolute",
                top: 825,
                left: 85 + carSlide,
                right: 65,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                gap: 18,
              }}
            >
              <StudioSprite name="prop_car_1914" height={255} bobAmplitude={3} bobSpeed={0.35} />
              <StudioSprite name="prop_wrong_turn_sign" height={250} enterDelay={154} tiltDeg={4} />
              {showSandwich && (
                <div style={{ marginBottom: 25 }}>
                  <StudioSprite
                    name="prop_sandwich"
                    height={135}
                    enterDelay={192}
                    tiltDeg={-6}
                    label="ร้านแซนด์วิช"
                  />
                </div>
              )}
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SCENE 2: REWIND TO 1914 — SECRET ALLIANCE POWDER KEG (8.71s -> 16.09s)
// ============================================================================
const Scene2RewindAlliances: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isRewinding = frame < 24;
  const scale = interpolate(frame, [0, 32, 220], [2080, 1240, 1380], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const yearOpacity = interpolate(frame, [16, 28, 72, 92], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const linePop = spring({
    frame: Math.max(0, frame - 50),
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  return (
    <GeoMapCanvas
      centerLon={13.5}
      centerLat={50.2}
      scale={scale}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8" },
        { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#2563EB" },
        { ids: COUNTRY_IDS.RUSSIA_1914, fill: "#15803D" },
        { ids: COUNTRY_IDS.GERMANY, fill: "#B91C1C" },
        { ids: COUNTRY_IDS.AUSTRIA_HUNGARY_1914, fill: "#D97706" },
        { ids: COUNTRY_IDS.BOSNIA, fill: "#EA580C" },
      ]}
      territoryLabels={[
        { lon: 2.3, lat: 47.0, text: "ฝรั่งเศส", size: 28 },
        { lon: 10.5, lat: 51.0, text: "เยอรมนี", size: 28 },
        { lon: 18.5, lat: 47.2, text: "ออสเตรีย-ฮังการี", size: 27 },
        { lon: 31.0, lat: 53.0, text: "รัสเซีย", size: 32 },
      ]}
    >
      {(project) => {
        const [parisX, parisY] = project(2.35, 48.86);
        const [londonX, londonY] = project(-1.2, 52.2);
        const [moscowX, moscowY] = project(31.5, 55.2);
        const [berlinX, berlinY] = project(13.4, 52.52);
        const [viennaX, viennaY] = project(16.37, 48.21);
        const [balkanX, balkanY] = project(20.2, 43.8);

        return (
          <AbsoluteFill>
            {/* Glowing Secret Treaty Web */}
            <svg
              width={1080}
              height={1920}
              style={{
                position: "absolute",
                inset: 0,
                opacity: linePop,
                filter: "drop-shadow(0px 4px 10px rgba(0,0,0,0.55))",
              }}
            >
              <line
                x1={londonX}
                y1={londonY}
                x2={parisX}
                y2={parisY}
                stroke="#93C5FD"
                strokeWidth={7}
                strokeDasharray="16 12"
              />
              <line
                x1={parisX}
                y1={parisY}
                x2={moscowX}
                y2={moscowY}
                stroke="#93C5FD"
                strokeWidth={7}
                strokeDasharray="16 12"
              />
              <line
                x1={berlinX}
                y1={berlinY}
                x2={viennaX}
                y2={viennaY}
                stroke="#FDE047"
                strokeWidth={8}
                strokeDasharray="14 10"
              />
            </svg>

            {/* Detailed Hand-Shaded Leaders Across Europe */}
            <div style={{ position: "absolute", left: parisX - 95, top: parisY - 235 }}>
              <StudioSprite name="char_france" height={225} enterDelay={26} />
            </div>
            <div style={{ position: "absolute", left: londonX - 90, top: londonY - 240 }}>
              <StudioSprite name="char_britain" height={220} enterDelay={32} />
            </div>
            <div style={{ position: "absolute", left: berlinX - 90, top: berlinY - 245 }}>
              <StudioSprite name="char_germany" height={235} enterDelay={38} />
            </div>
            <div style={{ position: "absolute", left: moscowX - 110, top: moscowY - 255 }}>
              <StudioSprite name="char_russia" height={240} flipX enterDelay={44} />
            </div>

            {/* Illustrated Sparking Cast-Iron Powder-Keg Bomb in the Balkans! */}
            {frame >= 96 && (
              <div style={{ position: "absolute", left: balkanX - 95, top: balkanY - 125 }}>
                <StudioSprite
                  name="prop_bomb"
                  height={195}
                  enterDelay={96}
                  bobAmplitude={6}
                  bobSpeed={0.42}
                  label="ระเบิดเวลาสนธิสัญญาลับ!"
                />
              </div>
            )}

            {/* Giant GeoGlobeTales Classic Floating Year "1914" (00:13 of reference!) */}
            {yearOpacity > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: 230,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  opacity: yearOpacity,
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontWeight: 700,
                  fontSize: 168,
                  color: "#FFFFFF",
                  WebkitTextStroke: "8px rgba(20,16,13,0.75)",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 36px rgba(0,0,0,0.75)",
                  letterSpacing: 4,
                }}
              >
                1914
              </div>
            )}

            {/* Crisp Illustrated SVG Rewind Arrows Overlay */}
            {isRewinding && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: "rgba(15, 23, 42, 0.42)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <svg width={280} height={140} viewBox="0 0 280 140">
                  <polygon points="95,20 15,70 95,120" fill="#FFFFFF" stroke="#181310" strokeWidth="6" />
                  <polygon points="180,20 100,70 180,120" fill="#FFFFFF" stroke="#181310" strokeWidth="6" />
                  <polygon points="265,20 185,70 265,120" fill="#FFFFFF" stroke="#181310" strokeWidth="6" />
                </svg>
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SCENE 3: SARAJEVO VISIT & FAILED BOMB ATTEMPT (16.09s -> 23.94s)
// ============================================================================
const Scene3SarajevoBomb: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 88, 235], [1600, 3950, 4350], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const lon = interpolate(frame, [0, 88], [16.5, 18.4], { extrapolateRight: "clamp" });
  const lat = interpolate(frame, [0, 88], [46.5, 43.9], { extrapolateRight: "clamp" });

  const carX = interpolate(frame, [28, 220], [160, 560], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bombActive = frame >= 112 && frame < 186;
  const bombX =
    frame < 158
      ? interpolate(frame, [112, 158], [890, carX + 85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(frame, [158, 186], [carX + 85, carX - 185], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bombY =
    frame < 158
      ? interpolate(frame, [112, 135, 158], [560, 430, 770], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(frame, [158, 172, 186], [770, 660, 830], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const isExploding = frame >= 182;

  return (
    <GeoMapCanvas
      centerLon={lon}
      centerLat={lat}
      scale={scale}
      pitchDeg={11}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.AUSTRIA_HUNGARY_1914, fill: "#D97706" },
        { ids: COUNTRY_IDS.BOSNIA, fill: "#EA580C", glow: true },
        { ids: COUNTRY_IDS.SERBIA, fill: "#0D9488" },
      ]}
      territoryLabels={[
        { lon: 16.8, lat: 46.2, text: "ออสเตรีย-ฮังการี", size: 32 },
        { lon: 20.8, lat: 44.1, text: "เซอร์เบีย", size: 32 },
      ]}
    >
      {(project) => {
        const [saraX, saraY] = project(18.41, 43.86);

        return (
          <AbsoluteFill>
            {/* Floating Date Header */}
            <div
              style={{
                position: "absolute",
                top: 175,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 48,
                color: "#FFFBEB",
                WebkitTextStroke: "11px #181310",
                paintOrder: "stroke fill",
                textShadow: "0 8px 22px rgba(0,0,0,0.75)",
              }}
            >
              28 มิถุนายน 1914
            </div>

            {/* Hand-Drawn Yellow Callout Circle Around Sarajevo! */}
            <DrawnYellowCircle x={saraX} y={saraY} rx={95} ry={64} startFrame={32} label="เมืองซาราเยโว" />

            {/* Glowing Motorcade Route */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <line
                x1={140}
                y1={995}
                x2={900}
                y2={995}
                stroke="#FEF08A"
                strokeWidth={7}
                strokeDasharray="18 14"
              />
            </svg>

            {/* Detailed 1914 Austro-Daimler Royal Touring Car Moving */}
            <div style={{ position: "absolute", left: carX, top: 755 }}>
              <StudioSprite name="prop_car_1914" height={255} bobAmplitude={3.5} bobSpeed={0.38} />
            </div>

            {/* Illustrated Cast-Iron Bomb Arcing & Bouncing Off! */}
            {bombActive && (
              <div
                style={{
                  position: "absolute",
                  left: bombX,
                  top: bombY,
                  transform: `rotate(${frame * 12}deg)`,
                }}
              >
                <StudioSprite name="prop_bomb" height={125} staticPose />
              </div>
            )}

            {/* Illustrated 2D Smoke & Fire Explosion Cloud Behind the Car! */}
            {isExploding && (
              <div style={{ position: "absolute", left: carX - 255, top: 715 }}>
                <StudioSprite name="prop_explosion" height={245} enterDelay={182} label="พลาดเป้า!" />
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SCENE 4: CUTAWAY SANDWICH SHOP — WRONG TURN & GUNSHOT! (23.94s -> 32.14s)
// ============================================================================
const Scene4CutawaySandwich: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const carEnter = interpolate(frame, [10, 92], [-520, 45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const gunshotFrame = durationInFrames - 15;
  const isShot = frame >= gunshotFrame;

  const shakeX = isShot ? Math.sin(frame * 2.9) * 15 : 0;
  const shakeY = isShot ? Math.cos(frame * 3.3) * 11 : 0;

  const bangPop = spring({
    frame: Math.max(0, frame - gunshotFrame),
    fps,
    config: { damping: 10, stiffness: 280 },
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${shakeX}px, ${shakeY}px)`,
        backgroundColor: "#0F172A",
      }}
    >
      {/* Photorealistic 1914 Sarajevo Cobblestone Cafe Plate with Depth-of-Field Blur on Upper Buildings */}
      <Img
        src={staticFile("images/bg_sarajevo_1914.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.95) contrast(1.05)",
        }}
      />

      {/* Illustrated Deli Sandwich + Vintage Sign Above the Cafe Awning */}
      <div
        style={{
          position: "absolute",
          left: 145,
          top: 430,
          display: "flex",
          alignItems: "center",
          gap: 14,
          transform: "rotate(-3deg)",
        }}
      >
        <StudioSprite name="prop_sandwich" height={110} enterDelay={5} />
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 36,
            color: "#FEF08A",
            WebkitTextStroke: "9px #181310",
            paintOrder: "stroke fill",
            textShadow: "0 6px 18px rgba(0,0,0,0.8)",
          }}
        >
          ร้านแซนด์วิชหัวมุมถนน
        </div>
      </div>

      {/* Wrought-Iron U-Turn Wrong-Turn Signpost on the Corner */}
      <div style={{ position: "absolute", left: 495, top: 735 }}>
        <StudioSprite name="prop_wrong_turn_sign" height={285} enterDelay={35} />
      </div>

      {/* Detailed Illustrated Gavrilo Princip Holding Sandwich & Pistol! */}
      <div style={{ position: "absolute", right: 55, top: 765 }}>
        <StudioSprite
          name="char_princip"
          height={345}
          enterDelay={8}
          label="กัฟรีโล พรินซิป"
        />
      </div>

      {/* Detailed 1914 Red Austro-Daimler Car Braking Right in Front of Him! */}
      <div style={{ position: "absolute", left: carEnter, top: 845 }}>
        <StudioSprite
          name="prop_car_1914"
          height={290}
          bobAmplitude={frame < 92 ? 4 : 1}
          bobSpeed={0.42}
          label="ขบวนรถรัชทายาท (เลี้ยวผิดซอย!)"
        />
      </div>

      {/* Illustrated 2D Explosion Flash on Gunshot Beat! */}
      {isShot && (
        <AbsoluteFill
          style={{
            backgroundColor: frame === gunshotFrame ? "rgba(255,255,255,0.82)" : "rgba(185, 28, 28, 0.24)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div style={{ transform: `scale(${bangPop})`, position: "relative" }}>
            <StudioSprite name="prop_explosion" height={420} staticPose />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 96,
                color: "#FEF08A",
                WebkitTextStroke: "16px #181310",
                paintOrder: "stroke fill",
                transform: "rotate(-6deg)",
              }}
            >
              ปัง!!
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 5: ALLIANCE DOMINO CHAIN ON SATELLITE RELIEF MAP (32.14s -> 40.91s)
// ============================================================================
const Scene5DominoChains: React.FC = () => {
  const frame = useCurrentFrame();

  const stepAustria = frame >= 36;
  const stepRussia = frame >= 100;
  const stepGermany = frame >= 166;

  const scale = interpolate(frame, [0, 185], [2150, 1280], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={19.0}
      centerLat={49.2}
      scale={scale}
      pitchDeg={10}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.SERBIA, fill: "#14B8A6", glow: true },
        ...(stepAustria
          ? [
              { ids: COUNTRY_IDS.AUSTRIA_HUNGARY_1914, fill: "#F97316", glow: true },
              { ids: COUNTRY_IDS.BOSNIA, fill: "#F97316" },
            ]
          : []),
        ...(stepRussia ? [{ ids: COUNTRY_IDS.RUSSIA_1914, fill: "#22C55E", glow: true }] : []),
        ...(stepGermany ? [{ ids: COUNTRY_IDS.GERMANY, fill: "#EF4444", glow: true }] : []),
      ]}
    >
      {(project) => {
        const [serbX, serbY] = project(20.8, 44.1);
        const [ausX, ausY] = project(15.5, 48.0);
        const [rusX, rusY] = project(32.5, 53.5);
        const [gerX, gerY] = project(11.0, 52.2);

        return (
          <AbsoluteFill>
            {/* Curved Tapered Domino Vectors */}
            {stepAustria && (
              <CurvedBattleArrow
                x1={ausX}
                y1={ausY}
                cx={(ausX + serbX) / 2 - 20}
                cy={(ausY + serbY) / 2 - 40}
                x2={serbX}
                y2={serbY}
                color="#FB923C"
                startFrame={36}
              />
            )}
            {stepRussia && (
              <CurvedBattleArrow
                x1={rusX}
                y1={rusY}
                cx={(rusX + serbX) / 2 + 20}
                cy={(rusY + serbY) / 2 - 50}
                x2={serbX + 25}
                y2={serbY - 15}
                color="#4ADE80"
                startFrame={100}
              />
            )}
            {stepGermany && (
              <CurvedBattleArrow
                x1={gerX}
                y1={gerY}
                cx={(gerX + ausX) / 2 - 25}
                cy={(gerY + ausY) / 2 - 35}
                x2={ausX - 15}
                y2={ausY - 10}
                color="#F87171"
                startFrame={166}
              />
            )}

            {/* Escalating Hand-Illustrated Soldiers & Emperors! */}
            <div style={{ position: "absolute", left: serbX - 85, top: serbY - 195 }}>
              <StudioSprite name="char_serbia" height={195} enterDelay={4} label="เซอร์เบีย" />
            </div>

            {stepAustria && (
              <div style={{ position: "absolute", left: ausX - 110, top: ausY - 235 }}>
                <StudioSprite name="char_austria" height={235} flipX enterDelay={36} label="ออสเตรีย-ฮังการี" />
              </div>
            )}

            {stepRussia && (
              <div style={{ position: "absolute", left: rusX - 135, top: rusY - 305 }}>
                <StudioSprite name="char_russia" height={295} flipX enterDelay={100} label="รัสเซีย" />
              </div>
            )}

            {stepGermany && (
              <div style={{ position: "absolute", left: gerX - 125, top: gerY - 285 }}>
                <StudioSprite name="char_germany" height={275} enterDelay={166} label="เยอรมนี" />
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SCENE 6: BELGIUM INVASION -> 1839 PARCHMENT SCROLL -> GLOBAL WAR! (40.91s -> 51.83s)
// ============================================================================
const Scene6BelgiumWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoomOutStart = 212;
  const scale = interpolate(frame, [0, 58, zoomOutStart, 315], [1650, 2500, 2500, 235], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.33, 1, 0.68, 1),
  });
  const lon = interpolate(frame, [0, 58, zoomOutStart, 315], [12.0, 4.5, 4.5, 18.0], {
    extrapolateRight: "clamp",
  });
  const lat = interpolate(frame, [0, 58, zoomOutStart, 315], [50.0, 50.6, 50.6, 25.0], {
    extrapolateRight: "clamp",
  });

  const showArrow = frame >= 56 && frame < zoomOutStart + 18;
  const showScroll = frame >= 132 && frame < zoomOutStart + 28;
  const isGlobalWar = frame >= zoomOutStart + 16;

  const scrollPop = spring({
    frame: Math.max(0, frame - 132),
    fps,
    config: { damping: 13, stiffness: 210 },
  });

  return (
    <GeoMapCanvas
      centerLon={lon}
      centerLat={lat}
      scale={scale}
      pitchDeg={isGlobalWar ? 3 : 10}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.GERMANY, fill: "#EF4444" },
        { ids: COUNTRY_IDS.FRANCE, fill: "#3B82F6" },
        { ids: COUNTRY_IDS.BELGIUM, fill: "#FACC15", glow: !isGlobalWar },
        { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#DC2626", glow: frame >= 175 },
        ...(isGlobalWar
          ? [
              { ids: COUNTRY_IDS.BRITISH_EMPIRE_WORLD, fill: "#DC2626" },
              { ids: COUNTRY_IDS.ALLIES_WORLD, fill: "#2563EB" },
              { ids: COUNTRY_IDS.CENTRAL_WORLD, fill: "#F97316" },
            ]
          : []),
      ]}
      territoryLabels={
        !isGlobalWar
          ? [{ lon: 2.2, lat: 47.4, text: "ฝรั่งเศส", size: 34 }]
          : [
              { lon: 80.0, lat: 22.0, text: "บริติชอินเดีย", size: 24 },
              { lon: 135.0, lat: -25.0, text: "ออสเตรเลีย", size: 24 },
              { lon: -100.0, lat: 56.0, text: "แคนาดา", size: 24 },
              { lon: -98.0, lat: 39.0, text: "สหรัฐฯ", size: 26 },
            ]
      }
    >
      {(project) => {
        const [gerX, gerY] = project(9.5, 51.2);
        const [belX, belY] = project(4.5, 50.8);
        const [fraX, fraY] = project(2.3, 48.8);
        const [ukX, ukY] = project(-1.6, 52.4);

        return (
          <AbsoluteFill>
            {/* Schlieffen Plan Curved Tapered Battle Arrow */}
            {showArrow && (
              <CurvedBattleArrow
                x1={gerX}
                y1={gerY}
                cx={belX}
                cy={belY - 95}
                x2={fraX}
                y2={fraY}
                color="#EF4444"
                startFrame={56}
              />
            )}

            {!isGlobalWar && (
              <>
                <div style={{ position: "absolute", left: belX - 80, top: belY - 220 }}>
                  <StudioSprite
                    name="char_belgium"
                    height={215}
                    enterDelay={12}
                    tiltDeg={frame >= 80 ? -12 : 0}
                    label="เบลเยียม (เป็นกลาง)"
                  />
                </div>
                <div style={{ position: "absolute", left: gerX - 95, top: gerY - 245 }}>
                  <StudioSprite name="char_germany" height={235} flipX label="เยอรมนี" />
                </div>
                <div style={{ position: "absolute", left: ukX - 95, top: ukY - 250 }}>
                  <StudioSprite name="char_britain" height={235} enterDelay={30} label="อังกฤษ" />
                </div>
              </>
            )}

            {/* Illustrated Unrolled 1839 Parchment Treaty Scroll with Thai Title ON the Parchment! */}
            {showScroll && (
              <div
                style={{
                  position: "absolute",
                  top: 120,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${scrollPop})`,
                }}
              >
                <div style={{ position: "relative" }}>
                  <StudioSprite name="prop_scroll_1839" height={370} staticPose />
                  <div
                    style={{
                      position: "absolute",
                      top: 68,
                      left: 52,
                      right: 52,
                      textAlign: "center",
                      backgroundColor: "rgba(233, 214, 179, 0.94)",
                      borderRadius: 8,
                      padding: "6px 8px",
                      fontFamily: "'IBM Plex Sans Thai', sans-serif",
                      fontWeight: 700,
                      fontSize: 25,
                      color: "#3F2305",
                      lineHeight: 1.25,
                    }}
                  >
                    สนธิสัญญาลอนดอน
                    <div style={{ fontSize: 23 }}>ค.ศ. 1839</div>
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      top: 185,
                      left: 42,
                      right: 42,
                      textAlign: "center",
                      backgroundColor: "rgba(185, 28, 28, 0.92)",
                      border: "3px solid #FEF08A",
                      borderRadius: 10,
                      padding: "4px 10px",
                      fontFamily: "'IBM Plex Sans Thai', sans-serif",
                      fontWeight: 700,
                      fontSize: 24,
                      color: "#FEF08A",
                      transform: "rotate(-7deg)",
                    }}
                  >
                    ถูกละเมิด!
                  </div>
                </div>
              </div>
            )}

            {/* Global War Floating Title When Zoomed Out */}
            {isGlobalWar && (
              <div
                style={{
                  position: "absolute",
                  top: 205,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 56,
                  color: "#FEF08A",
                  WebkitTextStroke: "12px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.8)",
                }}
              >
                ลุกลามสู่มหาสงครามระดับโลก!
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SCENE 7: TREATY OF VERSAILLES 1919 & WW2 CLIFFHANGER PAYOFF! (51.83s -> 62.55s)
// ============================================================================
const Scene7VersaillesPayoff: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stackDrop = interpolate(frame, [90, 115], [-750, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const isCrushed = frame >= 115;
  const showWw2Fuse = frame >= 205;

  const ww2Pop = spring({
    frame: Math.max(0, frame - 208),
    fps,
    config: { damping: 12, stiffness: 210 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <Img
        src={staticFile("images/bg_versailles_1919.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.86) contrast(1.06)",
        }}
      />

      {/* Classic Year & Location Floating Title */}
      <div
        style={{
          position: "absolute",
          top: 165,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 52,
          color: "#FEF08A",
          WebkitTextStroke: "11px #181310",
          paintOrder: "stroke fill",
          textShadow: "0 10px 26px rgba(0,0,0,0.75)",
        }}
      >
        ค.ศ. 1919 • สนธิสัญญาแวร์ซาย
      </div>

      {/* Detailed Victorious Allied Trio (Britain, France, USA) */}
      <div
        style={{
          position: "absolute",
          top: 665,
          left: 40,
          display: "flex",
          alignItems: "flex-end",
          gap: 10,
        }}
      >
        <StudioSprite name="char_britain" height={265} enterDelay={10} label="อังกฤษ" />
        <StudioSprite name="char_france" height={265} enterDelay={18} label="ฝรั่งเศส" />
        <StudioSprite name="char_usa" height={275} enterDelay={26} label="สหรัฐฯ" />
      </div>

      {/* Germany Getting Crushed Flat by the Illustrated Stack of Versailles Ledgers! */}
      <div
        style={{
          position: "absolute",
          right: 65,
          top: isCrushed ? 790 : 695,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {frame >= 90 && (
          <div style={{ transform: `translateY(${stackDrop}px)`, marginBottom: -38, zIndex: 5 }}>
            <StudioSprite name="prop_treaty_stack" height={235} staticPose />
          </div>
        )}
        <StudioSprite
          name={isCrushed ? "char_germany_squished" : "char_germany_shock"}
          height={isCrushed ? 185 : 265}
          label="เยอรมนี"
        />
      </div>

      {/* Final Cliffhanger: Sparking Iron Bomb + World War 2 Kinetic Typography! */}
      {showWw2Fuse && (
        <div
          style={{
            position: "absolute",
            top: 290,
            left: 60,
            right: 60,
            transform: `scale(${ww2Pop})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
          <StudioSprite name="prop_bomb" height={175} staticPose bobAmplitude={6} />
          <div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 34,
                color: "#FFFFFF",
                WebkitTextStroke: "8px #181310",
                paintOrder: "stroke fill",
              }}
            >
              ชนวนระเบิดอีก 20 ปีต่อมา...
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 58,
                color: "#FEF08A",
                WebkitTextStroke: "13px #7F1D1D",
                paintOrder: "stroke fill",
                textShadow: "0 10px 26px rgba(0,0,0,0.85)",
              }}
            >
              สงครามโลกครั้งที่ 2!
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// MASTER COMPOSITION
// ============================================================================
export const Ep01Ww1Short: React.FC = () => {
  const scenes = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep01_master.wav")} />

      <Sequence from={scenes[0].startFrame} durationInFrames={scenes[0].durationInFrames}>
        <Scene1Hook />
      </Sequence>

      <Sequence from={scenes[1].startFrame} durationInFrames={scenes[1].durationInFrames}>
        <Scene2RewindAlliances />
      </Sequence>

      <Sequence from={scenes[2].startFrame} durationInFrames={scenes[2].durationInFrames}>
        <Scene3SarajevoBomb />
      </Sequence>

      <Sequence from={scenes[3].startFrame} durationInFrames={scenes[3].durationInFrames}>
        <Scene4CutawaySandwich durationInFrames={scenes[3].durationInFrames} />
      </Sequence>

      <Sequence from={scenes[4].startFrame} durationInFrames={scenes[4].durationInFrames}>
        <Scene5DominoChains />
      </Sequence>

      <Sequence from={scenes[5].startFrame} durationInFrames={scenes[5].durationInFrames}>
        <Scene6BelgiumWorld />
      </Sequence>

      <Sequence from={scenes[6].startFrame} durationInFrames={scenes[6].durationInFrames}>
        <Scene7VersaillesPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-DETAIL VERTICAL THUMBNAIL STILL (1080x1920)
// ============================================================================
export const Ep01Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <GeoMapCanvas
        centerLon={15.0}
        centerLat={48.0}
        scale={1680}
        pitchDeg={10}
        theme="vintage"
        highlights={[
          { ids: COUNTRY_IDS.GERMANY, fill: "#B91C1C" },
          { ids: COUNTRY_IDS.AUSTRIA_HUNGARY_1914, fill: "#D97706" },
          { ids: COUNTRY_IDS.BOSNIA, fill: "#FACC15", glow: true },
          { ids: COUNTRY_IDS.RUSSIA_1914, fill: "#15803D" },
          { ids: COUNTRY_IDS.FRANCE, fill: "#1D4ED8" },
          { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#2563EB" },
        ]}
      >
        {() => (
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                top: 135,
                left: 45,
                right: 45,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 78,
                  lineHeight: 1.2,
                  color: "#FEF08A",
                  WebkitTextStroke: "16px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 32px rgba(0,0,0,0.85)",
                }}
              >
                เลี้ยวผิดซอยครั้งเดียว
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 58,
                  lineHeight: 1.25,
                  color: "#FFFFFF",
                  WebkitTextStroke: "13px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.85)",
                  marginTop: 8,
                }}
              >
                จุดชนวน สงครามโลกครั้งที่ 1?!
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                top: 475,
                left: 45,
                right: 45,
                display: "flex",
                justifyContent: "space-around",
                alignItems: "flex-end",
              }}
            >
              <StudioSprite name="char_germany_shock" height={330} staticPose label="เยอรมนี" />
              <StudioSprite name="char_archduke_shock" height={335} staticPose label="ออสเตรีย-ฮังการี" />
              <StudioSprite name="char_russia_shock" height={330} staticPose label="รัสเซีย" />
            </div>

            <div
              style={{
                position: "absolute",
                top: 1055,
                left: 65,
                right: 65,
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-end",
                gap: 20,
              }}
            >
              <StudioSprite name="prop_car_1914" height={315} staticPose />
              <StudioSprite name="prop_wrong_turn_sign" height={320} staticPose tiltDeg={5} />
              <div style={{ marginBottom: 20 }}>
                <StudioSprite name="prop_sandwich" height={155} staticPose tiltDeg={-6} />
              </div>
            </div>
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};
