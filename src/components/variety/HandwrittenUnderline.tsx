import { useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import React from "react";

/**
 * HandwrittenUnderline - 手書き風アンダーライン
 * 文字に手書き風の下線がシュッと引かれる
 */
export const HandwrittenUnderline: React.FC<{
  children: React.ReactNode;
  color?: string;
  thickness?: number;
  delay?: number;
  style?: "straight" | "wavy" | "double" | "marker";
}> = ({
  children,
  color = "#FF0000",
  thickness = 4,
  delay = 0,
  style = "straight",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  // ラインが引かれる進行度
  const lineProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const clipPath = `inset(0 ${100 - lineProgress * 100}% 0 0)`;

  const getUnderlineStyle = () => {
    switch (style) {
      case "wavy":
        return (
          <svg
            width="100%"
            height={thickness * 3}
            style={{
              position: "absolute",
              bottom: -thickness,
              left: 0,
              clipPath,
            }}
            preserveAspectRatio="none"
          >
            <path
              d={`M0,${thickness * 1.5} Q25,0 50,${thickness * 1.5} T100,${thickness * 1.5} T150,${thickness * 1.5} T200,${thickness * 1.5} T250,${thickness * 1.5} T300,${thickness * 1.5}`}
              fill="none"
              stroke={color}
              strokeWidth={thickness}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        );

      case "double":
        return (
          <>
            <div
              style={{
                position: "absolute",
                bottom: -thickness - 2,
                left: 0,
                width: "100%",
                height: thickness,
                background: color,
                clipPath,
                borderRadius: thickness / 2,
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: -thickness * 2 - 6,
                left: 0,
                width: "100%",
                height: thickness,
                background: color,
                clipPath,
                borderRadius: thickness / 2,
              }}
            />
          </>
        );

      case "marker":
        return (
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: -5,
              right: -5,
              height: "60%",
              background: color,
              opacity: 0.4,
              clipPath,
              borderRadius: 4,
              transform: "skewX(-5deg)",
            }}
          />
        );

      default: // straight
        return (
          <div
            style={{
              position: "absolute",
              bottom: -thickness,
              left: 0,
              width: "100%",
              height: thickness,
              background: color,
              clipPath,
              borderRadius: thickness / 2,
              boxShadow: `0 2px 4px ${color}66`,
            }}
          />
        );
    }
  };

  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      {getUnderlineStyle()}
    </span>
  );
};

/**
 * CircleHighlight - 丸で囲む強調
 */
export const CircleHighlight: React.FC<{
  children: React.ReactNode;
  color?: string;
  delay?: number;
  thickness?: number;
}> = ({ children, color = "#FF0000", delay = 0, thickness = 4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  // SVGパスのdashoffsetでアニメーション
  const circumference = 300; // 概算
  const dashOffset = circumference * (1 - progress);

  return (
    <span style={{ position: "relative", display: "inline-block", padding: "5px 15px" }}>
      {children}
      <svg
        style={{
          position: "absolute",
          top: -10,
          left: -10,
          width: "calc(100% + 20px)",
          height: "calc(100% + 20px)",
          pointerEvents: "none",
        }}
        viewBox="0 0 100 50"
        preserveAspectRatio="none"
      >
        <ellipse
          cx="50"
          cy="25"
          rx="48"
          ry="22"
          fill="none"
          stroke={color}
          strokeWidth={thickness}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform="rotate(-3 50 25)"
        />
      </svg>
    </span>
  );
};

/**
 * ArrowPointer - 矢印ポインター
 */
export const ArrowPointer: React.FC<{
  direction?: "left" | "right" | "up" | "down";
  color?: string;
  size?: number;
  delay?: number;
  bounce?: boolean;
}> = ({ direction = "right", color = "#FF0000", size = 60, delay = 0, bounce = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 8, stiffness: 150 },
  });

  const scale = interpolate(progress, [0, 0.6, 1], [0, 1.2, 1]);

  // バウンスアニメーション
  const bounceOffset = bounce ? Math.sin(localFrame * 0.3) * 5 : 0;

  const rotation = {
    left: 180,
    right: 0,
    up: -90,
    down: 90,
  };

  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${scale}) rotate(${rotation[direction]}deg) translateX(${bounceOffset}px)`,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path
          d="M5 12h14M12 5l7 7-7 7"
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`drop-shadow(2px 2px 2px rgba(0,0,0,0.3))`}
        />
      </svg>
    </div>
  );
};

/**
 * Stamp - スタンプ効果
 */
export const Stamp: React.FC<{
  text: string;
  color?: string;
  delay?: number;
  rotation?: number;
}> = ({ text, color = "#FF0000", delay = 0, rotation = -15 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 8, stiffness: 200 },
  });

  const scale = interpolate(progress, [0, 0.3, 1], [2, 0.9, 1]);
  const opacity = interpolate(progress, [0, 0.3, 1], [0, 1, 1]);

  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${scale}) rotate(${rotation}deg)`,
        opacity,
      }}
    >
      <div
        style={{
          border: `4px solid ${color}`,
          borderRadius: 8,
          padding: "8px 20px",
          fontSize: 32,
          fontWeight: 900,
          color: color,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          background: `${color}11`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export default HandwrittenUnderline;
