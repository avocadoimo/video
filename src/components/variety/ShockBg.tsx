import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import React, { useMemo } from "react";

/**
 * ShockBg - 集中線サンバースト背景
 * 衝撃発言時に使用する派手な背景
 */
export const ShockBg: React.FC<{
  style?: "impact" | "warning" | "cute" | "gold" | "dark" | "custom";
  color1?: string;
  color2?: string;
  rayCount?: number;
  rotationSpeed?: number;
  pulseSpeed?: number;
  centerGlow?: boolean;
}> = ({
  style = "impact",
  color1,
  color2,
  rayCount = 24,
  rotationSpeed = 0.5,
  pulseSpeed = 0.1,
  centerGlow = true,
}) => {
  const frame = useCurrentFrame();

  // スタイルプリセット
  const presets = {
    impact: { c1: "#FF0000", c2: "#FFD700" },
    warning: { c1: "#FF0000", c2: "#000000" },
    cute: { c1: "#FF69B4", c2: "#FFB6C1" },
    gold: { c1: "#FFD700", c2: "#8B4513" },
    dark: { c1: "#4B0082", c2: "#000000" },
    custom: { c1: color1 || "#FF0000", c2: color2 || "#FFFF00" },
  };

  const { c1, c2 } = presets[style];
  const finalColor1 = color1 || c1;
  const finalColor2 = color2 || c2;

  // 回転アニメーション
  const rotation = frame * rotationSpeed;

  // パルスアニメーション
  const pulse = 1 + Math.sin(frame * pulseSpeed) * 0.05;

  // 集中線を生成
  const rays = useMemo(() => {
    const angleStep = 360 / rayCount;
    let gradientParts = [];

    for (let i = 0; i < rayCount; i++) {
      const startAngle = i * angleStep;
      const midAngle = startAngle + angleStep / 2;
      const endAngle = (i + 1) * angleStep;

      gradientParts.push(
        `${finalColor1} ${startAngle}deg`,
        `${finalColor1} ${midAngle}deg`,
        `${finalColor2} ${midAngle}deg`,
        `${finalColor2} ${endAngle}deg`
      );
    }

    return `conic-gradient(from ${rotation}deg, ${gradientParts.join(", ")})`;
  }, [rayCount, finalColor1, finalColor2, rotation]);

  return (
    <AbsoluteFill>
      {/* メインの集中線 */}
      <div
        style={{
          position: "absolute",
          top: "-50%",
          left: "-50%",
          width: "200%",
          height: "200%",
          background: rays,
          transform: `scale(${pulse})`,
        }}
      />

      {/* 中心のグロー */}
      {centerGlow && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: 400,
            height: 400,
            transform: "translate(-50%, -50%)",
            background: `radial-gradient(circle, ${finalColor2}88 0%, transparent 70%)`,
            filter: "blur(20px)",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * FlashBackground - 点滅背景
 */
export const FlashBackground: React.FC<{
  color1?: string;
  color2?: string;
  speed?: number;
}> = ({ color1 = "#FF0000", color2 = "#FFFF00", speed = 4 }) => {
  const frame = useCurrentFrame();
  const flash = Math.floor(frame / speed) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        background: flash ? color1 : color2,
        transition: "background 0.05s",
      }}
    />
  );
};

/**
 * RadialBurst - 放射状バースト
 */
export const RadialBurst: React.FC<{
  color?: string;
  trigger?: number;
  duration?: number;
}> = ({ color = "#FFFFFF", trigger = 0, duration = 30 }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - trigger;

  if (localFrame < 0 || localFrame > duration) return null;

  const progress = localFrame / duration;
  const scale = interpolate(progress, [0, 1], [0, 3]);
  const opacity = interpolate(progress, [0, 0.3, 1], [1, 0.8, 0]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: 200,
          height: 200,
          transform: `translate(-50%, -50%) scale(${scale})`,
          opacity,
          background: `radial-gradient(circle, ${color} 0%, ${color}88 30%, transparent 70%)`,
          borderRadius: "50%",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * SpeedLines - スピード線（横方向）
 */
export const SpeedLines: React.FC<{
  direction?: "left" | "right";
  color?: string;
  density?: number;
}> = ({ direction = "right", color = "#FFFFFF", density = 20 }) => {
  const frame = useCurrentFrame();

  const lines = useMemo(() => {
    return Array.from({ length: density }, (_, i) => ({
      id: i,
      y: (i / density) * 100,
      width: 50 + Math.random() * 200,
      speed: 5 + Math.random() * 15,
      opacity: 0.3 + Math.random() * 0.7,
    }));
  }, [density]);

  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {lines.map((line) => {
        const x = direction === "right"
          ? (frame * line.speed) % 2000 - 500
          : 2000 - ((frame * line.speed) % 2000) - 500;

        return (
          <div
            key={line.id}
            style={{
              position: "absolute",
              top: `${line.y}%`,
              left: x,
              width: line.width,
              height: 2,
              background: `linear-gradient(${direction === "right" ? "90deg" : "270deg"}, transparent, ${color}, transparent)`,
              opacity: line.opacity,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export default ShockBg;
