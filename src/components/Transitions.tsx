import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import React from "react";

export type TransitionType = "none" | "slide" | "shatter" | "zoom" | "fade";

interface TransitionProps {
  type: TransitionType;
  progress: number; // 0-1
  children: React.ReactNode;
}

// スライド + モーションブラー
const SlideTransition: React.FC<{ progress: number; children: React.ReactNode }> = ({
  progress,
  children,
}) => {
  const translateX = interpolate(progress, [0, 1], [100, 0]);
  const blur = interpolate(progress, [0, 0.3, 1], [20, 5, 0]);

  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${translateX}%)`,
        filter: `blur(${blur}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// 画面割れ（シャター）エフェクト
const ShatterTransition: React.FC<{ progress: number; children: React.ReactNode }> = ({
  progress,
  children,
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();

  // シャードのアニメーション
  const shards = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    const distance = interpolate(progress, [0, 1], [0, 300]);
    const rotation = interpolate(progress, [0, 1], [0, (i % 2 === 0 ? 1 : -1) * 45]);
    const opacity = interpolate(progress, [0, 0.7, 1], [1, 0.5, 0]);

    return {
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      rotation,
      opacity,
      clipPath: `polygon(${50 + Math.cos(angle) * 50}% ${50 + Math.sin(angle) * 50}%, 50% 50%, ${50 + Math.cos(angle + Math.PI / 6) * 50}% ${50 + Math.sin(angle + Math.PI / 6) * 50}%)`,
    };
  });

  if (progress < 0.01) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  return (
    <AbsoluteFill>
      {/* 背景（次のシーン） */}
      <AbsoluteFill style={{ opacity: progress }}>{children}</AbsoluteFill>

      {/* シャード（砕ける破片） */}
      {shards.map((shard, i) => (
        <AbsoluteFill
          key={i}
          style={{
            transform: `translate(${shard.x}px, ${shard.y}px) rotate(${shard.rotation}deg)`,
            opacity: shard.opacity,
            clipPath: shard.clipPath,
            background: "rgba(255,255,255,0.8)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ズームイン
const ZoomTransition: React.FC<{ progress: number; children: React.ReactNode }> = ({
  progress,
  children,
}) => {
  const scale = interpolate(progress, [0, 1], [1.5, 1]);
  const opacity = interpolate(progress, [0, 0.3, 1], [0, 0.5, 1]);

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale})`,
        opacity,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// フェード
const FadeTransition: React.FC<{ progress: number; children: React.ReactNode }> = ({
  progress,
  children,
}) => {
  return (
    <AbsoluteFill style={{ opacity: progress }}>
      {children}
    </AbsoluteFill>
  );
};

export const Transition: React.FC<TransitionProps> = ({ type, progress, children }) => {
  switch (type) {
    case "slide":
      return <SlideTransition progress={progress}>{children}</SlideTransition>;
    case "shatter":
      return <ShatterTransition progress={progress}>{children}</ShatterTransition>;
    case "zoom":
      return <ZoomTransition progress={progress}>{children}</ZoomTransition>;
    case "fade":
      return <FadeTransition progress={progress}>{children}</FadeTransition>;
    default:
      return <AbsoluteFill>{children}</AbsoluteFill>;
  }
};

// シーン切り替え検知用フック
export const useSceneTransition = (
  currentScene: number,
  previousScene: number,
  frame: number,
  fps: number,
  transitionDuration: number = 15
): { isTransitioning: boolean; progress: number } => {
  if (currentScene !== previousScene) {
    // シーンが変わった直後
    const transitionProgress = spring({
      frame: frame % transitionDuration,
      fps,
      config: { damping: 15, stiffness: 100 },
    });
    return { isTransitioning: true, progress: transitionProgress };
  }
  return { isTransitioning: false, progress: 1 };
};
