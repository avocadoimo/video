import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import React from "react";
import { GoldSparkles, ExplosionParticles, Particles } from "./Particles";
import { Card3DFlip, Cube3DTransition, ParallaxLayers, Card3DTilt } from "./Effects3D";
import { GlitchText, TypewriterText, NeonText, AnimatedLetters, Text3DExtrude } from "./TextEffects";
import { InkSplash, GlitchTransition, CircleWipe, DiagonalWipe, BlindsTransition } from "./ProTransitions";
import { NeonGlow, RippleEffect, AuroraBackground, SmokeEffect, GridBackground, AnimatedGradient } from "./BackgroundEffects";

// VFXデモ用のシーン
const DemoScene: React.FC<{ title: string; color: string }> = ({ title, color }) => (
  <AbsoluteFill
    style={{
      background: color,
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    <span style={{ fontSize: 48, fontWeight: "bold", color: "#FFFFFF" }}>{title}</span>
  </AbsoluteFill>
);

// VFXショーケース（全エフェクトのデモ）
export const VFXShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 各セクションの長さ
  const SECTION_DURATION = 150; // 5秒

  return (
    <AbsoluteFill style={{ background: "#1a1a2e" }}>
      {/* セクション1: パーティクル系 (0-150) */}
      <Sequence from={0} durationInFrames={SECTION_DURATION}>
        <AbsoluteFill>
          <AnimatedGradient colors={["#1a1a2e", "#16213e", "#0f3460"]} speed={0.3} />
          <GoldSparkles intensity={1.5} />
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <NeonGlow color="#FFD700" intensity={1.5}>
              <AnimatedLetters
                text="パーティクル演出"
                fontSize={64}
                color="#FFFFFF"
                animation="bounce"
              />
            </NeonGlow>
            <div style={{ height: 40 }} />
            <TypewriterText
              text="キラキラ輝くゴールドパーティクル"
              fontSize={32}
              color="#CCCCCC"
              speed={2}
              startAt={30}
            />
          </AbsoluteFill>
          <ExplosionParticles trigger={60} x={0.5} y={0.5} color="#FFD700" />
        </AbsoluteFill>
      </Sequence>

      {/* セクション2: 3Dエフェクト (150-300) */}
      <Sequence from={SECTION_DURATION} durationInFrames={SECTION_DURATION}>
        <AbsoluteFill>
          <GridBackground color="#00FFFF" size={60} perspective />
          <AbsoluteFill
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Card3DTilt intensity={0.8}>
              <div
                style={{
                  width: 400,
                  height: 250,
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  borderRadius: 20,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
                }}
              >
                <Text3DExtrude text="3D" fontSize={80} color="#FFFFFF" depth={8} />
                <span style={{ color: "#FFFFFF", fontSize: 24, marginTop: 10 }}>
                  傾斜カードエフェクト
                </span>
              </div>
            </Card3DTilt>
          </AbsoluteFill>
        </AbsoluteFill>
      </Sequence>

      {/* セクション3: カードフリップ (300-450) */}
      <Sequence from={SECTION_DURATION * 2} durationInFrames={SECTION_DURATION}>
        <AbsoluteFill>
          <AuroraBackground colors={["#00FF88", "#00FFFF", "#FF00FF"]} speed={0.5} />
          <AbsoluteFill
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <div style={{ width: 350, height: 200 }}>
              <Card3DFlip
                flipAt={45}
                duration={40}
                front={
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      background: "#E74C3C",
                      borderRadius: 16,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      fontSize: 32,
                      fontWeight: "bold",
                      color: "#FFFFFF",
                    }}
                  >
                    FRONT
                  </div>
                }
                back={
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      background: "#3498DB",
                      borderRadius: 16,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      fontSize: 32,
                      fontWeight: "bold",
                      color: "#FFFFFF",
                    }}
                  >
                    BACK
                  </div>
                }
              />
            </div>
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-end",
              paddingBottom: 80,
            }}
          >
            <NeonText text="3Dカードフリップ" fontSize={48} color="#00FFFF" />
          </AbsoluteFill>
        </AbsoluteFill>
      </Sequence>

      {/* セクション4: テキストエフェクト (450-600) */}
      <Sequence from={SECTION_DURATION * 3} durationInFrames={SECTION_DURATION}>
        <AbsoluteFill style={{ background: "#0a0a0a" }}>
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 40,
            }}
          >
            <GlitchText text="GLITCH" fontSize={72} color="#00FF00" intensity={1.2} />
            <NeonText text="NEON GLOW" fontSize={56} color="#FF00FF" flickerSpeed={0.15} />
            <AnimatedLetters text="WAVE ANIMATION" fontSize={40} color="#FFFF00" animation="wave" />
          </AbsoluteFill>
          <SmokeEffect density={0.5} color="#333333" speed={0.5} direction="up" />
        </AbsoluteFill>
      </Sequence>

      {/* セクション5: トランジション - サークルワイプ (600-750) */}
      <Sequence from={SECTION_DURATION * 4} durationInFrames={SECTION_DURATION}>
        {(() => {
          const localFrame = frame - SECTION_DURATION * 4;
          const progress = interpolate(localFrame, [30, 90], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <CircleWipe progress={progress} centerX={0.5} centerY={0.5}>
              <AbsoluteFill
                style={{
                  background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 48, fontWeight: "bold", color: "#FFFFFF" }}>
                  サークルワイプ
                </span>
              </AbsoluteFill>
            </CircleWipe>
          );
        })()}
      </Sequence>

      {/* セクション6: トランジション - グリッチ (750-900) */}
      <Sequence from={SECTION_DURATION * 5} durationInFrames={SECTION_DURATION}>
        {(() => {
          const localFrame = frame - SECTION_DURATION * 5;
          const progress = interpolate(localFrame, [30, 90], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <GlitchTransition
              progress={progress}
              currentScene={<DemoScene title="シーン A" color="#2C3E50" />}
              nextScene={<DemoScene title="シーン B" color="#8E44AD" />}
            />
          );
        })()}
      </Sequence>

      {/* セクション7: トランジション - ブラインド (900-1050) */}
      <Sequence from={SECTION_DURATION * 6} durationInFrames={SECTION_DURATION}>
        {(() => {
          const localFrame = frame - SECTION_DURATION * 6;
          const progress = interpolate(localFrame, [30, 90], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <>
              <DemoScene title="ブラインド" color="#1ABC9C" />
              <BlindsTransition progress={progress} blindCount={12} direction="vertical">
                <DemoScene title="トランジション" color="#E67E22" />
              </BlindsTransition>
            </>
          );
        })()}
      </Sequence>

      {/* セクション8: 波紋エフェクト (1050-1200) */}
      <Sequence from={SECTION_DURATION * 7} durationInFrames={SECTION_DURATION}>
        <AbsoluteFill style={{ background: "#1a1a2e" }}>
          <Particles config={{ count: 30, color: "#4ECDC4" }} style="rise" />
          <AbsoluteFill
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <NeonGlow color="#4ECDC4" intensity={2}>
              <span style={{ fontSize: 56, fontWeight: "bold", color: "#FFFFFF" }}>
                波紋エフェクト
              </span>
            </NeonGlow>
          </AbsoluteFill>
          <RippleEffect x={0.5} y={0.5} trigger={0} color="#4ECDC4" maxRipples={5} />
          <RippleEffect x={0.3} y={0.3} trigger={30} color="#FF6B6B" maxRipples={3} />
          <RippleEffect x={0.7} y={0.7} trigger={60} color="#45B7D1" maxRipples={3} />
        </AbsoluteFill>
      </Sequence>

      {/* セクション9: パララックス (1200-1350) */}
      <Sequence from={SECTION_DURATION * 8} durationInFrames={SECTION_DURATION}>
        <ParallaxLayers
          layers={[
            {
              depth: 0.9,
              content: (
                <AbsoluteFill style={{ background: "#0f0f23" }}>
                  <Particles config={{ count: 20, color: "#FFFFFF", size: [1, 3] }} style="sparkle" />
                </AbsoluteFill>
              ),
            },
            {
              depth: 0.6,
              content: (
                <AbsoluteFill
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: 600,
                      height: 400,
                      background: "rgba(102, 126, 234, 0.3)",
                      borderRadius: 20,
                      border: "2px solid rgba(102, 126, 234, 0.5)",
                    }}
                  />
                </AbsoluteFill>
              ),
            },
            {
              depth: 0.3,
              content: (
                <AbsoluteFill
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: 400,
                      height: 250,
                      background: "rgba(118, 75, 162, 0.5)",
                      borderRadius: 16,
                      border: "2px solid rgba(118, 75, 162, 0.7)",
                    }}
                  />
                </AbsoluteFill>
              ),
            },
            {
              depth: 0,
              content: (
                <AbsoluteFill
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <NeonText text="PARALLAX" fontSize={72} color="#FFFFFF" />
                </AbsoluteFill>
              ),
            },
          ]}
        />
      </Sequence>

      {/* セクション10: フィナーレ (1350-1500) */}
      <Sequence from={SECTION_DURATION * 9} durationInFrames={SECTION_DURATION}>
        <AbsoluteFill>
          <AnimatedGradient
            colors={["#667eea", "#764ba2", "#f093fb", "#f5576c"]}
            speed={2}
            type="conic"
          />
          <GoldSparkles intensity={2} />
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 20,
            }}
          >
            <NeonGlow color="#FFFFFF" intensity={2}>
              <AnimatedLetters
                text="VFX COMPLETE"
                fontSize={80}
                color="#FFFFFF"
                animation="bounce"
                stagger={4}
              />
            </NeonGlow>
            <TypewriterText
              text="プロ級の演出でYouTube動画をレベルアップ!"
              fontSize={28}
              color="#FFFFFF"
              speed={2}
              startAt={45}
            />
          </AbsoluteFill>
          <ExplosionParticles trigger={90} x={0.5} y={0.5} color="#FFD700" />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

export default VFXShowcase;
