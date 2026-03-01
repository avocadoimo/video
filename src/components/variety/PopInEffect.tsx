import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import React from "react";

/**
 * PopInEffect - バウンスアニメーション
 * scale: 0 → 1.2 → 1.0 の大げさなバウンス
 */
export const PopInEffect: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: "wobbly" | "snappy" | "gentle" | "bounce";
  direction?: "center" | "left" | "right" | "top" | "bottom";
}> = ({ children, delay = 0, style = "wobbly", direction = "center" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // スタイルごとのspring設定
  const configs = {
    wobbly: { damping: 6, stiffness: 100, mass: 0.8 },
    snappy: { damping: 15, stiffness: 200, mass: 0.5 },
    gentle: { damping: 12, stiffness: 80, mass: 1 },
    bounce: { damping: 4, stiffness: 150, mass: 0.6 },
  };

  const localFrame = Math.max(0, frame - delay);
  const progress = spring({
    frame: localFrame,
    fps,
    config: configs[style],
  });

  // スケールは0→1.2→1.0
  const scale = interpolate(progress, [0, 0.7, 1], [0, 1.25, 1], {
    extrapolateRight: "clamp",
  });

  // 方向に応じた初期位置
  const getTranslate = () => {
    const offset = interpolate(progress, [0, 1], [50, 0]);
    switch (direction) {
      case "left":
        return `translateX(${-offset}px)`;
      case "right":
        return `translateX(${offset}px)`;
      case "top":
        return `translateY(${-offset}px)`;
      case "bottom":
        return `translateY(${offset}px)`;
      default:
        return "";
    }
  };

  const opacity = interpolate(progress, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${scale}) ${getTranslate()}`,
        opacity,
        transformOrigin: "center center",
      }}
    >
      {children}
    </div>
  );
};

/**
 * SequentialPopIn - 連続してポップインするラッパー
 */
export const SequentialPopIn: React.FC<{
  children: React.ReactNode[];
  stagger?: number;
  style?: "wobbly" | "snappy" | "gentle" | "bounce";
}> = ({ children, stagger = 5, style = "wobbly" }) => {
  return (
    <>
      {React.Children.map(children, (child, index) => (
        <PopInEffect delay={index * stagger} style={style}>
          {child}
        </PopInEffect>
      ))}
    </>
  );
};

/**
 * ImpactReveal - インパクトのある登場演出
 */
export const ImpactReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  flashColor?: string;
}> = ({ children, delay = 0, flashColor = "#FFFFFF" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  // メインのスプリングアニメーション
  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 8, stiffness: 200, mass: 0.5 },
  });

  const scale = interpolate(progress, [0, 0.5, 1], [0, 1.3, 1]);
  const opacity = progress;

  // フラッシュ効果
  const flashOpacity = interpolate(localFrame, [0, 5, 15], [0, 1, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      {/* フラッシュオーバーレイ */}
      <div
        style={{
          position: "absolute",
          top: "-50%",
          left: "-50%",
          right: "-50%",
          bottom: "-50%",
          background: flashColor,
          opacity: flashOpacity,
          pointerEvents: "none",
          zIndex: 10,
        }}
      />
      {/* メインコンテンツ */}
      <div
        style={{
          transform: `scale(${scale})`,
          opacity,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default PopInEffect;
