import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import React, { useMemo } from "react";

/**
 * Globe3D - 3D地球と飛行機
 * 世界地図上を飛行機が移動する演出
 */
export const Globe3D: React.FC<{
  from?: { lat: number; lng: number; name: string };
  to?: { lat: number; lng: number; name: string };
  flightProgress?: number; // 0-1 で外部制御可能
  showLabels?: boolean;
  globeColor?: string;
  landColor?: string;
  pathColor?: string;
}> = ({
  from = { lat: 35.6762, lng: 139.6503, name: "東京" },
  to = { lat: 40.7128, lng: -74.006, name: "ニューヨーク" },
  flightProgress,
  showLabels = true,
  globeColor = "#1a1a4e",
  landColor = "#2d5a27",
  pathColor = "#FF6600",
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // 地球の回転
  const rotation = frame * 0.3;

  // 飛行機の進行度（外部制御 or 自動）
  const autoProgress = interpolate(frame, [0, 150], [0, 1], {
    extrapolateRight: "clamp",
  });
  const progress = flightProgress ?? autoProgress;

  // 座標変換（緯度経度 → 2D位置）
  const latLngTo2D = (lat: number, lng: number) => {
    const adjustedLng = lng + rotation;
    const x = ((adjustedLng + 180) % 360) / 360;
    const y = (90 - lat) / 180;
    return { x: x * width, y: y * height };
  };

  const fromPos = latLngTo2D(from.lat, from.lng);
  const toPos = latLngTo2D(to.lat, to.lng);

  // 飛行機の現在位置（弧を描く）
  const planeX = interpolate(progress, [0, 1], [fromPos.x, toPos.x]);
  const planeY = interpolate(progress, [0, 1], [fromPos.y, toPos.y]) - Math.sin(progress * Math.PI) * 100;

  // 飛行機の角度
  const planeAngle = Math.atan2(
    toPos.y - fromPos.y - Math.cos(progress * Math.PI) * 100 * Math.PI,
    toPos.x - fromPos.x
  ) * (180 / Math.PI);

  return (
    <AbsoluteFill>
      {/* 宇宙背景 */}
      <AbsoluteFill style={{ background: "#0a0a1a" }}>
        {/* 星 */}
        {Array.from({ length: 100 }, (_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${(i * 17) % 100}%`,
              top: `${(i * 23) % 100}%`,
              width: 2,
              height: 2,
              borderRadius: "50%",
              background: "#FFFFFF",
              opacity: 0.3 + Math.sin(frame * 0.1 + i) * 0.3,
            }}
          />
        ))}
      </AbsoluteFill>

      {/* 地球 */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: 500,
          height: 500,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle at 30% 30%, ${landColor}, ${globeColor})`,
          boxShadow: `
            inset -30px -30px 60px rgba(0,0,0,0.5),
            0 0 60px rgba(100,149,237,0.3),
            0 0 120px rgba(100,149,237,0.2)
          `,
          overflow: "hidden",
        }}
      >
        {/* 大陸の簡易表現 */}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          style={{
            transform: `rotateY(${rotation}deg)`,
            opacity: 0.6,
          }}
        >
          {/* 大陸の簡略化されたシェイプ */}
          <ellipse cx="30" cy="35" rx="15" ry="20" fill={landColor} opacity="0.8" />
          <ellipse cx="70" cy="40" rx="20" ry="25" fill={landColor} opacity="0.8" />
          <ellipse cx="50" cy="70" rx="12" ry="10" fill={landColor} opacity="0.8" />
          <ellipse cx="80" cy="65" rx="8" ry="12" fill={landColor} opacity="0.8" />
        </svg>

        {/* 緯線・経線 */}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            opacity: 0.2,
          }}
        >
          {[20, 40, 60, 80].map((y) => (
            <ellipse
              key={`lat-${y}`}
              cx="50"
              cy={y}
              rx={Math.sin((y / 100) * Math.PI) * 48}
              ry="3"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="0.5"
            />
          ))}
        </svg>
      </div>

      {/* フライトパス（弧） */}
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={pathColor} stopOpacity="0.3" />
            <stop offset={`${progress * 100}%`} stopColor={pathColor} stopOpacity="1" />
            <stop offset="100%" stopColor={pathColor} stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* パスライン */}
        <path
          d={`M ${fromPos.x} ${fromPos.y} Q ${(fromPos.x + toPos.x) / 2} ${Math.min(fromPos.y, toPos.y) - 100} ${toPos.x} ${toPos.y}`}
          fill="none"
          stroke="url(#pathGradient)"
          strokeWidth="3"
          strokeDasharray="10,5"
        />

        {/* 出発地点 */}
        <circle cx={fromPos.x} cy={fromPos.y} r="8" fill="#00FF00" />
        <circle cx={fromPos.x} cy={fromPos.y} r="12" fill="none" stroke="#00FF00" strokeWidth="2" opacity="0.5" />

        {/* 到着地点 */}
        <circle cx={toPos.x} cy={toPos.y} r="8" fill="#FF0000" />
        <circle cx={toPos.x} cy={toPos.y} r="12" fill="none" stroke="#FF0000" strokeWidth="2" opacity="0.5" />
      </svg>

      {/* 飛行機 */}
      <div
        style={{
          position: "absolute",
          left: planeX,
          top: planeY,
          transform: `translate(-50%, -50%) rotate(${planeAngle}deg)`,
          fontSize: 40,
          filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.5))",
        }}
      >
        ✈️
      </div>

      {/* ラベル */}
      {showLabels && (
        <>
          <div
            style={{
              position: "absolute",
              left: fromPos.x,
              top: fromPos.y + 25,
              transform: "translateX(-50%)",
              background: "rgba(0,0,0,0.8)",
              color: "#00FF00",
              padding: "4px 12px",
              borderRadius: 4,
              fontSize: 16,
              fontWeight: "bold",
            }}
          >
            {from.name}
          </div>
          <div
            style={{
              position: "absolute",
              left: toPos.x,
              top: toPos.y + 25,
              transform: "translateX(-50%)",
              background: "rgba(0,0,0,0.8)",
              color: "#FF0000",
              padding: "4px 12px",
              borderRadius: 4,
              fontSize: 16,
              fontWeight: "bold",
            }}
          >
            {to.name}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/**
 * WorldMap - 世界地図（フラット）
 */
export const WorldMap: React.FC<{
  markers?: Array<{ lat: number; lng: number; label: string; color?: string }>;
  highlightCountry?: string;
}> = ({ markers = [], highlightCountry }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: "#1a1a4e" }}>
      {/* グリッド */}
      <svg width={width} height={height} style={{ opacity: 0.2 }}>
        {Array.from({ length: 19 }, (_, i) => (
          <line
            key={`h-${i}`}
            x1="0"
            y1={(i / 18) * height}
            x2={width}
            y2={(i / 18) * height}
            stroke="#4169E1"
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: 37 }, (_, i) => (
          <line
            key={`v-${i}`}
            x1={(i / 36) * width}
            y1="0"
            x2={(i / 36) * width}
            y2={height}
            stroke="#4169E1"
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* マーカー */}
      {markers.map((marker, i) => {
        const x = ((marker.lng + 180) / 360) * width;
        const y = ((90 - marker.lat) / 180) * height;
        const pulse = 1 + Math.sin(frame * 0.1 + i) * 0.2;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: "translate(-50%, -50%)",
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: marker.color || "#FF0000",
                transform: `scale(${pulse})`,
                boxShadow: `0 0 20px ${marker.color || "#FF0000"}`,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 25,
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(0,0,0,0.8)",
                color: "#FFFFFF",
                padding: "2px 8px",
                borderRadius: 4,
                fontSize: 12,
                whiteSpace: "nowrap",
              }}
            >
              {marker.label}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export default Globe3D;
