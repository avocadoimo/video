import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, spring, Easing } from "remotion";
import React, { useMemo } from "react";

interface ParticleConfig {
  count: number;
  color: string;
  size: [number, number];
  speed: number;
  spread: number;
}

// ベースパーティクルシステム
export const Particles: React.FC<{
  config?: Partial<ParticleConfig>;
  style?: "sparkle" | "snow" | "rise" | "explode";
}> = ({ config = {}, style = "sparkle" }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const defaultConfig: ParticleConfig = {
    count: 50,
    color: "#FFD700",
    size: [2, 8],
    speed: 1,
    spread: 1,
    ...config,
  };

  const particles = useMemo(() => {
    return Array.from({ length: defaultConfig.count }, (_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      size: defaultConfig.size[0] + Math.random() * (defaultConfig.size[1] - defaultConfig.size[0]),
      delay: Math.random() * 60,
      duration: 30 + Math.random() * 60,
      angle: Math.random() * Math.PI * 2,
    }));
  }, [defaultConfig.count, width, height]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {particles.map((p) => {
        const progress = ((frame - p.delay) % p.duration) / p.duration;
        if (progress < 0) return null;

        let x = p.x;
        let y = p.y;
        let opacity = 1;
        let scale = 1;

        switch (style) {
          case "sparkle":
            opacity = Math.sin(progress * Math.PI) * 0.8;
            scale = 0.5 + Math.sin(progress * Math.PI) * 0.5;
            x += Math.sin(frame * 0.1 + p.id) * 5;
            y += Math.cos(frame * 0.1 + p.id) * 5;
            break;
          case "snow":
            y = (p.y + progress * height * defaultConfig.speed) % height;
            x = p.x + Math.sin(progress * Math.PI * 4 + p.id) * 20;
            opacity = 0.6;
            break;
          case "rise":
            y = p.y - progress * height * 0.5;
            opacity = 1 - progress;
            x += Math.sin(progress * Math.PI * 2) * 30;
            break;
          case "explode":
            const dist = progress * 300 * defaultConfig.speed;
            x = width / 2 + Math.cos(p.angle) * dist;
            y = height / 2 + Math.sin(p.angle) * dist;
            opacity = 1 - progress;
            scale = 1 + progress;
            break;
        }

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: p.size * scale,
              height: p.size * scale,
              borderRadius: "50%",
              background: defaultConfig.color,
              opacity,
              boxShadow: `0 0 ${p.size * 2}px ${defaultConfig.color}`,
              transform: `translate(-50%, -50%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ゴールドキラキラ
export const GoldSparkles: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const sparkles = useMemo(() => {
    return Array.from({ length: Math.floor(80 * intensity) }, (_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      size: 2 + Math.random() * 6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.5,
    }));
  }, [intensity, width, height]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {sparkles.map((s) => {
        const twinkle = Math.sin(frame * 0.15 * s.speed + s.phase);
        const opacity = Math.max(0, twinkle) * 0.9;
        const scale = 0.5 + Math.max(0, twinkle) * 0.5;

        return (
          <div
            key={s.id}
            style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              transform: `translate(-50%, -50%) scale(${scale}) rotate(${frame * 2 + s.id * 10}deg)`,
              opacity,
            }}
          >
            {/* 4点星形状 */}
            <svg viewBox="0 0 24 24" fill="none" style={{ width: "100%", height: "100%" }}>
              <path
                d="M12 0L14 10L24 12L14 14L12 24L10 14L0 12L10 10L12 0Z"
                fill="#FFD700"
                style={{
                  filter: "drop-shadow(0 0 4px #FFD700) drop-shadow(0 0 8px #FFA500)",
                }}
              />
            </svg>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 爆発パーティクル
export const ExplosionParticles: React.FC<{
  trigger?: number; // トリガーフレーム
  x?: number;
  y?: number;
  color?: string;
}> = ({ trigger = 0, x = 0.5, y = 0.5, color = "#FF6B00" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const particles = useMemo(() => {
    return Array.from({ length: 40 }, (_, i) => ({
      id: i,
      angle: (i / 40) * Math.PI * 2 + Math.random() * 0.5,
      speed: 200 + Math.random() * 300,
      size: 4 + Math.random() * 12,
      friction: 0.92 + Math.random() * 0.05,
    }));
  }, []);

  const localFrame = frame - trigger;

  // フックの後でearly return
  if (localFrame < 0 || localFrame > 60) return null;

  const progress = localFrame / 60;
  const centerX = width * x;
  const centerY = height * y;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* 中心の閃光 */}
      <div
        style={{
          position: "absolute",
          left: centerX,
          top: centerY,
          width: 200,
          height: 200,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          transform: `translate(-50%, -50%) scale(${1 + progress * 3})`,
          opacity: Math.max(0, 1 - progress * 2),
        }}
      />

      {/* パーティクル */}
      {particles.map((p) => {
        const dist = p.speed * progress * Math.pow(p.friction, localFrame);
        const px = centerX + Math.cos(p.angle) * dist;
        const py = centerY + Math.sin(p.angle) * dist + progress * 100; // 重力
        const opacity = Math.max(0, 1 - progress * 1.5);
        const scale = 1 - progress * 0.5;

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: p.size * scale,
              height: p.size * scale,
              borderRadius: "50%",
              background: color,
              opacity,
              boxShadow: `0 0 ${p.size}px ${color}`,
              transform: "translate(-50%, -50%)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
