import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import React, { useMemo } from "react";

// ネオングロー
export const NeonGlow: React.FC<{
  children: React.ReactNode;
  color?: string;
  intensity?: number;
  pulseSpeed?: number;
}> = ({ children, color = "#00FFFF", intensity = 1, pulseSpeed = 0.1 }) => {
  const frame = useCurrentFrame();

  const pulse = 0.7 + Math.sin(frame * pulseSpeed) * 0.3;
  const glowSize = 20 * intensity * pulse;

  return (
    <div
      style={{
        position: "relative",
        filter: `
          drop-shadow(0 0 ${glowSize * 0.5}px ${color})
          drop-shadow(0 0 ${glowSize}px ${color})
          drop-shadow(0 0 ${glowSize * 1.5}px ${color})
        `,
      }}
    >
      {children}
    </div>
  );
};

// 波紋エフェクト
export const RippleEffect: React.FC<{
  x?: number;
  y?: number;
  trigger?: number;
  color?: string;
  maxRipples?: number;
}> = ({ x = 0.5, y = 0.5, trigger = 0, color = "#FFFFFF", maxRipples = 3 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const ripples = useMemo(() => {
    return Array.from({ length: maxRipples }, (_, i) => ({
      id: i,
      delay: i * 15,
    }));
  }, [maxRipples]);

  const localFrame = frame - trigger;

  // フックの後でearly return
  if (localFrame < 0) return null;

  const centerX = width * x;
  const centerY = height * y;
  const maxRadius = Math.max(width, height);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        {ripples.map((ripple) => {
          const rippleFrame = localFrame - ripple.delay;
          if (rippleFrame < 0 || rippleFrame > 60) return null;

          const progress = rippleFrame / 60;
          const radius = progress * maxRadius * 0.8;
          const opacity = 1 - progress;
          const strokeWidth = 3 * (1 - progress * 0.5);

          return (
            <circle
              key={ripple.id}
              cx={centerX}
              cy={centerY}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              opacity={opacity}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// オーロラ背景
export const AuroraBackground: React.FC<{
  colors?: string[];
  speed?: number;
}> = ({ colors = ["#00FF88", "#00FFFF", "#FF00FF", "#0088FF"], speed = 1 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const gradientStops = colors.map((color, i) => {
    const offset = ((i / colors.length) * 100 + frame * speed * 0.5) % 100;
    return { color, offset };
  });

  // 複数のオーロラレイヤー
  const layers = [
    { blur: 100, opacity: 0.3, yOffset: 0 },
    { blur: 60, opacity: 0.4, yOffset: Math.sin(frame * 0.02) * 50 },
    { blur: 30, opacity: 0.5, yOffset: Math.sin(frame * 0.03 + 1) * 30 },
  ];

  return (
    <AbsoluteFill style={{ background: "#0a0a2e" }}>
      {layers.map((layer, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: `${20 + layer.yOffset}%`,
            left: "-20%",
            width: "140%",
            height: "60%",
            background: `linear-gradient(${90 + Math.sin(frame * 0.01 + i) * 30}deg, ${colors.join(", ")})`,
            filter: `blur(${layer.blur}px)`,
            opacity: layer.opacity,
            transform: `translateY(${Math.sin(frame * 0.02 * speed + i) * 20}px) scaleY(${0.8 + Math.sin(frame * 0.015 + i) * 0.2})`,
          }}
        />
      ))}

      {/* 星 */}
      <svg width={width} height={height} style={{ position: "absolute", opacity: 0.6 }}>
        {Array.from({ length: 50 }, (_, i) => {
          const x = (i * 37) % width;
          const y = (i * 23) % height;
          const size = 1 + (i % 3);
          const twinkle = 0.3 + Math.sin(frame * 0.1 + i) * 0.7;

          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={size}
              fill="#FFFFFF"
              opacity={twinkle}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// 煙・霧エフェクト
export const SmokeEffect: React.FC<{
  density?: number;
  color?: string;
  speed?: number;
  direction?: "up" | "down" | "left" | "right";
}> = ({ density = 1, color = "#FFFFFF", speed = 1, direction = "up" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const clouds = useMemo(() => {
    return Array.from({ length: Math.floor(15 * density) }, (_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      size: 100 + Math.random() * 200,
      speed: 0.5 + Math.random() * 1,
      opacity: 0.1 + Math.random() * 0.3,
    }));
  }, [density, width, height]);

  const getPosition = (cloud: typeof clouds[0]) => {
    const time = frame * cloud.speed * speed * 0.5;

    switch (direction) {
      case "up":
        return {
          x: cloud.x + Math.sin(time * 0.02 + cloud.id) * 30,
          y: (cloud.y - time) % (height + cloud.size * 2) - cloud.size,
        };
      case "down":
        return {
          x: cloud.x + Math.sin(time * 0.02 + cloud.id) * 30,
          y: (cloud.y + time) % (height + cloud.size * 2) - cloud.size,
        };
      case "left":
        return {
          x: (cloud.x - time) % (width + cloud.size * 2) - cloud.size,
          y: cloud.y + Math.sin(time * 0.02 + cloud.id) * 30,
        };
      case "right":
        return {
          x: (cloud.x + time) % (width + cloud.size * 2) - cloud.size,
          y: cloud.y + Math.sin(time * 0.02 + cloud.id) * 30,
        };
    }
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        <defs>
          <filter id="smoke-blur">
            <feGaussianBlur stdDeviation="30" />
          </filter>
        </defs>
        <g filter="url(#smoke-blur)">
          {clouds.map((cloud) => {
            const pos = getPosition(cloud);
            return (
              <circle
                key={cloud.id}
                cx={pos.x}
                cy={pos.y}
                r={cloud.size}
                fill={color}
                opacity={cloud.opacity}
              />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// グリッド背景
export const GridBackground: React.FC<{
  color?: string;
  size?: number;
  perspective?: boolean;
}> = ({ color = "#00FFFF", size = 50, perspective = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const offset = (frame * 0.5) % size;

  return (
    <AbsoluteFill
      style={{
        background: "#0a0a20",
        perspective: perspective ? 800 : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          transform: perspective ? "rotateX(60deg) translateY(-50%)" : undefined,
          transformOrigin: "center center",
        }}
      >
        <svg
          width={width * 2}
          height={height * 3}
          style={{
            position: "absolute",
            top: -height,
            left: -width / 2,
          }}
        >
          {/* 縦線 */}
          {Array.from({ length: Math.ceil(width * 2 / size) + 1 }, (_, i) => (
            <line
              key={`v${i}`}
              x1={i * size + offset}
              y1={0}
              x2={i * size + offset}
              y2={height * 3}
              stroke={color}
              strokeWidth={1}
              opacity={0.3}
            />
          ))}
          {/* 横線 */}
          {Array.from({ length: Math.ceil(height * 3 / size) + 1 }, (_, i) => (
            <line
              key={`h${i}`}
              x1={0}
              y1={i * size + offset}
              x2={width * 2}
              y2={i * size + offset}
              stroke={color}
              strokeWidth={1}
              opacity={0.3}
            />
          ))}
        </svg>
      </div>

      {/* グロー */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "50%",
          background: `linear-gradient(to top, ${color}22, transparent)`,
        }}
      />
    </AbsoluteFill>
  );
};

// 動的背景グラデーション
export const AnimatedGradient: React.FC<{
  colors?: string[];
  speed?: number;
  type?: "linear" | "radial" | "conic";
}> = ({ colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4"], speed = 1, type = "linear" }) => {
  const frame = useCurrentFrame();

  const angle = (frame * speed) % 360;

  let gradient = "";
  switch (type) {
    case "linear":
      gradient = `linear-gradient(${angle}deg, ${colors.join(", ")})`;
      break;
    case "radial":
      const scale = 100 + Math.sin(frame * 0.05) * 50;
      gradient = `radial-gradient(circle at ${50 + Math.sin(frame * 0.02) * 20}% ${50 + Math.cos(frame * 0.02) * 20}%, ${colors.join(", ")})`;
      break;
    case "conic":
      gradient = `conic-gradient(from ${angle}deg, ${colors.join(", ")})`;
      break;
  }

  return (
    <AbsoluteFill
      style={{
        background: gradient,
      }}
    />
  );
};
