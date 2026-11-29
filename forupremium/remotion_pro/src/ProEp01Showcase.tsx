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

const COLORS = {
  emeraldDeep: "#0B1F17",
  emeraldMid: "#15382A",
  emeraldSoft: "#1C4635",
  gold: "#C8A45D",
  goldBright: "#E8CC88",
  slate: "#4A5550",
};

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

interface EditorialCue {
  text: string;
  accent: string;
  startFrame: number;
  endFrame: number;
}

const EDITORIAL_CAPTIONS: EditorialCue[] = [
  {
    accent: "ONE LOGO • ALL CATEGORIES",
    text: "ส่งโลโก้บริษัทแค่ไฟล์เดียว สั่งผลิตได้ครบทุกหมวด",
    startFrame: 4,
    endFrame: 115,
  },
  {
    accent: "DRINKWARE & CORPORATE GADGETS",
    text: "แก้วเก็บความเย็นเลเซอร์คมกริบ • พาวเวอร์แบงค์ • พัดลมพกพา",
    startFrame: 118,
    endFrame: 232,
  },
  {
    accent: "UMBRELLAS, BAGS & VIP GIFT SETS",
    text: "ร่ม กระเป๋าผ้า รถเข็นพับได้ ไปจนถึงชุด Gift Set กล่องแม่เหล็ก",
    startFrame: 235,
    endFrame: 346,
  },
  {
    accent: "FREE MOCKUP • 100% QUALITY CHECK",
    text: "ขึ้นตัวอย่างอาร์ตเวิร์กฟรี • ตรวจ QC ทุกชิ้น ส่งตรงเวลา",
    startFrame: 349,
    endFrame: 458,
  },
];

const TopBrandBar: React.FC<{ darkTheme?: boolean }> = ({ darkTheme = false }) => {
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 180,
          width: 224,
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
          background: darkTheme ? "rgba(255,255,255,0.12)" : COLORS.emeraldDeep,
          border: `2px solid ${COLORS.gold}`,
          boxShadow: "0 10px 24px rgba(0,0,0,0.16)",
        }}
      >
        <span
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 20,
            letterSpacing: 1.4,
            color: COLORS.goldBright,
          }}
        >
          CATALOG SERIES
        </span>
        <span
          style={{
            background: COLORS.goldBright,
            color: COLORS.emeraldDeep,
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 20,
            padding: "2px 12px",
            borderRadius: 999,
          }}
        >
          EP.01
        </span>
      </div>
    </>
  );
};

const EditorialCaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = EDITORIAL_CAPTIONS.find((s) => frame >= s.startFrame && frame < s.endFrame);
  if (!active) return null;

  const local = frame - active.startFrame;
  const enter = spring({ frame: local, fps, config: { damping: 20, stiffness: 180, mass: 0.7 } });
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
          background: "linear-gradient(145deg, rgba(9, 25, 19, 0.94) 0%, rgba(18, 46, 34, 0.94) 100%)",
          border: `2px solid ${COLORS.gold}`,
          borderRadius: 26,
          padding: "18px 34px 20px 34px",
          boxShadow: "0 18px 44px rgba(0, 0, 0, 0.30)",
          maxWidth: 964,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: 2.4,
            color: COLORS.goldBright,
            marginBottom: 4,
          }}
        >
          {active.accent}
        </div>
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

/* SCENE 1 (0 - 117): 1 Corporate Logo -> Multi-Category Luxury Collection */
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame, fps, config: { damping: 18, stiffness: 150 } });
  const prodIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 18, stiffness: 130 } });
  const zoom = interpolate(frame, [0, 117], [1.0, 1.06], { extrapolateRight: "clamp" });
  const floatY = Math.sin(frame * 0.08) * 5;

  const pills = [
    { label: "สกรีนโลโก้คมชัด", x: 74, y: 690, delay: 14, ph: 0 },
    { label: "เลเซอร์สลักไม่ลอก", x: 690, y: 690, delay: 20, ph: 1.5 },
    { label: "ชุดกล่องของขวัญสั่งตัด", x: 74, y: 1255, delay: 26, ph: 3.0 },
    { label: "สินค้ากว่า 250+ แบบ", x: 682, y: 1255, delay: 32, ph: 4.5 },
  ];

  return (
    <AbsoluteFill>
      <LuxuryFlowBg
        mode="light"
        darkBg1={COLORS.emeraldDeep}
        darkBg2={COLORS.emeraldMid}
        accentGold={COLORS.gold}
        accentBright={COLORS.goldBright}
      />

      <TopBrandBar darkTheme={false} />

      <div
        style={{
          position: "absolute",
          top: 318,
          left: 72,
          right: 72,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `translateY(${(1 - cardIn) * 22}px)`,
          opacity: cardIn,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            background: COLORS.emeraldDeep,
            color: "#FFFFFF",
            padding: "16px 32px",
            borderRadius: 20,
            border: `2px solid ${COLORS.gold}`,
            boxShadow: "0 16px 36px rgba(11, 31, 23, 0.22)",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "linear-gradient(135deg, #E8CC88, #B78E43)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 20,
              color: COLORS.emeraldDeep,
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
            }}
          >
            AI
          </div>
          <div style={{ textAlign: "left" }}>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 28,
                color: "#FFFFFF",
                lineHeight: 1.2,
              }}
            >
              YOUR COMPANY LOGO
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 500,
                fontSize: 20,
                color: COLORS.goldBright,
              }}
            >
              ส่งไฟล์โลโก้องค์กรเพียง 1 ไฟล์ • เปลี่ยนเป็นสินค้าได้ทุกหมวด
            </div>
          </div>
        </div>

        <div
          style={{
            width: 3,
            height: 44,
            background: `linear-gradient(to bottom, ${COLORS.gold}, rgba(200,164,93,0.1))`,
            marginTop: 8,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 106,
          right: 106,
          top: 560,
          height: 760,
          borderRadius: 44,
          background: "linear-gradient(180deg, rgba(255,255,255,0.90) 0%, rgba(246,240,229,0.92) 100%)",
          border: `2px solid ${COLORS.gold}`,
          boxShadow: "0 28px 64px rgba(11, 31, 23, 0.14)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          opacity: prodIn,
          transform: `translateY(${floatY.toFixed(1)}px)`,
        }}
      >
        <Img
          src={staticFile("hero_products_forupremium.png")}
          style={{
            width: "95%",
            height: "auto",
            objectFit: "contain",
            transform: `scale(${zoom})`,
          }}
        />
      </div>

      {pills.map((p, idx) => {
        const s = spring({ frame: Math.max(0, frame - p.delay), fps, config: { damping: 16, stiffness: 200 } });
        const py = Math.sin(frame * 0.075 + p.ph) * 4;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              opacity: s,
              transform: `translateY(${py.toFixed(1)}px) scale(${0.86 + 0.14 * s})`,
              background: "rgba(255, 255, 255, 0.96)",
              border: `1.8px solid ${COLORS.gold}`,
              borderRadius: 999,
              padding: "11px 24px",
              boxShadow: "0 12px 28px rgba(11,31,23,0.14)",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 24,
              color: COLORS.emeraldDeep,
              zIndex: 40,
            }}
          >
            ✦ {p.label}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const ShowcaseCard: React.FC<{
  img: string;
  categoryEn: string;
  titleTh: string;
  badgeTh: string;
  style?: React.CSSProperties;
  enterFrame: number;
  floatPhase?: number;
}> = ({ img, categoryEn, titleTh, badgeTh, style, enterFrame, floatPhase = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - enterFrame);
  const s = spring({ frame: local, fps, config: { damping: 18, stiffness: 175 } });
  const slowZoom = interpolate(local, [0, 120], [1.0, 1.065], { extrapolateRight: "clamp" });
  const floatY = Math.sin(frame * 0.07 + floatPhase) * 3.5;

  return (
    <div
      style={{
        borderRadius: 30,
        overflow: "hidden",
        background: "#FFFFFF",
        border: `2px solid ${COLORS.gold}`,
        boxShadow: "0 20px 46px rgba(0, 0, 0, 0.24)",
        position: "relative",
        opacity: s,
        transform: `translateY(${((1 - s) * 24 + floatY).toFixed(1)}px) scale(${0.96 + 0.04 * s})`,
        ...style,
      }}
    >
      <Img
        src={staticFile(img)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${slowZoom})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 18,
          right: 18,
          background: "rgba(11, 31, 23, 0.92)",
          border: `1.5px solid ${COLORS.gold}`,
          color: COLORS.goldBright,
          borderRadius: 999,
          padding: "7px 18px",
          fontFamily: "'IBM Plex Sans Thai', sans-serif",
          fontWeight: 600,
          fontSize: 20,
        }}
      >
        {badgeTh}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: "36px 24px 20px 24px",
          background: "linear-gradient(to top, rgba(8,22,16,0.95) 0%, rgba(8,22,16,0.68) 62%, transparent 100%)",
        }}
      >
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 17,
            letterSpacing: 2,
            color: COLORS.goldBright,
          }}
        >
          {categoryEn}
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 28,
            color: "#FFFFFF",
            lineHeight: 1.3,
          }}
        >
          {titleTh}
        </div>
      </div>
    </div>
  );
};

/* SCENE 2 (117 - 234): Drinkware, Power Bank & Portable Fan */
const Scene2DrinkTech: React.FC = () => {
  return (
    <AbsoluteFill>
      <LuxuryFlowBg
        mode="dark"
        darkBg1={COLORS.emeraldDeep}
        darkBg2={COLORS.emeraldMid}
        accentGold={COLORS.gold}
        accentBright={COLORS.goldBright}
      />
      <TopBrandBar darkTheme={true} />

      <div style={{ position: "absolute", top: 300, left: 80, right: 80 }}>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 21,
            letterSpacing: 2.4,
            color: COLORS.goldBright,
          }}
        >
          BEST-SELLING CATEGORIES • หมวดยอดนิยมองค์กร
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 44,
            color: "#FFFFFF",
            lineHeight: 1.3,
            marginTop: 4,
          }}
        >
          แก้วเก็บความเย็น & ไอทีแกดเจ็ต
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 445,
          left: 72,
          right: 72,
          height: 915,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div style={{ display: "flex", gap: 24, height: 455 }}>
          <ShowcaseCard
            img="wtbt-0010.jpg"
            categoryEn="INSULATED TUMBLER"
            titleTh="แก้วเก็บความเย็นหลากสี"
            badgeTh="เลเซอร์คมกริบ"
            enterFrame={0}
            floatPhase={0.2}
            style={{ flex: 1.15 }}
          />
          <ShowcaseCard
            img="work_s67.jpg"
            categoryEn="REAL PRODUCTION"
            titleTh="พร้อมกล่องแยกชิ้นทุกใบ"
            badgeTh="ผลงานผลิตจริง"
            enterFrame={6}
            floatPhase={1.4}
            style={{ flex: 0.85 }}
          />
        </div>

        <div style={{ display: "flex", gap: 24, height: 436 }}>
          <ShowcaseCard
            img="pwrb-0005.jpg"
            categoryEn="POWER BANK"
            titleTh="พาวเวอร์แบงค์สายชาร์จในตัว"
            badgeTh="สกรีน UV สีชัด"
            enterFrame={12}
            floatPhase={2.6}
            style={{ flex: 1 }}
          />
          <ShowcaseCard
            img="fanp-0003.jpg"
            categoryEn="PORTABLE FAN"
            titleTh="พัดลมพกพาหน้าจอดิจิทัล"
            badgeTh="แจกงานอีเวนต์ฮิต"
            enterFrame={18}
            floatPhase={3.8}
            style={{ flex: 1 }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 3 (234 - 348, local 0 - 114): Umbrellas, Bags, Carts -> Gift Sets */
const Scene3LifestyleAndSets: React.FC = () => {
  const frame = useCurrentFrame();
  const isPhaseB = frame >= 57;

  return (
    <AbsoluteFill>
      <LuxuryFlowBg
        mode={isPhaseB ? "dark" : "light"}
        darkBg1="#0D1E2B"
        darkBg2={COLORS.emeraldMid}
        accentGold={COLORS.gold}
        accentBright={COLORS.goldBright}
      />
      <TopBrandBar darkTheme={isPhaseB} />

      {!isPhaseB ? (
        <>
          <div style={{ position: "absolute", top: 300, left: 80, right: 80 }}>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: 2.4,
                color: COLORS.emeraldSoft,
              }}
            >
              REAL CLIENT WORK • พื้นที่สกรีนโลโก้โดดเด่น
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 44,
                color: COLORS.emeraldDeep,
                lineHeight: 1.3,
                marginTop: 4,
              }}
            >
              ร่ม กระเป๋าผ้า และรถเข็นพับได้
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 445,
              left: 72,
              right: 72,
              height: 915,
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            <div style={{ display: "flex", gap: 24, height: 460 }}>
              <ShowcaseCard
                img="work_s22.jpg"
                categoryEn="CUSTOM UMBRELLA"
                titleTh="ร่มพับพร้อมซองสกรีนโลโก้"
                badgeTh="ผลงานลูกค้าจริง"
                enterFrame={0}
                floatPhase={0.3}
                style={{ flex: 1 }}
              />
              <ShowcaseCard
                img="work_11.jpg"
                categoryEn="CORPORATE BAG"
                titleTh="กระเป๋าผ้าสั่งผลิตระดับองค์กร"
                badgeTh="ผลงานลูกค้าจริง"
                enterFrame={5}
                floatPhase={1.8}
                style={{ flex: 1 }}
              />
            </div>
            <ShowcaseCard
              img="carts_1.jpg"
              categoryEn="FOLDABLE UTILITY CART"
              titleTh="รถเข็นพับได้อเนกประสงค์ พื้นที่ติดโลโก้ขนาดใหญ่"
              badgeTh="ของขวัญลูกค้า VIP"
              enterFrame={10}
              floatPhase={3.1}
              style={{ height: 430 }}
            />
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", top: 300, left: 80, right: 80 }}>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: 2.5,
                color: COLORS.goldBright,
              }}
            >
              EXECUTIVE WELCOME KIT & VIP SET
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 700,
                fontSize: 44,
                color: "#FFFFFF",
                lineHeight: 1.3,
                marginTop: 4,
              }}
            >
              ชุด Gift Set กล่องแม่เหล็กสั่งตัด
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 445,
              left: 72,
              right: 72,
              height: 915,
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            <ShowcaseCard
              img="gift_01.jpg"
              categoryEn="LUXURY RIGID MAGNETIC BOX"
              titleTh="จับคู่กระบอกน้ำ สมุดปกหนัง ปากกาโลหะ ไดคัทฟองน้ำพอดีชิ้น"
              badgeTh="สั่งทำสีแบรนด์ได้"
              enterFrame={57}
              floatPhase={0.5}
              style={{ height: 465 }}
            />
            <ShowcaseCard
              img="work_02.jpg"
              categoryEn="REAL CLIENT PRODUCTION"
              titleTh="ตัวอย่างงานผลิตจริง พิมพ์โลโก้ครบทุกชิ้นพร้อมถุงกระดาษเข้าเซต"
              badgeTh="ผลงานลูกค้าจริง"
              enterFrame={63}
              floatPhase={2.2}
              style={{ height: 426 }}
            />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* SCENE 4 (348 - 462, local 0 - 114): Turnkey Service, Free Mockup & 100% QC */
const Scene4QualityTrust: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const steps = [
    { title: "ขึ้นตัวอย่าง Artwork / Mockup ฟรี", desc: "เห็นภาพวางโลโก้จริงชัดเจนก่อนสั่งผลิต" },
    { title: "สินค้าครบกว่า 250+ รายการ", desc: "จบครบในที่เดียว รองรับทุกงบประมาณองค์กร" },
    { title: "ตรวจ QC 100% ทุกชิ้นก่อนแพ็ก", desc: "คัดคุณภาพงานสกรีนและตัวสินค้าทุกกล่อง" },
    { title: "จัดส่งตรงเวลา • ออกใบกำกับภาษีได้", desc: "เอกสารจัดซื้อครบถ้วน มั่นใจระดับมืออาชีพ" },
  ];

  return (
    <AbsoluteFill>
      <LuxuryFlowBg
        mode="light"
        darkBg1={COLORS.emeraldDeep}
        darkBg2={COLORS.emeraldMid}
        accentGold={COLORS.gold}
        accentBright={COLORS.goldBright}
      />
      <TopBrandBar darkTheme={false} />

      <div style={{ position: "absolute", top: 300, left: 80, right: 80 }}>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 21,
            letterSpacing: 2.4,
            color: COLORS.emeraldSoft,
          }}
        >
          CORPORATE STANDARD • มาตรฐานที่ฝ่ายจัดซื้อมั่นใจ
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 43,
            color: COLORS.emeraldDeep,
            lineHeight: 1.3,
            marginTop: 4,
          }}
        >
          ดูแลครบวงจร ตรวจ QC ก่อนส่งทุกชิ้น
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 438,
          left: 72,
          right: 72,
          height: 360,
          display: "flex",
          gap: 22,
        }}
      >
        <ShowcaseCard
          img="work_10.jpg"
          categoryEn="BULK PACKAGING"
          titleTh="แพ็กซีลแยกกล่องเรียบร้อย"
          badgeTh="QC 100%"
          enterFrame={0}
          floatPhase={0.4}
          style={{ flex: 1 }}
        />
        <ShowcaseCard
          img="work_s27.jpg"
          categoryEn="BATCH INSPECTION"
          titleTh="งานสกรีนคมชัดสม่ำเสมอ"
          badgeTh="ส่งตรงเวลา"
          enterFrame={6}
          floatPhase={1.9}
          style={{ flex: 1 }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 822,
          left: 72,
          right: 72,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {steps.map((st, idx) => {
          const s = spring({
            frame: Math.max(0, frame - (8 + idx * 8)),
            fps,
            config: { damping: 18, stiffness: 200 },
          });
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                background: "rgba(255,255,255,0.95)",
                borderRadius: 24,
                padding: "18px 26px",
                border: `1.8px solid ${COLORS.gold}`,
                boxShadow: "0 12px 28px rgba(11, 31, 23, 0.09)",
                opacity: s,
                transform: `translateX(${(1 - s) * 28}px)`,
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: COLORS.emeraldDeep,
                  border: `2px solid ${COLORS.gold}`,
                  color: COLORS.goldBright,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: 25,
                  flexShrink: 0,
                }}
              >
                ✓
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 700,
                    fontSize: 29,
                    color: COLORS.emeraldDeep,
                    lineHeight: 1.28,
                  }}
                >
                  {st.title}
                </div>
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans Thai', sans-serif",
                    fontWeight: 500,
                    fontSize: 22,
                    color: COLORS.slate,
                    marginTop: 2,
                  }}
                >
                  {st.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 5 (462 - 600, local 0 - 138): Luxury End-Card with "Add LINE ForU Premium" Voice Tag */
const Scene5EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame, fps, config: { damping: 18, stiffness: 160 } });
  const ctaPulse = interpolate(Math.sin(frame * 0.16), [-1, 1], [0.985, 1.028]);

  return (
    <AbsoluteFill>
      <LuxuryFlowBg
        mode="dark"
        darkBg1={COLORS.emeraldDeep}
        darkBg2={COLORS.emeraldSoft}
        accentGold={COLORS.gold}
        accentBright={COLORS.goldBright}
      />

      <div
        style={{
          position: "absolute",
          left: 54,
          right: 54,
          top: 150,
          bottom: 180,
          borderRadius: 44,
          background: "rgba(8, 22, 16, 0.56)",
          border: `2px solid ${COLORS.gold}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "54px 48px",
          opacity: cardIn,
          transform: `scale(${0.96 + 0.04 * cardIn})`,
        }}
      >
        <div style={{ width: 300, marginBottom: 30 }}>
          <Img src={staticFile("foru_overlay_badge.png")} style={{ width: "100%", height: "auto" }} />
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: 3,
            color: COLORS.goldBright,
            marginBottom: 10,
          }}
        >
          CORPORATE PREMIUM PARTNER
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 54,
            color: "#FFFFFF",
            textAlign: "center",
            lineHeight: 1.3,
            marginBottom: 12,
          }}
        >
          เปลี่ยนเป็นโลโก้บริษัทคุณได้
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 500,
            fontSize: 28,
            color: "#E2E8E4",
            textAlign: "center",
            lineHeight: 1.42,
            marginBottom: 36,
          }}
        >
          รับผลิตของพรีเมียมองค์กรครบวงจร • ขึ้น Mockup ฟรี • ส่งตรงเวลา
        </div>

        <div
          style={{
            transform: `scale(${ctaPulse})`,
            width: "100%",
            maxWidth: 780,
            background: "linear-gradient(135deg, #06C755 0%, #04A344 100%)",
            borderRadius: 28,
            padding: "24px 36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            boxShadow: "0 20px 44px rgba(6, 199, 85, 0.36)",
            border: "2px solid rgba(255,255,255,0.40)",
            marginBottom: 22,
          }}
        >
          <div
            style={{
              background: "#FFFFFF",
              color: "#06C755",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 26,
              padding: "6px 16px",
              borderRadius: 12,
            }}
          >
            LINE
          </div>
          <div
            style={{
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 44,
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
            background: "rgba(255, 255, 255, 0.10)",
            border: `2px solid ${COLORS.gold}`,
            borderRadius: 24,
            padding: "18px 32px",
            textAlign: "center",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 600,
            fontSize: 31,
            color: COLORS.goldBright,
            marginBottom: 26,
          }}
        >
          ดูแคตตาล็อก 250+ รายการ : forupremium.com
        </div>

        <div
          style={{
            width: "100%",
            maxWidth: 780,
            display: "flex",
            justifyContent: "space-between",
            gap: 14,
            marginBottom: 26,
          }}
        >
          {["✓ สั่งขั้นต่ำยืดหยุ่น", "✓ ตรวจ QC 100%", "✓ ออกใบกำกับภาษีได้"].map((pill, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                background: "rgba(255,255,255,0.09)",
                border: "1.5px solid rgba(232, 204, 136, 0.42)",
                borderRadius: 16,
                padding: "12px 10px",
                textAlign: "center",
                fontFamily: "'IBM Plex Sans Thai', sans-serif",
                fontWeight: 600,
                fontSize: 22,
                color: "#F3EFE6",
              }}
            >
              {pill}
            </div>
          ))}
        </div>

        <div
          style={{
            width: "100%",
            maxWidth: 780,
            height: 360,
            minHeight: 0,
            borderRadius: 32,
            background: "linear-gradient(180deg, rgba(250,248,243,0.97) 0%, rgba(238,232,220,0.97) 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 18,
            border: `2px solid ${COLORS.gold}`,
            boxShadow: "0 20px 44px rgba(0,0,0,0.28)",
          }}
        >
          <Img
            src={staticFile("hero_products_forupremium.png")}
            style={{ width: "94%", height: "94%", objectFit: "contain" }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ProEp01Showcase: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.emeraldDeep }}>
      <FontFaces />
      <Audio src={staticFile("pro_ep01_v2_audio.wav")} />

      <Sequence from={0} durationInFrames={117}>
        <Scene1Hook />
      </Sequence>

      <Sequence from={117} durationInFrames={117}>
        <Scene2DrinkTech />
      </Sequence>

      <Sequence from={234} durationInFrames={114}>
        <Scene3LifestyleAndSets />
      </Sequence>

      <Sequence from={348} durationInFrames={114}>
        <Scene4QualityTrust />
      </Sequence>

      <Sequence from={462} durationInFrames={138}>
        <Scene5EndCard />
      </Sequence>

      <EditorialCaptionBar />
    </AbsoluteFill>
  );
};

export const ProEp01Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontFaces />
      <LuxuryFlowBg
        mode="dark"
        darkBg1={COLORS.emeraldDeep}
        darkBg2={COLORS.emeraldSoft}
        accentGold={COLORS.gold}
        accentBright={COLORS.goldBright}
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
            background: COLORS.goldBright,
            color: COLORS.emeraldDeep,
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 28,
            padding: "12px 28px",
            borderRadius: 999,
          }}
        >
          SERIES • EP.01
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 285,
          left: 64,
          right: 64,
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: "rgba(232, 204, 136, 0.16)",
            border: `2px solid ${COLORS.gold}`,
            borderRadius: 999,
            padding: "10px 30px",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 28,
            color: COLORS.goldBright,
            marginBottom: 20,
          }}
        >
          รับผลิตของพรีเมียมองค์กรครบวงจร
        </div>

        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 74,
            lineHeight: 1.24,
            color: "#FFFFFF",
          }}
        >
          ส่งโลโก้แค่ 1 ไฟล์
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 60,
            lineHeight: 1.3,
            color: COLORS.goldBright,
            marginTop: 6,
          }}
        >
          สั่งทำได้ครบทุกหมวด
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 675,
          left: 68,
          right: 68,
          height: 760,
          borderRadius: 44,
          background: "linear-gradient(180deg, rgba(250,248,243,0.96) 0%, rgba(234,226,211,0.96) 100%)",
          border: `3px solid ${COLORS.gold}`,
          boxShadow: "0 32px 70px rgba(0,0,0,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 28,
        }}
      >
        <Img
          src={staticFile("hero_products_forupremium.png")}
          style={{ width: "98%", height: "auto", objectFit: "contain" }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 150,
          left: 68,
          right: 68,
          display: "flex",
          justifyContent: "space-between",
          gap: 18,
        }}
      >
        {["สินค้า 250+ แบบ", "ขึ้น Mockup ฟรี", "ตรวจ QC 100%"].map((t, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              background: "rgba(11, 31, 23, 0.72)",
              border: `2px solid ${COLORS.gold}`,
              borderRadius: 22,
              padding: "20px 12px",
              textAlign: "center",
              fontFamily: "'IBM Plex Sans Thai', sans-serif",
              fontWeight: 700,
              fontSize: 30,
              color: "#FFFFFF",
            }}
          >
            ✓ {t}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
