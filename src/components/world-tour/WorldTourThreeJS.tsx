import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from "remotion";
import React, { useMemo, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Stars, Text } from "@react-three/drei";
import * as THREE from "three";

// 都市データ
const CITIES = {
  LA: { lat: 34.0522, lng: -118.2437, name: "Los Angeles", color: "#00FF88" },
  NY: { lat: 40.7128, lng: -74.006, name: "New York", color: "#FF6B6B" },
  PARIS: { lat: 48.8566, lng: 2.3522, name: "Paris", color: "#FFD700" },
};

// タイムライン
const TIMELINE = {
  LA_INTRO: { start: 0, duration: 90 },
  LA_TO_NY: { start: 90, duration: 120 },
  NY_HOVER: { start: 210, duration: 60 },
  NY_TO_PARIS: { start: 270, duration: 150 },
  PARIS_EIFFEL: { start: 420, duration: 180 },
};

/**
 * WorldTourThreeJS - three.js版ワールドツアー
 * 完全3D地球儀でLA→NY→Parisを巡る
 */
export const WorldTourThreeJS: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Canvas shadows>
        <Suspense fallback={null}>
          <Scene frame={frame} fps={fps} />
        </Suspense>
      </Canvas>

      {/* UIオーバーレイ */}
      <TripProgress frame={frame} />
    </AbsoluteFill>
  );
};

// メインシーン
const Scene: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  // カメラ位置の計算
  const getCameraPosition = (): [number, number, number] => {
    const { LA_INTRO, LA_TO_NY, NY_HOVER, NY_TO_PARIS, PARIS_EIFFEL } = TIMELINE;

    // LA紹介
    if (frame < LA_INTRO.start + LA_INTRO.duration) {
      const progress = frame / LA_INTRO.duration;
      const distance = interpolate(progress, [0, 1], [3, 5]);
      return [distance, 2, distance];
    }

    // LA→NY
    if (frame < LA_TO_NY.start + LA_TO_NY.duration) {
      const localFrame = frame - LA_TO_NY.start;
      const progress = localFrame / LA_TO_NY.duration;
      const x = interpolate(progress, [0, 1], [5, 4]);
      const z = interpolate(progress, [0, 1], [5, 6]);
      return [x, 3, z];
    }

    // NY滞在
    if (frame < NY_HOVER.start + NY_HOVER.duration) {
      return [4, 3, 6];
    }

    // NY→Paris
    if (frame < NY_TO_PARIS.start + NY_TO_PARIS.duration) {
      const localFrame = frame - NY_TO_PARIS.start;
      const progress = localFrame / NY_TO_PARIS.duration;
      const x = interpolate(progress, [0, 1], [4, 2]);
      const y = interpolate(progress, [0, 0.5, 1], [3, 5, 3]);
      const z = interpolate(progress, [0, 1], [6, 4]);
      return [x, y, z];
    }

    // Paris＆エッフェル塔
    const localFrame = frame - PARIS_EIFFEL.start;
    const rotation = localFrame * 0.01;
    return [
      Math.cos(rotation) * 4,
      2 + Math.sin(localFrame * 0.02) * 0.5,
      Math.sin(rotation) * 4,
    ];
  };

  const cameraPos = getCameraPosition();

  return (
    <>
      <PerspectiveCamera makeDefault position={cameraPos} fov={60} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

      {/* 星空 */}
      <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade />

      {/* 地球 */}
      <Earth frame={frame} />

      {/* 飛行経路 */}
      <FlightPaths frame={frame} />

      {/* 都市マーカー */}
      <CityMarkers frame={frame} />

      {/* 飛行機 */}
      <Airplane frame={frame} />

      {/* エッフェル塔（パリセクションで表示） */}
      {frame >= TIMELINE.PARIS_EIFFEL.start && (
        <EiffelTower frame={frame - TIMELINE.PARIS_EIFFEL.start} />
      )}
    </>
  );
};

// 地球
const Earth: React.FC<{ frame: number }> = ({ frame }) => {
  const rotation = frame * 0.002;

  return (
    <mesh rotation={[0, rotation, 0.1]}>
      <sphereGeometry args={[2, 64, 64]} />
      <meshStandardMaterial
        color="#1a4a6a"
        roughness={0.8}
        metalness={0.2}
      />
      {/* 大陸（簡略化） */}
      <mesh position={[0, 0, 0.01]}>
        <sphereGeometry args={[2.01, 64, 64]} />
        <meshStandardMaterial
          color="#2a6a4a"
          roughness={0.9}
          transparent
          opacity={0.7}
        />
      </mesh>
      {/* 大気 */}
      <mesh>
        <sphereGeometry args={[2.1, 32, 32]} />
        <meshStandardMaterial
          color="#88ccff"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>
    </mesh>
  );
};

// 緯度経度を3D座標に変換
const latLngTo3D = (lat: number, lng: number, radius: number = 2.05): [number, number, number] => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return [
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
};

// 飛行経路
const FlightPaths: React.FC<{ frame: number }> = ({ frame }) => {
  const { LA_TO_NY, NY_TO_PARIS } = TIMELINE;

  // LA→NY経路
  const laToNyPoints = useMemo(() => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 50; i++) {
      const t = i / 50;
      const lat = interpolate(t, [0, 1], [CITIES.LA.lat, CITIES.NY.lat]);
      const lng = interpolate(t, [0, 1], [CITIES.LA.lng, CITIES.NY.lng]);
      const altitude = 2.05 + Math.sin(t * Math.PI) * 0.3;
      const pos = latLngTo3D(lat, lng, altitude);
      points.push(new THREE.Vector3(...pos));
    }
    return points;
  }, []);

  // NY→Paris経路
  const nyToParisPoints = useMemo(() => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 50; i++) {
      const t = i / 50;
      const lat = interpolate(t, [0, 1], [CITIES.NY.lat, CITIES.PARIS.lat]);
      const lng = interpolate(t, [0, 1], [CITIES.NY.lng, CITIES.PARIS.lng]);
      const altitude = 2.05 + Math.sin(t * Math.PI) * 0.5;
      const pos = latLngTo3D(lat, lng, altitude);
      points.push(new THREE.Vector3(...pos));
    }
    return points;
  }, []);

  const showPath1 = frame >= LA_TO_NY.start;
  const showPath2 = frame >= NY_TO_PARIS.start;

  return (
    <>
      {showPath1 && (
        <line>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={laToNyPoints.length}
              array={new Float32Array(laToNyPoints.flatMap((p) => [p.x, p.y, p.z]))}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#00FF88" linewidth={2} />
        </line>
      )}
      {showPath2 && (
        <line>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={nyToParisPoints.length}
              array={new Float32Array(nyToParisPoints.flatMap((p) => [p.x, p.y, p.z]))}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#FFD700" linewidth={2} />
        </line>
      )}
    </>
  );
};

// 都市マーカー
const CityMarkers: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <>
      {Object.entries(CITIES).map(([key, city]) => {
        const pos = latLngTo3D(city.lat, city.lng);
        const pulse = 1 + Math.sin(frame * 0.1) * 0.1;

        return (
          <group key={key} position={pos}>
            <mesh scale={[pulse, pulse, pulse]}>
              <sphereGeometry args={[0.05, 16, 16]} />
              <meshStandardMaterial
                color={city.color}
                emissive={city.color}
                emissiveIntensity={0.5}
              />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

// 飛行機
const Airplane: React.FC<{ frame: number }> = ({ frame }) => {
  const { LA_TO_NY, NY_TO_PARIS, PARIS_EIFFEL } = TIMELINE;

  const getPosition = (): [number, number, number] | null => {
    // LA→NY
    if (frame >= LA_TO_NY.start && frame < LA_TO_NY.start + LA_TO_NY.duration) {
      const progress = (frame - LA_TO_NY.start) / LA_TO_NY.duration;
      const lat = interpolate(progress, [0, 1], [CITIES.LA.lat, CITIES.NY.lat]);
      const lng = interpolate(progress, [0, 1], [CITIES.LA.lng, CITIES.NY.lng]);
      const altitude = 2.05 + Math.sin(progress * Math.PI) * 0.3;
      return latLngTo3D(lat, lng, altitude);
    }

    // NY→Paris
    if (frame >= NY_TO_PARIS.start && frame < NY_TO_PARIS.start + NY_TO_PARIS.duration) {
      const progress = (frame - NY_TO_PARIS.start) / NY_TO_PARIS.duration;
      const lat = interpolate(progress, [0, 1], [CITIES.NY.lat, CITIES.PARIS.lat]);
      const lng = interpolate(progress, [0, 1], [CITIES.NY.lng, CITIES.PARIS.lng]);
      const altitude = 2.05 + Math.sin(progress * Math.PI) * 0.5;
      return latLngTo3D(lat, lng, altitude);
    }

    return null;
  };

  const pos = getPosition();
  if (!pos) return null;

  return (
    <mesh position={pos}>
      <coneGeometry args={[0.03, 0.1, 8]} />
      <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.3} />
    </mesh>
  );
};

// エッフェル塔3D
const EiffelTower: React.FC<{ frame: number }> = ({ frame }) => {
  const scale = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });
  const rotation = frame * 0.02;

  const parisPos = latLngTo3D(CITIES.PARIS.lat, CITIES.PARIS.lng, 2.05);

  return (
    <group position={parisPos} scale={[scale * 0.1, scale * 0.1, scale * 0.1]} rotation={[0, rotation, 0]}>
      {/* ベース */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.1, 0.5, 0.6, 4]} />
        <meshStandardMaterial color="#8B7355" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* 中間部 */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.08, 0.15, 0.5, 4]} />
        <meshStandardMaterial color="#A08060" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* 上部 */}
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.03, 0.08, 0.4, 4]} />
        <meshStandardMaterial color="#B89070" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* アンテナ */}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.01, 0.02, 0.3, 8]} />
        <meshStandardMaterial color="#D4C4A8" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* 頂上ライト */}
      <mesh position={[0, 1.65, 0]}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshStandardMaterial
          color="#FFD700"
          emissive="#FFD700"
          emissiveIntensity={2 + Math.sin(frame * 0.3) * 0.5}
        />
      </mesh>
    </group>
  );
};

// 進捗UI
const TripProgress: React.FC<{ frame: number }> = ({ frame }) => {
  const { LA_INTRO, LA_TO_NY, NY_HOVER, NY_TO_PARIS, PARIS_EIFFEL } = TIMELINE;

  const getCurrentPhase = () => {
    if (frame < LA_INTRO.start + LA_INTRO.duration) return { phase: "LA", progress: frame / LA_INTRO.duration };
    if (frame < LA_TO_NY.start + LA_TO_NY.duration)
      return { phase: "LA → NY", progress: (frame - LA_TO_NY.start) / LA_TO_NY.duration };
    if (frame < NY_HOVER.start + NY_HOVER.duration) return { phase: "NY", progress: 1 };
    if (frame < NY_TO_PARIS.start + NY_TO_PARIS.duration)
      return { phase: "NY → Paris", progress: (frame - NY_TO_PARIS.start) / NY_TO_PARIS.duration };
    return { phase: "Paris", progress: 1 };
  };

  const { phase, progress } = getCurrentPhase();

  return (
    <div
      style={{
        position: "absolute",
        top: 30,
        left: "50%",
        transform: "translateX(-50%)",
        background: "rgba(0,0,0,0.8)",
        padding: "15px 40px",
        borderRadius: 10,
        border: "2px solid rgba(255,255,255,0.2)",
      }}
    >
      <div style={{ color: "#FFF", fontSize: 24, fontWeight: "bold", textAlign: "center" }}>
        🌍 World Tour
      </div>
      <div style={{ color: "#FFD700", fontSize: 18, marginTop: 8, textAlign: "center" }}>
        {phase}
      </div>
      <div
        style={{
          width: 200,
          height: 4,
          background: "rgba(255,255,255,0.2)",
          borderRadius: 2,
          marginTop: 8,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            background: "linear-gradient(90deg, #00FF88, #FFD700)",
            borderRadius: 2,
          }}
        />
      </div>
    </div>
  );
};

export default WorldTourThreeJS;
