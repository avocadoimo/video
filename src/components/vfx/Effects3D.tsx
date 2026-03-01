import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, spring } from "remotion";
import React from "react";

// 3Dカードフリップ
export const Card3DFlip: React.FC<{
  front: React.ReactNode;
  back: React.ReactNode;
  flipAt?: number; // フリップ開始フレーム
  duration?: number;
}> = ({ front, back, flipAt = 0, duration = 30 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - flipAt);
  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 80 },
    durationInFrames: duration,
  });

  const rotateY = interpolate(progress, [0, 1], [0, 180]);
  const showBack = rotateY > 90;

  return (
    <div
      style={{
        perspective: 1200,
        width: "100%",
        height: "100%",
        position: "relative",
      }}
    >
      {/* 前面 */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          backfaceVisibility: "hidden",
          transform: `rotateY(${rotateY}deg)`,
          opacity: showBack ? 0 : 1,
        }}
      >
        {front}
      </div>

      {/* 背面 */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          backfaceVisibility: "hidden",
          transform: `rotateY(${rotateY - 180}deg)`,
          opacity: showBack ? 1 : 0,
        }}
      >
        {back}
      </div>
    </div>
  );
};

// 3Dキューブトランジション
export const Cube3DTransition: React.FC<{
  children: React.ReactNode;
  nextScene: React.ReactNode;
  progress: number; // 0-1
  direction?: "left" | "right" | "up" | "down";
}> = ({ children, nextScene, progress, direction = "left" }) => {
  const getTransforms = () => {
    const angle = progress * 90;
    switch (direction) {
      case "left":
        return {
          current: `translateZ(-360px) rotateY(${-angle}deg) translateZ(360px)`,
          next: `translateZ(-360px) rotateY(${90 - angle}deg) translateZ(360px)`,
        };
      case "right":
        return {
          current: `translateZ(-360px) rotateY(${angle}deg) translateZ(360px)`,
          next: `translateZ(-360px) rotateY(${-90 + angle}deg) translateZ(360px)`,
        };
      case "up":
        return {
          current: `translateZ(-360px) rotateX(${angle}deg) translateZ(360px)`,
          next: `translateZ(-360px) rotateX(${-90 + angle}deg) translateZ(360px)`,
        };
      case "down":
        return {
          current: `translateZ(-360px) rotateX(${-angle}deg) translateZ(360px)`,
          next: `translateZ(-360px) rotateX(${90 - angle}deg) translateZ(360px)`,
        };
    }
  };

  const transforms = getTransforms();

  return (
    <div style={{ perspective: 1200, width: "100%", height: "100%", overflow: "hidden" }}>
      <div style={{ transformStyle: "preserve-3d", width: "100%", height: "100%", position: "relative" }}>
        {/* 現在のシーン */}
        <AbsoluteFill
          style={{
            transform: transforms.current,
            backfaceVisibility: "hidden",
          }}
        >
          {children}
        </AbsoluteFill>

        {/* 次のシーン */}
        <AbsoluteFill
          style={{
            transform: transforms.next,
            backfaceVisibility: "hidden",
          }}
        >
          {nextScene}
        </AbsoluteFill>
      </div>
    </div>
  );
};

// パララックス多層レイヤー
export const ParallaxLayers: React.FC<{
  layers: Array<{
    content: React.ReactNode;
    depth: number; // 0-1 (0=最前面, 1=最奥)
    offsetX?: number;
    offsetY?: number;
  }>;
  mouseX?: number; // -1 to 1
  mouseY?: number; // -1 to 1
}> = ({ layers, mouseX = 0, mouseY = 0 }) => {
  const frame = useCurrentFrame();

  // フレームベースの自動アニメーション
  const autoX = Math.sin(frame * 0.02) * 0.3;
  const autoY = Math.cos(frame * 0.015) * 0.2;

  const effectiveX = mouseX || autoX;
  const effectiveY = mouseY || autoY;

  return (
    <AbsoluteFill>
      {layers
        .sort((a, b) => b.depth - a.depth)
        .map((layer, i) => {
          const parallaxStrength = 50 * (1 - layer.depth);
          const translateX = effectiveX * parallaxStrength + (layer.offsetX || 0);
          const translateY = effectiveY * parallaxStrength + (layer.offsetY || 0);
          const scale = 1 + layer.depth * 0.1;
          const blur = layer.depth * 3;

          return (
            <AbsoluteFill
              key={i}
              style={{
                transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
                filter: blur > 0 ? `blur(${blur}px)` : undefined,
                zIndex: Math.floor((1 - layer.depth) * 100),
              }}
            >
              {layer.content}
            </AbsoluteFill>
          );
        })}
    </AbsoluteFill>
  );
};

// 3D回転カード群
export const Cards3DCarousel: React.FC<{
  cards: React.ReactNode[];
  rotationSpeed?: number;
  radius?: number;
}> = ({ cards, rotationSpeed = 0.5, radius = 300 }) => {
  const frame = useCurrentFrame();
  const angleStep = (Math.PI * 2) / cards.length;
  const rotation = frame * rotationSpeed * 0.01;

  return (
    <div
      style={{
        perspective: 1000,
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          position: "relative",
          width: 200,
          height: 280,
        }}
      >
        {cards.map((card, i) => {
          const angle = angleStep * i + rotation;
          const x = Math.sin(angle) * radius;
          const z = Math.cos(angle) * radius - radius;
          const rotateY = angle * (180 / Math.PI);
          const opacity = interpolate(Math.cos(angle), [-1, 0, 1], [0.3, 0.7, 1]);
          const scale = interpolate(Math.cos(angle), [-1, 1], [0.7, 1]);

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                transform: `translateX(${x}px) translateZ(${z}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                backfaceVisibility: "hidden",
              }}
            >
              {card}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 3D傾斜カード（ホバー風）
export const Card3DTilt: React.FC<{
  children: React.ReactNode;
  intensity?: number;
}> = ({ children, intensity = 1 }) => {
  const frame = useCurrentFrame();

  const rotateX = Math.sin(frame * 0.05) * 10 * intensity;
  const rotateY = Math.cos(frame * 0.03) * 15 * intensity;

  return (
    <div
      style={{
        perspective: 1000,
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transformStyle: "preserve-3d",
          transition: "transform 0.1s",
        }}
      >
        {children}
        {/* 光沢エフェクト */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `linear-gradient(${135 + rotateY * 2}deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};
