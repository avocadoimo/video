import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import React from "react";

/**
 * WipeReaction - ワイプ顔リアクション
 * 画面隅に小窓でキャラクターの反応を表示
 */
export const WipeReaction: React.FC<{
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  size?: number;
  borderColor?: string;
  borderWidth?: number;
  children: React.ReactNode;
  delay?: number;
  label?: string;
  labelColor?: string;
}> = ({
  position = "bottom-right",
  size = 200,
  borderColor = "#FFD700",
  borderWidth = 4,
  children,
  delay = 0,
  label,
  labelColor = "#FF0000",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 登場アニメーション
  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  const scale = interpolate(progress, [0, 1], [0, 1]);
  const opacity = progress;

  // ポジション計算
  const getPosition = () => {
    const margin = 20;
    switch (position) {
      case "top-left":
        return { top: margin, left: margin };
      case "top-right":
        return { top: margin, right: margin };
      case "bottom-left":
        return { bottom: margin + 150, left: margin }; // 字幕を避ける
      case "bottom-right":
        return { bottom: margin + 150, right: margin };
    }
  };

  const posStyle = getPosition();

  return (
    <div
      style={{
        position: "absolute",
        ...posStyle,
        width: size,
        height: size,
        transform: `scale(${scale})`,
        opacity,
        zIndex: 100,
      }}
    >
      {/* 外枠のグロー */}
      <div
        style={{
          position: "absolute",
          top: -5,
          left: -5,
          right: -5,
          bottom: -5,
          borderRadius: 16,
          background: borderColor,
          filter: "blur(8px)",
          opacity: 0.5,
        }}
      />

      {/* メインフレーム */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 12,
          border: `${borderWidth}px solid ${borderColor}`,
          overflow: "hidden",
          background: "#000",
          boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
        }}
      >
        {children}
      </div>

      {/* ラベル */}
      {label && (
        <div
          style={{
            position: "absolute",
            top: -12,
            left: "50%",
            transform: "translateX(-50%)",
            background: labelColor,
            color: "#FFFFFF",
            fontSize: 14,
            fontWeight: "bold",
            padding: "2px 12px",
            borderRadius: 4,
            whiteSpace: "nowrap",
            boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

/**
 * MultiWipe - 複数ワイプ表示
 */
export const MultiWipe: React.FC<{
  wipes: Array<{
    content: React.ReactNode;
    position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
    label?: string;
    delay?: number;
  }>;
  size?: number;
}> = ({ wipes, size = 180 }) => {
  return (
    <>
      {wipes.map((wipe, index) => (
        <WipeReaction
          key={index}
          position={wipe.position}
          size={size}
          label={wipe.label}
          delay={wipe.delay || index * 10}
        >
          {wipe.content}
        </WipeReaction>
      ))}
    </>
  );
};

/**
 * ReactionEmoji - リアクション絵文字オーバーレイ
 */
export const ReactionEmoji: React.FC<{
  emoji: string;
  trigger?: number;
  position?: { x: number; y: number };
}> = ({ emoji, trigger = 0, position = { x: 0.8, y: 0.2 } }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const localFrame = Math.max(0, frame - trigger);

  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 6, stiffness: 100 },
  });

  const scale = interpolate(progress, [0, 0.5, 1], [0, 1.5, 1]);
  const rotation = interpolate(progress, [0, 0.5, 1], [-30, 15, 0]);

  if (localFrame > 60) return null;

  const opacity = interpolate(localFrame, [40, 60], [1, 0], {
    extrapolateLeft: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: width * position.x,
        top: height * position.y,
        fontSize: 80,
        transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotation}deg)`,
        opacity,
        filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))",
      }}
    >
      {emoji}
    </div>
  );
};

export default WipeReaction;
