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
import timelineData from "./ep05_timeline.json";

const relCue = (sceneIdx: number, subIdx: number) => {
  const sc = timelineData.scenes[sceneIdx];
  return Math.max(0, (sc.subs[subIdx]?.startFrame ?? sc.startFrame) - sc.startFrame);
};

// Extracts ONLY the Alaska polygons from USA ("840") so Alaska can be colored/glowed independently!
const buildAlaskaPath = (pathGen: any, worldFeatures: any[]): string => {
  const usa = worldFeatures.find((f) => String(f.id || "") === "840");
  if (!usa || !usa.geometry) return "";
  const coords = usa.geometry.type === "MultiPolygon" ? usa.geometry.coordinates : [usa.geometry.coordinates];
  const alaskaPolys = coords.filter((poly: any) => {
    const ring = poly?.[0];
    if (!ring || !ring.length) return false;
    const [lon, lat] = ring[0];
    return lon < -129.0 && lat > 50.5;
  });
  if (!alaskaPolys.length) return "";
  return pathGen({ type: "MultiPolygon", coordinates: alaskaPolys }) || "";
};

const renderAlaskaHighlight = (
  ctx: { pathGen: any; worldFeatures: any[] },
  fill: string,
  glow = true
) => {
  const d = buildAlaskaPath(ctx.pathGen, ctx.worldFeatures);
  if (!d) return null;
  return (
    <g>
      <defs>
        <filter id="alaskaGoldGlow" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1800" height="2500">
          <feDropShadow dx="0" dy="0" stdDeviation="9" floodColor="#FEF08A" floodOpacity="0.95" />
        </filter>
      </defs>
      <path
        d={d}
        fill={fill}
        fillOpacity={0.78}
        stroke="#181310"
        strokeWidth={3.6}
        strokeLinejoin="round"
        filter={glow ? "url(#alaskaGoldGlow)" : undefined}
      />
    </g>
  );
};

// ============================================================================
// SHOT 1: MAP MYSTERY — WHY DOES ALASKA BELONG TO THE USA?! (0.00s)
// ============================================================================
const Shot1AlaskaMapMystery: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueBering = relCue(0, 1);
  const cueUsa = relCue(0, 2);

  const scale = interpolate(frame, [0, 240], [490, 560], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const qPop = spring({
    frame: Math.max(0, frame - cueUsa),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={-148.0}
      centerLat={59.5}
      scale={scale}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.RUSSIA_1914, fill: "#DC2626" },
        { ids: COUNTRY_IDS.CANADA, fill: "#7C3AED", opacity: 0.65 },
        { ids: COUNTRY_IDS.USA, fill: "#2563EB" },
      ]}
      renderCustomSvg={(ctx) => renderAlaskaHighlight(ctx, "#FACC15", true)}
      territoryLabels={[
        { lon: -152.0, lat: 64.2, text: "อะแลสกา", subtext: "(ของสหรัฐฯ?!)", size: 38, color: "#FEF08A" },
        { lon: -124.0, lat: 58.5, text: "แคนาดา", size: 32 },
        { lon: -115.0, lat: 45.5, text: "สหรัฐอเมริกา", size: 32 },
      ]}
    >
      {(project) => {
        const [bx1, by1] = project(-171.5, 65.8);
        const [bx2, by2] = project(-166.5, 65.5);

        return (
          <AbsoluteFill>
            {/* Russian Label on Left Side Across Bering Strait */}
            <div
              style={{
                position: "absolute",
                left: 115,
                top: 605,
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 34,
                color: "#FFFBEB",
                WebkitTextStroke: "6px #181310",
                paintOrder: "stroke fill",
              }}
            >
              รัสเซีย
            </div>

            {/* 85 km Bering Strait Callout */}
            {frame >= cueBering && (
              <>
                <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                  <circle
                    cx={(bx1 + bx2) / 2}
                    cy={(by1 + by2) / 2}
                    r={52}
                    fill="none"
                    stroke="#181310"
                    strokeWidth={11}
                  />
                  <circle
                    cx={(bx1 + bx2) / 2}
                    cy={(by1 + by2) / 2}
                    r={52}
                    fill="none"
                    stroke="#FEF08A"
                    strokeWidth={6}
                    strokeDasharray="16 10"
                  />
                </svg>
                <div
                  style={{
                    position: "absolute",
                    left: (bx1 + bx2) / 2 - 95,
                    top: (by1 + by2) / 2 - 108,
                    backgroundColor: "#181310",
                    border: "3px solid #FEF08A",
                    borderRadius: 14,
                    padding: "4px 14px",
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 25,
                    color: "#FEF08A",
                  }}
                >
                  ห่างแค่ 85 กม.!
                </div>
              </>
            )}

            {/* Giant '?' Mystery Pop */}
            {frame >= cueUsa && (
              <div
                style={{
                  position: "absolute",
                  top: 210,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  transform: `scale(${qPop})`,
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontWeight: 900,
                  fontSize: 138,
                  color: "#FEF08A",
                  WebkitTextStroke: "10px #181310",
                  paintOrder: "stroke fill",
                }}
              >
                ?!
              </div>
            )}
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 2: BARGAIN HOOK — LESS THAN 2 BAHT PER RAI -> GOLD & OIL!
// ============================================================================
const Shot2BargainHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueCheap = relCue(1, 1);
  const cueTreasure = relCue(1, 2);

  const tagPop = spring({
    frame: Math.max(0, frame - cueCheap),
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.7 },
  });

  return (
    <GeoMapCanvas
      centerLon={-151.0}
      centerLat={62.5}
      scale={650}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.RUSSIA_1914, fill: "#DC2626" }]}
      renderCustomSvg={(ctx) => renderAlaskaHighlight(ctx, "#16A34A", true)}
    >
      {() => (
        <AbsoluteFill>
          {/* Price Tag Badge */}
          {frame >= cueCheap && (
            <div
              style={{
                position: "absolute",
                top: 195,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${tagPop}) rotate(-3deg)`,
              }}
            >
              <div
                style={{
                  backgroundColor: "#15803D",
                  border: "6px solid #FEF08A",
                  borderRadius: 22,
                  padding: "14px 36px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 60,
                  color: "#FFFFFF",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.78)",
                }}
              >
                ไร่ละไม่ถึง 2 บาท!
              </div>
            </div>
          )}

          {/* Tsar Swapping From Worried Seller -> Crying Waterfalls! */}
          <div style={{ position: "absolute", left: 55, top: 615 }}>
            <StudioSprite
              name={frame >= cueTreasure + 6 ? "ak_tsar_crying" : "ak_tsar"}
              height={375}
              label="พระเจ้าซาร์รัสเซีย"
            />
          </div>

          {/* Gold & Oil Erupting Out of Alaska! */}
          {frame >= cueTreasure && (
            <>
              <div style={{ position: "absolute", right: 270, top: 760 }}>
                <StudioSprite name="ak_gold_crate" height={205} enterDelay={cueTreasure} />
              </div>
              <div style={{ position: "absolute", right: 55, top: 585 }}>
                <StudioSprite
                  name="ak_oil_derrick"
                  height={355}
                  enterDelay={cueTreasure + 5}
                  label="ทองคำ + น้ำมันมหาศาล!"
                />
              </div>
            </>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 3: REWIND TO 1700s — RUSSIAN FUR TRADE & SEA OTTERS
// ============================================================================
const Shot3RewindFurTrade: React.FC = () => {
  const frame = useCurrentFrame();

  const cueCross = relCue(2, 1);
  const cueOtter = relCue(2, 2);

  const shipProg = interpolate(frame, [cueCross - 6, cueOtter + 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const shipLon = interpolate(shipProg, [0, 1], [-177.0, -152.0]);
  const shipLat = interpolate(shipProg, [0, 1], [63.5, 59.5]);

  return (
    <GeoMapCanvas
      centerLon={-158.0}
      centerLat={62.0}
      scale={620}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.RUSSIA_1914, fill: "#15803D" }]}
      renderCustomSvg={(ctx) => renderAlaskaHighlight(ctx, "#15803D", true)}
      territoryLabels={[
        { lon: -151.0, lat: 64.5, text: "รัสเซียนอเมริกา", size: 34, color: "#FEF08A" },
      ]}
    >
      {(project) => {
        const [sx, sy] = project(shipLon, shipLat);

        return (
          <AbsoluteFill>
            {/* Rewind 1741 Header */}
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
                1741
              </div>
            </div>

            {/* Russian Ship Crossing Bering Strait */}
            <div style={{ position: "absolute", left: sx - 115, top: sy - 165 }}>
              <StudioSprite name="la_ship" height={205} label="กองเรือสำรวจรัสเซีย" />
            </div>

            {/* Sea Otter Prize */}
            {frame >= cueOtter - 4 && (
              <div style={{ position: "absolute", right: 70, top: 685 }}>
                <StudioSprite
                  name="ak_sea_otter"
                  height={285}
                  enterDelay={Math.max(0, cueOtter - 4)}
                  label="ขนตัวนากทะเลราคาแพง!"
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
// SHOT 4: 1856 CRIMEAN WAR DEFEAT — RUSSIA GOES BROKE!
// ============================================================================
const Shot4CrimeanWarBroke: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBroke = relCue(3, 1);

  return (
    <GeoMapCanvas
      centerLon={31.5}
      centerLat={47.5}
      scale={820}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.RUSSIA_1914, fill: "#15803D" },
        { ids: COUNTRY_IDS.BRITAIN_1914, fill: "#DC2626" },
        { ids: COUNTRY_IDS.FRANCE, fill: "#2563EB" },
        { ids: COUNTRY_IDS.OTTOMAN, fill: "#EA580C" },
      ]}
      territoryLabels={[
        { lon: 37.5, lat: 53.5, text: "จักรวรรดิรัสเซีย", size: 36 },
        { lon: 34.1, lat: 44.8, text: "สมรภูมิไครเมีย", size: 30, color: "#FEF08A" },
      ]}
    >
      {(project) => {
        const [cx, cy] = project(34.1, 45.3);

        return (
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                top: 165,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontWeight: 700,
                fontSize: 132,
                color: "#FEF08A",
                WebkitTextStroke: "8px #181310",
                paintOrder: "stroke fill",
              }}
            >
              1856
            </div>

            {/* Explosion Over Crimea */}
            <div style={{ position: "absolute", left: cx - 95, top: cy - 135 }}>
              <StudioSprite name="prop_explosion" height={185} />
            </div>

            {/* British Rival */}
            <div style={{ position: "absolute", left: 65, top: 640 }}>
              <StudioSprite name="la_britain" height={340} label="อังกฤษชนะศึก!" />
            </div>

            {/* Broke Tsar Alexander II */}
            {frame >= Math.max(0, cueBroke - 6) && (
              <div style={{ position: "absolute", right: 65, top: 595 }}>
                <StudioSprite
                  name="ak_tsar"
                  height={375}
                  enterDelay={Math.max(0, cueBroke - 6)}
                  label="ซาร์อเล็กซานเดอร์ที่ 2 (ถังแตก!)"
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
// SHOT 5: BRITISH CANADA NEXT DOOR -> SELL TO AMERICA INSTEAD!
// ============================================================================
const Shot5BritishCanadaThreat: React.FC = () => {
  const frame = useCurrentFrame();

  const cueSeize = relCue(4, 1);
  const cueSell = relCue(4, 2);

  return (
    <GeoMapCanvas
      centerLon={-141.0}
      centerLat={60.5}
      scale={570}
      pitchDeg={9}
      theme="vintage"
      highlights={[
        { ids: COUNTRY_IDS.CANADA, fill: "#DC2626", glow: true },
        { ids: COUNTRY_IDS.USA, fill: "#2563EB" },
      ]}
      renderCustomSvg={(ctx) => renderAlaskaHighlight(ctx, "#15803D", false)}
      territoryLabels={[
        { lon: -127.0, lat: 66.8, text: "แคนาดา", subtext: "(ของอังกฤษ!)", size: 32, color: "#FEF08A" },
        { lon: -154.0, lat: 64.5, text: "อะแลสกา", size: 34 },
      ]}
    >
      {(project) => {
        const [c0x, c0y] = project(-132.0, 62.5);
        const [a0x, a0y] = project(-146.5, 63.5);

        return (
          <AbsoluteFill>
            {/* Red Threat Arrow From British Canada Into Alaska */}
            {frame >= cueSeize && (
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                <defs>
                  <marker id="redThreatHead" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
                    <polygon points="0,0 8,4 0,8" fill="#EF4444" />
                  </marker>
                </defs>
                <line
                  x1={c0x}
                  y1={c0y}
                  x2={a0x}
                  y2={a0y}
                  stroke="#181310"
                  strokeWidth={17}
                  strokeLinecap="round"
                />
                <line
                  x1={c0x}
                  y1={c0y}
                  x2={a0x}
                  y2={a0y}
                  stroke="#EF4444"
                  strokeWidth={10}
                  strokeDasharray="18 12"
                  strokeLinecap="round"
                  markerEnd="url(#redThreatHead)"
                />
              </svg>
            )}

            {/* Britain Menacingly Standing on Canada */}
            <div style={{ position: "absolute", right: 65, top: 615 }}>
              <StudioSprite name="la_britain" height={340} flipX label="อังกฤษพร้อมฮุบฟรี!" />
            </div>

            {/* Tsar Deciding to Sell to USA */}
            {frame >= cueSell - 6 && (
              <div style={{ position: "absolute", left: 55, top: 605 }}>
                <StudioSprite
                  name="ak_tsar"
                  height={355}
                  enterDelay={Math.max(0, cueSell - 6)}
                  label="รีบขายให้อเมริกาดีกว่า!"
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
// SHOT 6: MARCH 30, 1867 AT 4:00 AM — SIGNING THE $7.2M DEAL!
// ============================================================================
const Shot6Treaty1867Deal: React.FC = () => {
  const frame = useCurrentFrame();

  const cueSign = relCue(5, 1);
  const cuePrice = relCue(5, 2);

  return (
    <GeoMapCanvas
      centerLon={-136.0}
      centerLat={57.0}
      scale={470}
      pitchDeg={9}
      theme="vintage"
      highlights={[{ ids: COUNTRY_IDS.USA, fill: "#2563EB", glow: frame >= cuePrice }]}
      renderCustomSvg={(ctx) => renderAlaskaHighlight(ctx, frame >= cuePrice ? "#2563EB" : "#FACC15", true)}
      territoryLabels={[
        {
          lon: -151.0,
          lat: 64.2,
          text: "อะแลสกา",
          subtext: frame >= cuePrice ? "ใหญ่กว่าไทย 3 เท่า!" : undefined,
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
              fontSize: 70,
              color: "#FEF08A",
              WebkitTextStroke: "13px #181310",
              paintOrder: "stroke fill",
            }}
          >
            30 มี.ค. 1867 • เวลาตี 4!
          </div>

          {/* Left: Russian Envoy Eduard de Stoeckl with 4 AM Lantern */}
          <div style={{ position: "absolute", left: 45, top: 755 }}>
            <StudioSprite name="ak_russian_envoy" height={355} label="ทูตรัสเซีย" />
          </div>

          {/* Center: 1867 Treaty Scroll (placed cleanly below Alaska!) */}
          {frame >= cueSign && (
            <div style={{ position: "absolute", left: 395, top: 845 }}>
              <StudioSprite
                name="ak_scroll_1867"
                height={230}
                enterDelay={cueSign}
                label="7.2 ล้านดอลลาร์!"
              />
            </div>
          )}

          {/* Right: US Secretary of State William Seward */}
          {frame >= Math.max(0, cueSign - 6) && (
            <div style={{ position: "absolute", right: 45, top: 745 }}>
              <StudioSprite
                name="ak_seward"
                height={360}
                flipX
                enterDelay={Math.max(0, cueSign - 6)}
                label="วิลเลียม ซูเวิร์ด"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 7: "SEWARD'S FOLLY / ICEBOX" — CRITICS & WAVING POLAR BEAR!
// ============================================================================
const Shot7SewardsFollyPolarBear: React.FC = () => {
  const frame = useCurrentFrame();

  const cueIcebox = relCue(6, 1);
  const cueBear = relCue(6, 2);
  const bgScale = interpolate(frame, [0, 420], [1.0, 1.06], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_alaska_snow_tundra.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 48%, rgba(10,16,28,0.58) 100%)",
        }}
      />

      {frame >= cueIcebox - 6 && (
        <div
          style={{
            position: "absolute",
            top: 175,
            left: 40,
            right: 40,
            textAlign: "center",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 68,
            color: "#FEF08A",
            WebkitTextStroke: "14px #181310",
            paintOrder: "stroke fill",
          }}
        >
          “ตู้แช่แข็งของซูเวิร์ด!”
        </div>
      )}

      {/* Left: Laughing Newspaper Critic */}
      <div style={{ position: "absolute", left: 65, top: 765 }}>
        <StudioSprite name="ak_critic" height={390} label="สื่ออเมริกันรุมล้อ!" />
      </div>

      {/* Right: Cute Waving Polar Bear in Red Scarf */}
      {frame >= Math.max(0, cueBear - 10) && (
        <div style={{ position: "absolute", right: 65, top: 780 }}>
          <StudioSprite
            name="ak_polar_bear"
            height={375}
            enterDelay={Math.max(0, cueBear - 10)}
            label="ซื้อน้ำแข็งกับหมีขั้วโลก?!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 8: 1896 KLONDIKE GOLD RUSH & 1968 PRUDHOE BAY OIL BOOM!
// ============================================================================
const Shot8GoldAndOilJackpot: React.FC = () => {
  const frame = useCurrentFrame();

  const cueGold = relCue(7, 1);
  const cueOil = relCue(7, 2);
  const bgScale = interpolate(frame, [0, 440], [1.0, 1.06], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#1C140D", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_alaska_gold_oil_boom.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${bgScale})` }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 45%, rgba(12,9,6,0.65) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 165,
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
        1896
      </div>

      {/* Left: Joyful Gold Miner */}
      {frame >= Math.max(0, cueGold - 6) && (
        <div style={{ position: "absolute", left: 50, top: 755 }}>
          <StudioSprite
            name="ak_gold_miner"
            height={395}
            enterDelay={Math.max(0, cueGold - 6)}
            label="เจอสายแร่ทองคำยักษ์!"
          />
        </div>
      )}

      {/* Center: Overflowing Gold Crate */}
      {frame >= cueGold + 8 && (
        <div style={{ position: "absolute", left: 415, top: 880 }}>
          <StudioSprite name="ak_gold_crate" height={240} enterDelay={cueGold + 8} />
        </div>
      )}

      {/* Right: Gushing Oil Derrick */}
      {frame >= Math.max(0, cueOil - 4) && (
        <div style={{ position: "absolute", right: 50, top: 705 }}>
          <StudioSprite
            name="ak_oil_derrick"
            height={440}
            enterDelay={Math.max(0, cueOil - 4)}
            label="น้ำมันแสนล้านดอลลาร์!"
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT 9: COLD WAR SATELLITE — US RADAR DOORSTEP 85 KM FROM USSR!
// ============================================================================
const Shot9ColdWarRadarDoorstep: React.FC = () => {
  const frame = useCurrentFrame();

  const cueRadar = relCue(8, 1);
  const pulseR1 = 75 + ((frame * 3.2) % 210);
  const pulseR2 = 75 + (((frame + 35) * 3.2) % 210);

  return (
    <GeoMapCanvas
      centerLon={-166.0}
      centerLat={64.0}
      scale={820}
      pitchDeg={9}
      theme="satellite"
      highlights={[{ ids: COUNTRY_IDS.RUSSIA_1914, fill: "#DC2626", glow: true }]}
      renderCustomSvg={(ctx) => renderAlaskaHighlight(ctx, "#2563EB", true)}
      territoryLabels={[
        { lon: -149.5, lat: 65.2, text: "ฐานทัพเรดาร์สหรัฐฯ", size: 34, color: "#FEF08A" },
      ]}
    >
      {(project) => {
        const [rx, ry] = project(-165.5, 65.2);

        return (
          <AbsoluteFill>
            {/* Soviet Label on Left */}
            <div
              style={{
                position: "absolute",
                left: 85,
                top: 485,
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 36,
                color: "#FCA5A5",
                WebkitTextStroke: "7px #181310",
                paintOrder: "stroke fill",
              }}
            >
              สหภาพโซเวียต
            </div>

            {/* Pulsing Radar Waves Scanning Across the Bering Strait! */}
            {frame >= cueRadar && (
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                <defs>
                  <filter id="radarNeon" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="2300">
                    <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#4ADE80" floodOpacity="0.9" />
                  </filter>
                </defs>
                <g filter="url(#radarNeon)">
                  <circle
                    cx={rx}
                    cy={ry}
                    r={pulseR1}
                    fill="none"
                    stroke="#4ADE80"
                    strokeWidth={5}
                    opacity={Math.max(0, 1 - pulseR1 / 285)}
                  />
                  <circle
                    cx={rx}
                    cy={ry}
                    r={pulseR2}
                    fill="none"
                    stroke="#4ADE80"
                    strokeWidth={5}
                    opacity={Math.max(0, 1 - pulseR2 / 285)}
                  />
                  <circle cx={rx} cy={ry} r={12} fill="#FEF08A" stroke="#181310" strokeWidth={4} />
                </g>
              </svg>
            )}

            {/* Crying Tsar Regretting Selling His Own Front Porch */}
            <div style={{ position: "absolute", left: 55, top: 685 }}>
              <StudioSprite name="ak_tsar_crying" height={365} label="ขายหน้าบ้านตัวเองแท้ๆ!" />
            </div>
          </AbsoluteFill>
        );
      }}
    </GeoMapCanvas>
  );
};

// ============================================================================
// SHOT 10: GREATEST GEOPOLITICAL BARGAIN IN MODERN HISTORY PAYOFF!
// ============================================================================
const Shot10GreatestBargainPayoff: React.FC = () => {
  const frame = useCurrentFrame();

  const cueBest = relCue(9, 1);
  const scale = interpolate(frame, [0, 440], [560, 490], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <GeoMapCanvas
      centerLon={-146.0}
      centerLat={60.5}
      scale={scale}
      pitchDeg={9}
      theme="satellite"
      highlights={[
        { ids: COUNTRY_IDS.RUSSIA_1914, fill: "#DC2626" },
        { ids: COUNTRY_IDS.USA, fill: "#2563EB", glow: true },
      ]}
      renderCustomSvg={(ctx) => renderAlaskaHighlight(ctx, "#FACC15", true)}
      territoryLabels={[
        {
          lon: -151.0,
          lat: 64.5,
          text: "รัฐอะแลสกา (สหรัฐฯ)",
          subtext: "ดีลที่คุ้มที่สุดในประวัติศาสตร์!",
          size: 38,
          color: "#FEF08A",
        },
      ]}
    >
      {() => (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 55, top: 645 }}>
            <StudioSprite name="ak_tsar_crying" height={365} label="พลาดครั้งใหญ่!" />
          </div>

          {frame >= Math.max(0, cueBest - 6) && (
            <div style={{ position: "absolute", right: 55, top: 630 }}>
              <StudioSprite
                name="ak_usa_jackpot"
                height={385}
                enterDelay={Math.max(0, cueBest - 6)}
                label="คืนทุนเกินหมื่นเท่า!"
              />
            </div>
          )}
        </AbsoluteFill>
      )}
    </GeoMapCanvas>
  );
};

// ============================================================================
// MASTER COMPOSITION: EP05 ALASKA PURCHASE 1867
// ============================================================================
export const Ep05AlaskaShort: React.FC = () => {
  const s = timelineData.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <Audio src={staticFile("audio/ep05_alaska_purchase_master.wav")} />

      <Sequence from={s[0].startFrame} durationInFrames={s[0].durationInFrames}>
        <Shot1AlaskaMapMystery />
      </Sequence>
      <Sequence from={s[1].startFrame} durationInFrames={s[1].durationInFrames}>
        <Shot2BargainHook />
      </Sequence>
      <Sequence from={s[2].startFrame} durationInFrames={s[2].durationInFrames}>
        <Shot3RewindFurTrade />
      </Sequence>
      <Sequence from={s[3].startFrame} durationInFrames={s[3].durationInFrames}>
        <Shot4CrimeanWarBroke />
      </Sequence>
      <Sequence from={s[4].startFrame} durationInFrames={s[4].durationInFrames}>
        <Shot5BritishCanadaThreat />
      </Sequence>
      <Sequence from={s[5].startFrame} durationInFrames={s[5].durationInFrames}>
        <Shot6Treaty1867Deal />
      </Sequence>
      <Sequence from={s[6].startFrame} durationInFrames={s[6].durationInFrames}>
        <Shot7SewardsFollyPolarBear />
      </Sequence>
      <Sequence from={s[7].startFrame} durationInFrames={s[7].durationInFrames}>
        <Shot8GoldAndOilJackpot />
      </Sequence>
      <Sequence from={s[8].startFrame} durationInFrames={s[8].durationInFrames}>
        <Shot9ColdWarRadarDoorstep />
      </Sequence>
      <Sequence from={s[9].startFrame} durationInFrames={s[9].durationInFrames}>
        <Shot10GreatestBargainPayoff />
      </Sequence>

      <ThaiSubtitleOverlay subtitles={timelineData.subtitles} />
    </AbsoluteFill>
  );
};

// ============================================================================
// HIGH-CTR VERTICAL THUMBNAIL: EP05 ALASKA PURCHASE 1867
// ============================================================================
export const Ep05Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <FontStyles />
      <GeoMapCanvas
        centerLon={-150.0}
        centerLat={61.5}
        scale={590}
        pitchDeg={9}
        theme="vintage"
        highlights={[
          { ids: COUNTRY_IDS.RUSSIA_1914, fill: "#DC2626" },
          { ids: COUNTRY_IDS.CANADA, fill: "#7C3AED", opacity: 0.6 },
        ]}
        renderCustomSvg={(ctx) => renderAlaskaHighlight(ctx, "#FACC15", true)}
      >
        {() => (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 130, left: 40, right: 40, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 74,
                  lineHeight: 1.18,
                  color: "#FEF08A",
                  WebkitTextStroke: "16px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 14px 32px rgba(0,0,0,0.85)",
                }}
              >
                ซื้อแผ่นดินไร่ละ 2 บาท!
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 52,
                  lineHeight: 1.25,
                  color: "#FFFFFF",
                  WebkitTextStroke: "13px #181310",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 28px rgba(0,0,0,0.85)",
                  marginTop: 8,
                }}
              >
                ทำไมรัสเซียยอมขายอะแลสกาให้อเมริกา?!
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                top: 565,
                left: 40,
                right: 40,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <StudioSprite name="ak_tsar_crying" height={390} staticPose label="รัสเซีย" />
              <StudioSprite name="ak_polar_bear" height={285} staticPose />
              <StudioSprite name="ak_usa_jackpot" height={395} staticPose label="สหรัฐฯ รับเละ!" />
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
                  padding: "16px 38px",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 50,
                  color: "#FFFFFF",
                  transform: "rotate(-3deg)",
                  boxShadow: "0 16px 38px rgba(0,0,0,0.78)",
                }}
              >
                ดีลซื้ออะแลสกา 7.2 ล้านดอลลาร์
              </div>
            </div>
          </AbsoluteFill>
        )}
      </GeoMapCanvas>
    </AbsoluteFill>
  );
};
