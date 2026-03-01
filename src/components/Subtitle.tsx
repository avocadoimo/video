import { useCurrentFrame, useVideoConfig, interpolate, spring, staticFile } from "remotion";
import { loadDefaultJapaneseParser } from "budoux";
import { useMemo, useState, useEffect } from "react";
import { CharacterId, DEFAULT_CHARACTERS } from "../config";
import { SETTINGS } from "../settings.generated";
import { TelopStyles } from "./variety/TelopStyles";
import { getTelopStyleForEmotion } from "../utils/emotionToTelop";
import { SUBTITLE_RENDERERS } from "./SubtitleRenderers";
import { isProTelopId, getProSubtitleLayers, proTelopFontFaces } from "./variety/ProTelopCatalog";

// BudouXパーサーを初期化
const parser = loadDefaultJapaneseParser();

interface SubtitleProps {
  text: string;
  character: CharacterId;
  durationInFrames: number;
  voiceFile?: string; // モーラタイミングデータ取得用
  emotion?: string; // 感情に応じてスタイル変更
  subtitleStyle?: string; // 字幕に直接適用するTelopStyle ID
}

const BudouXText = ({ text }: { text: string }) => {
  const lines = useMemo(() => {
    return text.split("\n").map((line) => parser.parse(line));
  }, [text]);

  return (
    <>
      {lines.map((segments, lineIndex) => (
        <span key={lineIndex}>
          {segments.map((segment, index) => (
            <span
              key={index}
              style={{
                display: "inline-block",
                whiteSpace: "nowrap",
              }}
            >
              {segment}
            </span>
          ))}
          {lineIndex < lines.length - 1 && <br />}
        </span>
      ))}
    </>
  );
};

// =========================================================
// 字幕分割・改行ロジック（NLPベース）
//
// BudouXの文節境界を候補にしつつ、句読点・括弧・ASCII単語分断回避を
// 合わせてスコアリングし、ページ分割と2行改行を自然な位置に寄せる。
// =========================================================

// ASCII英数字単語の途中かどうか（その位置で切ってはいけない）
const isInsideAsciiWord = (text: string, pos: number): boolean => {
  if (pos <= 0 || pos >= text.length) return false;
  return /[a-zA-Z0-9]/.test(text[pos - 1]) && /[a-zA-Z0-9]/.test(text[pos]);
};

const MANUAL_PAGE_BREAK_PATTERN = /(?:\[\[PAGE\]\]|<PAGE>|[（(]\s*次(?:の)?ページ(?:へ)?\s*[）)])/;
const MANUAL_PAGE_BREAK_PATTERN_GLOBAL = /(?:\[\[PAGE\]\]|<PAGE>|[（(]\s*次(?:の)?ページ(?:へ)?\s*[）)])/g;

const splitManualPages = (text: string): string[] => {
  const normalized = text.replace(/\r\n/g, "\n");
  if (!MANUAL_PAGE_BREAK_PATTERN.test(normalized)) return [text];

  const pages = normalized
    .split(MANUAL_PAGE_BREAK_PATTERN_GLOBAL)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  return pages.length > 0 ? pages : [text];
};

const getBudouXBoundaries = (text: string): Set<number> => {
  const boundaries = new Set<number>();
  let cursor = 0;
  for (const seg of parser.parse(text)) {
    cursor += seg.length;
    if (cursor > 0 && cursor < text.length) {
      boundaries.add(cursor);
    }
  }
  return boundaries;
};

const isBadLineStart = (ch: string | undefined): boolean => {
  if (!ch) return false;
  return /[、。，．！？!?,)\]」』】）ぁぃぅぇぉゃゅょァィゥェォャュョッっー〜]/.test(ch);
};

const isBadLineEnd = (ch: string | undefined): boolean => {
  if (!ch) return false;
  return /[（「『【(［｛〔]/.test(ch);
};

const punctuationScore = (prev: string | undefined): number => {
  if (!prev) return 0;
  if (/[。！？…]/.test(prev)) return 90;
  if (/[」』】）]/.test(prev)) return 70;
  if (/[、，]/.test(prev)) return 45;
  if (/[：:・]/.test(prev)) return 20;
  return 0;
};

const scoreBreak = (
  text: string,
  pos: number,
  targetPos: number,
  boundaries: Set<number>,
): number => {
  if (pos <= 0 || pos >= text.length) return -9999;
  if (isInsideAsciiWord(text, pos)) return -9999;

  const prev = text[pos - 1];
  const next = text[pos];
  let score = 0;

  if (boundaries.has(pos)) score += 55;
  score += punctuationScore(prev);

  if (/[→・×]/.test(next ?? "") && !/[→・×]/.test(prev ?? "")) score += 18;
  if (isBadLineStart(next)) score -= 120;
  if (isBadLineEnd(prev)) score -= 80;

  // ターゲット文字数から離れすぎる候補を抑制
  score -= Math.abs(pos - targetPos) * 2;
  return score;
};

// テキストを最大maxChars文字のページに分割する（自然言語境界優先）
const paginateText = (text: string, maxChars = 30): string[] => {
  if (text.length <= maxChars) return [text];

  const pages: string[] = [];
  let start = 0;

  while (start < text.length) {
    const remaining = text.length - start;
    if (remaining <= maxChars) {
      pages.push(text.slice(start));
      break;
    }

    const slice = text.slice(start);
    const boundaries = getBudouXBoundaries(slice);
    const minPos = Math.max(10, Math.floor(maxChars * 0.55));
    const maxPos = Math.min(remaining - 1, Math.ceil(maxChars * 1.2));
    const targetPos = Math.min(maxChars, remaining - 1);

    let bestPos = -1;
    let bestScore = -9999;
    for (let pos = minPos; pos <= maxPos; pos++) {
      const score = scoreBreak(slice, pos, targetPos, boundaries);
      if (score > bestScore) {
        bestScore = score;
        bestPos = pos;
      }
    }

    if (bestPos <= 0) {
      // フォールバック: maxChars付近でASCII単語分断を回避
      bestPos = Math.min(targetPos, remaining - 1);
      while (bestPos < remaining - 1 && isInsideAsciiWord(slice, bestPos)) bestPos++;
    }

    // 次行頭が句読点になるのを避ける
    const nextChar = slice[bestPos];
    if (nextChar && /[、。，．！？!?,]/.test(nextChar)) {
      bestPos += 1;
    }

    pages.push(slice.slice(0, bestPos));
    start += bestPos;
  }

  return pages;
};

// 1ページに自然な改行位置を挿入する（16文字以上のページのみ）
const insertLineBreak = (text: string): string => {
  // 手動改行が指定されている場合はそのまま使う
  if (text.includes("\n")) return text;

  if (text.length <= 15) return text;

  const boundaries = getBudouXBoundaries(text);
  const half = Math.round(text.length / 2);
  const minPos = Math.max(1, Math.floor(text.length * 0.35));
  const maxPos = Math.min(text.length - 1, Math.ceil(text.length * 0.65));

  let bestPos = -1;
  let bestScore = -9999;

  for (let pos = minPos; pos <= maxPos; pos++) {
    const score = scoreBreak(text, pos, half, boundaries);
    if (score > bestScore) {
      bestScore = score;
      bestPos = pos;
    }
  }

  if (bestPos > 0) {
    return text.slice(0, bestPos) + "\n" + text.slice(bestPos);
  }

  // フォールバック: 中央付近でASCII単語分断を回避
  let fallback = half;
  while (fallback < text.length - 1 && isInsideAsciiWord(text, fallback)) fallback++;
  return text.slice(0, fallback) + "\n" + text.slice(fallback);
};

// テロップスタイルのストローク定義から縁取りシャドウを生成（UniversalTelopと同じロジック）
const generateTextShadowFromStroke = (strokeDef: string | undefined): string => {
  if (!strokeDef || strokeDef === "none") return "";

  const layers = strokeDef.split(",").map((s) => s.trim());
  const shadows: string[] = [];

  layers.forEach((layer) => {
    const parts = layer.split(" ");
    if (parts.length < 2) return;

    const sizeStr = parts[0].replace("px", "");
    const color = parts.slice(1).join(" ");
    const size = parseFloat(sizeStr);

    if (isNaN(size)) return;

    for (let angle = 0; angle < 360; angle += 15) {
      const rad = (angle * Math.PI) / 180;
      const x = Math.cos(rad) * size;
      const y = Math.sin(rad) * size;
      shadows.push(`${x.toFixed(1)}px ${y.toFixed(1)}px 0 ${color}`);
    }
  });

  return shadows.join(", ");
};


export const Subtitle: React.FC<SubtitleProps> = ({ text, character, durationInFrames, voiceFile, emotion, subtitleStyle }) => {
  const frame = useCurrentFrame();

  const { font, colors } = SETTINGS;

  // ページネーション：30文字以内に分割
  const pages = useMemo(() => {
    const manualPages = splitManualPages(text);
    if (manualPages.length > 1) return manualPages;
    if (text.includes("\n")) return [text];
    return paginateText(text, 30);
  }, [text]);

  // 各ページの表示フレーム数を文字数の比率で配分
  // 最低表示フレーム: 約0.5秒 = 15フレーム（短すぎて読めない問題を防ぐ）
  const MIN_PAGE_FRAMES = 15;
  const FADE_FRAMES = 4;
  const totalChars = pages.reduce((sum, p) => sum + p.length, 0);
  const pageDurations = useMemo(() => {
    if (pages.length === 1) return [durationInFrames];
    // まず比率で計算
    const raw = pages.map((p) =>
      Math.max(MIN_PAGE_FRAMES, Math.round((p.length / totalChars) * durationInFrames))
    );
    // 合計がdurationInFramesを超えた場合は最後のページで吸収
    const sum = raw.reduce((a, b) => a + b, 0);
    if (sum !== durationInFrames) {
      raw[raw.length - 1] = Math.max(MIN_PAGE_FRAMES, raw[raw.length - 1] + (durationInFrames - sum));
    }
    return raw;
  }, [pages, durationInFrames, totalChars]);

  // 現在フレームがどのページに属するか計算
  const { currentPageIndex, frameInPage, pageDuration } = useMemo(() => {
    let acc = 0;
    for (let i = 0; i < pageDurations.length; i++) {
      if (frame < acc + pageDurations[i]) {
        return { currentPageIndex: i, frameInPage: frame - acc, pageDuration: pageDurations[i] };
      }
      acc += pageDurations[i];
    }
    // 末尾
    const last = pageDurations.length - 1;
    return { currentPageIndex: last, frameInPage: pageDurations[last] - 1, pageDuration: pageDurations[last] };
  }, [frame, pageDurations]);

  // 改行位置を自然な位置に調整（16文字以上のページのみ）
  const displayText = insertLineBreak(pages[currentPageIndex] ?? text);

  // フェードイン（先頭0→5フレーム）＋フェードアウト（末尾FADE_FRAMESフレーム）
  const fadeIn = interpolate(frameInPage, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frameInPage, [pageDuration - FADE_FRAMES, pageDuration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 最後のページはフェードアウトなし（音声終了まで表示）
  const opacity = currentPageIndex === pages.length - 1 ? fadeIn : Math.min(fadeIn, fadeOut);

  // subtitleStyleが指定されていればそちらを優先、なければ感情から自動選択
  const styleId = subtitleStyle || getTelopStyleForEmotion(emotion, character);

  // フォントサイズ
  const adjustedFontSize = font.size;

  // Pro テロップスタイルかどうかで描画を分岐
  const isPro = isProTelopId(styleId);
  const proLayers = isPro ? getProSubtitleLayers(styleId, adjustedFontSize) : null;

  // 通常スタイル用の定義（Hook はここで呼ぶ）
  const styleDef = TelopStyles[styleId] ?? TelopStyles.character_zundamon;
  const outlineShadow = useMemo(
    () => generateTextShadowFromStroke(styleDef.stroke),
    [styleDef.stroke]
  );

  // Pro スタイルは BudouXText を使いながらスタイルレイヤーを重ねて描画
  if (proLayers) {
    return (
      <div
        style={{
          position: "absolute",
          bottom: 30,
          left: "50%",
          transform: "translateX(-50%)",
          opacity,
          zIndex: 200,
          width: "100%",
          textAlign: "center",
        }}
      >
        {/* Pro フォント定義を注入 */}
        <style>{proTelopFontFaces}</style>
        <div style={{ display: "inline-block", maxWidth: 1400, padding: "0 20px", position: "relative" }}>
          {/* 相対配置の基準レイヤー（最後の rel レイヤー）でサイズを決め、abs レイヤーを重ねる */}
          <span style={{ position: "relative", display: "inline-block" }}>
            {proLayers.map((layer, i) => (
              <span
                key={i}
                style={{
                  ...layer.style,
                  ...(layer.isAbsolute
                    ? { position: "absolute", inset: 0, display: "block" }
                    : { position: "relative", display: "block" }),
                  zIndex: i + 1,
                }}
              >
                <BudouXText text={displayText} />
              </span>
            ))}
          </span>
        </div>
      </div>
    );
  }

  // 通常スタイル（TelopStyles / SubtitleRenderers）の描画

  const finalTextShadow = [outlineShadow, styleDef.shadow].filter(Boolean).join(", ");
  const isGradient = styleDef.color?.includes("gradient");

  const baseStyle: React.CSSProperties = {
    fontSize: adjustedFontSize,
    fontWeight: styleDef.fontWeight ?? 900,
    lineHeight: 1.4,
    fontFamily: styleDef.fontFamily,
    filter: (styleDef as any).filter,
    letterSpacing: styleDef.letterSpacing ?? "0.02em",
  };

  const CustomRenderer = SUBTITLE_RENDERERS[styleId];

  return (
    <div
      style={{
        position: "absolute",
        bottom: 30,
        left: "50%",
        transform: "translateX(-50%)",
        opacity,
        zIndex: 200,
        width: "100%",
        textAlign: "center",
      }}
    >
      <div
        style={{
          display: "inline-block",
          maxWidth: 1400,
          padding: "0 20px",
          position: "relative",
        }}
      >
        {CustomRenderer ? (
          <CustomRenderer text={displayText} fontSize={adjustedFontSize} />
        ) : isGradient ? (
          <div style={{ position: "relative", display: "inline-block" }}>
            <span
              style={{
                ...baseStyle,
                position: "absolute",
                top: 0,
                left: 0,
                color: "transparent",
                textShadow: finalTextShadow,
              }}
            >
              <BudouXText text={displayText} />
            </span>
            <span
              style={{
                ...baseStyle,
                position: "relative",
                backgroundImage: styleDef.color,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
              }}
            >
              <BudouXText text={displayText} />
            </span>
          </div>
        ) : (
          <span
            style={{
              ...baseStyle,
              color: styleDef.color,
              textShadow: finalTextShadow,
              background: styleDef.background,
              padding: styleDef.background ? "0.1em 0.4em" : undefined,
              borderRadius: styleDef.background ? "0.2em" : undefined,
            }}
          >
            <BudouXText text={displayText} />
          </span>
        )}
      </div>
    </div>
  );
};
