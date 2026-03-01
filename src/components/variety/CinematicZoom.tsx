import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Sequence } from "remotion";
import React from "react";

/**
 * CinematicZoom - 映画予告編風ズーム演出
 * メリハリのあるズームイン/アウト
 */
export const CinematicZoom: React.FC<{
  children: React.ReactNode;
  type?: "zoomIn" | "zoomOut" | "kenBurns" | "dolly" | "crash";
  delay?: number;
  duration?: number;
  startScale?: number;
  endScale?: number;
  focusPoint?: { x: number; y: number }; // 0-1
}> = ({
  children,
  type = "zoomIn",
  delay = 0,
  duration = 60,
  startScale,
  endScale,
  focusPoint = { x: 0.5, y: 0.5 },
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);
  const progress = Math.min(1, localFrame / duration);

  // タイプごとのスケール設定
  const getScales = () => {
    switch (type) {
      case "zoomIn":
        return { start: startScale ?? 1, end: endScale ?? 1.5 };
      case "zoomOut":
        return { start: startScale ?? 1.5, end: endScale ?? 1 };
      case "kenBurns":
        return { start: startScale ?? 1.1, end: endScale ?? 1.3 };
      case "dolly":
        return { start: startScale ?? 0.8, end: endScale ?? 1.2 };
      case "crash":
        return { start: startScale ?? 1, end: endScale ?? 3 };
      default:
        return { start: 1, end: 1.5 };
    }
  };

  const scales = getScales();

  // イージング関数
  let scale: number;
  if (type === "crash") {
    // クラッシュズームは最後に急加速
    const crashProgress = interpolate(progress, [0, 0.7, 1], [0, 0.3, 1]);
    scale = interpolate(crashProgress, [0, 1], [scales.start, scales.end]);
  } else if (type === "kenBurns") {
    // Ken Burnsはゆっくり一定速度
    scale = interpolate(progress, [0, 1], [scales.start, scales.end]);
  } else {
    // その他はスプリング
    const springProgress = spring({
      frame: localFrame,
      fps,
      config: { damping: 20, stiffness: 100 },
      durationInFrames: duration,
    });
    scale = interpolate(springProgress, [0, 1], [scales.start, scales.end]);
  }

  // フォーカスポイントに向かってトランスレート
  const translateX = (0.5 - focusPoint.x) * (scale - 1) * 100;
  const translateY = (0.5 - focusPoint.y) * (scale - 1) * 100;

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale}) translate(${translateX}%, ${translateY}%)`,
        transformOrigin: `${focusPoint.x * 100}% ${focusPoint.y * 100}%`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * CinematicLetterbox - シネマティックレターボックス
 */
export const CinematicLetterbox: React.FC<{
  children: React.ReactNode;
  ratio?: number; // 2.35 for cinema, 1.85 for standard
  animate?: boolean;
  delay?: number;
}> = ({ children, ratio = 2.35, animate = true, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  const progress = animate
    ? spring({
        frame: localFrame,
        fps,
        config: { damping: 20, stiffness: 100 },
      })
    : 1;

  // レターボックスの高さを計算
  const letterboxHeight = (height - height / ratio) / 2;
  const currentHeight = letterboxHeight * progress;

  return (
    <AbsoluteFill>
      {children}

      {/* 上部バー */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: currentHeight,
          background: "#000000",
        }}
      />

      {/* 下部バー */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: currentHeight,
          background: "#000000",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * TrailerTitle - 予告編タイトル
 */
export const TrailerTitle: React.FC<{
  text: string;
  subtitle?: string;
  delay?: number;
}> = ({ text, subtitle, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  // タイトルアニメーション
  const titleProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 80 },
  });

  // サブタイトルアニメーション（遅延）
  const subtitleProgress = spring({
    frame: Math.max(0, localFrame - 20),
    fps,
    config: { damping: 15, stiffness: 100 },
  });

  const titleScale = interpolate(titleProgress, [0, 0.5, 1], [0.5, 1.1, 1]);
  const titleOpacity = titleProgress;

  const subtitleOpacity = subtitleProgress;
  const subtitleY = interpolate(subtitleProgress, [0, 1], [30, 0]);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
      }}
    >
      {/* メインタイトル */}
      <h1
        style={{
          fontSize: 120,
          fontWeight: 900,
          color: "#FFFFFF",
          textShadow: "0 0 30px rgba(255,255,255,0.5), 0 0 60px rgba(255,255,255,0.3)",
          letterSpacing: "0.1em",
          transform: `scale(${titleScale})`,
          opacity: titleOpacity,
          margin: 0,
        }}
      >
        {text}
      </h1>

      {/* サブタイトル */}
      {subtitle && (
        <p
          style={{
            fontSize: 36,
            color: "#CCCCCC",
            letterSpacing: "0.3em",
            opacity: subtitleOpacity,
            transform: `translateY(${subtitleY}px)`,
            margin: 0,
          }}
        >
          {subtitle}
        </p>
      )}
    </AbsoluteFill>
  );
};

/**
 * FlashCut - フラッシュカット（高速切り替え）
 */
export const FlashCut: React.FC<{
  scenes: React.ReactNode[];
  frameDuration?: number; // 各シーンのフレーム数
  flashDuration?: number; // 白フラッシュのフレーム数
}> = ({ scenes, frameDuration = 8, flashDuration = 2 }) => {
  const frame = useCurrentFrame();

  const totalSceneDuration = frameDuration + flashDuration;
  const currentSceneIndex = Math.floor(frame / totalSceneDuration) % scenes.length;
  const frameInScene = frame % totalSceneDuration;

  const isFlashing = frameInScene >= frameDuration;

  return (
    <AbsoluteFill>
      {/* 現在のシーン */}
      {scenes[currentSceneIndex]}

      {/* フラッシュ */}
      {isFlashing && (
        <AbsoluteFill
          style={{
            background: "#FFFFFF",
            opacity: interpolate(
              frameInScene - frameDuration,
              [0, flashDuration],
              [1, 0]
            ),
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * DramaticReveal - ドラマチックな登場
 */
export const DramaticReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: "fade" | "blur" | "split" | "particle";
}> = ({ children, delay = 0, style = "blur" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  const getStyle = () => {
    switch (style) {
      case "fade":
        return { opacity: progress };

      case "blur":
        const blur = interpolate(progress, [0, 1], [30, 0]);
        const scale = interpolate(progress, [0, 1], [1.2, 1]);
        return {
          filter: `blur(${blur}px)`,
          transform: `scale(${scale})`,
          opacity: progress,
        };

      case "split":
        const splitX = interpolate(progress, [0, 1], [50, 0]);
        return {
          clipPath: `inset(0 ${splitX}% 0 ${splitX}%)`,
          opacity: 1,
        };

      case "particle":
        const particleOpacity = interpolate(progress, [0, 0.5, 1], [0, 0.5, 1]);
        return { opacity: particleOpacity };

      default:
        return { opacity: progress };
    }
  };

  return (
    <AbsoluteFill style={getStyle()}>
      {children}
    </AbsoluteFill>
  );
};

/**
 * ImpactMoment - インパクトの瞬間
 */
export const ImpactMoment: React.FC<{
  children: React.ReactNode;
  trigger?: number;
}> = ({ children, trigger = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - trigger;

  if (localFrame < 0) return <AbsoluteFill>{children}</AbsoluteFill>;

  // 一瞬止まって、ズームイン
  const freezeFrames = 5;
  const zoomFrames = 20;

  let scale = 1;
  let brightness = 1;

  if (localFrame < freezeFrames) {
    // フリーズ
    scale = 1;
    brightness = 1 + localFrame * 0.1;
  } else if (localFrame < freezeFrames + zoomFrames) {
    // ズームイン
    const zoomProgress = spring({
      frame: localFrame - freezeFrames,
      fps,
      config: { damping: 10, stiffness: 150 },
    });
    scale = interpolate(zoomProgress, [0, 1], [1, 1.3]);
    brightness = interpolate(localFrame - freezeFrames, [0, 5, zoomFrames], [1.5, 1.2, 1]);
  } else {
    // 通常に戻る
    const returnProgress = spring({
      frame: localFrame - freezeFrames - zoomFrames,
      fps,
      config: { damping: 15, stiffness: 100 },
    });
    scale = interpolate(returnProgress, [0, 1], [1.3, 1]);
  }

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale})`,
        filter: `brightness(${brightness})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export default CinematicZoom;
