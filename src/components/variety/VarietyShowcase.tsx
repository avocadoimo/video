import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, staticFile, Audio } from "remotion";
import React from "react";
import { VarietyTelop, SimpleTelop } from "./VarietyTelop";
import { PopInEffect, ImpactReveal } from "./PopInEffect";
import { ShockBg, FlashBackground, SpeedLines } from "./ShockBg";
import { WipeReaction } from "./WipeReaction";
import { BreakingNews, CountdownOverlay } from "./BreakingNews";
import { FlipBoard, RankingReveal } from "./FlipBoard";
import { SpeechBubble, ComicEffect, EmotionBurst } from "./SpeechBubble";
import { HandwrittenUnderline, CircleHighlight, Stamp } from "./HandwrittenUnderline";
import { Globe3D } from "./Globe3D";
import { CinematicZoom, CinematicLetterbox, TrailerTitle, DramaticReveal, ImpactMoment } from "./CinematicZoom";

/**
 * VarietyShowcase - バラエティ番組風コンポーネントのデモ
 * 約60秒（1800フレーム）の総合デモ
 */
export const VarietyShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const SECTION = 180; // 各セクション6秒

  return (
    <AbsoluteFill style={{ background: "#1a1a2e" }}>
      {/* ===== セクション1: オープニング（映画予告編風） ===== */}
      <Sequence from={0} durationInFrames={SECTION}>
        <CinematicLetterbox ratio={2.35}>
          <AbsoluteFill style={{ background: "#000" }}>
            <DramaticReveal delay={15} style="blur">
              <AbsoluteFill
                style={{
                  background: "linear-gradient(180deg, #1a1a2e 0%, #2d1b4e 100%)",
                }}
              />
            </DramaticReveal>
            <TrailerTitle text="VARIETY" subtitle="バラエティ番組風演出集" delay={45} />
          </AbsoluteFill>
        </CinematicLetterbox>
      </Sequence>

      {/* ===== セクション2: テロップ演出 ===== */}
      <Sequence from={SECTION} durationInFrames={SECTION}>
        <AbsoluteFill style={{ background: "#2d2d5a" }}>
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 40,
            }}
          >
            <PopInEffect delay={10} style="bounce">
              <VarietyTelop text="テレビ風テロップ" fontSize={72} style="impact" />
            </PopInEffect>

            <PopInEffect delay={30} style="wobbly">
              <VarietyTelop text="グラデーション＋極太フチ" fontSize={48} style="gold" />
            </PopInEffect>

            <PopInEffect delay={50} style="snappy">
              <SimpleTelop text="シンプルテロップ" fontSize={40} color="#00FF00" />
            </PopInEffect>

            <PopInEffect delay={70}>
              <HandwrittenUnderline color="#FF0000" style="marker" delay={75}>
                <span style={{ fontSize: 36, color: "#FFFFFF", fontWeight: "bold" }}>
                  マーカー風ハイライト
                </span>
              </HandwrittenUnderline>
            </PopInEffect>
          </AbsoluteFill>
        </AbsoluteFill>
      </Sequence>

      {/* ===== セクション3: 速報・ニュース風 ===== */}
      <Sequence from={SECTION * 2} durationInFrames={SECTION}>
        <AbsoluteFill style={{ background: "#1a2a4a" }}>
          <BreakingNews
            text="これは速報テロップのデモです！テレビ番組でよく見るあの演出！"
            type="breaking"
            delay={10}
            duration={150}
          />

          <AbsoluteFill
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <PopInEffect delay={30}>
              <VarietyTelop text="速報演出" fontSize={80} style="warning" />
            </PopInEffect>
          </AbsoluteFill>

          <Stamp text="独占" color="#0066FF" delay={60} rotation={-10} />
        </AbsoluteFill>
      </Sequence>

      {/* ===== セクション4: 集中線・衝撃演出 ===== */}
      <Sequence from={SECTION * 3} durationInFrames={SECTION}>
        <ShockBg style="impact" rotationSpeed={1} pulseSpeed={0.15} />

        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
          <ImpactReveal delay={15}>
            <VarietyTelop text="衝撃の事実！" fontSize={90} style="impact" rotate={-3} />
          </ImpactReveal>

          <PopInEffect delay={45} style="bounce">
            <ComicEffect text="ドーン！！" type="impact" rotation={-8} />
          </PopInEffect>
        </AbsoluteFill>

        <SpeedLines direction="right" color="#FFFF00" density={15} />
      </Sequence>

      {/* ===== セクション5: 吹き出し・リアクション ===== */}
      <Sequence from={SECTION * 4} durationInFrames={SECTION}>
        <AbsoluteFill style={{ background: "#2a4a3a" }}>
          {/* 会話シミュレーション */}
          <div style={{ position: "absolute", left: 100, top: 200 }}>
            <PopInEffect delay={10}>
              <SpeechBubble
                text="ずんだもんなのだ！"
                type="speech"
                position="right"
                delay={10}
                fontSize={28}
              />
            </PopInEffect>
          </div>

          <div style={{ position: "absolute", right: 100, top: 350 }}>
            <PopInEffect delay={40}>
              <SpeechBubble
                text="めたんよ。驚きだわ！"
                type="shout"
                position="left"
                delay={40}
                color="#FFE4E1"
                fontSize={28}
              />
            </PopInEffect>
          </div>

          <div style={{ position: "absolute", left: 100, top: 500 }}>
            <PopInEffect delay={70}>
              <SpeechBubble
                text="考え中なのだ..."
                type="thought"
                position="right"
                delay={70}
                fontSize={24}
              />
            </PopInEffect>
          </div>

          {/* 感情エフェクト */}
          <div style={{ position: "absolute", right: 200, top: 150 }}>
            <EmotionBurst emotion="surprise" size={80} delay={50} />
          </div>

          {/* ワイプ */}
          <WipeReaction position="bottom-right" size={150} label="リアクション" delay={20}>
            <div
              style={{
                width: "100%",
                height: "100%",
                background: "#4a2a6a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 48,
              }}
            >
              😲
            </div>
          </WipeReaction>
        </AbsoluteFill>
      </Sequence>

      {/* ===== セクション6: フリップボード・ランキング ===== */}
      <Sequence from={SECTION * 5} durationInFrames={SECTION}>
        <AbsoluteFill style={{ background: "#3a2a5a" }}>
          <AbsoluteFill
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <FlipBoard
              title="人気ランキング TOP 3"
              style="ranking"
              items={[
                { label: "ずんだもち", value: "", color: "#FFD700" },
                { label: "ずんだシェイク", value: "", color: "#C0C0C0" },
                { label: "ずんだ大福", value: "", color: "#CD7F32" },
              ]}
              revealAt={[30, 60, 90]}
            />
          </AbsoluteFill>
        </AbsoluteFill>
      </Sequence>

      {/* ===== セクション7: 3D地球・飛行機演出 ===== */}
      <Sequence from={SECTION * 6} durationInFrames={SECTION}>
        <Globe3D
          from={{ lat: 35.6762, lng: 139.6503, name: "東京" }}
          to={{ lat: 48.8566, lng: 2.3522, name: "パリ" }}
          showLabels={true}
        />

        <div
          style={{
            position: "absolute",
            top: 40,
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          <PopInEffect delay={20}>
            <VarietyTelop text="世界へ飛び出せ！" fontSize={56} style="gold" />
          </PopInEffect>
        </div>
      </Sequence>

      {/* ===== セクション8: シネマティックズーム ===== */}
      <Sequence from={SECTION * 7} durationInFrames={SECTION}>
        <CinematicZoom type="kenBurns" duration={SECTION} focusPoint={{ x: 0.3, y: 0.4 }}>
          <AbsoluteFill
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            }}
          >
            <AbsoluteFill
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <PopInEffect delay={30} style="gentle">
                <VarietyTelop text="Ken Burns効果" fontSize={72} style="cute" />
              </PopInEffect>
            </AbsoluteFill>
          </AbsoluteFill>
        </CinematicZoom>
      </Sequence>

      {/* ===== セクション9: インパクトモーメント ===== */}
      <Sequence from={SECTION * 8} durationInFrames={SECTION}>
        <ImpactMoment trigger={45}>
          <AbsoluteFill style={{ background: "#2a1a4a" }}>
            <ShockBg style="warning" rotationSpeed={0.5} />
            <AbsoluteFill
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <VarietyTelop text="決定的瞬間！" fontSize={100} style="impact" />
            </AbsoluteFill>
          </AbsoluteFill>
        </ImpactMoment>
      </Sequence>

      {/* ===== セクション10: エンディング ===== */}
      <Sequence from={SECTION * 9} durationInFrames={SECTION}>
        <CinematicLetterbox ratio={2.35} delay={30}>
          <AbsoluteFill style={{ background: "#000" }}>
            <AbsoluteFill
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 30,
              }}
            >
              <DramaticReveal delay={15} style="blur">
                <VarietyTelop text="COMPLETE" fontSize={120} style="gold" />
              </DramaticReveal>

              <PopInEffect delay={60}>
                <span style={{ fontSize: 32, color: "#AAAAAA", letterSpacing: "0.2em" }}>
                  バラエティ番組風演出集
                </span>
              </PopInEffect>

              <PopInEffect delay={90}>
                <CircleHighlight color="#FFD700" delay={95}>
                  <span style={{ fontSize: 24, color: "#FFFFFF" }}>
                    ずんだもん × めたん
                  </span>
                </CircleHighlight>
              </PopInEffect>
            </AbsoluteFill>
          </AbsoluteFill>
        </CinematicLetterbox>
      </Sequence>
    </AbsoluteFill>
  );
};

export default VarietyShowcase;
