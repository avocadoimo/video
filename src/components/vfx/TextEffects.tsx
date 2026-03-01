import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, spring } from "remotion";
import React, { useMemo } from "react";

// グリッチテキスト
export const GlitchText: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  intensity?: number;
}> = ({ text, fontSize = 72, color = "#00FF00", intensity = 1 }) => {
  const frame = useCurrentFrame();

  // ランダムなグリッチオフセット
  const glitchSeed = Math.sin(frame * 0.5) * 10000;
  const shouldGlitch = Math.sin(frame * 0.3) > 0.7;

  const offsetX1 = shouldGlitch ? (Math.sin(glitchSeed) * 10 * intensity) : 0;
  const offsetX2 = shouldGlitch ? (Math.cos(glitchSeed) * 8 * intensity) : 0;
  const skew = shouldGlitch ? Math.sin(glitchSeed * 2) * 3 * intensity : 0;

  // スキャンライン効果
  const scanlineOffset = (frame * 3) % 100;

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      {/* スキャンライン */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0,0,0,0.1) 2px,
            rgba(0,0,0,0.1) 4px
          )`,
          pointerEvents: "none",
          zIndex: 3,
        }}
      />

      {/* 赤チャンネル（左にずれ） */}
      <span
        style={{
          position: "absolute",
          fontSize,
          fontWeight: "bold",
          color: "#FF0000",
          transform: `translateX(${offsetX1}px) skewX(${skew}deg)`,
          mixBlendMode: "screen",
          opacity: 0.8,
        }}
      >
        {text}
      </span>

      {/* 青チャンネル（右にずれ） */}
      <span
        style={{
          position: "absolute",
          fontSize,
          fontWeight: "bold",
          color: "#0000FF",
          transform: `translateX(${offsetX2}px) skewX(${-skew}deg)`,
          mixBlendMode: "screen",
          opacity: 0.8,
        }}
      >
        {text}
      </span>

      {/* メインテキスト */}
      <span
        style={{
          position: "relative",
          fontSize,
          fontWeight: "bold",
          color,
          textShadow: `0 0 10px ${color}, 0 0 20px ${color}`,
          zIndex: 2,
        }}
      >
        {text}
      </span>

      {/* ランダムブロックノイズ */}
      {shouldGlitch && (
        <div
          style={{
            position: "absolute",
            top: `${30 + Math.sin(frame) * 20}%`,
            left: 0,
            right: 0,
            height: "10%",
            background: color,
            opacity: 0.3,
            transform: `translateX(${Math.sin(frame * 2) * 20}px)`,
          }}
        />
      )}
    </div>
  );
};

// タイプライターエフェクト
export const TypewriterText: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  speed?: number; // 1文字あたりのフレーム数
  startAt?: number;
  showCursor?: boolean;
}> = ({ text, fontSize = 48, color = "#FFFFFF", speed = 3, startAt = 0, showCursor = true }) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - startAt);

  const visibleChars = Math.floor(localFrame / speed);
  const displayText = text.substring(0, Math.min(visibleChars, text.length));
  const isTyping = visibleChars < text.length;
  const cursorVisible = isTyping || (frame % 30 < 15);

  return (
    <span
      style={{
        fontSize,
        color,
        fontFamily: "monospace",
        whiteSpace: "pre-wrap",
      }}
    >
      {displayText}
      {showCursor && (
        <span
          style={{
            opacity: cursorVisible ? 1 : 0,
            borderRight: `3px solid ${color}`,
            marginLeft: 2,
            animation: "none",
          }}
        >
          &nbsp;
        </span>
      )}
    </span>
  );
};

// ネオンテキスト
export const NeonText: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  flickerSpeed?: number;
}> = ({ text, fontSize = 72, color = "#FF00FF", flickerSpeed = 0.1 }) => {
  const frame = useCurrentFrame();

  // フリッカー効果
  const flicker = Math.sin(frame * flickerSpeed) * 0.1 + 0.9;
  const strongFlicker = Math.random() > 0.95 ? 0.7 : 1;
  const finalOpacity = flicker * strongFlicker;

  // グロー強度のアニメーション
  const glowIntensity = 20 + Math.sin(frame * 0.1) * 5;

  return (
    <span
      style={{
        fontSize,
        fontWeight: "bold",
        color: "transparent",
        WebkitTextStroke: `2px ${color}`,
        textShadow: `
          0 0 ${glowIntensity * 0.5}px ${color},
          0 0 ${glowIntensity}px ${color},
          0 0 ${glowIntensity * 1.5}px ${color},
          0 0 ${glowIntensity * 2}px ${color}
        `,
        opacity: finalOpacity,
        letterSpacing: "0.05em",
      }}
    >
      {text}
    </span>
  );
};

// 3D押し出しテキスト
export const Text3DExtrude: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  depth?: number;
}> = ({ text, fontSize = 72, color = "#3498DB", depth = 10 }) => {
  const frame = useCurrentFrame();
  const rotateX = Math.sin(frame * 0.02) * 5;
  const rotateY = Math.cos(frame * 0.015) * 10;

  // 押し出しレイヤーを生成
  const layers = useMemo(() => {
    return Array.from({ length: depth }, (_, i) => ({
      offset: i,
      color: interpolate(i, [0, depth], [0.3, 0.8]),
    }));
  }, [depth]);

  return (
    <div
      style={{
        perspective: 500,
        display: "inline-block",
      }}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        }}
      >
        {/* 奥行きレイヤー */}
        {layers.reverse().map((layer, i) => (
          <span
            key={i}
            style={{
              position: i === 0 ? "relative" : "absolute",
              top: 0,
              left: 0,
              fontSize,
              fontWeight: "bold",
              color: `rgba(0,0,0,${layer.color})`,
              transform: `translateZ(${-layer.offset * 2}px)`,
            }}
          >
            {text}
          </span>
        ))}

        {/* 前面 */}
        <span
          style={{
            position: "relative",
            fontSize,
            fontWeight: "bold",
            color,
            textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

// 文字ごとにアニメーション
export const AnimatedLetters: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  animation?: "wave" | "bounce" | "rotate" | "scale";
  stagger?: number;
}> = ({ text, fontSize = 48, color = "#FFFFFF", animation = "wave", stagger = 3 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const letters = text.split("");

  return (
    <span style={{ display: "inline-flex" }}>
      {letters.map((letter, i) => {
        const delay = i * stagger;
        const localFrame = Math.max(0, frame - delay);

        let transform = "";
        let opacity = 1;

        switch (animation) {
          case "wave":
            const waveY = Math.sin((localFrame * 0.2) + i * 0.5) * 10;
            transform = `translateY(${waveY}px)`;
            break;
          case "bounce":
            const bounceProgress = spring({
              frame: localFrame,
              fps,
              config: { damping: 8, stiffness: 200 },
            });
            transform = `translateY(${(1 - bounceProgress) * -50}px) scale(${0.5 + bounceProgress * 0.5})`;
            opacity = bounceProgress;
            break;
          case "rotate":
            const rotateAngle = Math.sin(localFrame * 0.1 + i) * 15;
            transform = `rotate(${rotateAngle}deg)`;
            break;
          case "scale":
            const scaleValue = 1 + Math.sin(localFrame * 0.15 + i * 0.3) * 0.2;
            transform = `scale(${scaleValue})`;
            break;
        }

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontSize,
              fontWeight: "bold",
              color,
              transform,
              opacity,
              whiteSpace: "pre",
            }}
          >
            {letter}
          </span>
        );
      })}
    </span>
  );
};
