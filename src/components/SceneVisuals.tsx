import React, { useEffect, useState } from "react";
import { staticFile, interpolate, spring, useVideoConfig } from "remotion";
import { COLORS } from "../config";
import { VisualContent, AnimationType } from "../data/script";
import { BarLineChart } from "./charts";
import { KeywordPop, EmphasisTelop, EmotionType } from "./TVTelop";

interface SceneVisualsProps {
  scene: number;
  lineId: number | null;
  frame: number;
  fps: number;
  visual?: VisualContent;
  emotion?: EmotionType;
  expandedMode?: boolean; // discussionやnews_vtrで画像を大きく表示
}

// 立ち絵と字幕を避けるための安全表示エリア
const VISUAL_SAFE_AREA = {
  top: 80,
  bottom: 152,
  left: 165,
  right: 165,
  maxWidth: 1125,
  maxHeight: 650,
};

// アニメーションスタイルを計算
const useAnimationStyle = (
  frame: number,
  fps: number,
  animation: AnimationType = "fadeIn"
): React.CSSProperties => {
  const progress = interpolate(frame, [0, fps * 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  const springProgress = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 100 },
  });

  switch (animation) {
    case "none":
      return { opacity: 1 };

    case "fadeIn":
      return { opacity: progress };

    case "slideUp":
      return {
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [50, 0])}px)`,
      };

    case "slideLeft":
      return {
        opacity: progress,
        transform: `translateX(${interpolate(progress, [0, 1], [100, 0])}px)`,
      };

    case "zoomIn":
      return {
        opacity: progress,
        transform: `scale(${interpolate(progress, [0, 1], [0.8, 1])})`,
      };

    case "bounce":
      return {
        opacity: Math.min(1, frame / (fps * 0.1)),
        transform: `scale(${springProgress})`,
      };

    default:
      return { opacity: progress };
  }
};

export const SceneVisuals: React.FC<SceneVisualsProps> = ({
  scene,
  lineId,
  frame,
  fps,
  visual,
  emotion,
  expandedMode = false,
}) => {
  const [imageError, setImageError] = React.useState(false);
  const animationStyle = useAnimationStyle(frame, fps, visual?.animation);

  useEffect(() => {
    setImageError(false);
  }, [visual?.type, visual?.src]);

  // 拡張モード（discussion/news_vtr）: 立ち絵スペースを小さくして画像を大きく
  const safeArea = expandedMode
    ? { top: 60, bottom: 120, left: 40, right: 40, maxWidth: 1800, maxHeight: 840 }
    : VISUAL_SAFE_AREA;

  // コンテンツコンテナ（立ち絵・字幕に被らない範囲）
  const contentContainer: React.CSSProperties = {
    position: "absolute",
    top: safeArea.top,
    left: safeArea.left,
    right: safeArea.right,
    bottom: safeArea.bottom,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    ...animationStyle,
  };

  // ビジュアルがない場合はデフォルト表示
  if (!visual || visual.type === "none") {
    return null;
  }

  // 画像表示
  if (visual.type === "image" && visual.src && !imageError) {
    const citationText = visual.sourceCitation?.trim() || null;

    return (
      <div style={contentContainer}>
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            maxWidth: safeArea.maxWidth,
            maxHeight: safeArea.maxHeight,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src={staticFile(visual.src.startsWith("content/") || visual.src.startsWith("images/") ? visual.src : `content/${visual.src}`)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
            onError={() => {
              console.warn(`Image not found: ${visual.src}. Falling back to text.`);
              setImageError(true);
            }}
          />
          {/* 著作権表示 */}
          {citationText && (
            <div style={{
              position: "absolute",
              bottom: 10,
              right: 10,
              color: "#ffffff",
              fontSize: 18,
              fontFamily: "sans-serif",
              textShadow: "1px 1px 3px rgba(0,0,0,0.9), -1px -1px 3px rgba(0,0,0,0.9)",
              letterSpacing: "0.03em",
              opacity: 0.85,
            }}>
              {citationText}
            </div>
          )}
        </div>
      </div>
    );
  }

  // テキスト表示（または画像エラー時のフォールバック）
  if ((visual?.type === "text" && visual?.text) || imageError) {
    const fallbackText = imageError ? (visual?.text || "NO IMAGE") : (visual?.text || "");

    // 派手な演出（bounce または pop）の場合は KeywordPop を使用
    if (visual.animation === "bounce" || visual.animation === "pop") {
      return (
        <KeywordPop
          keyword={fallbackText}
          emotion={emotion}
          delay={0}
        />
      );
    }

    // それ以外は EmphasisTelop を使用
    return (
      <EmphasisTelop
        text={fallbackText}
        fontSize={visual.fontSize || 64}
        emotion={emotion}
        animation={visual.animation === "none" ? "pop" : (visual.animation as any)}
      />
    );
  }

  // チャート表示
  if (visual.type === "chart" && visual.chartType && visual.chartData) {
    const chartData = visual.chartData;

    // barLine チャート
    if (visual.chartType === "barLine" && chartData.bars && chartData.line) {
      return (
        <div style={contentContainer}>
          <BarLineChart
            data={{
              title: chartData.title,
              labels: chartData.labels,
              bars: chartData.bars,
              line: chartData.line,
            }}
          />
        </div>
      );
    }

    // 他のチャートタイプは将来追加可能
  }

  return null;
};
