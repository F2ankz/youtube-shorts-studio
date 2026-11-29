import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type ChibiRole =
  | "archduke"
  | "driver"
  | "princip"
  | "germany"
  | "austria"
  | "russia"
  | "serbia"
  | "france"
  | "britain"
  | "belgium"
  | "usa";

export type ChibiMood = "neutral" | "talk" | "smirk" | "jawdrop" | "sweat" | "angry" | "dizzy";

export type ChibiProp =
  | "none"
  | "dagger_back"
  | "sword"
  | "sandwich"
  | "pistol"
  | "bat"
  | "neutral_sign"
  | "question";

interface ChibiPuppetProps {
  role: ChibiRole;
  mood?: ChibiMood;
  prop?: ChibiProp;
  size?: number;
  flipX?: boolean;
  enterDelay?: number;
  label?: string;
  squishY?: number;
  staticPose?: boolean;
}

const ROLE_THEMES: Record<
  ChibiRole,
  { coat: string; trim: string; sash?: string; hat: string; mustache?: "handlebar" | "kaiser" | "beard" }
> = {
  archduke: { coat: "#2B6CB0", trim: "#F6AD55", sash: "#E53E3E", hat: "plume", mustache: "handlebar" },
  driver: { coat: "#6B4423", trim: "#D69E2E", hat: "cap" },
  princip: { coat: "#374151", trim: "#1F2937", hat: "messy_cap" },
  germany: { coat: "#334155", trim: "#FBBF24", hat: "pickelhaube", mustache: "kaiser" },
  austria: { coat: "#D97706", trim: "#FEF3C7", sash: "#DC2626", hat: "bicorne", mustache: "handlebar" },
  russia: { coat: "#15803D", trim: "#FACC15", sash: "#3B82F6", hat: "ushanka", mustache: "beard" },
  serbia: { coat: "#4D7C0F", trim: "#FDE047", hat: "sajkaca" },
  france: { coat: "#1D4ED8", trim: "#EF4444", hat: "kepi", mustache: "handlebar" },
  britain: { coat: "#DC2626", trim: "#FACC15", sash: "#FFFFFF", hat: "crown_cap" },
  belgium: { coat: "#CA8A04", trim: "#1F2937", hat: "beret" },
  usa: { coat: "#1E3A8A", trim: "#EF4444", hat: "tophat" },
};

export const ChibiPuppet: React.FC<ChibiPuppetProps> = ({
  role,
  mood = "neutral",
  prop = "none",
  size = 210,
  flipX = false,
  enterDelay = 0,
  label,
  squishY = 1,
  staticPose = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - enterDelay);

  const rawPop = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 190, mass: 0.7 },
  });
  const pop = staticPose ? 1 : rawPop;

  const bob = staticPose ? 0 : Math.sin(localFrame * 0.18) * 4;
  const blinkCycle = localFrame % 85;
  const isBlinking = !staticPose && blinkCycle >= 80 && blinkCycle <= 83;
  const talkOpen = 4 + Math.abs(Math.sin(localFrame * 0.55)) * 11;

  const theme = ROLE_THEMES[role];

  return (
    <div
      style={{
        width: size,
        height: size * 1.28,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        transform: `translateY(${bob}px) scale(${pop})`,
        transformOrigin: "bottom center",
        filter: "drop-shadow(0px 10px 14px rgba(15, 12, 10, 0.45))",
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 220 270"
        width={size}
        height={size * 1.22}
        style={{
          overflow: "visible",
          transform: `scale(${flipX ? -1 : 1}, ${squishY})`,
          transformOrigin: "50% 100%",
        }}
      >
        {/* Back Prop (Hidden Dagger behind back — GeoGlobeTales treaty gag!) */}
        {prop === "dagger_back" && (
          <g transform={`translate(42, 165) rotate(${-28 + Math.sin(localFrame * 0.25) * 6})`}>
            <polygon
              points="0,0 -38,-18 -10,-28"
              fill="#E2E8F0"
              stroke="#1E1916"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <rect x="-8" y="-12" width="18" height="10" rx="3" fill="#78350F" stroke="#1E1916" strokeWidth="4" />
          </g>
        )}

        {/* Body / Historical Coat */}
        <path
          d="M 62 152 Q 52 205 46 244 Q 110 256 174 244 Q 168 205 158 152 Z"
          fill={theme.coat}
          stroke="#1E1916"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        {/* Center Coat Trim / Collar */}
        <path
          d="M 96 154 L 110 176 L 124 154"
          fill={theme.trim}
          stroke="#1E1916"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <line x1="110" y1="176" x2="110" y2="246" stroke="#1E1916" strokeWidth="4.5" />

        {/* Diagonal Royal Sash if applicable */}
        {theme.sash && (
          <path
            d="M 74 156 L 154 238 L 138 245 L 64 168 Z"
            fill={theme.sash}
            stroke="#1E1916"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}

        {/* Gold Buttons */}
        <circle cx="100" cy="192" r="4.5" fill={theme.trim} stroke="#1E1916" strokeWidth="3" />
        <circle cx="100" cy="214" r="4.5" fill={theme.trim} stroke="#1E1916" strokeWidth="3" />
        <circle cx="120" cy="192" r="4.5" fill={theme.trim} stroke="#1E1916" strokeWidth="3" />
        <circle cx="120" cy="214" r="4.5" fill={theme.trim} stroke="#1E1916" strokeWidth="3" />

        {/* Left Arm */}
        <path
          d="M 62 162 Q 36 188 46 214"
          fill="none"
          stroke="#1E1916"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M 62 162 Q 36 188 46 214"
          fill="none"
          stroke={theme.coat}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="46" cy="216" r="9" fill="#FAD6B8" stroke="#1E1916" strokeWidth="4.5" />

        {/* Right Arm + Foreground Prop */}
        <g
          transform={`translate(158, 164) rotate(${
            prop === "sword" || prop === "bat"
              ? -35 + Math.sin(localFrame * 0.3) * 8
              : prop === "pistol"
              ? -18
              : 0
          })`}
        >
          <path d="M 0 0 Q 24 22 16 48" fill="none" stroke="#1E1916" strokeWidth="15" strokeLinecap="round" />
          <path d="M 0 0 Q 24 22 16 48" fill="none" stroke={theme.coat} strokeWidth="7" strokeLinecap="round" />
          <circle cx="16" cy="50" r="9" fill="#FAD6B8" stroke="#1E1916" strokeWidth="4.5" />

          {prop === "sword" && (
            <g transform="translate(18, 46) rotate(-55)">
              <rect x="-4" y="-78" width="9" height="72" rx="3" fill="#F1F5F9" stroke="#1E1916" strokeWidth="4" />
              <rect x="-14" y="-8" width="28" height="8" rx="3" fill="#FBBF24" stroke="#1E1916" strokeWidth="4" />
            </g>
          )}

          {prop === "bat" && (
            <g transform="translate(18, 46) rotate(-50)">
              <path
                d="M -4 0 L -9 -72 Q 0 -82 9 -72 L 4 0 Z"
                fill="#B45309"
                stroke="#1E1916"
                strokeWidth="4.5"
              />
            </g>
          )}

          {prop === "sandwich" && (
            <g transform="translate(22, 44)">
              <path d="M -18 -12 L 18 -12 L 14 14 L -14 14 Z" fill="#FDE68A" stroke="#1E1916" strokeWidth="4" />
              <path d="M -19 -3 Q 0 5 19 -3" stroke="#16A34A" strokeWidth="6" fill="none" strokeLinecap="round" />
              <path d="M -16 3 L 16 3" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" />
            </g>
          )}

          {prop === "pistol" && (
            <g transform="translate(22, 42) rotate(12)">
              <rect x="0" y="-12" width="38" height="13" rx="3" fill="#1F2937" stroke="#1E1916" strokeWidth="4" />
              <rect x="0" y="-2" width="13" height="20" rx="3" fill="#4B5563" stroke="#1E1916" strokeWidth="4" />
            </g>
          )}

          {prop === "neutral_sign" && (
            <g transform={`translate(56, 8) scale(${flipX ? -1 : 1}, 1)`}>
              <line x1="0" y1="35" x2="0" y2="-95" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
              <rect
                x="-46"
                y="-132"
                width="92"
                height="42"
                rx="10"
                fill="#FEF08A"
                stroke="#1E1916"
                strokeWidth="4.5"
              />
              <text
                x="0"
                y="-104"
                textAnchor="middle"
                fontSize="20"
                fontWeight="700"
                fontFamily="'IBM Plex Sans Thai', sans-serif"
                fill="#1E1916"
              >
                เป็นกลาง
              </text>
            </g>
          )}
        </g>

        {/* Chibi Bean Head */}
        <ellipse cx="110" cy="112" rx="56" ry="49" fill="#FAD6B8" stroke="#1E1916" strokeWidth="5.5" />

        {/* Subtle Rosy Cheeks */}
        <ellipse cx="75" cy="121" rx="9" ry="5" fill="#F87171" opacity="0.32" />
        <ellipse cx="145" cy="121" rx="9" ry="5" fill="#F87171" opacity="0.32" />

        {/* Eyes */}
        {mood === "dizzy" ? (
          <g stroke="#1E1916" strokeWidth="4.5" strokeLinecap="round">
            <line x1="82" y1="99" x2="94" y2="111" />
            <line x1="94" y1="99" x2="82" y2="111" />
            <line x1="126" y1="99" x2="138" y2="111" />
            <line x1="138" y1="99" x2="126" y2="111" />
          </g>
        ) : isBlinking ? (
          <g stroke="#1E1916" strokeWidth="4.5" strokeLinecap="round">
            <line x1="82" y1="106" x2="95" y2="106" />
            <line x1="125" y1="106" x2="138" y2="106" />
          </g>
        ) : (
          <g fill="#1E1916">
            <ellipse cx="88" cy="106" rx="5" ry="7" />
            <ellipse cx="132" cy="106" rx="5" ry="7" />
          </g>
        )}

        {/* Eyebrows */}
        {mood === "angry" && (
          <g stroke="#1E1916" strokeWidth="4.5" strokeLinecap="round">
            <line x1="78" y1="91" x2="96" y2="97" />
            <line x1="142" y1="91" x2="124" y2="97" />
          </g>
        )}
        {(mood === "sweat" || mood === "jawdrop") && (
          <g stroke="#1E1916" strokeWidth="4" strokeLinecap="round">
            <line x1="78" y1="95" x2="95" y2="89" />
            <line x1="142" y1="95" x2="125" y2="89" />
          </g>
        )}

        {/* Facial Hair (Mustache / Beard) */}
        {theme.mustache === "handlebar" && mood !== "jawdrop" && (
          <path
            d="M 88 122 Q 100 115 110 121 Q 120 115 132 122"
            fill="none"
            stroke="#3F2E21"
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}
        {theme.mustache === "kaiser" && mood !== "jawdrop" && (
          <path
            d="M 84 116 L 92 123 Q 110 118 128 123 L 136 116"
            fill="none"
            stroke="#3F2E21"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {theme.mustache === "beard" && mood !== "jawdrop" && (
          <path
            d="M 78 124 Q 110 154 142 124 Q 126 128 110 126 Q 94 128 78 124 Z"
            fill="#4A3728"
            stroke="#1E1916"
            strokeWidth="3.5"
          />
        )}

        {/* Mouths — including signature GeoGlobeTales giant JAWDROP scream! */}
        {mood === "jawdrop" ? (
          <g>
            <path
              d="M 88 122 Q 110 116 132 122 L 138 192 Q 110 206 82 192 Z"
              fill="#450A0A"
              stroke="#1E1916"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <ellipse cx="110" cy="186" rx="18" ry="9" fill="#F472B6" />
          </g>
        ) : mood === "talk" ? (
          <ellipse
            cx="110"
            cy="128"
            rx="10"
            ry={talkOpen}
            fill="#450A0A"
            stroke="#1E1916"
            strokeWidth="4"
          />
        ) : mood === "smirk" ? (
          <path
            d="M 98 128 Q 114 134 126 123"
            fill="none"
            stroke="#1E1916"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ) : mood === "sweat" || mood === "dizzy" ? (
          <path
            d="M 96 131 Q 103 125 110 131 Q 117 137 124 131"
            fill="none"
            stroke="#1E1916"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ) : (
          <path d="M 101 128 Q 110 133 119 128" fill="none" stroke="#1E1916" strokeWidth="4.5" strokeLinecap="round" />
        )}

        {/* Animated Cartoon Sweat Drop */}
        {mood === "sweat" && (
          <path
            d="M 154 88 Q 163 103 154 112 Q 145 103 154 88 Z"
            fill="#38BDF8"
            stroke="#1E1916"
            strokeWidth="3.5"
            transform={`translate(0, ${interpolate(localFrame % 30, [0, 30], [0, 10])})`}
          />
        )}

        {/* Question Mark Bubble */}
        {prop === "question" && (
          <g transform={`translate(168, 42) scale(${(flipX ? -1 : 1) * (0.9 + Math.sin(localFrame * 0.25) * 0.1)}, ${0.9 + Math.sin(localFrame * 0.25) * 0.1})`}>
            <circle cx="0" cy="0" r="24" fill="#FFFFFF" stroke="#1E1916" strokeWidth="4.5" />
            <text x="0" y="10" textAnchor="middle" fontSize="32" fontWeight="900" fill="#DC2626">
              ?
            </text>
          </g>
        )}

        {/* Historical Hats */}
        {theme.hat === "pickelhaube" && (
          <g>
            <polygon points="110,12 100,48 120,48" fill="#FBBF24" stroke="#1E1916" strokeWidth="4.5" />
            <path
              d="M 54 82 Q 58 42 110 42 Q 162 42 166 82 Z"
              fill="#1E293B"
              stroke="#1E1916"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path d="M 48 82 Q 110 92 172 82" fill="none" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
          </g>
        )}

        {theme.hat === "plume" && (
          <g>
            <path
              d="M 96 42 Q 112 10 144 26 Q 128 48 114 48 Z"
              fill="#22C55E"
              stroke="#1E1916"
              strokeWidth="4"
            />
            <path
              d="M 58 78 L 68 44 L 152 44 L 162 78 Z"
              fill="#1E293B"
              stroke="#1E1916"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <rect x="64" y="68" width="92" height="10" fill="#FBBF24" stroke="#1E1916" strokeWidth="3.5" />
          </g>
        )}

        {theme.hat === "bicorne" && (
          <g>
            <path
              d="M 38 82 Q 70 34 110 38 Q 150 34 182 82 Z"
              fill="#1E293B"
              stroke="#1E1916"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <circle cx="136" cy="63" r="9" fill="#FACC15" stroke="#1E1916" strokeWidth="3.5" />
          </g>
        )}

        {theme.hat === "ushanka" && (
          <g>
            <rect
              x="54"
              y="32"
              width="112"
              height="52"
              rx="18"
              fill="#451A03"
              stroke="#1E1916"
              strokeWidth="5"
            />
            <circle cx="110" cy="58" r="9" fill="#FACC15" stroke="#1E1916" strokeWidth="3.5" />
          </g>
        )}

        {theme.hat === "kepi" && (
          <g>
            <path d="M 64 78 L 72 44 L 148 44 L 156 78 Z" fill="#DC2626" stroke="#1E1916" strokeWidth="5" />
            <rect x="60" y="70" width="100" height="11" rx="4" fill="#1E3A8A" stroke="#1E1916" strokeWidth="4" />
          </g>
        )}

        {theme.hat === "crown_cap" && (
          <g>
            <path
              d="M 62 78 L 56 42 L 84 56 L 110 34 L 136 56 L 164 42 L 158 78 Z"
              fill="#FACC15"
              stroke="#1E1916"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <circle cx="110" cy="62" r="6" fill="#DC2626" stroke="#1E1916" strokeWidth="3" />
          </g>
        )}

        {(theme.hat === "cap" || theme.hat === "messy_cap") && (
          <g>
            <path
              d="M 54 78 Q 68 44 122 48 Q 162 52 168 78 Z"
              fill={theme.hat === "cap" ? "#78350F" : "#374151"}
              stroke="#1E1916"
              strokeWidth="5"
            />
            <path d="M 50 78 Q 115 86 176 76" fill="none" stroke="#1E1916" strokeWidth="7" strokeLinecap="round" />
          </g>
        )}

        {theme.hat === "sajkaca" && (
          <path
            d="M 60 78 L 72 46 L 110 58 L 148 46 L 160 78 Z"
            fill="#4D7C0F"
            stroke="#1E1916"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        )}

        {theme.hat === "beret" && (
          <ellipse cx="106" cy="62" rx="54" ry="20" fill="#1F2937" stroke="#1E1916" strokeWidth="5" />
        )}

        {theme.hat === "tophat" && (
          <g>
            <rect x="74" y="22" width="72" height="54" rx="6" fill="#1E3A8A" stroke="#1E1916" strokeWidth="5" />
            <rect x="74" y="60" width="72" height="14" fill="#DC2626" stroke="#1E1916" strokeWidth="4" />
            <rect x="52" y="72" width="116" height="10" rx="5" fill="#F8FAFC" stroke="#1E1916" strokeWidth="4.5" />
          </g>
        )}
      </svg>

      {label && (
        <div
          style={{
            marginTop: -6,
            padding: "4px 16px",
            backgroundColor: "rgba(17, 24, 39, 0.90)",
            border: "3px solid #F8FAFC",
            borderRadius: 999,
            color: "#FFFFFF",
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 24,
            whiteSpace: "nowrap",
            letterSpacing: "0.01em",
            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};
