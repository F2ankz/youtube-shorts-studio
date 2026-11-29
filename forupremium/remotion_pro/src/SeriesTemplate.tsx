import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LuxuryFlowBg } from "./LuxuryFlowBg";

export interface SkuCardData {
  img: string;
  sku: string;
  titleTh: string;
  specTh: string;
  imgFit?: "cover" | "contain";
}

export interface SubtitleCue {
  text: string;
  accent?: string;
  startFrame: number;
  endFrame: number;
}

export interface SeriesEpisodeConfig {
  epCode: string;
  seriesTagTh: string;
  eyebrowEn: string;
  categoryTitleTh: string;
  categorySubTh: string;
  websitePath: string;
  audioFile: string;
  totalFrames: number;
  sceneSplits: [number, number, number];
  theme: {
    darkBg1: string;
    darkBg2: string;
    accentGold: string;
    accentBright: string;
  };
  heroItem: SkuCardData;
  heroSideItems: [SkuCardData, SkuCardData];
  bentoItems: [SkuCardData, SkuCardData, SkuCardData, SkuCardData];
  spotlightItems: [SkuCardData, SkuCardData, SkuCardData];
  thumbHeadline1: string;
  thumbHeadline2: string;
  subtitles: SubtitleCue[];
}

const FontFaces: React.FC = () => {
  const reg = staticFile("fonts/IBMPlexSansThai-Regular.ttf");
  const med = staticFile("fonts/IBMPlexSansThai-Medium.ttf");
  const semi = staticFile("fonts/IBMPlexSansThai-SemiBold.ttf");
  const bold = staticFile("fonts/IBMPlexSansThai-Bold.ttf");
  return (
    <style>
      {`
        @font-face { font-family: 'IBM Plex Sans Thai'; src: url('${reg}') format('truetype'); font-weight: 400; }
        @font-face { font-family: 'IBM Plex Sans Thai'; src: url('${med}') format('truetype'); font-weight: 500; }
        @font-face { font-family: 'IBM Plex Sans Thai'; src: url('${semi}') format('truetype'); font-weight: 600; }
        @font-face { font-family: 'IBM Plex Sans Thai'; src: url('${bold}') format('truetype'); font-weight: 700; }
      `}
    </style>
  );
};

const SeriesTopBar: React.FC<{ epCode: string; dark: boolean; gold: string; goldBright: string }> = ({
  epCode,
  dark,
  gold,
  goldBright,
}) => {
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 180,
          width: 222,
          zIndex: 90,
        }}
      >
        <Img src={staticFile("foru_overlay_badge.png")} style={{ width: "100%", height: "auto", display: "block" }} />
      </div>

      <div
        style={{
          position: "absolute",
          right: 72,
          top: 188,
          zIndex: 90,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 22px",
          borderRadius: 999,
          background: dark ? "rgba(255,255,255,0.12)" : "#0E241B",
          border: `2px solid ${gold}`,
          boxShadow: "0 10px 24px rgba(0,0,0,0.16)",
        }}
      >
        <span
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 20,
            letterSpacing: 1.4,
            color: goldBright,
          }}
        >
          CATALOG SERIES
        </span>
        <span
          style={{
            background: goldBright,
            color: "#0B1F17",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 20,
            padding: "2px 12px",
            borderRadius: 999,
          }}
        >
          {epCode}
        </span>
      </div>
    </>
  );
};

const SkuTile: React.FC<{
  item: SkuCardData;
  enterFrame: number;
  gold: string;
  goldBright: string;
  large?: boolean;
  floatPhase?: number;
  style?: React.CSSProperties;
}> = ({ item, enterFrame, gold, goldBright, large = false, floatPhase = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - enterFrame);
  const s = spring({ frame: local, fps, config: { damping: 18, stiffness: 185 } });
  const zoom = interpolate(local, [0, 150], [1.0, 1.065], { extrapolateRight: "clamp" });
  const floatY = Math.sin(frame * 0.072 + floatPhase) * 3.5;

  return (
    <div
      style={{
        position: "relative",
        borderRadius: 28,
        overflow: "hidden",
        background: "#FFFFFF",
        border: `2px solid ${gold}`,
        boxShadow: "0 18px 40px rgba(0,0,0,0.22)",
        opacity: s,
        transform: `translateY(${((1 - s) * 22 + floatY).toFixed(1)}px) scale(${0.96 + 0.04 * s})`,
        ...style,
      }}
    >
      <Img
        src={staticFile(item.img)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: item.imgFit || "cover",
          transform: `scale(${zoom})`,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          background: "rgba(10, 26, 19, 0.92)",
          border: `1.5px solid ${gold}`,
          color: goldBright,
          borderRadius: 12,
          padding: "6px 14px",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: large ? 21 : 18,
          letterSpacing: 0.6,
        }}
      >
        {item.sku}
      </div>

      <div
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          background: "rgba(255, 255, 255, 0.94)",
          border: "1.5px solid rgba(11,31,23,0.18)",
          color: "#0E241B",
          borderRadius: 999,
          padding: "5px 14px",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: large ? 20 : 17,
        }}
      >
        {item.specTh}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: large ? "38px 24px 20px 24px" : "32px 18px 16px 18px",
          background: "linear-gradient(to top, rgba(8,22,16,0.95) 0%, rgba(8,22,16,0.72) 62%, transparent 100%)",
        }}
      >
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: large ? 30 : 25,
            color: "#FFFFFF",
            lineHeight: 1.28,
          }}
        >
          {item.titleTh}
        </div>
      </div>
    </div>
  );
};

const EditorialCaptionOverlay: React.FC<{ subtitles: SubtitleCue[]; gold: string; goldBright: string }> = ({
  subtitles,
  gold,
  goldBright,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = subtitles.find((s) => frame >= s.startFrame && frame < s.endFrame);
  if (!active) return null;

  const local = frame - active.startFrame;
  const enter = spring({ frame: local, fps, config: { damping: 20, stiffness: 185, mass: 0.7 } });
  const fadeOut = interpolate(frame, [active.endFrame - 6, active.endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 54,
        right: 54,
        top: 1412,
        display: "flex",
        justifyContent: "center",
        zIndex: 95,
        opacity: fadeOut * enter,
        transform: `translateY(${(1 - enter) * 16}px)`,
      }}
    >
      <div
        style={{
          background: "linear-gradient(145deg, rgba(9, 25, 19, 0.94) 0%, rgba(18, 45, 34, 0.94) 100%)",
          border: `2px solid ${gold}`,
          borderRadius: 26,
          padding: "18px 34px 20px 34px",
          boxShadow: "0 18px 44px rgba(0,0,0,0.32)",
          maxWidth: 964,
          textAlign: "center",
        }}
      >
        {active.accent && (
          <div
            style={{
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 18,
              letterSpacing: 2.4,
              color: goldBright,
              marginBottom: 4,
            }}
          >
            {active.accent}
          </div>
        )}
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 38,
            lineHeight: 1.36,
            color: "#FFFFFF",
          }}
        >
          {active.text}
        </div>
      </div>
    </div>
  );
};

const SeriesEndCardScene: React.FC<{ cfg: SeriesEpisodeConfig }> = ({ cfg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { darkBg1, darkBg2, accentGold, accentBright } = cfg.theme;

  const cardIn = spring({ frame, fps, config: { damping: 18, stiffness: 165 } });
  const ctaPulse = interpolate(Math.sin(frame * 0.16), [-1, 1], [0.985, 1.028]);

  return (
    <AbsoluteFill>
      <LuxuryFlowBg
        mode="dark"
        darkBg1={darkBg1}
        darkBg2={darkBg2}
        accentGold={accentGold}
        accentBright={accentBright}
      />

      <div
        style={{
          position: "absolute",
          left: 54,
          right: 54,
          top: 148,
          bottom: 175,
          borderRadius: 42,
          background: "rgba(8, 18, 15, 0.56)",
          border: `2px solid ${accentGold}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "50px 44px",
          opacity: cardIn,
          transform: `scale(${0.96 + 0.04 * cardIn})`,
        }}
      >
        <div style={{ width: 290, marginBottom: 26 }}>
          <Img src={staticFile("foru_overlay_badge.png")} style={{ width: "100%", height: "auto" }} />
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.10)",
            border: `1.5px solid ${accentGold}`,
            borderRadius: 999,
            padding: "6px 24px",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: accentBright,
            marginBottom: 14,
          }}
        >
          CATALOG SERIES • {cfg.epCode}
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 52,
            color: "#FFFFFF",
            textAlign: "center",
            lineHeight: 1.3,
            marginBottom: 10,
          }}
        >
          เปลี่ยนเป็นโลโก้บริษัทคุณได้
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 500,
            fontSize: 27,
            color: "#E4ECE8",
            textAlign: "center",
            marginBottom: 32,
          }}
        >
          แคปหน้าจอหรือแจ้งรหัสสินค้า เพื่อขอใบเสนอราคาและขึ้น Mockup ฟรี
        </div>

        <div
          style={{
            transform: `scale(${ctaPulse})`,
            width: "100%",
            maxWidth: 780,
            background: "linear-gradient(135deg, #06C755 0%, #04A344 100%)",
            borderRadius: 26,
            padding: "22px 34px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            boxShadow: "0 18px 40px rgba(6, 199, 85, 0.34)",
            border: "2px solid rgba(255,255,255,0.40)",
            marginBottom: 20,
          }}
        >
          <div
            style={{
              background: "#FFFFFF",
              color: "#06C755",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 25,
              padding: "5px 15px",
              borderRadius: 10,
            }}
          >
            LINE
          </div>
          <div
            style={{
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 42,
              color: "#FFFFFF",
            }}
          >
            @forupremium
          </div>
        </div>

        <div
          style={{
            width: "100%",
            maxWidth: 780,
            background: "rgba(255,255,255,0.10)",
            border: `2px solid ${accentGold}`,
            borderRadius: 22,
            padding: "16px 28px",
            textAlign: "center",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 600,
            fontSize: 30,
            color: accentBright,
            marginBottom: 28,
          }}
        >
          ชมสินค้าหมวดนี้ครบทุกแบบ : {cfg.websitePath}
        </div>

        <div
          style={{
            width: "100%",
            maxWidth: 780,
            height: 330,
            minHeight: 0,
            display: "flex",
            gap: 18,
          }}
        >
          {[cfg.heroItem, cfg.bentoItems[0], cfg.spotlightItems[2]].map((it, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                borderRadius: 24,
                overflow: "hidden",
                border: `2px solid ${accentGold}`,
                background: "#FFFFFF",
                position: "relative",
              }}
            >
              <Img src={staticFile(it.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div
                style={{
                  position: "absolute",
                  bottom: 10,
                  left: 10,
                  right: 10,
                  background: "rgba(10,26,19,0.92)",
                  color: accentBright,
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 18,
                  textAlign: "center",
                  padding: "5px 8px",
                  borderRadius: 10,
                }}
              >
                {it.sku}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SeriesEpisodeComp: React.FC<{ cfg: SeriesEpisodeConfig }> = ({ cfg }) => {
  const [s2Start, s3Start, s4Start] = cfg.sceneSplits;
  const { darkBg1, darkBg2, accentGold, accentBright } = cfg.theme;

  return (
    <AbsoluteFill style={{ backgroundColor: darkBg1 }}>
      <FontFaces />
      <Audio src={staticFile(cfg.audioFile)} />

      {/* SCENE 1: Category Hero Showcase on Silky Flowing Light Ivory */}
      <Sequence from={0} durationInFrames={s2Start}>
        <AbsoluteFill>
          <LuxuryFlowBg
            mode="light"
            darkBg1={darkBg1}
            darkBg2={darkBg2}
            accentGold={accentGold}
            accentBright={accentBright}
          />
          <SeriesTopBar epCode={cfg.epCode} dark={false} gold={accentGold} goldBright={accentBright} />

          <div style={{ position: "absolute", top: 300, left: 76, right: 76 }}>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: 2.2,
                color: darkBg2,
              }}
            >
              {cfg.eyebrowEn} • {cfg.seriesTagTh}
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 48,
                color: darkBg1,
                lineHeight: 1.24,
                marginTop: 4,
              }}
            >
              {cfg.categoryTitleTh}
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 500,
                fontSize: 25,
                color: "#3F4D47",
                marginTop: 4,
              }}
            >
              {cfg.categorySubTh}
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 485,
              left: 72,
              right: 72,
              height: 885,
              display: "flex",
              flexDirection: "column",
              gap: 22,
            }}
          >
            <SkuTile
              item={cfg.heroItem}
              enterFrame={0}
              gold={accentGold}
              goldBright={accentBright}
              large={true}
              floatPhase={0.2}
              style={{ height: 505 }}
            />
            <div style={{ display: "flex", gap: 22, height: 358 }}>
              <SkuTile
                item={cfg.heroSideItems[0]}
                enterFrame={8}
                gold={accentGold}
                goldBright={accentBright}
                floatPhase={1.6}
                style={{ flex: 1 }}
              />
              <SkuTile
                item={cfg.heroSideItems[1]}
                enterFrame={15}
                gold={accentGold}
                goldBright={accentBright}
                floatPhase={3.1}
                style={{ flex: 1 }}
              />
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 2: 4-SKU Lookbook Bento Grid on Silky Flowing Dark Velvet */}
      <Sequence from={s2Start} durationInFrames={s3Start - s2Start}>
        <AbsoluteFill>
          <LuxuryFlowBg
            mode="dark"
            darkBg1={darkBg1}
            darkBg2={darkBg2}
            accentGold={accentGold}
            accentBright={accentBright}
          />
          <SeriesTopBar epCode={cfg.epCode} dark={true} gold={accentGold} goldBright={accentBright} />

          <div style={{ position: "absolute", top: 300, left: 76, right: 76 }}>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: 2.4,
                color: accentBright,
              }}
            >
              FORU CURATED CATALOG • แจ้งรหัสสั่งสกรีนโลโก้ได้ทันที
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 43,
                color: "#FFFFFF",
                lineHeight: 1.28,
                marginTop: 4,
              }}
            >
              คัดสรรดีไซน์ยอดนิยม พร้อมเปลี่ยนเป็นโลโก้คุณ
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 445,
              left: 72,
              right: 72,
              height: 925,
              display: "flex",
              flexDirection: "column",
              gap: 22,
            }}
          >
            <div style={{ display: "flex", gap: 22, height: 451 }}>
              <SkuTile
                item={cfg.bentoItems[0]}
                enterFrame={0}
                gold={accentGold}
                goldBright={accentBright}
                floatPhase={0.4}
                style={{ flex: 1 }}
              />
              <SkuTile
                item={cfg.bentoItems[1]}
                enterFrame={7}
                gold={accentGold}
                goldBright={accentBright}
                floatPhase={1.8}
                style={{ flex: 1 }}
              />
            </div>
            <div style={{ display: "flex", gap: 22, height: 451 }}>
              <SkuTile
                item={cfg.bentoItems[2]}
                enterFrame={14}
                gold={accentGold}
                goldBright={accentBright}
                floatPhase={3.2}
                style={{ flex: 1 }}
              />
              <SkuTile
                item={cfg.bentoItems[3]}
                enterFrame={21}
                gold={accentGold}
                goldBright={accentBright}
                floatPhase={4.6}
                style={{ flex: 1 }}
              />
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 3: 3-SKU Feature Spotlight on Silky Flowing Light Ivory */}
      <Sequence from={s3Start} durationInFrames={s4Start - s3Start}>
        <AbsoluteFill>
          <LuxuryFlowBg
            mode="light"
            darkBg1={darkBg1}
            darkBg2={darkBg2}
            accentGold={accentGold}
            accentBright={accentBright}
          />
          <SeriesTopBar epCode={cfg.epCode} dark={false} gold={accentGold} goldBright={accentBright} />

          <div style={{ position: "absolute", top: 300, left: 76, right: 76 }}>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: 2.2,
                color: darkBg2,
              }}
            >
              CUSTOMIZATION & QUALITY • มาตรฐานระดับองค์กร
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 43,
                color: darkBg1,
                lineHeight: 1.28,
                marginTop: 4,
              }}
            >
              ขึ้น Mockup ฟรีก่อนผลิต • ตรวจ QC ทุกชิ้น
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 442,
              left: 72,
              right: 72,
              height: 820,
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <div style={{ display: "flex", gap: 20, height: 415 }}>
              <SkuTile
                item={cfg.spotlightItems[0]}
                enterFrame={0}
                gold={accentGold}
                goldBright={accentBright}
                floatPhase={0.5}
                style={{ flex: 1 }}
              />
              <SkuTile
                item={cfg.spotlightItems[1]}
                enterFrame={7}
                gold={accentGold}
                goldBright={accentBright}
                floatPhase={2.0}
                style={{ flex: 1 }}
              />
            </div>
            <SkuTile
              item={cfg.spotlightItems[2]}
              enterFrame={14}
              gold={accentGold}
              goldBright={accentBright}
              large={true}
              floatPhase={3.4}
              style={{ height: 385 }}
            />
          </div>

          <div
            style={{
              position: "absolute",
              top: 1286,
              left: 72,
              right: 72,
              display: "flex",
              gap: 16,
            }}
          >
            {["✓ วางโลโก้ให้ดูก่อนฟรี", "✓ งานสกรีน/เลเซอร์คมกริบ", "✓ ออกใบกำกับภาษีได้"].map((txt, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  background: darkBg1,
                  border: `1.8px solid ${accentGold}`,
                  borderRadius: 18,
                  padding: "14px 10px",
                  textAlign: "center",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 22,
                  color: accentBright,
                }}
              >
                {txt}
              </div>
            ))}
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 4: Series End-Card CTA with "Add LINE ForU Premium" Voice Tag */}
      <Sequence from={s4Start} durationInFrames={cfg.totalFrames - s4Start}>
        <SeriesEndCardScene cfg={cfg} />
      </Sequence>

      <EditorialCaptionOverlay subtitles={cfg.subtitles} gold={accentGold} goldBright={accentBright} />
    </AbsoluteFill>
  );
};

export const SeriesThumbnailComp: React.FC<{ cfg: SeriesEpisodeConfig }> = ({ cfg }) => {
  const { darkBg1, darkBg2, accentGold, accentBright } = cfg.theme;
  const fourItems = [cfg.heroItem, cfg.bentoItems[0], cfg.bentoItems[1], cfg.spotlightItems[2]];

  return (
    <AbsoluteFill>
      <FontFaces />
      <LuxuryFlowBg
        mode="dark"
        darkBg1={darkBg1}
        darkBg2={darkBg2}
        accentGold={accentGold}
        accentBright={accentBright}
      />

      <div
        style={{
          position: "absolute",
          top: 105,
          left: 68,
          right: 68,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ width: 240 }}>
          <Img src={staticFile("foru_overlay_badge.png")} style={{ width: "100%", height: "auto" }} />
        </div>
        <div
          style={{
            background: accentBright,
            color: darkBg1,
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 28,
            padding: "12px 28px",
            borderRadius: 999,
          }}
        >
          SERIES • {cfg.epCode}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 265,
          left: 56,
          right: 56,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 64,
            lineHeight: 1.24,
            color: "#FFFFFF",
          }}
        >
          {cfg.thumbHeadline1}
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 48,
            lineHeight: 1.3,
            color: accentBright,
            marginTop: 8,
          }}
        >
          {cfg.thumbHeadline2}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 535,
          left: 68,
          right: 68,
          height: 1080,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {[0, 2].map((rowStart) => (
          <div key={rowStart} style={{ display: "flex", gap: 24, height: 528, minHeight: 0 }}>
            {fourItems.slice(rowStart, rowStart + 2).map((it, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  borderRadius: 32,
                  overflow: "hidden",
                  background: "#FFFFFF",
                  border: `3px solid ${accentGold}`,
                  boxShadow: "0 24px 50px rgba(0,0,0,0.38)",
                  position: "relative",
                }}
              >
                <Img src={staticFile(it.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div
                  style={{
                    position: "absolute",
                    top: 16,
                    left: 16,
                    background: "rgba(10,26,19,0.92)",
                    border: `1.5px solid ${accentGold}`,
                    color: accentBright,
                    borderRadius: 12,
                    padding: "6px 16px",
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 22,
                  }}
                >
                  {it.sku}
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    padding: "28px 18px 16px 18px",
                    background: "linear-gradient(to top, rgba(8,22,16,0.95) 0%, transparent 100%)",
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 26,
                    color: "#FFFFFF",
                  }}
                >
                  {it.titleTh}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 68,
          right: 68,
          background: "rgba(10, 26, 19, 0.76)",
          border: `2px solid ${accentGold}`,
          borderRadius: 24,
          padding: "20px 28px",
          textAlign: "center",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 700,
          fontSize: 32,
          color: "#FFFFFF",
        }}
      >
        เปลี่ยนเป็นโลโก้บริษัทคุณได้ • LINE @forupremium
      </div>
    </AbsoluteFill>
  );
};
