import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export interface LuxuryFlowBgProps {
  mode: "light" | "dark";
  darkBg1?: string;
  darkBg2?: string;
  accentGold?: string;
  accentBright?: string;
}

const ORBS = [
  { x0: 130, y0: 1760, size: 250, speedY: 1.65, swayAmp: 58, swayFreq: 0.042, phase: 0.2 },
  { x0: 890, y0: 1580, size: 310, speedY: 1.30, swayAmp: 68, swayFreq: 0.034, phase: 1.7 },
  { x0: 540, y0: 1890, size: 220, speedY: 1.85, swayAmp: 48, swayFreq: 0.046, phase: 3.1 },
  { x0: 230, y0: 980, size: 280, speedY: 1.40, swayAmp: 60, swayFreq: 0.036, phase: 4.4 },
  { x0: 830, y0: 740, size: 240, speedY: 1.72, swayAmp: 54, swayFreq: 0.044, phase: 2.3 },
  { x0: 430, y0: 400, size: 290, speedY: 1.20, swayAmp: 64, swayFreq: 0.031, phase: 5.2 },
  { x0: 940, y0: 1220, size: 195, speedY: 1.95, swayAmp: 44, swayFreq: 0.049, phase: 0.9 },
  { x0: 140, y0: 510, size: 215, speedY: 1.52, swayAmp: 46, swayFreq: 0.039, phase: 3.8 },
];

export const LuxuryFlowBg: React.FC<LuxuryFlowBgProps> = ({
  mode,
  darkBg1 = "#0B1F17",
  darkBg2 = "#163B2C",
  accentGold = "#C8A45D",
  accentBright = "#E8CC88",
}) => {
  const frame = useCurrentFrame();
  const t = frame * 0.062; // Noticeably fluid, graceful silky wave motion at 30fps

  const glowX = 50 + 26 * Math.sin(t * 0.58);
  const glowY = 38 + 22 * Math.cos(t * 0.46);

  const wavePath = (baseY: number, amp1: number, amp2: number, phase: number, thickness: number) => {
    const y0 = baseY + amp1 * Math.sin(t + phase);
    const cy1 = baseY - amp2 * Math.cos(t * 0.88 + phase + 0.9);
    const cy2 = baseY + amp2 * Math.sin(t * 0.94 + phase + 2.2);
    const y3 = baseY - amp1 * Math.cos(t * 0.82 + phase + 1.5);

    const by3 = y3 + thickness + 48 * Math.sin(t * 0.92 + phase);
    const bcy2 = cy2 + thickness * 1.18 - 54 * Math.cos(t * 0.84 + phase);
    const bcy1 = cy1 + thickness * 0.88 + 48 * Math.sin(t * 0.78 + phase);
    const by0 = y0 + thickness;

    return `M -90 ${y0.toFixed(1)} C 310 ${cy1.toFixed(1)}, 770 ${cy2.toFixed(1)}, 1170 ${y3.toFixed(
      1
    )} L 1170 ${by3.toFixed(1)} C 770 ${bcy2.toFixed(1)}, 310 ${bcy1.toFixed(1)}, -90 ${by0.toFixed(1)} Z`;
  };

  const threadPath = (baseY: number, amp: number, phase: number) => {
    const y0 = baseY + amp * Math.sin(t * 0.96 + phase);
    const cy1 = baseY - amp * 1.38 * Math.cos(t * 0.84 + phase + 1.1);
    const cy2 = baseY + amp * 1.28 * Math.sin(t * 0.9 + phase + 2.5);
    const y3 = baseY - amp * 0.96 * Math.cos(t * 0.78 + phase + 0.6);
    return `M -70 ${y0.toFixed(1)} C 340 ${cy1.toFixed(1)}, 740 ${cy2.toFixed(1)}, 1150 ${y3.toFixed(1)}`;
  };

  const isLight = mode === "light";
  const uid = `${mode}_${darkBg1.replace("#", "")}`;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: isLight
          ? `radial-gradient(circle at ${glowX.toFixed(1)}% ${glowY.toFixed(
              1
            )}%, #FFFFFF 0%, #F7F1E5 48%, #E4D8C3 100%)`
          : `radial-gradient(circle at ${glowX.toFixed(1)}% ${glowY.toFixed(
              1
            )}%, ${darkBg2} 0%, ${darkBg1} 65%, #050B09 100%)`,
      }}
    >
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id={`silkA_${uid}`} x1="0%" y1="0%" x2="100%" y2="30%">
            <stop offset="0%" stopColor={accentGold} stopOpacity={isLight ? "0.26" : "0.22"} />
            <stop offset="50%" stopColor={isLight ? "#FFFDF9" : accentBright} stopOpacity={isLight ? "0.85" : "0.34"} />
            <stop offset="100%" stopColor={accentGold} stopOpacity={isLight ? "0.30" : "0.16"} />
          </linearGradient>

          <linearGradient id={`silkB_${uid}`} x1="100%" y1="0%" x2="0%" y2="35%">
            <stop offset="0%" stopColor={isLight ? darkBg2 : accentBright} stopOpacity={isLight ? "0.13" : "0.18"} />
            <stop offset="52%" stopColor={accentGold} stopOpacity={isLight ? "0.32" : "0.28"} />
            <stop offset="100%" stopColor={isLight ? "#FFFFFF" : darkBg2} stopOpacity={isLight ? "0.65" : "0.12"} />
          </linearGradient>

          <linearGradient id={`goldThread_${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accentGold} stopOpacity="0.08" />
            <stop offset="35%" stopColor={accentBright} stopOpacity={isLight ? "0.75" : "0.78"} />
            <stop offset="70%" stopColor={accentGold} stopOpacity={isLight ? "0.65" : "0.68"} />
            <stop offset="100%" stopColor={accentGold} stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* 4 Layered Liquid Satin Silk Ribbons */}
        <path d={wavePath(220, 115, 175, 0.0, 310)} fill={`url(#silkA_${uid})`} />
        <path d={wavePath(680, 135, 195, 1.9, 360)} fill={`url(#silkB_${uid})`} />
        <path d={wavePath(1170, 125, 185, 3.7, 340)} fill={`url(#silkA_${uid})`} />
        <path d={wavePath(1580, 110, 165, 5.1, 320)} fill={`url(#silkB_${uid})`} />

        {/* Flowing Brushed-Gold Satin Hairlines */}
        <path d={threadPath(270, 125, 0.4)} fill="none" stroke={`url(#goldThread_${uid})`} strokeWidth="2.8" />
        <path d={threadPath(810, 145, 2.2)} fill="none" stroke={`url(#goldThread_${uid})`} strokeWidth="2.2" />
        <path d={threadPath(1350, 130, 4.0)} fill="none" stroke={`url(#goldThread_${uid})`} strokeWidth="2.8" />
        <path d={threadPath(1700, 110, 5.5)} fill="none" stroke={`url(#goldThread_${uid})`} strokeWidth="2.0" />
      </svg>

      {/* Rising & Swaying Champagne Bokeh Light Orbs */}
      {ORBS.map((orb, idx) => {
        const rawY = orb.y0 - frame * orb.speedY * 2.1;
        const wrappedY = (((rawY + 280) % 2400) + 2400) % 2400 - 280;
        const x = orb.x0 + orb.swayAmp * Math.sin(frame * orb.swayFreq + orb.phase);
        const pulse = 0.72 + 0.28 * Math.sin(frame * 0.055 + orb.phase);

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: x - orb.size / 2,
              top: wrappedY - orb.size / 2,
              width: orb.size,
              height: orb.size,
              borderRadius: "50%",
              opacity: pulse,
              background: isLight
                ? "radial-gradient(circle, rgba(200,164,93,0.36) 0%, rgba(255,255,255,0.28) 42%, transparent 72%)"
                : "radial-gradient(circle, rgba(232,204,136,0.32) 0%, rgba(200,164,93,0.12) 44%, transparent 72%)",
              pointerEvents: "none",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
