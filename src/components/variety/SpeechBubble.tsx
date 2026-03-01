import { useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import React from "react";

/**
 * SpeechBubble - 吹き出し
 * キャラの横にコミック風吹き出しが出現
 */
export const SpeechBubble: React.FC<{
  text: string;
  type?: "speech" | "thought" | "shout" | "whisper";
  position?: "left" | "right" | "top" | "bottom";
  tailPosition?: number; // 0-100 (%)
  delay?: number;
  color?: string;
  textColor?: string;
  fontSize?: number;
  maxWidth?: number;
}> = ({
  text,
  type = "speech",
  position = "right",
  tailPosition = 50,
  delay = 0,
  color = "#FFFFFF",
  textColor = "#000000",
  fontSize = 24,
  maxWidth = 400,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 10, stiffness: 150 },
  });

  const scale = interpolate(progress, [0, 0.6, 1], [0, 1.1, 1]);
  const opacity = progress;

  // タイプごとのスタイル
  const getTypeStyle = () => {
    switch (type) {
      case "thought":
        return {
          borderRadius: 30,
          border: "none",
          boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
        };
      case "shout":
        return {
          borderRadius: 8,
          border: "4px solid #FF0000",
          boxShadow: "0 0 20px rgba(255,0,0,0.5)",
        };
      case "whisper":
        return {
          borderRadius: 20,
          border: "2px dashed #999",
          boxShadow: "none",
        };
      default:
        return {
          borderRadius: 20,
          border: "3px solid #333",
          boxShadow: "4px 4px 0 rgba(0,0,0,0.2)",
        };
    }
  };

  const typeStyle = getTypeStyle();

  // しっぽのSVG
  const getTail = () => {
    const tailSize = 20;
    const isHorizontal = position === "left" || position === "right";

    if (type === "thought") {
      // 思考の泡
      return (
        <div
          style={{
            position: "absolute",
            ...(position === "right" && { right: -30, top: "50%", transform: "translateY(-50%)" }),
            ...(position === "left" && { left: -30, top: "50%", transform: "translateY(-50%)" }),
            ...(position === "top" && { top: -30, left: "50%", transform: "translateX(-50%)" }),
            ...(position === "bottom" && { bottom: -30, left: "50%", transform: "translateX(-50%)" }),
            display: "flex",
            gap: 5,
            flexDirection: isHorizontal ? "row" : "column",
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: color }} />
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />
        </div>
      );
    }

    // 通常のしっぽ
    const tailPath = {
      right: "M0,10 L20,0 L0,20 Z",
      left: "M20,10 L0,0 L20,20 Z",
      top: "M10,20 L0,0 L20,0 Z",
      bottom: "M10,0 L0,20 L20,20 Z",
    };

    return (
      <svg
        width={tailSize}
        height={tailSize}
        style={{
          position: "absolute",
          ...(position === "right" && { right: -tailSize + 3, top: `${tailPosition}%`, transform: "translateY(-50%)" }),
          ...(position === "left" && { left: -tailSize + 3, top: `${tailPosition}%`, transform: "translateY(-50%)" }),
          ...(position === "top" && { top: -tailSize + 3, left: `${tailPosition}%`, transform: "translateX(-50%)" }),
          ...(position === "bottom" && { bottom: -tailSize + 3, left: `${tailPosition}%`, transform: "translateX(-50%)" }),
        }}
      >
        <path d={tailPath[position]} fill={color} stroke="#333" strokeWidth={3} />
      </svg>
    );
  };

  return (
    <div
      style={{
        display: "inline-block",
        position: "relative",
        transform: `scale(${scale})`,
        opacity,
        transformOrigin: position === "right" ? "left center" : position === "left" ? "right center" : "center",
      }}
    >
      {/* メイン吹き出し */}
      <div
        style={{
          background: color,
          padding: "16px 24px",
          maxWidth,
          ...typeStyle,
        }}
      >
        <span
          style={{
            fontSize,
            fontWeight: type === "shout" ? 900 : 700,
            color: textColor,
            lineHeight: 1.4,
            display: "block",
          }}
        >
          {text}
        </span>
      </div>

      {/* しっぽ */}
      {getTail()}
    </div>
  );
};

/**
 * EmotionBurst - 感情爆発エフェクト
 */
export const EmotionBurst: React.FC<{
  emotion: "anger" | "joy" | "surprise" | "love" | "sweat";
  size?: number;
  delay?: number;
}> = ({ emotion, size = 60, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 6, stiffness: 100 },
  });

  const scale = interpolate(progress, [0, 0.5, 1], [0, 1.3, 1]);

  const emotionConfig = {
    anger: { symbol: "💢", color: "#FF0000" },
    joy: { symbol: "✨", color: "#FFD700" },
    surprise: { symbol: "❗", color: "#FF6600" },
    love: { symbol: "💕", color: "#FF69B4" },
    sweat: { symbol: "💦", color: "#87CEEB" },
  };

  const config = emotionConfig[emotion];

  return (
    <div
      style={{
        fontSize: size,
        transform: `scale(${scale})`,
        filter: `drop-shadow(0 0 10px ${config.color})`,
      }}
    >
      {config.symbol}
    </div>
  );
};

/**
 * ComicEffect - 漫画風効果文字
 */
export const ComicEffect: React.FC<{
  text: string;
  type?: "impact" | "sound" | "action";
  delay?: number;
  rotation?: number;
}> = ({ text, type = "impact", delay = 0, rotation = -5 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 5, stiffness: 120 },
  });

  const scale = interpolate(progress, [0, 0.4, 1], [0, 1.4, 1]);
  const opacity = progress;

  const typeStyles = {
    impact: {
      color: "#FF0000",
      stroke: "#FFFF00",
      shadow: "#000000",
    },
    sound: {
      color: "#0066FF",
      stroke: "#FFFFFF",
      shadow: "#000066",
    },
    action: {
      color: "#FF6600",
      stroke: "#FFFFFF",
      shadow: "#663300",
    },
  };

  const style = typeStyles[type];

  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${scale}) rotate(${rotation}deg)`,
        opacity,
      }}
    >
      <span
        style={{
          fontSize: 72,
          fontWeight: 900,
          fontStyle: "italic",
          color: style.color,
          textShadow: `
            -2px -2px 0 ${style.stroke},
            2px -2px 0 ${style.stroke},
            -2px 2px 0 ${style.stroke},
            2px 2px 0 ${style.stroke},
            4px 4px 0 ${style.shadow}
          `,
          letterSpacing: "0.1em",
        }}
      >
        {text}
      </span>
    </div>
  );
};

export default SpeechBubble;
