import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import React from "react";

/**
 * BreakingNews - 速報テロップ
 * 画面上部に赤いバーで「速報」などを表示
 */
export const BreakingNews: React.FC<{
  text: string;
  type?: "breaking" | "important" | "exclusive" | "alert" | "info";
  delay?: number;
  duration?: number;
}> = ({ text, type = "breaking", delay = 0, duration = 150 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  // タイプごとの設定
  const typeConfig = {
    breaking: { label: "速報", bg: "#CC0000", labelBg: "#FF0000" },
    important: { label: "重要", bg: "#FF6600", labelBg: "#FF9900" },
    exclusive: { label: "独占", bg: "#0066CC", labelBg: "#0099FF" },
    alert: { label: "警告", bg: "#CC0000", labelBg: "#FFCC00" },
    info: { label: "情報", bg: "#006633", labelBg: "#00CC66" },
  };

  const config = typeConfig[type];

  // 登場・退場アニメーション
  const enterProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 200 },
  });

  const exitProgress = localFrame > duration - 15
    ? interpolate(localFrame, [duration - 15, duration], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  if (localFrame < 0 || localFrame > duration) return null;

  const translateY = interpolate(enterProgress, [0, 1], [-100, 0]) +
    interpolate(exitProgress, [0, 1], [0, -100]);

  // テキストスクロール（長いテキスト用）
  const textScroll = text.length > 30 ? (localFrame * 2) % (text.length * 20) : 0;

  return (
    <div
      style={{
        position: "absolute",
        top: 40,
        left: 0,
        right: 0,
        transform: `translateY(${translateY}px)`,
        zIndex: 200,
      }}
    >
      {/* メインバー */}
      <div
        style={{
          display: "flex",
          alignItems: "stretch",
          margin: "0 40px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
        }}
      >
        {/* ラベル部分 */}
        <div
          style={{
            background: config.labelBg,
            color: "#FFFFFF",
            fontSize: 28,
            fontWeight: 900,
            padding: "12px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textShadow: "2px 2px 0 rgba(0,0,0,0.3)",
            borderRight: "3px solid rgba(255,255,255,0.3)",
          }}
        >
          {config.label}
        </div>

        {/* テキスト部分 */}
        <div
          style={{
            flex: 1,
            background: config.bg,
            color: "#FFFFFF",
            fontSize: 24,
            fontWeight: 700,
            padding: "12px 24px",
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
          }}
        >
          <span
            style={{
              whiteSpace: "nowrap",
              transform: text.length > 30 ? `translateX(-${textScroll}px)` : undefined,
            }}
          >
            {text}
          </span>
        </div>
      </div>

      {/* 点滅インジケーター */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          right: 60,
          transform: "translateY(-50%)",
          width: 12,
          height: 12,
          borderRadius: "50%",
          background: "#FFFFFF",
          opacity: Math.sin(localFrame * 0.3) > 0 ? 1 : 0.3,
          boxShadow: "0 0 10px #FFFFFF",
        }}
      />
    </div>
  );
};

/**
 * TickerTape - ニュースティッカー（画面下部スクロール）
 */
export const TickerTape: React.FC<{
  items: string[];
  speed?: number;
  backgroundColor?: string;
  textColor?: string;
}> = ({ items, speed = 2, backgroundColor = "#000000", textColor = "#FFFFFF" }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();

  const fullText = items.join("　　◆　　");
  const textWidth = fullText.length * 24; // 概算
  const scrollX = (frame * speed) % (textWidth + width);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        background: backgroundColor,
        padding: "8px 0",
        overflow: "hidden",
        borderTop: `3px solid ${textColor}33`,
      }}
    >
      <div
        style={{
          display: "flex",
          whiteSpace: "nowrap",
          transform: `translateX(${width - scrollX}px)`,
          color: textColor,
          fontSize: 20,
          fontWeight: 500,
        }}
      >
        {fullText}
      </div>
    </div>
  );
};

/**
 * CountdownOverlay - カウントダウン表示
 */
export const CountdownOverlay: React.FC<{
  from: number;
  trigger?: number;
  onComplete?: () => void;
}> = ({ from, trigger = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - trigger);
  const currentNumber = from - Math.floor(localFrame / fps);

  if (currentNumber < 0 || localFrame < 0) return null;

  const frameInSecond = localFrame % fps;
  const progress = spring({
    frame: frameInSecond,
    fps,
    config: { damping: 8, stiffness: 200 },
  });

  const scale = interpolate(progress, [0, 0.5, 1], [1.5, 1, 0.9]);
  const opacity = interpolate(frameInSecond, [0, fps * 0.8, fps], [1, 1, 0]);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "rgba(0,0,0,0.7)",
      }}
    >
      <span
        style={{
          fontSize: 300,
          fontWeight: 900,
          color: "#FF0000",
          textShadow: "0 0 50px #FF0000, 0 0 100px #FF6600",
          transform: `scale(${scale})`,
          opacity,
        }}
      >
        {currentNumber}
      </span>
    </AbsoluteFill>
  );
};

export default BreakingNews;
