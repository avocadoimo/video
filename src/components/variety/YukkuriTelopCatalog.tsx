import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  staticFile,
} from "remotion";
import {DELA_GOTHIC_ONE_FONT_FAMILY} from "../../fonts";

// ============================================
// フォント読み込み
// ============================================
const keiFontFace = `
@font-face {
  font-family: 'KeiFont';
  src: url('${staticFile("fonts/keifont.ttf")}') format('truetype');
  font-weight: normal;
  font-style: normal;
}
`;

// ============================================
// カテゴリ別フォント定数
// ============================================
// Cat1: ナレーションベース — ラグランパンチUBの代替としてけいふぉんと/RocknRoll One
const FONT_NARRATION = `'KeiFont', 'RocknRoll One', 'Noto Sans JP', sans-serif`;
// Cat2: インパクト — 同上 + DelaGothic One
const FONT_IMPACT = `'KeiFont', ${DELA_GOTHIC_ONE_FONT_FAMILY}, 'Noto Sans JP', sans-serif`;
// Cat3: システム補足 — ヒラギノ角ゴの代替としてNoto Sans JP Black
const FONT_SYSTEM = `'Noto Sans JP', sans-serif`;
// Cat4: ツッコミ — 丸ゴシック
const FONT_TSUKKOMI = `'M PLUS Rounded 1c', 'Noto Sans JP', sans-serif`;
// Cat5: ホラー — 明朝体
const FONT_HORROR = `'Shippori Mincho', serif`;
// Cat6: 情報 — Impact風
const FONT_INFO_NUM = `'Impact', 'Arial Black', sans-serif`;
const FONT_INFO_UNIT = `'Noto Sans JP', sans-serif`;

// ============================================
// カラーレシピ（ユーザー分析準拠）
// ============================================
const COLOR = {
  // Cat1 ナレーション
  narr_fill: "#FFFFFF",
  narr_red_border: "#D90000",
  narr_blue_border: "#003399",
  narr_gold_border: "#DAA520",
  narr_outer: "#000000",
  // Cat2 インパクト
  impact_gold_top: "#FFD700",
  impact_gold_bottom: "#CC8800",
  impact_stamp_red: "#CC0000",
  // Cat3 システム補足
  sys_red_bg: "#8B0000",
  sys_navy_bg: "#0A1628",
  sys_gold_border: "#DAA520",
  sys_text: "#FFFFFF",
  // Cat4 ツッコミ
  tsukkomi_yellow: "#FFFF00",
  tsukkomi_white: "#FFFFFF",
  tsukkomi_shadow: "#000000",
  // Cat5 ホラー
  horror_black: "#1a1a1a",
  horror_purple: "#4B0082",
  horror_red_bleed: "#8B0000",
  // Cat6 情報
  info_yellow_num: "#FFD700",
  info_white_unit: "#FFFFFF",
};

// ============================================
// 型定義
// ============================================
interface CatalogItem {
  id: string;
  category: string;
  title: string;
  description: string;
  render: React.FC;
}

// ============================================
// text-shadow 生成ユーティリティ
// ============================================
function strokeShadow(
  size: number,
  color: string,
  step: number = 15
): string {
  const shadows: string[] = [];
  for (let angle = 0; angle < 360; angle += step) {
    const rad = (angle * Math.PI) / 180;
    shadows.push(
      `${(Math.cos(rad) * size).toFixed(1)}px ${(Math.sin(rad) * size).toFixed(1)}px 0 ${color}`
    );
  }
  return shadows.join(", ");
}

function tripleStrokeShadow(
  innerSize: number,
  innerColor: string,
  outerSize: number,
  outerColor: string
): string {
  return `${strokeShadow(innerSize, innerColor)}, ${strokeShadow(outerSize, outerColor)}`;
}

// ============================================
// Cat1 ナレーションベース — 白塗り+色縁取り+黒外縁
// ============================================
const NarrationText: React.FC<{
  text: string;
  borderColor?: string;
  fontSize?: number;
  top?: string;
}> = ({ text, borderColor = COLOR.narr_red_border, fontSize = 76, top }) => (
  <div
    style={{
      position: "absolute",
      bottom: top ? undefined : 40,
      top: top || undefined,
      left: 0,
      right: 0,
      textAlign: "center",
      zIndex: 10,
    }}
  >
    <span
      style={{
        fontFamily: FONT_NARRATION,
        fontSize,
        fontWeight: 900,
        color: COLOR.narr_fill,
        textShadow: tripleStrokeShadow(6, borderColor, 10, COLOR.narr_outer),
        lineHeight: 1.3,
      }}
    >
      {text}
    </span>
  </div>
);

// 色分けワード版（ナレーションの一部の単語だけ色を変える）
interface ColoredSegment {
  text: string;
  borderColor: string;
  fillColor?: string;
}
const NarrationColorful: React.FC<{
  segments: ColoredSegment[];
  fontSize?: number;
  bottom?: number;
}> = ({ segments, fontSize = 76, bottom = 40 }) => (
  <div
    style={{
      position: "absolute",
      bottom,
      left: 0,
      right: 0,
      textAlign: "center",
      zIndex: 10,
    }}
  >
    {segments.map((seg, i) => (
      <span
        key={i}
        style={{
          fontFamily: FONT_NARRATION,
          fontSize,
          fontWeight: 900,
          color: seg.fillColor || COLOR.narr_fill,
          textShadow: tripleStrokeShadow(6, seg.borderColor, 10, COLOR.narr_outer),
        }}
      >
        {seg.text}
      </span>
    ))}
  </div>
);

// ============================================
// Cat2 インパクト — 金グラデ/スタンプ/シェイク
// ============================================
const ImpactGold: React.FC<{
  text: string;
  fontSize?: number;
  subText?: string;
}> = ({ text, fontSize = 130, subText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 8, stiffness: 100 } });
  return (
    <div
      style={{
        position: "absolute",
        top: "38%",
        left: "50%",
        transform: `translate(-50%, -50%) scale(${s})`,
        textAlign: "center",
        zIndex: 100,
      }}
    >
      <div style={{ position: "relative" }}>
        {/* 縁取りレイヤー */}
        <span
          style={{
            fontFamily: FONT_IMPACT,
            fontSize,
            fontWeight: 900,
            color: "transparent",
            textShadow: tripleStrokeShadow(8, "#FFFFFF", 14, "#000000"),
            position: "absolute",
            top: 0,
            left: 0,
            zIndex: -1,
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </span>
        {/* 金グラデーションレイヤー */}
        <span
          style={{
            fontFamily: FONT_IMPACT,
            fontSize,
            fontWeight: 900,
            backgroundImage: `linear-gradient(180deg, ${COLOR.impact_gold_top} 0%, ${COLOR.impact_gold_bottom} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            whiteSpace: "nowrap",
            filter: "drop-shadow(0 0 20px rgba(255,215,0,0.6))",
          }}
        >
          {text}
        </span>
      </div>
      {subText && (
        <div
          style={{
            fontFamily: FONT_NARRATION,
            fontSize: fontSize * 0.4,
            fontWeight: 900,
            color: "#FFFFFF",
            textShadow: strokeShadow(4, "#000000"),
            marginTop: 10,
          }}
        >
          {subText}
        </div>
      )}
    </div>
  );
};

const ImpactStamp: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
}> = ({ text, fontSize = 120, color = COLOR.impact_stamp_red }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // スタンプ: 0→1.3→1.0 の叩きつけ
  const scale = spring({ frame, fps, config: { damping: 6, stiffness: 200, mass: 0.8 } });
  return (
    <div
      style={{
        position: "absolute",
        top: "40%",
        left: "50%",
        transform: `translate(-50%, -50%) scale(${scale}) rotate(-8deg)`,
        textAlign: "center",
        zIndex: 100,
      }}
    >
      <span
        style={{
          fontFamily: FONT_IMPACT,
          fontSize,
          fontWeight: 900,
          color,
          textShadow: tripleStrokeShadow(10, "#FFFFFF", 16, "#000000"),
          letterSpacing: "0.08em",
        }}
      >
        {text}
      </span>
    </div>
  );
};

const ImpactShake: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
}> = ({ text, fontSize = 110, color = "#FF2222" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 10, stiffness: 120 } });
  const shakeX = frame > 5 ? Math.sin(frame * 1.5) * 4 : 0;
  const shakeY = frame > 5 ? Math.cos(frame * 2) * 3 : 0;
  return (
    <div
      style={{
        position: "absolute",
        top: "40%",
        left: "50%",
        transform: `translate(calc(-50% + ${shakeX}px), calc(-50% + ${shakeY}px)) scale(${s})`,
        textAlign: "center",
        zIndex: 100,
      }}
    >
      <span
        style={{
          fontFamily: FONT_IMPACT,
          fontSize,
          fontWeight: 900,
          color,
          textShadow: `${tripleStrokeShadow(8, "#FFFFFF", 14, "#000000")}, 0 0 40px rgba(255,0,0,0.5)`,
        }}
      >
        {text}
      </span>
    </div>
  );
};

// ============================================
// Cat3 システム補足 — グラデ背景BOX+金ボーダー
// ============================================
const SystemBox: React.FC<{
  text: string;
  bgGradient?: string;
  borderColor?: string;
  position?: "top-right" | "top-left" | "top-center" | "center";
  fontSize?: number;
  subText?: string;
}> = ({
  text,
  bgGradient = `linear-gradient(180deg, ${COLOR.sys_red_bg} 0%, #5A0000 100%)`,
  borderColor = COLOR.sys_gold_border,
  position = "top-right",
  fontSize = 38,
  subText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // slide-in animation
  const slideIn = interpolate(frame, [0, 12], [position.includes("right") ? 100 : -100, 0], {
    extrapolateRight: "clamp",
  });

  const posStyle: React.CSSProperties =
    position === "top-right"
      ? { top: 25, right: 25 }
      : position === "top-left"
        ? { top: 25, left: 25 }
        : position === "top-center"
          ? { top: 25, left: "50%", transform: `translateX(calc(-50% + ${slideIn}px))` }
          : { top: "50%", left: "50%", transform: `translate(calc(-50% + ${slideIn}px), -50%)` };

  return (
    <div
      style={{
        position: "absolute",
        ...posStyle,
        transform: posStyle.transform || `translateX(${slideIn}px)`,
        background: bgGradient,
        padding: "12px 28px",
        borderRadius: 8,
        border: `3px solid ${borderColor}`,
        zIndex: 200,
      }}
    >
      <span
        style={{
          fontFamily: FONT_SYSTEM,
          fontSize,
          fontWeight: 900,
          color: COLOR.sys_text,
          textShadow: strokeShadow(2, "#000"),
        }}
      >
        {text}
      </span>
      {subText && (
        <div
          style={{
            fontFamily: FONT_SYSTEM,
            fontSize: fontSize * 0.6,
            color: "#CCC",
            marginTop: 4,
          }}
        >
          {subText}
        </div>
      )}
    </div>
  );
};

// ============================================
// Cat4 ツッコミ — ※付き、フェードイン
// ============================================
const TsukkomiFade: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  position?: "bottom" | "top" | "center";
}> = ({ text, fontSize = 48, color = COLOR.tsukkomi_yellow, position = "bottom" }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const posStyle: React.CSSProperties =
    position === "bottom"
      ? { bottom: 160, left: 0, right: 0 }
      : position === "top"
        ? { top: 80, left: 0, right: 0 }
        : { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
  return (
    <div
      style={{
        position: "absolute",
        ...posStyle,
        textAlign: "center",
        opacity,
        zIndex: 150,
      }}
    >
      <span
        style={{
          fontFamily: FONT_TSUKKOMI,
          fontSize,
          fontWeight: 700,
          color,
          textShadow: strokeShadow(4, COLOR.tsukkomi_shadow),
        }}
      >
        {text}
      </span>
    </div>
  );
};

// ============================================
// Cat5 ホラー — ウィグル/グリッチ
// ============================================
const HorrorText: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  wiggle?: boolean;
}> = ({ text, fontSize = 90, color = COLOR.horror_black, wiggle = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const wiggleX = wiggle ? Math.sin(frame * 0.7) * 3 : 0;
  const wiggleY = wiggle ? Math.cos(frame * 0.9) * 2 : 0;
  // 文字の滲み効果（赤ブリード）
  const bleedOpacity = wiggle ? 0.4 + Math.sin(frame * 0.3) * 0.2 : 0.4;

  return (
    <div
      style={{
        position: "absolute",
        top: "40%",
        left: "50%",
        transform: `translate(calc(-50% + ${wiggleX}px), calc(-50% + ${wiggleY}px))`,
        textAlign: "center",
        opacity,
        zIndex: 100,
      }}
    >
      {/* 赤ブリードレイヤー（背後にずらして表示） */}
      <span
        style={{
          fontFamily: FONT_HORROR,
          fontSize,
          fontWeight: 900,
          color: COLOR.horror_red_bleed,
          position: "absolute",
          top: 2,
          left: 3,
          opacity: bleedOpacity,
          filter: "blur(2px)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
      {/* メインテキスト */}
      <span
        style={{
          fontFamily: FONT_HORROR,
          fontSize,
          fontWeight: 900,
          color,
          textShadow: `0 0 10px ${COLOR.horror_purple}, ${strokeShadow(3, "rgba(75,0,130,0.5)")}`,
          whiteSpace: "nowrap",
          position: "relative",
        }}
      >
        {text}
      </span>
    </div>
  );
};

// ============================================
// Cat6 情報 — カウンター/リスト
// ============================================
const CounterDisplay: React.FC<{
  number: string;
  unit: string;
  label?: string;
  fontSize?: number;
}> = ({ number, unit, label, fontSize = 120 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 10, stiffness: 100 } });
  return (
    <div
      style={{
        position: "absolute",
        top: "38%",
        left: "50%",
        transform: `translate(-50%, -50%) scale(${s})`,
        textAlign: "center",
        zIndex: 100,
      }}
    >
      {label && (
        <div
          style={{
            fontFamily: FONT_SYSTEM,
            fontSize: 36,
            fontWeight: 700,
            color: "#CCCCCC",
            marginBottom: 10,
          }}
        >
          {label}
        </div>
      )}
      <div>
        <span
          style={{
            fontFamily: FONT_INFO_NUM,
            fontSize,
            fontWeight: 900,
            color: COLOR.info_yellow_num,
            textShadow: `${strokeShadow(6, "#000")}, 0 0 20px rgba(255,215,0,0.5)`,
            letterSpacing: "0.02em",
          }}
        >
          {number}
        </span>
        <span
          style={{
            fontFamily: FONT_INFO_UNIT,
            fontSize: fontSize * 0.45,
            fontWeight: 900,
            color: COLOR.info_white_unit,
            textShadow: strokeShadow(4, "#000"),
            marginLeft: 8,
          }}
        >
          {unit}
        </span>
      </div>
    </div>
  );
};

// ============================================
// 共通: カテゴリヘッダー
// ============================================
const CategoryHeader: React.FC<{ category: string; color: string }> = ({ category, color }) => (
  <div
    style={{
      position: "absolute",
      top: 15,
      left: 15,
      background: color,
      padding: "6px 18px",
      borderRadius: 6,
      zIndex: 300,
    }}
  >
    <span
      style={{
        fontFamily: FONT_SYSTEM,
        fontSize: 22,
        fontWeight: 900,
        color: "#FFFFFF",
      }}
    >
      {category}
    </span>
  </div>
);

// ============================================
// 30パターン カタログ（6カテゴリ分類）
// ============================================
const catalogItems: CatalogItem[] = [
  // ===============================================
  // Cat1: ナレーションベース (基本字幕)
  //   フォント: けいふぉんと/RocknRoll One
  //   色: 白塗り + 赤/青/金縁取り + 黒外縁
  // ===============================================
  {
    id: "cat1_red_border",
    category: "Cat1: ナレーション",
    title: "白塗り＋赤縁取り",
    description: "最も基本的なナレーション字幕。白文字+赤ボーダー+黒外縁",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#222" }}>
        <CategoryHeader category="Cat1: ナレーション" color="#D90000" />
        <NarrationText
          text="えんえんトンネルの距離を検証する"
          borderColor={COLOR.narr_red_border}
        />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat1_blue_border",
    category: "Cat1: ナレーション",
    title: "白塗り＋青縁取り",
    description: "冷静な解説・補足シーンに。白文字+青ボーダー",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#1a1a2e" }}>
        <CategoryHeader category="Cat1: ナレーション" color="#003399" />
        <NarrationText
          text="この仕様は初代から変わっていない"
          borderColor={COLOR.narr_blue_border}
        />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat1_gold_border",
    category: "Cat1: ナレーション",
    title: "白塗り＋金縁取り",
    description: "特別な情報、重要ポイントに。白文字+金ボーダー",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#1a0a00" }}>
        <CategoryHeader category="Cat1: ナレーション" color="#DAA520" />
        <NarrationText
          text="遂にカンストの瞬間が訪れた"
          borderColor={COLOR.narr_gold_border}
        />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat1_multicolor",
    category: "Cat1: ナレーション",
    title: "単語ごと縁色変え",
    description: "主語=青、述語=赤、数値=金で色分け",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#222" }}>
        <CategoryHeader category="Cat1: ナレーション" color="#D90000" />
        <NarrationColorful
          segments={[
            { text: "距離延長NPCは", borderColor: COLOR.narr_blue_border },
            { text: "向こう側から", borderColor: COLOR.narr_red_border },
            { text: "歩いてくる", borderColor: COLOR.narr_gold_border },
          ]}
        />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat1_two_line",
    category: "Cat1: ナレーション",
    title: "2行ナレーション",
    description: "上下2段の白文字。説明が長い場合に",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#1a1a2e" }}>
        <CategoryHeader category="Cat1: ナレーション" color="#D90000" />
        <div
          style={{
            position: "absolute",
            bottom: 20,
            left: 0,
            right: 0,
            textAlign: "center",
          }}
        >
          <div>
            <span
              style={{
                fontFamily: FONT_NARRATION,
                fontSize: 64,
                fontWeight: 900,
                color: COLOR.narr_fill,
                textShadow: tripleStrokeShadow(5, COLOR.narr_red_border, 9, COLOR.narr_outer),
              }}
            >
              何回入ったかで
            </span>
          </div>
          <div>
            <span
              style={{
                fontFamily: FONT_NARRATION,
                fontSize: 64,
                fontWeight: 900,
                color: COLOR.narr_fill,
                textShadow: tripleStrokeShadow(5, COLOR.narr_red_border, 9, COLOR.narr_outer),
              }}
            >
              距離上限が決まる
            </span>
          </div>
        </div>
      </AbsoluteFill>
    ),
  },

  // ===============================================
  // Cat2: インパクトテロップ
  //   金グラデーション、スタンプ、シェイクアニメーション
  // ===============================================
  {
    id: "cat2_gold_gradient",
    category: "Cat2: インパクト",
    title: "金グラデーション",
    description: "クライマックスの決め台詞に。金to橙のグラデーション＋レンズフレア",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#0a0a1a" }}>
        <CategoryHeader category="Cat2: インパクト" color="#CC8800" />
        <ImpactGold text="遂にその時が" subText="トータル61日目" />
        {/* レンズフレア */}
        <div
          style={{
            position: "absolute",
            top: "36%",
            left: "5%",
            width: 700,
            height: 3,
            background: "linear-gradient(90deg, transparent, #FFD700, transparent)",
            opacity: 0.7,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "36%",
            right: "5%",
            width: 700,
            height: 3,
            background: "linear-gradient(90deg, transparent, #FFD700, transparent)",
            opacity: 0.7,
          }}
        />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat2_stamp",
    category: "Cat2: インパクト",
    title: "スタンプ（叩きつけ）",
    description: "強い主張・断言。叩きつけるように登場して微回転",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#111" }}>
        <CategoryHeader category="Cat2: インパクト" color="#CC0000" />
        <ImpactStamp text="当然です" />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat2_shake",
    category: "Cat2: インパクト",
    title: "シェイク（振動）",
    description: "衝撃・ツッコミに。登場後に小刻みに振動する赤テロップ",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
        <CategoryHeader category="Cat2: インパクト" color="#CC0000" />
        <ImpactShake text="チャレンジは失敗" />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat2_red_big",
    category: "Cat2: インパクト",
    title: "巨大赤テキスト",
    description: "画面下部を支配する巨大な赤文字。重大発表に",
    render: () => {
      const frame = useCurrentFrame();
      const { fps } = useVideoConfig();
      const s = spring({ frame, fps, config: { damping: 8, stiffness: 100 } });
      return (
        <AbsoluteFill style={{ backgroundColor: "#111" }}>
          <CategoryHeader category="Cat2: インパクト" color="#CC0000" />
          <div
            style={{
              position: "absolute",
              bottom: 30,
              left: 0,
              right: 0,
              textAlign: "center",
              transform: `scale(${s})`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_IMPACT,
                fontSize: 100,
                fontWeight: 900,
                color: "#FF2222",
                textShadow: `${tripleStrokeShadow(10, "#FFFFFF", 16, "#000000")}, 0 0 30px rgba(255,255,0,0.4)`,
              }}
            >
              どんどん<span style={{ color: "#FFD700" }}>距離</span>を延長できる
            </span>
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    id: "cat2_cyan_vs_red",
    category: "Cat2: インパクト",
    title: "シアン×赤の対比",
    description: "2色対比で概念の衝突を表現。上=シアン、下=赤",
    render: () => {
      const frame = useCurrentFrame();
      const { fps } = useVideoConfig();
      const s = spring({ frame, fps, config: { damping: 10, stiffness: 120 } });
      return (
        <AbsoluteFill style={{ backgroundColor: "#0a0a1a" }}>
          <CategoryHeader category="Cat2: インパクト" color="#CC0000" />
          <div
            style={{
              position: "absolute",
              top: "38%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${s})`,
              textAlign: "center",
              zIndex: 100,
            }}
          >
            <div>
              <span
                style={{
                  fontFamily: FONT_IMPACT,
                  fontSize: 90,
                  fontWeight: 900,
                  color: "#00E5FF",
                  textShadow: tripleStrokeShadow(8, "#FFFFFF", 14, "#000000"),
                }}
              >
                カンスト配信
              </span>
            </div>
            <div>
              <span
                style={{
                  fontFamily: FONT_IMPACT,
                  fontSize: 170,
                  fontWeight: 900,
                  color: "#FF2222",
                  textShadow: `${tripleStrokeShadow(10, "#FFFFFF", 16, "#000000")}, 4px 8px 0 rgba(0,0,0,0.7)`,
                }}
              >
                最終日
              </span>
            </div>
          </div>
        </AbsoluteFill>
      );
    },
  },

  // ===============================================
  // Cat3: システム補足（解説）
  //   フォント: Noto Sans JP Black
  //   赤/ネイビーグラデ背景＋金ボーダーBOX
  //   slide-in アニメーション
  // ===============================================
  {
    id: "cat3_red_box",
    category: "Cat3: システム補足",
    title: "赤背景BOX（右上）",
    description: "赤グラデ背景+金ボーダー。コーナー名やカテゴリ表示に",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#222" }}>
        <CategoryHeader category="Cat3: システム補足" color="#0A1628" />
        <SystemBox
          text="距離の延ばし方"
          bgGradient={`linear-gradient(180deg, ${COLOR.sys_red_bg} 0%, #5A0000 100%)`}
          position="top-right"
        />
        <NarrationText text="まずは基本を確認していく" />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat3_navy_box",
    category: "Cat3: システム補足",
    title: "ネイビー背景BOX（右上）",
    description: "紺色グラデ背景+金ボーダー。サブ情報・章表示に",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#222" }}>
        <CategoryHeader category="Cat3: システム補足" color="#0A1628" />
        <SystemBox
          text="検証結果"
          bgGradient={`linear-gradient(180deg, ${COLOR.sys_navy_bg} 0%, #000A1E 100%)`}
          position="top-right"
        />
        <NarrationText text="最後に結論を述べる" />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat3_title_box",
    category: "Cat3: システム補足",
    title: "タイトルBOX（左上）",
    description: "赤背景+金文字。動画タイトル・企画名に",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#222" }}>
        <CategoryHeader category="Cat3: システム補足" color="#0A1628" />
        <div
          style={{
            position: "absolute",
            top: 60,
            left: 25,
            background: `linear-gradient(180deg, ${COLOR.sys_red_bg} 0%, #5A0000 100%)`,
            padding: "12px 32px",
            borderRadius: 20,
            border: `3px solid ${COLOR.sys_gold_border}`,
            zIndex: 200,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SYSTEM,
              fontSize: 44,
              fontWeight: 900,
              color: "#FFD700",
              textShadow: strokeShadow(3, "#000"),
            }}
          >
            えんえんトンネルカンスト
          </span>
        </div>
        <NarrationText text="本日の企画はこちら" />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat3_badge_label",
    category: "Cat3: システム補足",
    title: "バッジラベル（紺+金）",
    description: "番号付きバッジ。手順や項目番号の表示に",
    render: () => {
      const frame = useCurrentFrame();
      const { fps } = useVideoConfig();
      const s = spring({ frame, fps, config: { damping: 10, stiffness: 120 } });
      return (
        <AbsoluteFill style={{ backgroundColor: "#1a1a2e" }}>
          <CategoryHeader category="Cat3: システム補足" color="#0A1628" />
          <div
            style={{
              position: "absolute",
              top: "30%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${s})`,
              textAlign: "center",
            }}
          >
            <div
              style={{
                background: `linear-gradient(180deg, #1565C0 0%, #0D47A1 100%)`,
                border: `4px solid ${COLOR.sys_gold_border}`,
                borderRadius: 20,
                padding: "12px 40px",
                display: "inline-block",
                marginBottom: 15,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SYSTEM,
                  fontSize: 50,
                  fontWeight: 900,
                  color: "#FFD700",
                  textShadow: strokeShadow(3, "#000"),
                }}
              >
                NPCとの会話
              </span>
            </div>
            <div>
              <span
                style={{
                  fontFamily: FONT_NARRATION,
                  fontSize: 100,
                  fontWeight: 900,
                  color: "#FF8C00",
                  textShadow: tripleStrokeShadow(8, "#FFFFFF", 14, "#000000"),
                }}
              >
                距離＋500m
              </span>
            </div>
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    id: "cat3_graph_header",
    category: "Cat3: システム補足",
    title: "グラフヘッダー（ニュース風）",
    description: "赤帯+金下線のニュース風ヘッダー。データ可視化に",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#d0d0d0" }}>
        <CategoryHeader category="Cat3: システム補足" color="#0A1628" />
        {/* 赤ヘッダー */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            background: `linear-gradient(180deg, #CC0000 0%, #880000 100%)`,
            padding: "14px 0",
            textAlign: "center",
            borderBottom: `3px solid ${COLOR.sys_gold_border}`,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SYSTEM,
              fontSize: 48,
              fontWeight: 900,
              color: "#FFFFFF",
              textShadow: strokeShadow(3, "#000"),
            }}
          >
            配信最終日の同時接続者数の推移
          </span>
        </div>
        {/* グラフエリア */}
        <div
          style={{
            position: "absolute",
            top: 90,
            left: 40,
            right: 40,
            bottom: 40,
            background: "#FFF",
            borderRadius: 8,
            border: "2px solid #CCC",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            padding: "20px 40px",
            gap: 40,
          }}
        >
          {[10, 30, 45, 55, 40, 60, 80].map((h, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div
                style={{
                  width: 60,
                  height: h * 5,
                  background: "#CC0000",
                  borderRadius: "4px 4px 0 0",
                }}
              />
              <div
                style={{
                  fontFamily: FONT_SYSTEM,
                  fontSize: 18,
                  color: "#666",
                  marginTop: 5,
                }}
              >
                {i}時間
              </div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    ),
  },

  // ===============================================
  // Cat4: ツッコミ（編集者コメント）
  //   フォント: M PLUS Rounded 1c
  //   黄色/白、※プレフィックス
  //   フェードインアニメーション
  // ===============================================
  {
    id: "cat4_yellow_comment",
    category: "Cat4: ツッコミ",
    title: "※黄色コメント",
    description: "編集者の突っ込み。※付きの黄色テキスト",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#222" }}>
        <CategoryHeader category="Cat4: ツッコミ" color="#B8860B" />
        <NarrationText text="これで完璧に準備が整った" />
        <TsukkomiFade text="※全然整ってない" color={COLOR.tsukkomi_yellow} />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat4_white_comment",
    category: "Cat4: ツッコミ",
    title: "※白コメント",
    description: "穏やかな補足ツッコミ。白テキスト",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#222" }}>
        <CategoryHeader category="Cat4: ツッコミ" color="#B8860B" />
        <NarrationText text="この方法が最も効率的だ" />
        <TsukkomiFade text="※諸説あります" color={COLOR.tsukkomi_white} />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat4_big_tsukkomi",
    category: "Cat4: ツッコミ",
    title: "大きめツッコミ",
    description: "強めの突っ込み。フォントサイズ大+黄色",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#111" }}>
        <CategoryHeader category="Cat4: ツッコミ" color="#B8860B" />
        <NarrationText text="100万円で購入した" borderColor={COLOR.narr_red_border} />
        <TsukkomiFade
          text="※買いすぎ"
          fontSize={72}
          color={COLOR.tsukkomi_yellow}
          position="center"
        />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat4_multi_line",
    category: "Cat4: ツッコミ",
    title: "複数行ツッコミ",
    description: "2行にわたるツッコミコメント",
    render: () => {
      const frame = useCurrentFrame();
      const opacity1 = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
      const opacity2 = interpolate(frame, [15, 25], [0, 1], { extrapolateRight: "clamp" });
      return (
        <AbsoluteFill style={{ backgroundColor: "#222" }}>
          <CategoryHeader category="Cat4: ツッコミ" color="#B8860B" />
          <NarrationText text="これでうまくいくはずだ" />
          <div
            style={{
              position: "absolute",
              bottom: 180,
              left: 0,
              right: 0,
              textAlign: "center",
            }}
          >
            <div style={{ opacity: opacity1, marginBottom: 8 }}>
              <span
                style={{
                  fontFamily: FONT_TSUKKOMI,
                  fontSize: 44,
                  fontWeight: 700,
                  color: COLOR.tsukkomi_yellow,
                  textShadow: strokeShadow(4, "#000"),
                }}
              >
                ※うまくいきませんでした
              </span>
            </div>
            <div style={{ opacity: opacity2 }}>
              <span
                style={{
                  fontFamily: FONT_TSUKKOMI,
                  fontSize: 36,
                  fontWeight: 700,
                  color: COLOR.tsukkomi_white,
                  textShadow: strokeShadow(3, "#000"),
                }}
              >
                ※3回目の挑戦で成功
              </span>
            </div>
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    id: "cat4_arrow_tsukkomi",
    category: "Cat4: ツッコミ",
    title: "矢印付きツッコミ",
    description: "赤矢印で画面要素を指しつつツッコミ",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#333" }}>
        <CategoryHeader category="Cat4: ツッコミ" color="#B8860B" />
        {/* 赤い矢印 */}
        <div
          style={{
            position: "absolute",
            top: "35%",
            left: 60,
            background: "#CC0000",
            padding: "12px 30px 12px 20px",
            clipPath: "polygon(0 0, 80% 0, 100% 50%, 80% 100%, 0 100%)",
            minWidth: 200,
          }}
        >
          <span
            style={{
              fontFamily: FONT_TSUKKOMI,
              fontSize: 50,
              fontWeight: 900,
              color: "#FFFFFF",
              textShadow: strokeShadow(3, "#000"),
            }}
          >
            これ→
          </span>
        </div>
        <NarrationText text="まずは左側にある怪しい扉" borderColor={COLOR.narr_blue_border} />
      </AbsoluteFill>
    ),
  },

  // ===============================================
  // Cat5: ホラー/警告
  //   フォント: Shippori Mincho (明朝体)
  //   黒/紫塗り＋赤ブリード、ウィグルアニメーション
  // ===============================================
  {
    id: "cat5_wiggle_black",
    category: "Cat5: ホラー",
    title: "黒文字ウィグル",
    description: "不穏な伏線。黒文字が微妙に揺れ、赤い滲みが背後に",
    render: () => (
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, #2a2a2a 0%, #0a0a0a 100%)",
        }}
      >
        <CategoryHeader category="Cat5: ホラー" color="#4B0082" />
        <HorrorText text="今回は決して開けてはいけない" />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat5_purple_fill",
    category: "Cat5: ホラー",
    title: "紫文字＋赤滲み",
    description: "呪い・怪異の演出に。紫文字に赤ブリード",
    render: () => (
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at center, #1a0030 0%, #000 100%)",
        }}
      >
        <CategoryHeader category="Cat5: ホラー" color="#4B0082" />
        <HorrorText text="その正体は…" color={COLOR.horror_purple} fontSize={110} />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat5_danger_stripe",
    category: "Cat5: ホラー",
    title: "黄黒ストライプ警告",
    description: "危険要素の紹介。黄黒ストライプバー付き",
    render: () => {
      const frame = useCurrentFrame();
      const { fps } = useVideoConfig();
      const s = spring({ frame, fps, config: { damping: 8, stiffness: 100 } });
      return (
        <AbsoluteFill style={{ backgroundColor: "#2a1a0a" }}>
          <CategoryHeader category="Cat5: ホラー" color="#4B0082" />
          {/* 黄黒ストライプバー（上下） */}
          <div
            style={{
              position: "absolute",
              top: "30%",
              left: 0,
              right: 0,
              height: 12,
              background:
                "repeating-linear-gradient(45deg, #FFD700, #FFD700 10px, #000 10px, #000 20px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "60%",
              left: 0,
              right: 0,
              height: 12,
              background:
                "repeating-linear-gradient(45deg, #FFD700, #FFD700 10px, #000 10px, #000 20px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "45%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${s})`,
              textAlign: "center",
            }}
          >
            <span
              style={{
                fontFamily: FONT_HORROR,
                fontSize: 80,
                fontWeight: 900,
                color: "#FF2222",
                textShadow: `${tripleStrokeShadow(8, "#FFFFFF", 14, "#000")}, 0 0 30px rgba(255,0,0,0.5)`,
              }}
            >
              危険なスイッチ
            </span>
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    id: "cat5_scene_transition",
    category: "Cat5: ホラー",
    title: "黒背景シーン転換",
    description: "真っ黒に白文字のシーン転換。不穏な場面切替に",
    render: () => {
      const frame = useCurrentFrame();
      const opacity = interpolate(frame, [0, 15], [0, 1], {
        extrapolateRight: "clamp",
      });
      return (
        <AbsoluteFill
          style={{ backgroundColor: "#000", opacity, justifyContent: "center", alignItems: "center" }}
        >
          <CategoryHeader category="Cat5: ホラー" color="#4B0082" />
          <span
            style={{
              fontFamily: FONT_HORROR,
              fontSize: 100,
              fontWeight: 900,
              color: "#FFFFFF",
              textShadow: strokeShadow(5, "rgba(255,255,255,0.2)"),
            }}
          >
            本題に戻ります
          </span>
        </AbsoluteFill>
      );
    },
  },
  {
    id: "cat5_glitch",
    category: "Cat5: ホラー",
    title: "グリッチ（色ズレ）",
    description: "デジタルノイズ風の色ズレ。壊れた演出に",
    render: () => {
      const frame = useCurrentFrame();
      const glitchX = Math.sin(frame * 2) * 5;
      const glitchX2 = Math.cos(frame * 2.5) * 5;
      const opacity = interpolate(frame, [0, 10], [0, 1], {
        extrapolateRight: "clamp",
      });
      return (
        <AbsoluteFill
          style={{
            backgroundColor: "#0a0a0a",
            opacity,
          }}
        >
          <CategoryHeader category="Cat5: ホラー" color="#4B0082" />
          <div
            style={{
              position: "absolute",
              top: "40%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              textAlign: "center",
            }}
          >
            {/* 赤レイヤー（左にずれ） */}
            <span
              style={{
                fontFamily: FONT_HORROR,
                fontSize: 90,
                fontWeight: 900,
                color: "rgba(255,0,0,0.5)",
                position: "absolute",
                top: 0,
                left: glitchX,
                whiteSpace: "nowrap",
              }}
            >
              データが壊れています
            </span>
            {/* シアンレイヤー（右にずれ） */}
            <span
              style={{
                fontFamily: FONT_HORROR,
                fontSize: 90,
                fontWeight: 900,
                color: "rgba(0,255,255,0.5)",
                position: "absolute",
                top: 0,
                left: glitchX2,
                whiteSpace: "nowrap",
              }}
            >
              データが壊れています
            </span>
            {/* 白メインレイヤー */}
            <span
              style={{
                fontFamily: FONT_HORROR,
                fontSize: 90,
                fontWeight: 900,
                color: "#FFFFFF",
                position: "relative",
                whiteSpace: "nowrap",
              }}
            >
              データが壊れています
            </span>
          </div>
        </AbsoluteFill>
      );
    },
  },

  // ===============================================
  // Cat6: 情報リスト/カウンター
  //   数字: Impact風（黄色）
  //   単位: Noto Sans JP（白）
  //   カウントアップ、リスト表示
  // ===============================================
  {
    id: "cat6_counter_basic",
    category: "Cat6: 情報",
    title: "距離カウンター",
    description: "黄色数字+白単位の基本カウンター",
    render: () => (
      <AbsoluteFill style={{ backgroundColor: "#1a1a2e" }}>
        <CategoryHeader category="Cat6: 情報" color="#1565C0" />
        <CounterDisplay number="999,999" unit="m" label="最終到達距離" />
      </AbsoluteFill>
    ),
  },
  {
    id: "cat6_counter_countup",
    category: "Cat6: 情報",
    title: "カウントアップ",
    description: "数字が0から目標値まで増える演出",
    render: () => {
      const frame = useCurrentFrame();
      const { fps } = useVideoConfig();
      const progress = interpolate(frame, [0, fps * 2], [0, 1], {
        extrapolateRight: "clamp",
      });
      const targetNum = 40000;
      const current = Math.floor(targetNum * progress);
      const s = spring({ frame, fps, config: { damping: 10, stiffness: 80 } });
      return (
        <AbsoluteFill style={{ backgroundColor: "#0a0a2e" }}>
          <CategoryHeader category="Cat6: 情報" color="#1565C0" />
          <div
            style={{
              position: "absolute",
              top: "38%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${s})`,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: FONT_SYSTEM,
                fontSize: 30,
                fontWeight: 700,
                color: "#999",
                marginBottom: 10,
              }}
            >
              現在の到達距離
            </div>
            <span
              style={{
                fontFamily: FONT_INFO_NUM,
                fontSize: 140,
                fontWeight: 900,
                color: COLOR.info_yellow_num,
                textShadow: `${strokeShadow(6, "#000")}, 0 0 30px rgba(255,215,0,0.5)`,
              }}
            >
              {current.toLocaleString()}
            </span>
            <span
              style={{
                fontFamily: FONT_INFO_UNIT,
                fontSize: 60,
                fontWeight: 900,
                color: COLOR.info_white_unit,
                textShadow: strokeShadow(4, "#000"),
                marginLeft: 10,
              }}
            >
              m
            </span>
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    id: "cat6_rank_label",
    category: "Cat6: 情報",
    title: "ランクラベル",
    description: "S/A/B等のゲーム風ランク表示",
    render: () => {
      const frame = useCurrentFrame();
      const { fps } = useVideoConfig();
      const s = spring({ frame, fps, config: { damping: 10, stiffness: 150 } });
      return (
        <AbsoluteFill style={{ backgroundColor: "#1a1a2e" }}>
          <CategoryHeader category="Cat6: 情報" color="#1565C0" />
          {/* 距離カウンター（左上） */}
          <div
            style={{
              position: "absolute",
              top: 60,
              left: 20,
              background: "#000",
              border: "4px solid #666",
              borderRadius: 8,
              padding: "10px 20px",
            }}
          >
            <span
              style={{
                fontFamily: FONT_INFO_NUM,
                fontSize: 64,
                fontWeight: 900,
                color: COLOR.info_yellow_num,
                letterSpacing: "0.05em",
                textShadow: "0 0 10px rgba(255,215,0,0.5)",
              }}
            >
              40000
            </span>
            <span
              style={{
                fontFamily: FONT_INFO_UNIT,
                fontSize: 40,
                fontWeight: 900,
                color: "#FFF",
                marginLeft: 5,
              }}
            >
              m
            </span>
          </div>
          {/* Sランク */}
          <div
            style={{
              position: "absolute",
              top: "40%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${s})`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_INFO_NUM,
                fontSize: 180,
                fontWeight: 900,
                color: "#FFFFFF",
                textShadow: `${strokeShadow(10, "#FFD700")}, 0 0 40px rgba(100,100,255,0.5)`,
                letterSpacing: "0.1em",
              }}
            >
              S
            </span>
            <span
              style={{
                fontFamily: FONT_SYSTEM,
                fontSize: 80,
                fontWeight: 900,
                color: "#FFFFFF",
                textShadow: strokeShadow(6, "#000"),
              }}
            >
              ランク
            </span>
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    id: "cat6_list_numbered",
    category: "Cat6: 情報",
    title: "番号付きリスト",
    description: "数字+項目名の番号付きリスト",
    render: () => {
      const items = [
        { icon: "①", text: "NPCとの会話", sub: "+500m" },
        { icon: "②", text: "危険なスイッチ", sub: "±ランダム" },
        { icon: "③", text: "トンネル作業員", sub: "短縮のみ" },
      ];
      return (
        <AbsoluteFill style={{ backgroundColor: "#1a0a00" }}>
          <CategoryHeader category="Cat6: 情報" color="#1565C0" />
          <div
            style={{
              position: "absolute",
              top: 80,
              left: 60,
              right: 60,
            }}
          >
            {items.map((item, i) => {
              const frame = useCurrentFrame();
              const delay = i * 8;
              const opacity = interpolate(frame, [delay, delay + 10], [0, 1], {
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={i}
                  style={{
                    background: "rgba(0,0,0,0.85)",
                    padding: "20px 40px",
                    marginBottom: 12,
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    gap: 20,
                    borderLeft: `5px solid ${COLOR.sys_gold_border}`,
                    opacity,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_INFO_NUM,
                      fontSize: 60,
                      color: COLOR.info_yellow_num,
                      textShadow: strokeShadow(3, "#000"),
                      minWidth: 60,
                    }}
                  >
                    {item.icon}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_SYSTEM,
                      fontSize: 52,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      textShadow: strokeShadow(3, "#000"),
                      flex: 1,
                    }}
                  >
                    {item.text}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_INFO_NUM,
                      fontSize: 48,
                      fontWeight: 900,
                      color: "#FF8C00",
                      textShadow: strokeShadow(3, "#000"),
                    }}
                  >
                    {item.sub}
                  </span>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    id: "cat6_table_gold",
    category: "Cat6: 情報",
    title: "金色データテーブル",
    description: "金色行のデータテーブル。数値比較に",
    render: () => {
      const rows = [
        { label: "+3000m", desc: "とんでもなく遠くなった", color: "#FF4444" },
        { label: "+1500m", desc: "すこし遠くなった", color: "#FF8844" },
        { label: "-1000m", desc: "すこし近くなった", color: "#44AAFF" },
        { label: "-2000m", desc: "とんでもなく近くなった", color: "#4488FF" },
      ];
      return (
        <AbsoluteFill style={{ backgroundColor: "#2a1a0a" }}>
          <CategoryHeader category="Cat6: 情報" color="#1565C0" />
          {/* ヘッダー */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              textAlign: "center",
              background: "linear-gradient(180deg, #C0C0C0 0%, #808080 100%)",
              padding: "10px 0",
              borderBottom: `3px solid ${COLOR.sys_gold_border}`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_SYSTEM,
                fontSize: 44,
                fontWeight: 900,
                color: "#D90000",
                textShadow: strokeShadow(3, "#FFF"),
              }}
            >
              危険なスイッチによって変化する距離
            </span>
          </div>
          {/* 行 */}
          <div
            style={{
              position: "absolute",
              top: 80,
              left: 40,
              right: 40,
            }}
          >
            {rows.map((row, i) => (
              <div
                key={i}
                style={{
                  background: "linear-gradient(180deg, #FFD700 0%, #DAA520 100%)",
                  padding: "16px 30px",
                  marginBottom: 10,
                  borderRadius: 12,
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  border: "3px solid #B8860B",
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_INFO_NUM,
                    fontSize: 55,
                    fontWeight: 900,
                    color: row.color,
                    textShadow: strokeShadow(3, "#FFF"),
                    minWidth: 250,
                  }}
                >
                  {row.label}
                </span>
                <span
                  style={{
                    fontFamily: FONT_SYSTEM,
                    fontSize: 44,
                    fontWeight: 900,
                    color: "#333",
                  }}
                >
                  {row.desc}
                </span>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      );
    },
  },
];

// ============================================
// メインカタログコンポーネント
// ============================================
export const YukkuriTelopCatalog: React.FC = () => {
  const { fps } = useVideoConfig();
  const durationPerItem = fps * 3; // 3秒ずつ

  return (
    <AbsoluteFill>
      <style>{keiFontFace}</style>
      {catalogItems.map((item, index) => {
        const Render = item.render;
        const startFrame = index * durationPerItem;
        return (
          <Sequence
            key={item.id}
            from={startFrame}
            durationInFrames={durationPerItem}
          >
            <AbsoluteFill>
              <Render />
              {/* カタログ番号（左下） */}
              <div
                style={{
                  position: "absolute",
                  bottom: 150,
                  left: 30,
                  background: "rgba(0,0,0,0.8)",
                  padding: "8px 20px",
                  borderRadius: 8,
                  borderLeft: "4px solid #FFD700",
                  zIndex: 300,
                }}
              >
                <div
                  style={{
                    color: "#FFD700",
                    fontSize: 20,
                    fontFamily: FONT_SYSTEM,
                    fontWeight: 700,
                  }}
                >
                  [{index + 1}/{catalogItems.length}] {item.category}
                </div>
                <div
                  style={{
                    color: "#FFF",
                    fontSize: 18,
                    fontFamily: FONT_SYSTEM,
                    fontWeight: 700,
                    marginTop: 2,
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    color: "#AAA",
                    fontSize: 14,
                    fontFamily: FONT_SYSTEM,
                    marginTop: 2,
                  }}
                >
                  {item.description}
                </div>
              </div>
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
