import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Sequence,
  Easing,
} from "remotion";
import React, { useMemo } from "react";

// 都市の座標データ
const CITIES = {
  LA: { lat: 34.0522, lng: -118.2437, name: "Los Angeles" },
  NY: { lat: 40.7128, lng: -74.006, name: "New York" },
  PARIS: { lat: 48.8566, lng: 2.3522, name: "Paris" },
};

// セクション設定
const SECTION_FRAMES = {
  LA_ZOOM: 90, // LAにズームイン状態からズームアウト
  LA_TO_NY: 120, // LAからNYへ移動
  NY_STAY: 60, // NY滞在
  NY_TO_PARIS: 150, // NYからパリへ大西洋越え
  PARIS_EIFFEL: 180, // パリ＆エッフェル塔3D
};

/**
 * WorldTour - 世界地図を巡るアニメーション
 * LA → NY → Paris with 3D Eiffel Tower
 */
export const WorldTour: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // 各セクションの開始フレーム
  const sections = useMemo(() => {
    let current = 0;
    return {
      laZoom: { start: current, end: (current += SECTION_FRAMES.LA_ZOOM) },
      laToNy: { start: current, end: (current += SECTION_FRAMES.LA_TO_NY) },
      nyStay: { start: current, end: (current += SECTION_FRAMES.NY_STAY) },
      nyToParis: { start: current, end: (current += SECTION_FRAMES.NY_TO_PARIS) },
      parisEiffel: { start: current, end: (current += SECTION_FRAMES.PARIS_EIFFEL) },
    };
  }, []);

  // カメラの位置とズームを計算
  const getCameraState = () => {
    // セクション1: LAにフォーカス、ズームアウト
    if (frame < sections.laZoom.end) {
      const progress = frame / sections.laZoom.end;
      const zoom = interpolate(progress, [0, 1], [4, 1.5], {
        easing: Easing.out(Easing.cubic),
      });
      return {
        centerLat: CITIES.LA.lat,
        centerLng: CITIES.LA.lng,
        zoom,
        flightProgress: 0,
        currentLeg: 0,
      };
    }

    // セクション2: LAからNYへ
    if (frame < sections.laToNy.end) {
      const localFrame = frame - sections.laToNy.start;
      const duration = sections.laToNy.end - sections.laToNy.start;
      const progress = localFrame / duration;

      const centerLat = interpolate(progress, [0, 1], [CITIES.LA.lat, CITIES.NY.lat]);
      const centerLng = interpolate(progress, [0, 1], [CITIES.LA.lng, CITIES.NY.lng]);

      return {
        centerLat,
        centerLng,
        zoom: 1.5,
        flightProgress: progress,
        currentLeg: 1,
      };
    }

    // セクション3: NY滞在
    if (frame < sections.nyStay.end) {
      return {
        centerLat: CITIES.NY.lat,
        centerLng: CITIES.NY.lng,
        zoom: 1.5,
        flightProgress: 1,
        currentLeg: 1,
      };
    }

    // セクション4: NYからパリへ
    if (frame < sections.nyToParis.end) {
      const localFrame = frame - sections.nyToParis.start;
      const duration = sections.nyToParis.end - sections.nyToParis.start;
      const progress = localFrame / duration;

      const centerLat = interpolate(progress, [0, 1], [CITIES.NY.lat, CITIES.PARIS.lat]);
      const centerLng = interpolate(progress, [0, 1], [CITIES.NY.lng, CITIES.PARIS.lng]);

      return {
        centerLat,
        centerLng,
        zoom: interpolate(progress, [0, 0.5, 1], [1.5, 1, 1.8]),
        flightProgress: progress,
        currentLeg: 2,
      };
    }

    // セクション5: パリ＆エッフェル塔
    return {
      centerLat: CITIES.PARIS.lat,
      centerLng: CITIES.PARIS.lng,
      zoom: 2.5,
      flightProgress: 1,
      currentLeg: 3,
    };
  };

  const camera = getCameraState();

  // 地図の座標変換
  const latLngToScreen = (lat: number, lng: number) => {
    const x = ((lng - camera.centerLng) * camera.zoom * 10 + 50) * (width / 100);
    const y = ((camera.centerLat - lat) * camera.zoom * 10 + 50) * (height / 100);
    return { x, y };
  };

  // 各都市のスクリーン座標
  const laPos = latLngToScreen(CITIES.LA.lat, CITIES.LA.lng);
  const nyPos = latLngToScreen(CITIES.NY.lat, CITIES.NY.lng);
  const parisPos = latLngToScreen(CITIES.PARIS.lat, CITIES.PARIS.lng);

  // 飛行機の位置計算
  const getPlanePosition = () => {
    if (camera.currentLeg === 1) {
      // LA → NY
      const x = interpolate(camera.flightProgress, [0, 1], [laPos.x, nyPos.x]);
      const baseY = interpolate(camera.flightProgress, [0, 1], [laPos.y, nyPos.y]);
      const arcHeight = Math.sin(camera.flightProgress * Math.PI) * 80;
      return { x, y: baseY - arcHeight, visible: true };
    }
    if (camera.currentLeg === 2) {
      // NY → Paris
      const x = interpolate(camera.flightProgress, [0, 1], [nyPos.x, parisPos.x]);
      const baseY = interpolate(camera.flightProgress, [0, 1], [nyPos.y, parisPos.y]);
      const arcHeight = Math.sin(camera.flightProgress * Math.PI) * 120;
      return { x, y: baseY - arcHeight, visible: true };
    }
    return { x: 0, y: 0, visible: false };
  };

  const plane = getPlanePosition();

  // 飛行機の角度
  const getPlaneAngle = () => {
    if (camera.currentLeg === 1) {
      const dx = nyPos.x - laPos.x;
      const dy = nyPos.y - laPos.y - Math.cos(camera.flightProgress * Math.PI) * 80 * Math.PI;
      return Math.atan2(dy, dx) * (180 / Math.PI);
    }
    if (camera.currentLeg === 2) {
      const dx = parisPos.x - nyPos.x;
      const dy = parisPos.y - nyPos.y - Math.cos(camera.flightProgress * Math.PI) * 120 * Math.PI;
      return Math.atan2(dy, dx) * (180 / Math.PI);
    }
    return 0;
  };

  const showEiffel = frame >= sections.parisEiffel.start;
  const eiffelFrame = frame - sections.parisEiffel.start;

  return (
    <AbsoluteFill style={{ background: "#0a1628" }}>
      {/* 星空背景 */}
      <StarField frame={frame} />

      {/* 地図グリッド */}
      <MapGrid camera={camera} width={width} height={height} />

      {/* 大陸シルエット */}
      <Continents camera={camera} width={width} height={height} />

      {/* 飛行経路 */}
      <FlightPath
        laPos={laPos}
        nyPos={nyPos}
        parisPos={parisPos}
        currentLeg={camera.currentLeg}
        flightProgress={camera.flightProgress}
      />

      {/* 都市マーカー */}
      <CityMarker pos={laPos} name="Los Angeles" color="#00FF88" pulse={frame < sections.laZoom.end} />
      <CityMarker pos={nyPos} name="New York" color="#FF6B6B" pulse={frame >= sections.laToNy.end && frame < sections.nyToParis.start} />
      <CityMarker pos={parisPos} name="Paris" color="#FFD700" pulse={frame >= sections.parisEiffel.start} />

      {/* 飛行機 */}
      {plane.visible && (
        <div
          style={{
            position: "absolute",
            left: plane.x,
            top: plane.y,
            transform: `translate(-50%, -50%) rotate(${getPlaneAngle()}deg)`,
            fontSize: 48,
            filter: "drop-shadow(0 4px 12px rgba(255,255,255,0.5))",
            zIndex: 100,
          }}
        >
          ✈️
        </div>
      )}

      {/* エッフェル塔3D */}
      {showEiffel && <EiffelTower3D frame={eiffelFrame} fps={fps} />}
    </AbsoluteFill>
  );
};

// 星空背景
const StarField: React.FC<{ frame: number }> = ({ frame }) => {
  const stars = useMemo(
    () =>
      Array.from({ length: 150 }, (_, i) => ({
        x: (i * 17 + 7) % 100,
        y: (i * 23 + 11) % 100,
        size: 1 + (i % 3),
        twinkleOffset: i * 0.5,
      })),
    []
  );

  return (
    <AbsoluteFill>
      {stars.map((star, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            borderRadius: "50%",
            background: "#FFFFFF",
            opacity: 0.3 + Math.sin(frame * 0.05 + star.twinkleOffset) * 0.3,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// 地図グリッド
const MapGrid: React.FC<{
  camera: { centerLat: number; centerLng: number; zoom: number };
  width: number;
  height: number;
}> = ({ camera, width, height }) => {
  const gridLines = useMemo(() => {
    const lines: { x1: number; y1: number; x2: number; y2: number; type: "lat" | "lng" }[] = [];

    // 緯線
    for (let lat = -60; lat <= 80; lat += 20) {
      const y = ((camera.centerLat - lat) * camera.zoom * 10 + 50) * (height / 100);
      lines.push({ x1: 0, y1: y, x2: width, y2: y, type: "lat" });
    }

    // 経線
    for (let lng = -180; lng <= 180; lng += 30) {
      const x = ((lng - camera.centerLng) * camera.zoom * 10 + 50) * (width / 100);
      lines.push({ x1: x, y1: 0, x2: x, y2: height, type: "lng" });
    }

    return lines;
  }, [camera, width, height]);

  return (
    <svg width={width} height={height} style={{ position: "absolute", opacity: 0.15 }}>
      {gridLines.map((line, i) => (
        <line
          key={i}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="#4488FF"
          strokeWidth={1}
        />
      ))}
    </svg>
  );
};

// 大陸シルエット（簡略化）
const Continents: React.FC<{
  camera: { centerLat: number; centerLng: number; zoom: number };
  width: number;
  height: number;
}> = ({ camera, width, height }) => {
  const toScreen = (lat: number, lng: number) => {
    const x = ((lng - camera.centerLng) * camera.zoom * 10 + 50) * (width / 100);
    const y = ((camera.centerLat - lat) * camera.zoom * 10 + 50) * (height / 100);
    return { x, y };
  };

  // 北米の簡略形状
  const northAmerica = useMemo(() => {
    const points = [
      { lat: 70, lng: -170 },
      { lat: 70, lng: -60 },
      { lat: 50, lng: -55 },
      { lat: 45, lng: -65 },
      { lat: 25, lng: -80 },
      { lat: 20, lng: -105 },
      { lat: 30, lng: -120 },
      { lat: 50, lng: -130 },
      { lat: 60, lng: -145 },
      { lat: 70, lng: -170 },
    ];
    return points.map((p) => toScreen(p.lat, p.lng));
  }, [camera, width, height]);

  // ヨーロッパの簡略形状
  const europe = useMemo(() => {
    const points = [
      { lat: 70, lng: -10 },
      { lat: 70, lng: 40 },
      { lat: 55, lng: 60 },
      { lat: 40, lng: 40 },
      { lat: 35, lng: -10 },
      { lat: 45, lng: -10 },
      { lat: 55, lng: 10 },
      { lat: 60, lng: -5 },
      { lat: 70, lng: -10 },
    ];
    return points.map((p) => toScreen(p.lat, p.lng));
  }, [camera, width, height]);

  return (
    <svg width={width} height={height} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="landGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1a4a3a" />
          <stop offset="100%" stopColor="#0d2d24" />
        </linearGradient>
      </defs>
      <polygon
        points={northAmerica.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="url(#landGradient)"
        stroke="#2a6a5a"
        strokeWidth={2}
        opacity={0.8}
      />
      <polygon
        points={europe.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="url(#landGradient)"
        stroke="#2a6a5a"
        strokeWidth={2}
        opacity={0.8}
      />
    </svg>
  );
};

// 飛行経路
const FlightPath: React.FC<{
  laPos: { x: number; y: number };
  nyPos: { x: number; y: number };
  parisPos: { x: number; y: number };
  currentLeg: number;
  flightProgress: number;
}> = ({ laPos, nyPos, parisPos, currentLeg, flightProgress }) => {
  // LA→NY経路
  const laToNyPath = `M ${laPos.x} ${laPos.y} Q ${(laPos.x + nyPos.x) / 2} ${Math.min(laPos.y, nyPos.y) - 80} ${nyPos.x} ${nyPos.y}`;

  // NY→Paris経路
  const nyToParisPath = `M ${nyPos.x} ${nyPos.y} Q ${(nyPos.x + parisPos.x) / 2} ${Math.min(nyPos.y, parisPos.y) - 120} ${parisPos.x} ${parisPos.y}`;

  return (
    <svg
      width="100%"
      height="100%"
      style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
    >
      <defs>
        <linearGradient id="pathGradient1">
          <stop offset="0%" stopColor="#00FF88" />
          <stop offset="100%" stopColor="#FF6B6B" />
        </linearGradient>
        <linearGradient id="pathGradient2">
          <stop offset="0%" stopColor="#FF6B6B" />
          <stop offset="100%" stopColor="#FFD700" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* LA→NY */}
      {currentLeg >= 1 && (
        <>
          <path
            d={laToNyPath}
            fill="none"
            stroke="url(#pathGradient1)"
            strokeWidth={4}
            strokeDasharray={currentLeg === 1 ? "10,5" : "none"}
            strokeDashoffset={currentLeg === 1 ? (1 - flightProgress) * 100 : 0}
            opacity={currentLeg === 1 ? 1 : 0.5}
            filter="url(#glow)"
          />
        </>
      )}

      {/* NY→Paris */}
      {currentLeg >= 2 && (
        <path
          d={nyToParisPath}
          fill="none"
          stroke="url(#pathGradient2)"
          strokeWidth={4}
          strokeDasharray={currentLeg === 2 ? "10,5" : "none"}
          strokeDashoffset={currentLeg === 2 ? (1 - flightProgress) * 150 : 0}
          opacity={currentLeg === 2 ? 1 : 0.5}
          filter="url(#glow)"
        />
      )}
    </svg>
  );
};

// 都市マーカー
const CityMarker: React.FC<{
  pos: { x: number; y: number };
  name: string;
  color: string;
  pulse: boolean;
}> = ({ pos, name, color, pulse }) => {
  const frame = useCurrentFrame();
  const pulseScale = pulse ? 1 + Math.sin(frame * 0.15) * 0.2 : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        transform: "translate(-50%, -50%)",
        zIndex: 50,
      }}
    >
      {/* パルスリング */}
      {pulse && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 60,
            height: 60,
            borderRadius: "50%",
            border: `2px solid ${color}`,
            transform: `translate(-50%, -50%) scale(${pulseScale})`,
            opacity: 0.5,
          }}
        />
      )}

      {/* マーカー本体 */}
      <div
        style={{
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: color,
          boxShadow: `0 0 20px ${color}`,
        }}
      />

      {/* ラベル */}
      <div
        style={{
          position: "absolute",
          top: 24,
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(0,0,0,0.8)",
          color: color,
          padding: "4px 12px",
          borderRadius: 4,
          fontSize: 14,
          fontWeight: "bold",
          whiteSpace: "nowrap",
          border: `1px solid ${color}`,
        }}
      >
        {name}
      </div>
    </div>
  );
};

// 3Dエッフェル塔（CSS 3D）
const EiffelTower3D: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const rotateY = interpolate(frame, [0, 180], [0, 360], {
    extrapolateRight: "extend",
  });

  const scale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 80 },
  });

  const floatY = Math.sin(frame * 0.05) * 10;

  return (
    <div
      style={{
        position: "absolute",
        right: 100,
        bottom: 100,
        perspective: 1000,
        perspectiveOrigin: "50% 50%",
        zIndex: 200,
      }}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `scale(${scale}) rotateY(${rotateY}deg) translateY(${floatY}px)`,
        }}
      >
        {/* エッフェル塔の3D構造 */}
        <div style={{ position: "relative", width: 120, height: 300 }}>
          {/* 基部 */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              width: 0,
              height: 0,
              borderLeft: "60px solid transparent",
              borderRight: "60px solid transparent",
              borderBottom: "120px solid #8B7355",
              filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.5))",
            }}
          />

          {/* 中間部 */}
          <div
            style={{
              position: "absolute",
              bottom: 100,
              left: 20,
              width: 0,
              height: 0,
              borderLeft: "40px solid transparent",
              borderRight: "40px solid transparent",
              borderBottom: "100px solid #A08060",
            }}
          />

          {/* 上部 */}
          <div
            style={{
              position: "absolute",
              bottom: 180,
              left: 35,
              width: 0,
              height: 0,
              borderLeft: "25px solid transparent",
              borderRight: "25px solid transparent",
              borderBottom: "80px solid #B89070",
            }}
          />

          {/* アンテナ */}
          <div
            style={{
              position: "absolute",
              bottom: 250,
              left: 57,
              width: 6,
              height: 50,
              background: "linear-gradient(to top, #C0A080, #FFD700)",
              borderRadius: 3,
            }}
          />

          {/* ライト */}
          <div
            style={{
              position: "absolute",
              bottom: 298,
              left: 55,
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#FFD700",
              boxShadow: `0 0 30px #FFD700, 0 0 60px #FFD700`,
              animation: "blink 0.5s infinite alternate",
            }}
          />

          {/* デッキ1 */}
          <div
            style={{
              position: "absolute",
              bottom: 95,
              left: 10,
              width: 100,
              height: 8,
              background: "#6B5344",
              borderRadius: 2,
            }}
          />

          {/* デッキ2 */}
          <div
            style={{
              position: "absolute",
              bottom: 175,
              left: 25,
              width: 70,
              height: 6,
              background: "#7B6354",
              borderRadius: 2,
            }}
          />

          {/* アーチ装飾 */}
          <div
            style={{
              position: "absolute",
              bottom: 60,
              left: 35,
              width: 50,
              height: 40,
              borderRadius: "50% 50% 0 0",
              border: "4px solid #8B7355",
              borderBottom: "none",
              background: "transparent",
            }}
          />
        </div>
      </div>

      {/* ラベル */}
      <div
        style={{
          position: "absolute",
          bottom: -40,
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(0,0,0,0.9)",
          color: "#FFD700",
          padding: "8px 20px",
          borderRadius: 8,
          fontSize: 18,
          fontWeight: "bold",
          border: "2px solid #FFD700",
          boxShadow: "0 0 20px rgba(255,215,0,0.5)",
        }}
      >
        🗼 Tour Eiffel
      </div>
    </div>
  );
};

export default WorldTour;
