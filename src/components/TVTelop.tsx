import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import React from "react";

// 感情に応じたステータス定義
export type EmotionType = "happy" | "surprised" | "sad" | "fear" | "angry" | "serious" | "thinking";

// 多重縁取りシャドウ生成ユーティリティ
const generateOutlineShadow = (color: string, width: number, step: number = 20) => {
  const shadows: string[] = [];
  for (let angle = 0; angle < 360; angle += step) {
    const rad = (angle * Math.PI) / 180;
    const x = Math.cos(rad) * width;
    const y = Math.sin(rad) * width;
    shadows.push(`${x.toFixed(1)}px ${y.toFixed(1)}px 0 ${color}`);
  }
  return shadows;
};

const getEmotionStyle = (emotion?: EmotionType) => {
  // すべての感情で3重縁取り＋グラデーション文字を使用
  switch (emotion) {
    case "happy":
      return {
        fontFamily: "'M PLUS Rounded 1c', 'Hiragino Sans', sans-serif",
        // グラデーション文字色用（実際にはbackground-clip: textで適用）
        gradientStart: "#FF69B4",
        gradientEnd: "#FF1493",
        color: "#FF007F",
        textShadow: [
          ...generateOutlineShadow("#FFFFFF", 4, 20),
          ...generateOutlineShadow("#FF69B4", 8, 15),
          ...generateOutlineShadow("#8B0050", 12, 15),
          `5px 7px 10px rgba(0,0,0,0.5)`,
        ].join(", "),
      };
    case "surprised":
      return {
        fontFamily: "'M PLUS Rounded 1c', 'Hiragino Sans', sans-serif",
        gradientStart: "#FFD700",
        gradientEnd: "#FF8C00",
        color: "#FFD700",
        textShadow: [
          ...generateOutlineShadow("#FFFFFF", 4, 20),
          ...generateOutlineShadow("#FF8C00", 8, 15),
          ...generateOutlineShadow("#000000", 13, 15),
          `5px 7px 10px rgba(0,0,0,0.5)`,
        ].join(", "),
      };
    case "fear":
    case "sad":
      return {
        fontFamily: "'M PLUS Rounded 1c', 'Hiragino Sans', sans-serif",
        gradientStart: "#87CEEB",
        gradientEnd: "#4169E1",
        color: "#4B82C4",
        textShadow: [
          ...generateOutlineShadow("#FFFFFF", 4, 20),
          ...generateOutlineShadow("#4169E1", 8, 15),
          ...generateOutlineShadow("#1a1a3e", 12, 15),
          `5px 7px 10px rgba(0,0,0,0.5)`,
        ].join(", "),
      };
    case "serious":
    case "angry":
      return {
        fontFamily: "'M PLUS Rounded 1c', 'Hiragino Sans', sans-serif",
        gradientStart: "#FF4444",
        gradientEnd: "#CC0000",
        color: "#FF0000",
        textShadow: [
          ...generateOutlineShadow("#FFFFFF", 4, 20),
          ...generateOutlineShadow("#CC0000", 8, 15),
          ...generateOutlineShadow("#000000", 13, 15),
          `5px 7px 10px rgba(0,0,0,0.5)`,
        ].join(", "),
      };
    case "thinking":
      return {
        fontFamily: "'M PLUS Rounded 1c', 'Hiragino Sans', sans-serif",
        gradientStart: "#98FB98",
        gradientEnd: "#32CD32",
        color: "#4CAF50",
        textShadow: [
          ...generateOutlineShadow("#FFFFFF", 4, 20),
          ...generateOutlineShadow("#32CD32", 8, 15),
          ...generateOutlineShadow("#1a3a1a", 12, 15),
          `5px 7px 10px rgba(0,0,0,0.5)`,
        ].join(", "),
      };
    default:
      return {
        fontFamily: "'M PLUS Rounded 1c', 'Hiragino Sans', sans-serif",
        gradientStart: "#FFFFFF",
        gradientEnd: "#E0E0E0",
        color: "#FFFFFF",
        textShadow: [
          ...generateOutlineShadow("#CCCCCC", 3, 20),
          ...generateOutlineShadow("#333333", 7, 15),
          ...generateOutlineShadow("#000000", 11, 15),
          `4px 6px 8px rgba(0,0,0,0.5)`,
        ].join(", "),
      };
  }
};

// トピックサイドバー（画面右上に常時表示）
interface TopicSidebarProps {
  topic: string;
  subTopic?: string;
}

export const TopicSidebar: React.FC<TopicSidebarProps> = ({ topic, subTopic }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideIn = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80 },
    durationInFrames: 20,
  });

  const translateX = interpolate(slideIn, [0, 1], [500, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 30,
        right: 28,
        transform: `translateX(${translateX}px)`,
        zIndex: 100,
        fontFamily: "'M PLUS Rounded 1c', 'Hiragino Sans', sans-serif",
        color: "#e11d48",
        fontSize: 32,
        fontWeight: 900,
        lineHeight: 1.2,
        whiteSpace: "nowrap",
        textShadow: "1px 1px 4px rgba(0,0,0,0.7), -1px -1px 4px rgba(0,0,0,0.7)",
      }}
    >
      {topic}
    </div>
  );
};

// No.32トーンをMain向けに移植したヘッダーHUD（左上2段帯 + 右上情報帯）
interface VarietyTone32HeaderProps {
  topic: string;
  sceneNumber: number;
  headline?: string;
  posterImage?: string;
  talkTheme?: string;
}

const truncateLabel = (text: string, max = 16): string => {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
};

export const VarietyTone32Header: React.FC<VarietyTone32HeaderProps> = ({ topic, sceneNumber, headline = "超かぐや姫！劇場版", posterImage, talkTheme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sonicImage = posterImage ?? staticFile("images/no32-left.webp");
  const rateLabel = `第${sceneNumber}章`;
  const rateValue = truncateLabel(topic, 10);
  const topRowTextBase: React.CSSProperties = {
    fontFamily: "'Source Han Sans JP Heavy', 'Noto Sans JP', 'Hiragino Sans', sans-serif",
    fontSize: 98,
    fontWeight: 900,
    letterSpacing: "-0.02em",
    lineHeight: 1,
    display: "inline-block",
  };

  const slideIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 90 },
    durationInFrames: 16,
  });

  const translateY = interpolate(slideIn, [0, 1], [-24, 0]);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 18,
          top: 18,
          width: 2160,
          height: 500,
          transform: `translateY(${translateY}px) scale(0.288)`,
          transformOrigin: "top left",
          zIndex: 130,
          borderRadius: "14px 14px 96px 14px",
          border: "none",
          background: "#F8F8F8",
          boxShadow: "0 2px 0 rgba(0,0,0,0.28)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 6,
            borderRadius: "10px 10px 84px 10px",
            background: "#110202",
            boxShadow: "0 2px 0 rgba(0,0,0,0.28)",
            overflow: "hidden",
          }}
        >
          {/* 3D frame ring: radial split (outer red band + inner red band) */}
          <div
            style={{
              position: "absolute",
              inset: 4,
              borderRadius: "8px 8px 78px 8px",
              background:
                "linear-gradient(180deg, #FFC6D0 0%, #FF7390 24%, #FF2A52 50%, #DF1940 72%, #A90D2D 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.62), inset 0 -7px 12px rgba(39,1,11,0.52)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 14,
              right: 14,
              top: 10,
              height: 7,
              borderRadius: 7,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.08) 100%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 11,
              borderRadius: "7px 7px 73px 7px",
              background: "#1A0207",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 13,
              borderRadius: "7px 7px 71px 7px",
              background:
                "linear-gradient(180deg, #FF5E7D 0%, #DC2950 38%, #A31737 70%, #661127 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,215,224,0.24), inset 0 -9px 13px rgba(8,0,3,0.66)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 20,
              right: 20,
              top: 18,
              height: 5,
              borderRadius: 6,
              background:
                "linear-gradient(180deg, rgba(255,235,240,0.40) 0%, rgba(255,255,255,0) 100%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 20,
              borderRadius: "8px 8px 67px 8px",
              background: "#150205",
            }}
          />

          {/* Inner board */}
          <div
            style={{
              position: "absolute",
              inset: 22,
              borderRadius: "8px 8px 66px 8px",
              background: "#FFFFFF",
              boxShadow:
                "inset 0 0 0 1px rgba(255,255,255,0.82), inset 0 0 0 4px rgba(64,13,13,0.14), inset 0 8px 14px rgba(255,255,255,0.28), inset 0 -10px 16px rgba(0,0,0,0.11)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background:
                  "radial-gradient(circle at 14% 0%, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0) 36%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 12,
                right: 12,
                top: 188,
                height: 4,
                background: "#EC1717",
                boxShadow: "0 1px 0 #5A0A0A",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 12,
                right: 12,
                top: 338,
                height: 4,
                background: "#EC1717",
                boxShadow: "0 1px 0 #5A0A0A",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 12,
                right: 12,
                top: 344,
                bottom: 12,
                borderRadius: 0,
                background:
                  "radial-gradient(circle, rgba(226,231,231,0.9) 0 18%, rgba(0,0,0,0) 19%) 0 0/32px 32px, radial-gradient(circle, rgba(214,220,220,0.86) 0 18%, rgba(0,0,0,0) 19%) 16px 16px/32px 32px",
                opacity: 0.8,
                pointerEvents: "none",
              }}
            />

            {/* Bottom-right curved bar: reference-like fan ribbons */}
            <div
              style={{
                position: "absolute",
                left: 930,
                right: 0,
                top: 342,
                bottom: 0,
                borderRadius: "0 0 66px 0",
                overflow: "hidden",
                pointerEvents: "none",
              }}
            >
              <svg
                viewBox="0 0 858 146"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                style={{display: "block"}}
              >
                <path d="M430 146 C570 142 706 84 858 6 L858 146 Z" fill="#FFB1A0" opacity={0.96} />
                <path d="M492 146 C615 143 731 94 858 22 L858 146 Z" fill="#FF816A" opacity={0.98} />
                <path d="M548 146 C652 144 751 106 858 40 L858 146 Z" fill="#F63F31" opacity={0.99} />
                <path d="M604 146 C690 144 773 118 858 60 L858 146 Z" fill="#DE1E1D" opacity={0.99} />
                <path d="M660 146 C728 145 797 130 858 80 L858 146 Z" fill="#BE1A21" opacity={0.99} />
                <path d="M718 146 C774 146 827 139 858 102 L858 146 Z" fill="#8D1016" opacity={0.98} />
                <path d="M430 146 C600 146 742 143 858 134 L858 146 Z" fill="#6B0B12" opacity={0.50} />
                <path
                  d="M506 146 C628 142 740 94 858 24"
                  fill="none"
                  stroke="#FFD9D0"
                  strokeWidth="1.8"
                  opacity={0.36}
                />
              </svg>
            </div>

            {/* Left image */}
            <div
              style={{
                position: "absolute",
                left: 12,
                top: 30,
                width: 300,
                height: 426,
                backgroundImage: `url(${sonicImage})`,
                backgroundSize: "contain",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "left calc(100% - 30px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 360,
                right: 84,
                top: 54,
                display: "flex",
                justifyContent: "center",
                alignItems: "baseline",
                whiteSpace: "nowrap",
                gap: 10,
                lineHeight: 1,
              }}
            >
              <span
                style={{
                  ...topRowTextBase,
                  fontSize: 116,
                  color: "#111111",
                }}
              >
                {headline}
              </span>
            </div>
            <div
              style={{
                position: "absolute",
                left: 360,
                right: 84,
                top: 208,
                display: "flex",
                justifyContent: "center",
                alignItems: "baseline",
                whiteSpace: "nowrap",
                gap: 16,
              }}
            >
              <span
                style={{
                  ...topRowTextBase,
                  fontSize: 110,
                  color: "#EC1717",
                }}
              >
                人気ゲーム原作の話題作！
              </span>
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 20,
          top: 26,
          transform: `translateY(${translateY}px)`,
          zIndex: 131,
          textAlign: "right",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: "'Source Han Sans JP Heavy', 'Noto Sans JP', 'Hiragino Sans', sans-serif",
            fontSize: 52,
            fontWeight: 900,
            letterSpacing: "-0.02em",
            lineHeight: 1,
            whiteSpace: "nowrap",
            color: "#FFF165",
            textShadow: [
              ...generateOutlineShadow("#4A2D00", 2.2, 20),
              ...generateOutlineShadow("#140818", 5.2, 20),
              "0 6px 12px rgba(0,0,0,0.45)",
            ].join(", "),
          }}
        >
          {topic}
        </div>
        {talkTheme && (
          <div
            style={{
              marginTop: 10,
              fontFamily: "'Source Han Sans JP Heavy', 'Noto Sans JP', 'Hiragino Sans', sans-serif",
              fontSize: 40,
              fontWeight: 900,
              letterSpacing: "-0.015em",
              lineHeight: 1,
              whiteSpace: "nowrap",
              color: "#8EE8FF",
              textShadow: [
                ...generateOutlineShadow("#1C4D8A", 2.2, 20),
                ...generateOutlineShadow("#09172E", 4.8, 20),
                "0 4px 10px rgba(0,0,0,0.45)",
              ].join(", "),
            }}
          >
            {truncateLabel(talkTheme, 14)}
          </div>
        )}
      </div>
    </>
  );
};

// キーワードポップ（重要単語が飛び出す）— TV番組風強化版
interface KeywordPopProps {
  keyword: string;
  color?: string;
  delay?: number;
  emotion?: EmotionType;
}

export const KeywordPop: React.FC<KeywordPopProps> = ({
  keyword,
  color,
  delay = 0,
  emotion = "standard",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const adjustedFrame = Math.max(0, frame - delay);

  const popScale = spring({
    frame: adjustedFrame,
    fps,
    config: { damping: 7, stiffness: 180, mass: 1 },
    durationInFrames: 25,
  });

  // 光沢エフェクトの位置
  const shinePosition = interpolate(adjustedFrame, [5, 20], [-100, 200], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const emotionStyle = getEmotionStyle(emotion as EmotionType);

  if (adjustedFrame < 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: "35%",
        left: "50%",
        transform: `translate(-50%, -50%) scale(${popScale})`,
        zIndex: 150,
      }}
    >
      {/* 集中線風の放射エフェクト */}
      {adjustedFrame < 15 && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 600,
            height: 600,
            opacity: interpolate(adjustedFrame, [0, 5, 15], [0, 0.4, 0], {
              extrapolateRight: "clamp",
            }),
            background: `repeating-conic-gradient(
              rgba(255,255,0,0.3) 0deg,
              transparent 5deg,
              transparent 10deg,
              rgba(255,255,0,0.3) 15deg
            )`,
            borderRadius: "50%",
            zIndex: -1,
          }}
        />
      )}

      {/* テキスト本体（3重縁取り付き） */}
      <div
        style={{
          position: "relative",
          fontSize: 96,
          fontWeight: 900,
          ...emotionStyle,
          color: color || emotionStyle.color,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {keyword}

        {/* 光沢エフェクト（テキスト上をスライド） */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: shinePosition,
            width: 60,
            height: "100%",
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
            transform: "skewX(-20deg)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

// 強調テロップ（多重演出）— TV番組風強化版
interface EmphasisTelopProps {
  text: string;
  x?: number | string;
  y?: number | string;
  fontSize?: number;
  emotion?: EmotionType;
  animation?: "pop" | "slide" | "shake" | "float";
}

export const EmphasisTelop: React.FC<EmphasisTelopProps> = ({
  text,
  x = "50%",
  y = "45%",
  fontSize = 64,
  emotion = "standard",
  animation = "pop",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // アニメーション計算
  let transform = "translate(-50%, -50%)";
  let opacity = 1;

  if (animation === "pop") {
    const scale = spring({
      frame,
      fps,
      config: { damping: 9, stiffness: 120 },
      durationInFrames: 15,
    });
    transform = `translate(-50%, -50%) scale(${scale})`;
  } else if (animation === "slide") {
    const slideX = interpolate(frame, [0, 10], [-150, 0], {
      extrapolateRight: "clamp",
    });
    opacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
    transform = `translate(calc(-50% + ${slideX}px), -50%)`;
  } else if (animation === "shake") {
    const shakeX = Math.sin(frame * 1.5) * 6;
    const shakeY = Math.cos(frame * 2) * 4;
    transform = `translate(calc(-50% + ${shakeX}px), calc(-50% + ${shakeY}px))`;
  } else if (animation === "float") {
    const floatY = Math.sin(frame * 0.1) * 10;
    transform = `translate(-50%, calc(-50% + ${floatY}px))`;
  }

  const emotionStyle = getEmotionStyle(emotion as EmotionType);

  // 光沢エフェクトの位置
  const shinePosition = interpolate(frame, [3, 18], [-50, 150], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform,
        opacity,
        zIndex: 140,
      }}
    >
      {/* 背景グロー */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "120%",
          height: "150%",
          background: `radial-gradient(ellipse, rgba(0,0,0,0.3) 0%, transparent 70%)`,
          borderRadius: "50%",
          zIndex: -1,
        }}
      />

      {/* テキスト本体 */}
      <div
        style={{
          position: "relative",
          fontSize,
          fontWeight: 900,
          ...emotionStyle,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {text}

        {/* 光沢エフェクト */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: `${shinePosition}%`,
            width: 40,
            height: "100%",
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
            transform: "skewX(-20deg)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

// ニュース風分割画面
interface SplitScreenProps {
  leftContent: React.ReactNode;
  rightContent: React.ReactNode;
  splitRatio?: number;
}

export const SplitScreen: React.FC<SplitScreenProps> = ({
  leftContent,
  rightContent,
  splitRatio = 0.5,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideIn = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 100 },
    durationInFrames: 20,
  });

  const dividerX = interpolate(slideIn, [0, 1], [0, splitRatio * 100]);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: `${dividerX}%`,
          height: "100%",
          overflow: "hidden",
        }}
      >
        {leftContent}
      </div>

      <div
        style={{
          position: "absolute",
          left: `${dividerX}%`,
          top: 0,
          width: 4,
          height: "100%",
          background: "linear-gradient(180deg, #e94560, #0f3460)",
          boxShadow: "0 0 20px rgba(233, 69, 96, 0.5)",
          zIndex: 100,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: `${dividerX}%`,
          top: 0,
          width: `${100 - dividerX}%`,
          height: "100%",
          overflow: "hidden",
        }}
      >
        {rightContent}
      </div>
    </AbsoluteFill>
  );
};

// ワイプ（小窓）
interface WipeWindowProps {
  children: React.ReactNode;
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  size?: number;
}

export const WipeWindow: React.FC<WipeWindowProps> = ({
  children,
  position = "bottom-right",
  size = 200,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
    durationInFrames: 15,
  });

  const positionStyles: Record<string, React.CSSProperties> = {
    "top-left": { top: 20, left: 20 },
    "top-right": { top: 20, right: 20 },
    "bottom-left": { bottom: 180, left: 20 },
    "bottom-right": { bottom: 180, right: 20 },
  };

  return (
    <div
      style={{
        position: "absolute",
        ...positionStyles[position],
        width: size,
        height: size * 0.75,
        borderRadius: 12,
        overflow: "hidden",
        border: "3px solid #e94560",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
        transform: `scale(${scale})`,
        transformOrigin: position.includes("right") ? "right" : "left",
        zIndex: 80,
      }}
    >
      {children}
    </div>
  );
};

// 速報テロップ（画面下部を流れる）
interface BreakingNewsProps {
  text: string;
  speed?: number;
}

export const BreakingNews: React.FC<BreakingNewsProps> = ({
  text,
  speed = 3,
}) => {
  const frame = useCurrentFrame();

  const translateX = -(frame * speed) % (text.length * 30 + 1920);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 170,
        left: 0,
        right: 0,
        height: 40,
        background: "linear-gradient(90deg, #e94560, #0f3460)",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        zIndex: 90,
      }}
    >
      <div
        style={{
          transform: `translateX(${1920 + translateX}px)`,
          whiteSpace: "nowrap",
          color: "#fff",
          fontSize: 24,
          fontWeight: "bold",
          letterSpacing: 2,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// ============================================================
// BlackboardCornerTelop
// 黒板シーン用 左上・右上コーナーテロップ
// ============================================================
interface BlackboardCornerTelopProps {
  leftText: string;   // 左上テキスト（番組名など固定）
  rightText: string;  // 右上テキスト（シーンタイトル）
}

export const BlackboardCornerTelop: React.FC<BlackboardCornerTelopProps> = ({ leftText, rightText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideIn = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 100 },
    durationInFrames: 18,
  });
  const opacity = interpolate(slideIn, [0, 1], [0, 1]);
  const translateY = interpolate(slideIn, [0, 1], [-16, 0]);

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    top: 24,
    fontFamily: "'M PLUS Rounded 1c', 'Noto Sans JP', sans-serif",
    fontWeight: 900,
    fontSize: 28,
    lineHeight: 1,
    opacity,
    transform: `translateY(${translateY}px)`,
    zIndex: 130,
  };

  const pillStyle: React.CSSProperties = {
    display: "inline-block",
    padding: "8px 20px",
    borderRadius: 999,
    letterSpacing: "0.05em",
  };

  return (
    <>
      {/* 左上: 番組名 */}
      <div style={{ ...baseStyle, left: 28 }}>
        <div style={{
          ...pillStyle,
          background: "rgba(0,0,0,0.72)",
          color: "#ffffff",
          border: "2px solid rgba(255,255,255,0.25)",
        }}>
          {leftText}
        </div>
      </div>

      {/* 右上: セクション名 */}
      <div style={{ ...baseStyle, right: 28, textAlign: "right" }}>
        <div style={{
          ...pillStyle,
          background: "rgba(45,90,61,0.88)",
          color: "#ffffff",
          border: "2px solid rgba(255,255,255,0.3)",
        }}>
          {rightText}
        </div>
      </div>
    </>
  );
};
