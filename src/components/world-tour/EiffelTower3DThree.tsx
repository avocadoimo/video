import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Environment } from "@react-three/drei";
import * as THREE from "three";

/**
 * EiffelTower3DThree - three.jsを使った3Dエッフェル塔
 * Remotion + React Three Fiber
 */
export const EiffelTower3DThree: React.FC<{
  autoRotate?: boolean;
  showLabels?: boolean;
}> = ({ autoRotate = true, showLabels = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // カメラアングルの計算
  const cameraRotation = interpolate(frame, [0, 300], [0, Math.PI * 2], {
    extrapolateRight: "extend",
  });

  return (
    <div
      style={{
        position: "absolute",
        right: 50,
        bottom: 50,
        width: 400,
        height: 500,
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        border: "3px solid rgba(255,215,0,0.3)",
      }}
    >
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[8, 4, 8]} fov={50} />
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1.5}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[0, 15, 0]} intensity={0.5} color="#FFD700" />

        {/* エッフェル塔 */}
        <EiffelTowerModel frame={frame} autoRotate={autoRotate} />

        {/* 地面 */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
          <circleGeometry args={[10, 64]} />
          <meshStandardMaterial color="#2a4a3a" />
        </mesh>

        {/* 環境 */}
        <fog attach="fog" args={["#0a1628", 15, 40]} />

        {autoRotate && <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />}
      </Canvas>

      {/* ラベル */}
      {showLabels && (
        <div
          style={{
            position: "absolute",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(0,0,0,0.9)",
            color: "#FFD700",
            padding: "10px 24px",
            borderRadius: 10,
            fontSize: 20,
            fontWeight: "bold",
            border: "2px solid #FFD700",
            boxShadow: "0 0 30px rgba(255,215,0,0.4)",
            fontFamily: "serif",
            letterSpacing: "0.1em",
          }}
        >
          🗼 La Tour Eiffel
        </div>
      )}
    </div>
  );
};

// エッフェル塔3Dモデル
const EiffelTowerModel: React.FC<{ frame: number; autoRotate: boolean }> = ({
  frame,
  autoRotate,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  // 手動回転（autoRotateがfalseの場合）
  useFrame(() => {
    if (groupRef.current && !autoRotate) {
      groupRef.current.rotation.y = frame * 0.01;
    }
  });

  // タワーの各レベルの寸法
  const levels = useMemo(
    () => [
      { y: 0, bottomWidth: 4, topWidth: 2.5, height: 3 }, // 1階
      { y: 3, bottomWidth: 2.5, topWidth: 1.5, height: 2.5 }, // 2階
      { y: 5.5, bottomWidth: 1.5, topWidth: 0.8, height: 3 }, // 3階
      { y: 8.5, bottomWidth: 0.8, topWidth: 0.3, height: 2.5 }, // 頂上部
    ],
    []
  );

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 4本の脚 */}
      {[
        [-1.5, -1.5],
        [1.5, -1.5],
        [-1.5, 1.5],
        [1.5, 1.5],
      ].map(([x, z], i) => (
        <mesh key={`leg-${i}`} position={[x, 1.5, z]} castShadow>
          <boxGeometry args={[0.3, 3, 0.3]} />
          <meshStandardMaterial color="#8B7355" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}

      {/* アーチ */}
      <mesh position={[0, 2.8, 0]} castShadow>
        <torusGeometry args={[1.2, 0.1, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#A08060" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* 各レベル */}
      {levels.map((level, i) => (
        <group key={`level-${i}`}>
          {/* フレーム構造 */}
          <mesh position={[0, level.y + level.height / 2, 0]} castShadow>
            <cylinderGeometry
              args={[level.topWidth / 2, level.bottomWidth / 2, level.height, 4]}
            />
            <meshStandardMaterial
              color={i === levels.length - 1 ? "#C0A080" : "#A08060"}
              metalness={0.7}
              roughness={0.3}
              wireframe={i < 3}
            />
          </mesh>

          {/* デッキ（各レベルの上部） */}
          {i < 3 && (
            <mesh position={[0, level.y + level.height, 0]} castShadow>
              <cylinderGeometry args={[level.topWidth / 2 + 0.2, level.topWidth / 2 + 0.2, 0.1, 32]} />
              <meshStandardMaterial color="#6B5344" metalness={0.5} roughness={0.5} />
            </mesh>
          )}
        </group>
      ))}

      {/* アンテナ */}
      <mesh position={[0, 11.5, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 1.5, 8]} />
        <meshStandardMaterial color="#D4C4A8" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* 頂上のライト */}
      <mesh position={[0, 12.3, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial
          color="#FFD700"
          emissive="#FFD700"
          emissiveIntensity={2 + Math.sin(frame * 0.2) * 0.5}
        />
      </mesh>

      {/* 横方向のブレース */}
      {[1, 2, 4, 6, 8].map((y) => (
        <group key={`brace-${y}`}>
          {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((rotation, i) => {
            const width = interpolate(y, [0, 11], [3, 0.5]);
            return (
              <mesh
                key={`brace-${y}-${i}`}
                position={[0, y, 0]}
                rotation={[0, rotation, 0]}
              >
                <boxGeometry args={[width, 0.08, 0.08]} />
                <meshStandardMaterial color="#8B7355" metalness={0.6} roughness={0.4} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* 斜めのブレース（X字） */}
      {[
        { y: 1.5, scale: 2 },
        { y: 4, scale: 1.2 },
        { y: 7, scale: 0.7 },
      ].map(({ y, scale }, i) =>
        [0, Math.PI / 2].map((rotation, j) => (
          <group key={`xbrace-${i}-${j}`} position={[0, y, 0]} rotation={[0, rotation, 0]}>
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[scale * 1.5, 0.06, 0.06]} />
              <meshStandardMaterial color="#7B6354" metalness={0.5} roughness={0.5} />
            </mesh>
            <mesh rotation={[0, 0, -Math.PI / 4]}>
              <boxGeometry args={[scale * 1.5, 0.06, 0.06]} />
              <meshStandardMaterial color="#7B6354" metalness={0.5} roughness={0.5} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
};

export default EiffelTower3DThree;
