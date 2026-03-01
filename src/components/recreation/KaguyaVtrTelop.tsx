/**
 * 超かぐや姫！ VTR風ニューステロップ
 * KimetsuTelopRecreation.tsx のコンポーネント群を参考に実装
 *
 * - NewsBackdrop: 暗い背景グラデーション + 透かし文字 + スキャンライン
 * - RightTopHeadline: 右上のトピック表示（「超かぐや姫！ 劇場公開大ヒット」）
 * - CenterTelop: 中央インパクトテロップ (No.31 variety_split_burst_31)
 * - BottomTelop: 下部テロップ (No.2 gorgeous_gold_shadow / GlowLine)
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { getProSubtitleLayers } from "../variety/ProTelopCatalog";

// ─── フォント定義 ──────────────────────────────────────────────────────────────
const FONT_HEAVY =
  "'SourceHanSansJPHeavy', 'LINESeedJPHeavy', 'Noto Sans JP', 'Hiragino Sans', sans-serif";
const FONT_BOLD = "'LINESeedJPBold', 'SourceHanSansJPHeavy', 'Noto Sans JP', sans-serif";
const FONT_MINCHO = "'KozukaMincho', 'Yu Mincho', serif";

// ─── ユーティリティ ─────────────────────────────────────────────────────────────
const outlineByStroke = (width: number, color: string): string => {
  const shadows: string[] = [];
  for (let angle = 0; angle < 360; angle += 15) {
    const r = (angle * Math.PI) / 180;
    shadows.push(
      `${(Math.cos(r) * width).toFixed(1)}px ${(Math.sin(r) * width).toFixed(1)}px 0 ${color}`
    );
  }
  return shadows.join(", ");
};

const calcFitScale = (text: string, fontSize: number, maxWidth: number, ratio = 0.9): number => {
  const estimated = text.length * fontSize * ratio;
  if (estimated <= maxWidth) return 1;
  return Math.max(0.65, maxWidth / estimated);
};

// ─── LayeredText ────────────────────────────────────────────────────────────────
const LayeredText: React.FC<{
  text: string;
  baseStyle: React.CSSProperties;
  layers: React.CSSProperties[];
}> = ({ text, baseStyle, layers }) => (
  <span style={{ position: "relative", display: "inline-block", lineHeight: 1 }}>
    <span style={{ ...baseStyle, visibility: "hidden" }}>{text}</span>
    {layers.map((layer, i) => (
      <span
        key={i}
        style={{ ...baseStyle, position: "absolute", top: 0, left: 0, lineHeight: 1, pointerEvents: "none", ...layer }}
        aria-hidden="true"
      >
        {text}
      </span>
    ))}
  </span>
);

// ─── ProLayeredText (getProSubtitleLayers 使用) ─────────────────────────────────
const ProLayeredText: React.FC<{
  text: string;
  styleId: string;
  fontSize: number;
  maxWidth?: number;
}> = ({ text, styleId, fontSize, maxWidth = 1600 }) => {
  const fit = calcFitScale(text, fontSize, maxWidth);
  const fs = Math.max(28, fontSize * fit);
  const layers = getProSubtitleLayers(styleId, fs);

  if (!layers) {
    return (
      <span style={{ fontFamily: FONT_HEAVY, fontSize: fs, fontWeight: 700, whiteSpace: "nowrap" }}>
        {text}
      </span>
    );
  }

  return (
    <span style={{ position: "relative", display: "inline-block", lineHeight: 1 }}>
      <span style={{ fontFamily: FONT_HEAVY, fontSize: fs, lineHeight: 1, visibility: "hidden", whiteSpace: "nowrap" }}>
        {text}
      </span>
      {layers.map((layer, i) => (
        <span
          key={i}
          style={{
            ...layer.style,
            position: "absolute",
            top: 0,
            left: 0,
            lineHeight: 1,
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
          aria-hidden="true"
        >
          {text}
        </span>
      ))}
    </span>
  );
};

// ─── GlowLine (KimetsuTelopRecreationと同パターン) ──────────────────────────────
const GlowLine: React.FC<{
  text: string;
  color: string;
  size: number;
  fontFamily?: string;
  strokeWidth?: number;
  edgeColor?: string;
  shadowColor?: string;
  letterSpacing?: string;
  weight?: React.CSSProperties["fontWeight"];
  maxWidth?: number;
}> = ({
  text,
  color,
  size,
  fontFamily = FONT_HEAVY,
  strokeWidth = 7,
  edgeColor = "rgba(255,255,255,0.86)",
  shadowColor = "rgba(0,0,0,0.26)",
  letterSpacing = "0em",
  weight = 700,
  maxWidth = 1700,
}) => {
  const fitScale = calcFitScale(text, size, maxWidth);
  const fitSize = Math.max(26, size * fitScale);
  const baseStyle: React.CSSProperties = {
    fontFamily,
    fontSize: fitSize,
    fontWeight: weight,
    letterSpacing,
    whiteSpace: "nowrap",
    lineHeight: 1,
  };
  return (
    <LayeredText
      text={text}
      baseStyle={baseStyle}
      layers={[
        { color: "transparent", textShadow: `0 0 10px ${edgeColor}, 0 0 18px ${edgeColor}`, filter: "blur(1.5px)", opacity: 0.82 },
        { color: "transparent", WebkitTextStroke: `${strokeWidth}px #FFFFFF`, paintOrder: "stroke fill" } as React.CSSProperties,
        { color: "transparent", WebkitTextStroke: "1.4px #FFFFFF", paintOrder: "stroke fill" } as React.CSSProperties,
        { color, WebkitTextStroke: "0px transparent", paintOrder: "stroke fill", filter: `drop-shadow(0 2px 6px ${shadowColor})` } as React.CSSProperties,
        { color: "transparent", WebkitTextStroke: "0.7px rgba(255,255,255,0.46)", paintOrder: "stroke fill", opacity: 0.72 } as React.CSSProperties,
      ]}
    />
  );
};

// ─── フェードイン/アウト opacity ────────────────────────────────────────────────
const getInOutOpacity = (frame: number, start: number, end: number): number => {
  const fadeIn = interpolate(frame, [start, start + 6], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [end - 4, end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return fadeIn * fadeOut;
};

// ─── NewsBackdrop ────────────────────────────────────────────────────────────────
/** KimetsuTelopRecreation の NewsBackdrop を超かぐや姫用に書き換え */
const NewsBackdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(circle at 20% 0%, #2A2F3E 0%, #131722 38%, #0A0D14 100%)",
    }}
  >
    {/* 光のグラデーション重ね */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 24%, rgba(0,0,0,0.24) 100%)",
      }}
    />
    {/* 透かし文字 大 */}
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 130,
        width: 1240,
        color: "rgba(255,255,255,0.16)",
        fontFamily: FONT_BOLD,
        fontWeight: 900,
        fontSize: 60,
        letterSpacing: "0.01em",
        lineHeight: 1.12,
        whiteSpace: "nowrap",
        textShadow: `${outlineByStroke(8, "#D4AF37")}, ${outlineByStroke(8, "#9A7A1E")}, ${outlineByStroke(3.4, "#FFFFFF")}`,
      }}
    >
      映画『超かぐや姫！』速報
    </div>
    {/* 透かし文字 小 */}
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 226,
        width: 1460,
        color: "rgba(255,255,255,0.08)",
        fontFamily: FONT_BOLD,
        fontWeight: 700,
        fontSize: 40,
        letterSpacing: "0.02em",
        lineHeight: 1.3,
      }}
    >
      BREAKING NEWS / BOX OFFICE SMASH HIT / NETFLIX & THEATER SIMULTANEOUS RELEASE
    </div>
    {/* スキャンライン */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "repeating-linear-gradient(180deg, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 1px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 4px)",
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  </AbsoluteFill>
);

// ─── RightTopHeadline ────────────────────────────────────────────────────────────
/**
 * KimetsuTelopRecreationのRightTopHeadlineを超かぐや姫用に改変
 * 右上に常時表示する番組ロゴ風バッジ
 */
const RightTopHeadline: React.FC<{ lineLocalFrame: number }> = ({ lineLocalFrame }) => {
  const slideX = interpolate(lineLocalFrame, [0, 7, 12], [120, -5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(lineLocalFrame, [0, 6], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headlinePrimary = "「超かぐや姫！」";
  const headlineSecondary = "劇場公開大ヒット";
  const headlineFontSize = 58;
  const headlineScale = calcFitScale(
    `${headlinePrimary}${headlineSecondary}`,
    headlineFontSize,
    790,
    0.9
  );

  return (
    <div
      style={{
        position: "absolute",
        left: 920,
        top: 14,
        width: 960,
        height: 118,
        borderRadius: 58,
        border: "5px solid #C8860A",
        background: "linear-gradient(180deg, #FFFFFF 0%, #FFFBF0 68%, #FFF3D0 100%)",
        boxShadow: "0 5px 10px rgba(0,0,0,0.24)",
        transform: `translateX(${slideX}px)`,
        opacity,
        zIndex: 80,
        overflow: "hidden",
      }}
    >
      {/* ハイライト */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 18% -50%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 64%)",
          pointerEvents: "none",
        }}
      />
      {/* メインテキスト */}
      <div
        style={{
          position: "absolute",
          left: 28,
          top: 24,
          display: "flex",
          alignItems: "center",
          gap: 8,
          whiteSpace: "nowrap",
          fontFamily: FONT_HEAVY,
          lineHeight: 1,
          letterSpacing: "-0.012em",
          transform: `scaleX(${headlineScale})`,
          transformOrigin: "left center",
        }}
      >
        <span style={{ color: "#B85A00", fontSize: headlineFontSize, fontWeight: 900 }}>{headlinePrimary}</span>
        <span style={{ color: "#1E232C", fontSize: headlineFontSize, fontWeight: 900 }}>{headlineSecondary}</span>
      </div>
    </div>
  );
};

// ─── BottomGlowTelop ─────────────────────────────────────────────────────────────
/**
 * 下部テロップ: No.2 gorgeous_gold_shadow を GlowLine で表示
 * KimetsuTelopRecreationのeffectCyan/purpleSingleを参考に金グロー版
 */
const BottomGlowTelop: React.FC<{ text: string; localFrame: number; totalFrames: number }> = ({
  text,
  localFrame,
  totalFrames,
}) => {
  const opacity = getInOutOpacity(localFrame, 0, totalFrames);
  const slideY = interpolate(localFrame, [0, 8], [14, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 80,
        textAlign: "center",
        transform: `translateY(${slideY}px)`,
        opacity,
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <ProLayeredText text={text} styleId="gorgeous_gold_shadow" fontSize={72} maxWidth={1600} />
    </div>
  );
};

// ─── CenterImpactTelop ────────────────────────────────────────────────────────────
/**
 * 中央インパクトテロップ: No.31 variety_split_burst_31
 * KimetsuTelopRecreationのEmphasisCaptionを参考にスプリング演出
 */
const CenterImpactTelop: React.FC<{ text: string; localFrame: number; totalFrames: number }> = ({
  text,
  localFrame,
  totalFrames,
}) => {
  const { fps } = useVideoConfig();

  const scaleSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 10, stiffness: 245, mass: 0.62 },
  });
  const scale = interpolate(scaleSpring, [0, 0.62, 1], [0.86, 1.11, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = getInOutOpacity(localFrame, 0, totalFrames);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "50%",
        transform: `translateY(-50%) scale(${scale})`,
        textAlign: "center",
        opacity,
        zIndex: 70,
        pointerEvents: "none",
      }}
    >
      <ProLayeredText text={text} styleId="variety_split_burst_31" fontSize={96} maxWidth={1700} />
    </div>
  );
};

// ─── KaguyaVtrTelop (メインコンポーネント) ──────────────────────────────────────
export interface KaguyaVtrTelopProps {
  /** script.yaml の telop オブジェクト（text/styleId/position） */
  telopText?: string | null;
  telopStyleId?: string | null;
  /** "center" | "bottom" | undefined */
  telopPosition?: string | null;
  /** セリフ開始からの相対フレーム（アニメーション用） */
  lineLocalFrame: number;
  /** セリフのトータルフレーム数（フェードアウト計算用） */
  lineTotalFrames: number;
}

export const KaguyaVtrTelop: React.FC<KaguyaVtrTelopProps> = ({
  telopText,
  telopStyleId,
  telopPosition,
  lineLocalFrame,
  lineTotalFrames,
}) => {
  return (
    <AbsoluteFill style={{ zIndex: 55, pointerEvents: "none" }}>
      {/* NewsBackdropはMain.tsxのニュースVTR背景と分離: ここではオーバーレイのみ */}
      {/* スキャンライン（映像感） */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(180deg, rgba(255,255,255,0.022) 0px, rgba(255,255,255,0.022) 1px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 4px)",
          mixBlendMode: "screen",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      {/* ビネット */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.45) 100%)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />
      <RightTopHeadline lineLocalFrame={lineLocalFrame} />
      {telopText && telopPosition === "center" && (
        <CenterImpactTelop
          text={telopText}
          localFrame={lineLocalFrame}
          totalFrames={lineTotalFrames}
        />
      )}
      {telopText && (telopPosition === "bottom" || !telopPosition) && (
        <BottomGlowTelop
          text={telopText}
          localFrame={lineLocalFrame}
          totalFrames={lineTotalFrames}
        />
      )}
    </AbsoluteFill>
  );
};
