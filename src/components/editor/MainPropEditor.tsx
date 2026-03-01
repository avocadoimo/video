import React, { useMemo } from "react";
import { z } from "zod";
import { useCurrentFrame } from "remotion";
import { Main } from "../../Main";
import { scriptData } from "../../data/script";
import { buildLineSegments, cloneLiveLine } from "./main-live-helpers";
import { LiveScriptLine } from "./main-live-types";

export const MainPropEditorSchema = z.object({
  // ── テキスト ─────────────────────────────
  overrideText: z.boolean().describe("表示テキストを上書きする"),
  displayText: z.string().describe("表示テキスト（字幕）"),

  // ── テロップ ──────────────────────────────
  overrideTelop: z.boolean().describe("テロップを上書きする"),
  telopText: z.string().describe("テロップテキスト"),
  telopStyleId: z
    .enum([
      "keep",
      "character_zundamon",
      "character_metan",
      "standard_gold",
      "standard_red",
      "emotion_shocked",
      "emotion_surprised",
      "emotion_joyful",
      "emotion_sad",
      "emotion_worried",
      "gorgeous_gold_shadow",
      "white_black_impact_subtitle",
    ])
    .describe("テロップスタイル"),
  telopAnimation: z
    .enum(["keep", "auto", "pop", "slide", "zoom", "fadeIn", "shake", "float"])
    .describe("テロップアニメーション"),
  telopFontSize: z.number().int().min(20).max(200).describe("テロップ文字サイズ"),

  // ── ビジュアル ────────────────────────────
  visualAnimation: z
    .enum(["keep", "none", "fadeIn", "slideUp", "pop", "zoomIn", "bounce"])
    .describe("ビジュアルアニメーション"),

  // ── 表情 ──────────────────────────────────
  overrideEmotion: z.boolean().describe("表情を上書きする"),
  emotion: z
    .enum([
      "normal",
      "happy",
      "excited",
      "sad",
      "worried",
      "surprised",
      "shocked",
      "thinking",
      "angry",
      "shy",
    ])
    .describe("表情"),

  // ── キャラアニメーション ──────────────────
  characterAnimation: z
    .enum([
      "none",
      "zoom_in",
      "zoom_out",
      "shake",
      "slide_in_left",
      "slide_in_right",
      "jump",
      "tilt",
      "spin",
      "float",
      "slam_in",
      "peek_left",
      "peek_right",
    ])
    .describe("キャラクターアニメーション"),
  animationDuration: z.number().int().min(5).max(120).describe("アニメーション長さ（フレーム）"),
  animationIntensity: z.number().min(0.1).max(3.0).describe("アニメーション強度"),

  // ── カメラ演出 ────────────────────────────
  cameraEffect: z
    .enum(["none", "zoom_in", "zoom_out", "pan_left", "pan_right", "shake"])
    .describe("カメラ演出"),
  cameraIntensity: z.number().min(0.1).max(3.0).describe("カメラ強度"),
  cameraDuration: z.number().int().min(5).max(120).describe("カメラ演出長さ（フレーム）"),

  // ── 画面エフェクト ─────────────────────────
  screenEffect: z.enum(["none", "flash", "bloom", "shake"]).describe("画面エフェクト"),
});

export type MainPropEditorProps = z.infer<typeof MainPropEditorSchema>;

export const MainPropEditor: React.FC<MainPropEditorProps> = (props) => {
  const frame = useCurrentFrame();

  // 全セグメントをフレームなしで構築（タイミング上書きなし）
  const baseLines = useMemo(
    () => (scriptData as LiveScriptLine[]).map(cloneLiveLine),
    []
  );
  const segments = useMemo(() => buildLineSegments(baseLines, {}), [baseLines]);

  // 現在フレームに対応する行IDを特定
  const currentLineId = useMemo(() => {
    const seg = segments.find((s) => frame >= s.start && frame < s.end);
    return seg?.id ?? baseLines[0]?.id ?? 1;
  }, [frame, segments, baseLines]);

  // 現在行にのみ props の編集を適用したラインリストを生成
  const lines = useMemo(() => {
    return baseLines.map((line) => {
      if (line.id !== currentLineId) return line;

      // テキスト
      const textValue =
        props.overrideText && props.displayText.length > 0
          ? props.displayText
          : line.displayText ?? line.text;

      // テロップ
      let updatedTelop = line.telop;
      if (props.overrideTelop) {
        const base = line.telop ?? { text: line.text };
        updatedTelop = {
          ...base,
          text: props.telopText.length > 0 ? props.telopText : base.text,
          ...(props.telopStyleId !== "keep" ? { styleId: props.telopStyleId } : {}),
          ...(props.telopAnimation !== "keep" ? { animation: props.telopAnimation } : {}),
          fontSize: props.telopFontSize,
        };
      } else if (props.telopAnimation !== "keep" && line.telop) {
        updatedTelop = {
          ...line.telop,
          animation: props.telopAnimation === "auto" ? undefined : props.telopAnimation,
        };
      }

      // ビジュアル
      const updatedVisual =
        props.visualAnimation === "keep" || !line.visual || line.visual.type === "none"
          ? line.visual
          : { ...line.visual, animation: props.visualAnimation };

      // 表情
      const updatedEmotion = props.overrideEmotion ? props.emotion : line.emotion;

      // キャラアニメーション
      const updatedAnimation =
        props.characterAnimation === "none"
          ? line.animation
          : {
              type: props.characterAnimation as any,
              duration: props.animationDuration,
              intensity: props.animationIntensity,
            };

      // カメラ
      const updatedCamera =
        props.cameraEffect === "none"
          ? line.camera
          : {
              type: props.cameraEffect as any,
              intensity: props.cameraIntensity,
              duration: props.cameraDuration,
            };

      return {
        ...line,
        text: props.overrideText ? textValue : line.text,
        displayText: props.overrideText ? textValue : line.displayText,
        emotion: updatedEmotion,
        telop: updatedTelop,
        visual: updatedVisual,
        animation: updatedAnimation,
        camera: updatedCamera,
      };
    });
  }, [
    baseLines,
    currentLineId,
    props.overrideText,
    props.displayText,
    props.overrideTelop,
    props.telopText,
    props.telopStyleId,
    props.telopAnimation,
    props.telopFontSize,
    props.visualAnimation,
    props.overrideEmotion,
    props.emotion,
    props.characterAnimation,
    props.animationDuration,
    props.animationIntensity,
    props.cameraEffect,
    props.cameraIntensity,
    props.cameraDuration,
  ]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <Main
        showLiveDirectorPanel={false}
        renderOverrides={{
          lines,
          selectedLineId: currentLineId,
          timingOverrides: {},
          screenEffect: props.screenEffect,
        }}
      />
      {/* 現在の行IDをデバッグ表示 */}
      <div
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          background: "rgba(0,0,0,0.7)",
          color: "#00ff88",
          fontFamily: "monospace",
          fontSize: 28,
          padding: "8px 18px",
          borderRadius: 8,
          pointerEvents: "none",
          zIndex: 9999,
        }}
      >
        ID: {currentLineId} / frame: {frame}
      </div>
    </div>
  );
};
