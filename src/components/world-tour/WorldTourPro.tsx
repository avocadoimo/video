import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";
import React, { useRef, useMemo, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree, useLoader } from "@react-three/fiber";
import { TextureLoader } from "three";
import * as THREE from "three";

// =====================================
// 定数
// =====================================

interface City {
  name: string;
  lat: number;
  lng: number;
  color: string;
}

const CITIES: Record<string, City> = {
  LA: { name: "Los Angeles", lat: 34.0522, lng: -118.2437, color: "#00FF88" },
  NY: { name: "New York", lat: 40.7128, lng: -74.006, color: "#FF6B6B" },
  PARIS: { name: "Paris", lat: 48.8566, lng: 2.3522, color: "#FFD700" },
};

const TIMELINE = {
  ZOOM_OUT_LA: { start: 0, end: 120 },
  FLY_LA_TO_NY: { start: 120, end: 270 },
  HOVER_NY: { start: 270, end: 330 },
  FLY_NY_TO_PARIS: { start: 330, end: 510 },
  PARIS_EIFFEL: { start: 510, end: 720 },
};

// =====================================
// ユーティリティ
// =====================================

const latLngToVector3 = (lat: number, lng: number, radius = 2): THREE.Vector3 => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
};

const getGreatCirclePoint = (
  start: THREE.Vector3,
  end: THREE.Vector3,
  t: number,
  altitude = 0
): THREE.Vector3 => {
  const angle = start.angleTo(end);
  if (angle < 0.001) return start.clone();

  const sinAngle = Math.sin(angle);
  const a = Math.sin((1 - t) * angle) / sinAngle;
  const b = Math.sin(t * angle) / sinAngle;

  const point = new THREE.Vector3()
    .addScaledVector(start, a)
    .addScaledVector(end, b);

  const heightFactor = 1 + altitude * Math.sin(t * Math.PI);
  return point.multiplyScalar(heightFactor);
};

// =====================================
// メインコンポーネント
// =====================================

export const WorldTourPro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const getPhase = (): string => {
    if (frame < TIMELINE.ZOOM_OUT_LA.end) return "ZOOM_LA";
    if (frame < TIMELINE.FLY_LA_TO_NY.end) return "FLY_LA_NY";
    if (frame < TIMELINE.HOVER_NY.end) return "HOVER_NY";
    if (frame < TIMELINE.FLY_NY_TO_PARIS.end) return "FLY_NY_PARIS";
    return "PARIS_EIFFEL";
  };

  const phase = getPhase();

  return (
    <AbsoluteFill style={{ backgroundColor: "#000511" }}>
      <Canvas
        gl={{ antialias: true, alpha: false }}
        camera={{ position: [4, 2, 5], fov: 50 }}
        style={{ width: "100%", height: "100%" }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color("#000511"));
        }}
      >
        <Suspense fallback={<FallbackEarth />}>
          <WorldScene frame={frame} fps={fps} phase={phase} />
        </Suspense>
      </Canvas>
      <TripOverlay frame={frame} phase={phase} />
    </AbsoluteFill>
  );
};

// ローディング中のフォールバック
const FallbackEarth: React.FC = () => {
  return (
    <>
      <ambientLight intensity={0.5} />
      <mesh>
        <sphereGeometry args={[2, 32, 32]} />
        <meshBasicMaterial color="#1a3a5c" />
      </mesh>
    </>
  );
};

// =====================================
// 3Dシーン
// =====================================

const WorldScene: React.FC<{ frame: number; fps: number; phase: string }> = ({
  frame,
  fps,
  phase,
}) => {
  const { camera } = useThree();

  const cityPositions = useMemo(
    () => ({
      LA: latLngToVector3(CITIES.LA.lat, CITIES.LA.lng),
      NY: latLngToVector3(CITIES.NY.lat, CITIES.NY.lng),
      PARIS: latLngToVector3(CITIES.PARIS.lat, CITIES.PARIS.lng),
    }),
    []
  );

  // カメラ制御 - 地球を画面中央に配置
  useFrame(() => {
    let target: THREE.Vector3;
    let lookAt: THREE.Vector3 = new THREE.Vector3(0, 0, 0); // 常に地球の中心を見る

    if (phase === "ZOOM_LA") {
      // LAにズームイン状態からズームアウト
      const progress = Math.min(1, frame / TIMELINE.ZOOM_OUT_LA.end);
      const distance = interpolate(progress, [0, 1], [4, 6]);
      // カメラはLAの方向から地球を見る
      const laDir = cityPositions.LA.clone().normalize();
      target = laDir.multiplyScalar(distance);
      target.y += 1; // 少し上から見下ろす
    } else if (phase === "FLY_LA_NY") {
      const localFrame = frame - TIMELINE.FLY_LA_TO_NY.start;
      const duration = TIMELINE.FLY_LA_TO_NY.end - TIMELINE.FLY_LA_TO_NY.start;
      const progress = Math.min(1, localFrame / duration);

      // 飛行機の位置を追従
      const planePos = getGreatCirclePoint(
        cityPositions.LA,
        cityPositions.NY,
        progress,
        0.25
      );
      // カメラは飛行機の少し後ろ上から
      target = planePos.clone().normalize().multiplyScalar(5.5);
      target.y += 1.5;
    } else if (phase === "HOVER_NY") {
      const nyDir = cityPositions.NY.clone().normalize();
      target = nyDir.clone().multiplyScalar(5);
      target.y += 1;
    } else if (phase === "FLY_NY_PARIS") {
      const localFrame = frame - TIMELINE.FLY_NY_TO_PARIS.start;
      const duration = TIMELINE.FLY_NY_TO_PARIS.end - TIMELINE.FLY_NY_TO_PARIS.start;
      const progress = Math.min(1, localFrame / duration);

      // 大西洋横断 - より高い視点から
      const planePos = getGreatCirclePoint(
        cityPositions.NY,
        cityPositions.PARIS,
        progress,
        0.35
      );
      target = planePos.clone().normalize().multiplyScalar(6);
      target.y += 2;
    } else {
      // パリ周回
      const localFrame = frame - TIMELINE.PARIS_EIFFEL.start;
      const rotation = localFrame * 0.012;
      const parisDir = cityPositions.PARIS.clone().normalize();
      const orbitRadius = 4.5;
      target = new THREE.Vector3(
        parisDir.x * orbitRadius + Math.sin(rotation) * 2,
        parisDir.y * orbitRadius + 1.5,
        parisDir.z * orbitRadius + Math.cos(rotation) * 2
      );
    }

    camera.position.lerp(target, 0.06);
    camera.lookAt(lookAt);
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 3, 5]} intensity={1} />
      <pointLight position={[-5, -3, -5]} intensity={0.3} color="#4488ff" />

      <StarField />
      <Earth frame={frame} />

      {/* 飛行経路 - より大きな弧 */}
      {frame >= TIMELINE.FLY_LA_TO_NY.start && (
        <FlightPath
          frame={frame}
          from={cityPositions.LA}
          to={cityPositions.NY}
          startFrame={TIMELINE.FLY_LA_TO_NY.start}
          endFrame={TIMELINE.FLY_LA_TO_NY.end}
          color="#00FF88"
          altitude={0.25}
        />
      )}
      {frame >= TIMELINE.FLY_NY_TO_PARIS.start && (
        <FlightPath
          frame={frame}
          from={cityPositions.NY}
          to={cityPositions.PARIS}
          startFrame={TIMELINE.FLY_NY_TO_PARIS.start}
          endFrame={TIMELINE.FLY_NY_TO_PARIS.end}
          color="#FFD700"
          altitude={0.35}
        />
      )}

      {/* 都市マーカー */}
      <CityMarker position={cityPositions.LA} city={CITIES.LA} frame={frame} />
      <CityMarker position={cityPositions.NY} city={CITIES.NY} frame={frame} />
      <CityMarker position={cityPositions.PARIS} city={CITIES.PARIS} frame={frame} />

      {/* 飛行機 */}
      <Airplane frame={frame} cityPositions={cityPositions} />

      {/* エッフェル塔 */}
      {frame >= TIMELINE.PARIS_EIFFEL.start && (
        <EiffelTower
          position={cityPositions.PARIS}
          frame={frame - TIMELINE.PARIS_EIFFEL.start}
        />
      )}
    </>
  );
};

// =====================================
// 星空（シンプル版）
// =====================================

const StarField: React.FC = () => {
  const positions = useMemo(() => {
    const pos = new Float32Array(2000 * 3);
    for (let i = 0; i < 2000; i++) {
      const r = 40 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={2000}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.2} color="#ffffff" transparent opacity={0.7} />
    </points>
  );
};

// =====================================
// 地球（テクスチャ付き）
// =====================================

const Earth: React.FC<{ frame: number }> = ({ frame }) => {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);

  // テクスチャを読み込み
  const earthTexture = useLoader(TextureLoader, staticFile("textures/earth_daymap.jpg"));
  const bumpTexture = useLoader(TextureLoader, staticFile("textures/earth_topology.png"));

  useFrame(() => {
    if (earthRef.current) {
      earthRef.current.rotation.y = frame * 0.0005;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = frame * 0.0007;
    }
  });

  return (
    <group>
      {/* 地球本体 */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          map={earthTexture}
          bumpMap={bumpTexture}
          bumpScale={0.05}
          roughness={0.7}
          metalness={0.1}
        />
      </mesh>

      {/* 雲レイヤー */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[2.02, 48, 48]} />
        <meshStandardMaterial
          color="#ffffff"
          transparent
          opacity={0.2}
          depthWrite={false}
        />
      </mesh>

      {/* 大気グロー（外側） */}
      <mesh>
        <sphereGeometry args={[2.15, 32, 32]} />
        <meshBasicMaterial
          color="#88aaff"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
        />
      </mesh>

      {/* 大気グロー（内側のリム） */}
      <mesh>
        <sphereGeometry args={[2.08, 32, 32]} />
        <meshBasicMaterial
          color="#aaccff"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
};

// =====================================
// 飛行経路
// =====================================

const FlightPath: React.FC<{
  frame: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
  startFrame: number;
  endFrame: number;
  color: string;
  altitude?: number;
}> = ({ frame, from, to, startFrame, endFrame, color, altitude = 0.15 }) => {
  const lineRef = useRef<THREE.Line>(null);

  const progress = Math.min(1, Math.max(0, (frame - startFrame) / (endFrame - startFrame)));

  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const numPoints = Math.floor(100 * progress);

    for (let i = 0; i <= numPoints; i++) {
      const t = i / 100;
      points.push(getGreatCirclePoint(from, to, t, altitude));
    }

    if (points.length < 2) {
      points.push(from.clone().multiplyScalar(1.01));
      points.push(from.clone().multiplyScalar(1.01));
    }

    return new THREE.BufferGeometry().setFromPoints(points);
  }, [from, to, progress, altitude]);

  return (
    <line ref={lineRef} geometry={geometry}>
      <lineBasicMaterial color={color} linewidth={3} />
    </line>
  );
};

// =====================================
// 都市マーカー
// =====================================

const CityMarker: React.FC<{
  position: THREE.Vector3;
  city: City;
  frame: number;
}> = ({ position, city, frame }) => {
  const markerPos = useMemo(
    () => position.clone().multiplyScalar(1.02),
    [position]
  );
  const pulse = 1 + Math.sin(frame * 0.1) * 0.15;

  return (
    <group position={markerPos}>
      <mesh scale={[pulse, pulse, pulse]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color={city.color} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[pulse * 1.2, pulse * 1.2, 1]}>
        <ringGeometry args={[0.05, 0.07, 32]} />
        <meshBasicMaterial
          color={city.color}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

// =====================================
// 飛行機
// =====================================

const Airplane: React.FC<{
  frame: number;
  cityPositions: Record<string, THREE.Vector3>;
}> = ({ frame, cityPositions }) => {
  const planeRef = useRef<THREE.Group>(null);

  const planeState = useMemo(() => {
    if (
      frame >= TIMELINE.FLY_LA_TO_NY.start &&
      frame < TIMELINE.FLY_LA_TO_NY.end
    ) {
      const localFrame = frame - TIMELINE.FLY_LA_TO_NY.start;
      const duration = TIMELINE.FLY_LA_TO_NY.end - TIMELINE.FLY_LA_TO_NY.start;
      const progress = Math.min(1, localFrame / duration);

      // 大きな弧を描く (altitude = 0.25)
      const pos = getGreatCirclePoint(
        cityPositions.LA,
        cityPositions.NY,
        progress,
        0.25
      );
      const nextPos = getGreatCirclePoint(
        cityPositions.LA,
        cityPositions.NY,
        Math.min(1, progress + 0.02),
        0.25
      );

      return { position: pos, target: nextPos, visible: true };
    }

    if (
      frame >= TIMELINE.FLY_NY_TO_PARIS.start &&
      frame < TIMELINE.FLY_NY_TO_PARIS.end
    ) {
      const localFrame = frame - TIMELINE.FLY_NY_TO_PARIS.start;
      const duration = TIMELINE.FLY_NY_TO_PARIS.end - TIMELINE.FLY_NY_TO_PARIS.start;
      const progress = Math.min(1, localFrame / duration);

      // さらに大きな弧 (altitude = 0.35)
      const pos = getGreatCirclePoint(
        cityPositions.NY,
        cityPositions.PARIS,
        progress,
        0.35
      );
      const nextPos = getGreatCirclePoint(
        cityPositions.NY,
        cityPositions.PARIS,
        Math.min(1, progress + 0.02),
        0.35
      );

      return { position: pos, target: nextPos, visible: true };
    }

    return { position: new THREE.Vector3(), target: new THREE.Vector3(), visible: false };
  }, [frame, cityPositions]);

  useFrame(() => {
    if (planeRef.current && planeState.visible) {
      planeRef.current.position.copy(planeState.position);
      planeRef.current.lookAt(planeState.target);
    }
  });

  if (!planeState.visible) return null;

  return (
    <group ref={planeRef}>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <coneGeometry args={[0.02, 0.08, 8]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[0, 0, 0.02]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.06, 0.005, 0.02]} />
        <meshBasicMaterial color="#CCCCCC" />
      </mesh>
    </group>
  );
};

// =====================================
// エッフェル塔
// =====================================

const EiffelTower: React.FC<{
  position: THREE.Vector3;
  frame: number;
}> = ({ position, frame }) => {
  const towerRef = useRef<THREE.Group>(null);

  const scale = Math.min(1, frame / 60);
  const towerPos = useMemo(
    () => position.clone().multiplyScalar(1.02),
    [position]
  );

  useFrame(() => {
    if (towerRef.current) {
      const normal = position.clone().normalize().multiplyScalar(10);
      towerRef.current.lookAt(normal);
    }
  });

  return (
    <group ref={towerRef} position={towerPos} scale={[scale * 0.12, scale * 0.12, scale * 0.12]}>
      {/* 脚 */}
      {[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.5, z]} rotation={[0, 0, x * 0.15]}>
          <boxGeometry args={[0.08, 1, 0.08]} />
          <meshStandardMaterial color="#8B7355" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}

      {/* 展望台1 */}
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[0.9, 0.08, 0.9]} />
        <meshStandardMaterial color="#6B5344" />
      </mesh>

      {/* 中間部 */}
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.15, 0.35, 1, 4]} />
        <meshStandardMaterial color="#A08060" />
      </mesh>

      {/* 展望台2 */}
      <mesh position={[0, 1.9, 0]}>
        <boxGeometry args={[0.4, 0.06, 0.4]} />
        <meshStandardMaterial color="#7B6354" />
      </mesh>

      {/* 上部 */}
      <mesh position={[0, 2.4, 0]}>
        <cylinderGeometry args={[0.03, 0.12, 1, 4]} />
        <meshStandardMaterial color="#B89070" />
      </mesh>

      {/* アンテナ */}
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[0.01, 0.02, 0.4, 8]} />
        <meshStandardMaterial color="#D4C4A8" />
      </mesh>

      {/* 頂上ライト */}
      <mesh position={[0, 3.35, 0]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#FFD700" />
      </mesh>

      <pointLight
        position={[0, 3.4, 0]}
        intensity={2}
        color="#FFD700"
        distance={3}
      />
    </group>
  );
};

// =====================================
// UIオーバーレイ
// =====================================

const TripOverlay: React.FC<{ frame: number; phase: string }> = ({ frame, phase }) => {
  const getPhaseInfo = () => {
    switch (phase) {
      case "ZOOM_LA":
        return { title: "Los Angeles", subtitle: "Starting Point", icon: "🌴" };
      case "FLY_LA_NY":
        return { title: "LA → New York", subtitle: "Crossing the USA", icon: "✈️" };
      case "HOVER_NY":
        return { title: "New York", subtitle: "The Big Apple", icon: "🗽" };
      case "FLY_NY_PARIS":
        return { title: "NY → Paris", subtitle: "Crossing the Atlantic", icon: "✈️" };
      case "PARIS_EIFFEL":
        return { title: "Paris", subtitle: "La Ville Lumière", icon: "🗼" };
      default:
        return { title: "", subtitle: "", icon: "" };
    }
  };

  const info = getPhaseInfo();

  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 50,
          left: "50%",
          transform: "translateX(-50%)",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 24, color: "#888", letterSpacing: "0.3em", marginBottom: 8 }}>
          WORLD TOUR
        </div>
        <div
          style={{
            fontSize: 56,
            fontWeight: "bold",
            color: "#FFF",
            textShadow: "0 0 30px rgba(255,255,255,0.5)",
          }}
        >
          {info.icon} {info.title}
        </div>
        <div style={{ fontSize: 20, color: "#AAA", marginTop: 8 }}>
          {info.subtitle}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 50,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: 20,
          alignItems: "center",
        }}
      >
        {["LA", "NY", "PARIS"].map((city, i) => {
          const isActive =
            (city === "LA" && frame < TIMELINE.HOVER_NY.start) ||
            (city === "NY" && frame >= TIMELINE.HOVER_NY.start && frame < TIMELINE.PARIS_EIFFEL.start) ||
            (city === "PARIS" && frame >= TIMELINE.PARIS_EIFFEL.start);

          const isPast =
            (city === "LA" && frame >= TIMELINE.HOVER_NY.start) ||
            (city === "NY" && frame >= TIMELINE.PARIS_EIFFEL.start);

          return (
            <React.Fragment key={city}>
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: isPast ? "#00FF88" : isActive ? "#FFD700" : "#444",
                  boxShadow: isActive ? "0 0 20px #FFD700" : "none",
                }}
              />
              {i < 2 && (
                <div
                  style={{
                    width: 80,
                    height: 2,
                    background: isPast ? "#00FF88" : "#444",
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </>
  );
};

export default WorldTourPro;
