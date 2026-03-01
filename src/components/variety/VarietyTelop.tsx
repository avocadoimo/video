import { interpolate, useCurrentFrame, spring, useVideoConfig } from "remotion";
import React from "react";

/**
 * バラエティ番組風テロップ
 * - 4重text-shadowで極太フチ
 * - グラデーション文字
 * - 回転・スケールアニメーション対応
 */
export const VarietyTelop: React.FC<{
  text: string;
  fontSize?: number;
  gradientStart?: string;
  gradientEnd?: string;
  outlineColor?: string;
  shadowColor?: string;
  rotate?: number;
  delay?: number;
  style?: "normal" | "impact" | "cute" | "warning" | "gold";
  animate?: boolean;
}> = ({
  text,
  fontSize = 64,
  gradientStart,
  gradientEnd,
  outlineColor = "#FFFFFF",
  shadowColor = "#000000",
  rotate = 0,
  delay = 0,
  style = "normal",
  animate = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // スタイルプリセット
  const presets = {
    normal: { start: "#FFE135", end: "#FF6B00", outline: "#FFFFFF", shadow: "#000000" },
    impact: { start: "#FF0000", end: "#FF6B00", outline: "#FFFFFF", shadow: "#000000" },
    cute: { start: "#FF69B4", end: "#FF1493", outline: "#FFFFFF", shadow: "#8B008B" },
    warning: { start: "#FF0000", end: "#8B0000", outline: "#FFFF00", shadow: "#000000" },
    gold: { start: "#FFD700", end: "#FFA500", outline: "#FFFFFF", shadow: "#8B4513" },
  };

  const preset = presets[style];
  const start = gradientStart || preset.start;
  const end = gradientEnd || preset.end;
  const outline = outlineColor || preset.outline;
  const shadow = shadowColor || preset.shadow;

  // アニメーション
  const animProgress = animate
    ? spring({
        frame: Math.max(0, frame - delay),
        fps,
        config: { damping: 8, stiffness: 150, mass: 0.5 },
      })
    : 1;

  const scale = interpolate(animProgress, [0, 1], [0, 1]);
  const opacity = interpolate(animProgress, [0, 0.3, 1], [0, 1, 1]);

  // 4重フチの生成（白フチ + 黒シャドウ）
  const outlineWidth = Math.max(2, fontSize / 16);
  const shadowWidth = outlineWidth + 2;

  const generateOutline = (color: string, width: number) => {
    const positions = [];
    for (let x = -width; x <= width; x += width) {
      for (let y = -width; y <= width; y += width) {
        if (x !== 0 || y !== 0) {
          positions.push(`${x}px ${y}px 0 ${color}`);
        }
      }
    }
    // より滑らかなフチのために追加
    for (let angle = 0; angle < 360; angle += 30) {
      const rad = (angle * Math.PI) / 180;
      const x = Math.cos(rad) * width;
      const y = Math.sin(rad) * width;
      positions.push(`${x}px ${y}px 0 ${color}`);
    }
    return positions;
  };

  const textShadow = [
    ...generateOutline(outline, outlineWidth),
    ...generateOutline(shadow, shadowWidth),
    `${shadowWidth + 2}px ${shadowWidth + 2}px 8px rgba(0,0,0,0.5)`,
  ].join(", ");

  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${scale}) rotate(${rotate}deg)`,
        opacity,
        transformOrigin: "center center",
      }}
    >
      <span
        style={{
          fontSize,
          fontWeight: 900,
          fontFamily: "'Hiragino Sans', 'Noto Sans JP', sans-serif",
          background: `linear-gradient(180deg, ${start} 0%, ${end} 100%)`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          textShadow,
          letterSpacing: "0.02em",
          whiteSpace: "nowrap",
          // 文字にグラデーションを適用しつつフチを見せる
          filter: "drop-shadow(0 0 0 transparent)",
          position: "relative",
        }}
      >
        {/* 背景用の文字（フチ用） */}
        <span
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            WebkitTextFillColor: start,
            background: "none",
            zIndex: -1,
          }}
        >
          {text}
        </span>
        {text}
      </span>
    </div>
  );
};

/**
 * 強調テロップ（縁取り＋影付き、シンプル版）
 */
export const SimpleTelop: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  outlineColor?: string;
  outlineWidth?: number;
}> = ({
  text,
  fontSize = 48,
  color = "#FFFF00",
  outlineColor = "#000000",
  outlineWidth = 3,
}) => {
  const shadows = [];
  for (let x = -outlineWidth; x <= outlineWidth; x++) {
    for (let y = -outlineWidth; y <= outlineWidth; y++) {
      if (x !== 0 || y !== 0) {
        shadows.push(`${x}px ${y}px 0 ${outlineColor}`);
      }
    }
  }

  return (
    <span
      style={{
        fontSize,
        fontWeight: 900,
        color,
        textShadow: shadows.join(", ") + `, 3px 3px 6px rgba(0,0,0,0.5)`,
        fontFamily: "'Hiragino Sans', 'Noto Sans JP', sans-serif",
      }}
    >
      {text}
    </span>
  );
};

export default VarietyTelop;
