import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, spring } from "remotion";
import React, { useMemo } from "react";

// インクスプラッシュトランジション
export const InkSplash: React.FC<{
  progress: number;
  color?: string;
  children?: React.ReactNode;
}> = ({ progress, color = "#000000", children }) => {
  const { width, height } = useVideoConfig();

  // インクの滴りを複数生成
  const blobs = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: width * (0.2 + (i / 8) * 0.6),
      delay: i * 0.05,
      size: 200 + Math.random() * 300,
      speed: 0.8 + Math.random() * 0.4,
    }));
  }, [width]);

  return (
    <AbsoluteFill>
      {/* 次のシーン（下に配置） */}
      <AbsoluteFill style={{ opacity: progress > 0.5 ? 1 : 0 }}>
        {children}
      </AbsoluteFill>

      {/* インクブロブ */}
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <defs>
          <filter id="ink-blur">
            <feGaussianBlur stdDeviation="20" />
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -10" />
          </filter>
        </defs>

        <g filter="url(#ink-blur)">
          {blobs.map((blob) => {
            const blobProgress = Math.max(0, Math.min(1, (progress - blob.delay) * blob.speed * 2));
            const y = interpolate(blobProgress, [0, 1], [-blob.size, height + blob.size]);
            const scaleX = 1 + Math.sin(blobProgress * Math.PI) * 0.3;

            return (
              <ellipse
                key={blob.id}
                cx={blob.x}
                cy={y}
                rx={blob.size * scaleX}
                ry={blob.size * 1.5}
                fill={color}
              />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// グリッチトランジション
export const GlitchTransition: React.FC<{
  progress: number;
  currentScene: React.ReactNode;
  nextScene: React.ReactNode;
}> = ({ progress, currentScene, nextScene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const isGlitching = progress > 0.1 && progress < 0.9;
  const showNext = progress > 0.5;

  // グリッチスライス
  const slices = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => ({
      id: i,
      top: (i / 15) * 100,
      height: 100 / 15 + Math.random() * 2,
    }));
  }, []);

  const getSliceOffset = (sliceId: number) => {
    if (!isGlitching) return 0;
    const seed = Math.sin(frame * 0.5 + sliceId * 100);
    return seed * 50 * (1 - Math.abs(progress - 0.5) * 2);
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* ベースシーン */}
      <AbsoluteFill>
        {showNext ? nextScene : currentScene}
      </AbsoluteFill>

      {/* グリッチスライス */}
      {isGlitching && slices.map((slice) => (
        <div
          key={slice.id}
          style={{
            position: "absolute",
            top: `${slice.top}%`,
            left: 0,
            width: "100%",
            height: `${slice.height}%`,
            overflow: "hidden",
            transform: `translateX(${getSliceOffset(slice.id)}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: `-${slice.top}%`,
              left: 0,
              width: "100%",
              height: `${100 / slice.height * 100}%`,
            }}
          >
            {showNext ? currentScene : nextScene}
          </div>
        </div>
      ))}

      {/* RGBシフト */}
      {isGlitching && (
        <>
          <AbsoluteFill
            style={{
              mixBlendMode: "screen",
              opacity: 0.5,
              transform: `translateX(${Math.sin(frame) * 10}px)`,
              filter: "url(#red-only)",
            }}
          >
            {showNext ? nextScene : currentScene}
          </AbsoluteFill>
        </>
      )}

      {/* スキャンライン */}
      {isGlitching && (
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
              rgba(0,0,0,0.3) 2px,
              rgba(0,0,0,0.3) 4px
            )`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* 白フラッシュ */}
      <AbsoluteFill
        style={{
          background: "#FFFFFF",
          opacity: progress > 0.45 && progress < 0.55 ? (1 - Math.abs(progress - 0.5) * 20) : 0,
        }}
      />
    </AbsoluteFill>
  );
};

// サークルワイプ
export const CircleWipe: React.FC<{
  progress: number;
  children: React.ReactNode;
  centerX?: number;
  centerY?: number;
  color?: string;
}> = ({ progress, children, centerX = 0.5, centerY = 0.5, color = "#000000" }) => {
  const { width, height } = useVideoConfig();

  const maxRadius = Math.sqrt(width * width + height * height);
  const radius = progress * maxRadius;

  const cx = width * centerX;
  const cy = height * centerY;

  return (
    <AbsoluteFill>
      {/* 次のシーン */}
      <AbsoluteFill>{children}</AbsoluteFill>

      {/* 円形マスク */}
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <defs>
          <mask id="circle-mask">
            <rect width={width} height={height} fill="white" />
            <circle cx={cx} cy={cy} r={radius} fill="black" />
          </mask>
        </defs>
        <rect
          width={width}
          height={height}
          fill={color}
          mask="url(#circle-mask)"
        />
      </svg>
    </AbsoluteFill>
  );
};

// 対角線ワイプ
export const DiagonalWipe: React.FC<{
  progress: number;
  children: React.ReactNode;
  direction?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  color?: string;
  edgeWidth?: number;
}> = ({ progress, children, direction = "top-left", color, edgeWidth = 100 }) => {
  const { width, height } = useVideoConfig();

  const getClipPath = () => {
    const p = progress * (1 + edgeWidth / Math.max(width, height) * 2);

    switch (direction) {
      case "top-left":
        return `polygon(0 0, ${p * 100}% 0, 0 ${p * 100}%)`;
      case "top-right":
        return `polygon(100% 0, ${(1 - p) * 100}% 0, 100% ${p * 100}%)`;
      case "bottom-left":
        return `polygon(0 100%, ${p * 100}% 100%, 0 ${(1 - p) * 100}%)`;
      case "bottom-right":
        return `polygon(100% 100%, ${(1 - p) * 100}% 100%, 100% ${(1 - p) * 100}%)`;
    }
  };

  const getFullClipPath = () => {
    const p = progress * 2;

    switch (direction) {
      case "top-left":
        return `polygon(0 0, ${Math.min(p, 1) * 100}% 0, ${Math.max(0, p - 1) * 100}% 100%, 0 100%)`;
      case "top-right":
        return `polygon(100% 0, ${Math.max(0, (1 - p)) * 100}% 0, ${Math.min(1, (2 - p)) * 100}% 100%, 100% 100%)`;
      default:
        return `polygon(0 0, ${p * 100}% 0, ${p * 100}% 100%, 0 100%)`;
    }
  };

  return (
    <AbsoluteFill>
      {/* 次のシーン */}
      <AbsoluteFill
        style={{
          clipPath: getFullClipPath(),
        }}
      >
        {children}
      </AbsoluteFill>

      {/* エッジグラデーション */}
      {color && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: `linear-gradient(135deg, ${color} 0%, transparent 10%)`,
            opacity: progress < 0.9 ? 1 : 0,
            clipPath: getFullClipPath(),
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ブラインドトランジション
export const BlindsTransition: React.FC<{
  progress: number;
  children: React.ReactNode;
  blindCount?: number;
  direction?: "horizontal" | "vertical";
}> = ({ progress, children, blindCount = 10, direction = "vertical" }) => {
  const blinds = useMemo(() => {
    return Array.from({ length: blindCount }, (_, i) => ({
      id: i,
      delay: i * 0.05,
    }));
  }, [blindCount]);

  return (
    <AbsoluteFill>
      {/* 次のシーン */}
      <AbsoluteFill>{children}</AbsoluteFill>

      {/* ブラインド */}
      {blinds.map((blind) => {
        const blindProgress = Math.max(0, Math.min(1, (progress - blind.delay) * 2));
        const size = (1 - blindProgress) * 100;

        return (
          <div
            key={blind.id}
            style={{
              position: "absolute",
              ...(direction === "vertical"
                ? {
                    top: `${(blind.id / blindCount) * 100}%`,
                    left: 0,
                    width: "100%",
                    height: `${100 / blindCount}%`,
                  }
                : {
                    left: `${(blind.id / blindCount) * 100}%`,
                    top: 0,
                    height: "100%",
                    width: `${100 / blindCount}%`,
                  }),
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "#000000",
                transform: direction === "vertical"
                  ? `scaleY(${size / 100})`
                  : `scaleX(${size / 100})`,
                transformOrigin: direction === "vertical" ? "top" : "left",
              }}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
