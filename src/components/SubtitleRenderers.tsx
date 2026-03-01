import {DELA_GOTHIC_ONE_FONT_FAMILY} from "../fonts";

const FONT_DELA = `${DELA_GOTHIC_ONE_FONT_FAMILY}, 'Noto Sans JP', sans-serif`;
const FONT_KOZUKA = `'KozukaMincho', serif`;

// 360°text-shadowで縁取りを生成
const outlineByStroke = (width: number, color: string): string => {
  const shadows: string[] = [];
  for (let angle = 0; angle < 360; angle += 15) {
    const r = (angle * Math.PI) / 180;
    shadows.push(`${(Math.cos(r) * width).toFixed(1)}px ${(Math.sin(r) * width).toFixed(1)}px 0 ${color}`);
  }
  return shadows.join(", ");
};

// ---- レンダラー型 ----
export type SubtitleRenderer = React.FC<{ text: string; fontSize: number }>;

// ---- gorgeous_gold_shadow ----
const GorgeousGoldShadow: SubtitleRenderer = ({ text, fontSize }) => {
  const base: React.CSSProperties = {
    fontFamily: FONT_DELA,
    fontSize,
    fontWeight: 400,
    lineHeight: 1.3,
    letterSpacing: "-0.02em",
    display: "inline-block",
  };
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ ...base, position: "absolute", inset: 0, color: "transparent", textShadow: "0 0 14px #FFD700, 0 0 26px #FFD700, 0 0 38px #FFA500", filter: "blur(1.4px)", opacity: 0.72, zIndex: 1 }}>
        {text}
      </span>
      <span style={{ ...base, position: "absolute", inset: 0, color: "transparent", textShadow: `${outlineByStroke(8, "#D4AF37")}, ${outlineByStroke(8, "#9A7A1E")}`, transform: "translateY(1.5px)", opacity: 0.95, zIndex: 2 }}>
        {text}
      </span>
      <span style={{ ...base, position: "absolute", inset: 0, color: "transparent", textShadow: outlineByStroke(4, "#FFFFFF"), zIndex: 3 }}>
        {text}
      </span>
      <span style={{ ...base, position: "relative", color: "#D90000", textShadow: "1px 1px 0px #FFFF66, -1px -1px 0px #B8860B, 0 0 2px #FFD700", zIndex: 4 }}>
        {text}
      </span>
    </span>
  );
};

// ---- white_black_impact_subtitle ----
const WhiteBlackImpactSubtitle: SubtitleRenderer = ({ text, fontSize }) => {
  const base: React.CSSProperties = {
    fontFamily: FONT_KOZUKA,
    fontSize,
    fontWeight: 700,
    letterSpacing: "-0.005em",
    display: "inline-block",
  };
  return (
    <span style={{ position: "relative", display: "inline-block", lineHeight: 1 }}>
      {/* ぼかし影 */}
      <span style={{ ...base, position: "absolute", inset: 0, color: "rgba(0,0,0,0.62)", filter: "blur(8px)", textShadow: "0 0 24px rgba(0,0,0,0.62), 0 0 44px rgba(0,0,0,0.5)", transform: "translateY(10px) scaleY(1.08)", transformOrigin: "50% 100%", zIndex: 0 }}>
        {text}
      </span>
      {/* ずらし影 */}
      <span style={{ ...base, position: "absolute", inset: 0, color: "rgba(24,24,24,0.82)", transform: "translate(3px, 5px)", filter: "blur(0.4px)", zIndex: 1 }}>
        {text}
      </span>
      {/* 黒縁 */}
      <span style={{ ...base, position: "absolute", inset: 0, color: "transparent", textShadow: `${outlineByStroke(5.8, "rgba(0,0,0,0.9)")}, 0 0 3px rgba(0,0,0,0.22)`, zIndex: 2 }}>
        {text}
      </span>
      {/* 白塗り */}
      <span style={{ ...base, position: "relative", color: "#F7F7F3", textShadow: "0 1px 0 rgba(255,255,255,0.55)", zIndex: 3 }}>
        {text}
      </span>
    </span>
  );
};

// ---- red_white_statement_subtitle ----
// 白塗り赤縁の叫び系フォント（ID40「リング・呪怨パクリ！」等に使用）
const RedWhiteStatementSubtitle: SubtitleRenderer = ({ text, fontSize }) => {
  const base: React.CSSProperties = {
    fontFamily: FONT_DELA,
    fontSize,
    fontWeight: 400,
    letterSpacing: "-0.02em",
    lineHeight: 1.25,
    display: "inline-block",
  };
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {/* ぼかし影 */}
      <span style={{ ...base, position: "absolute", inset: 0, color: "rgba(0,0,0,0.7)", filter: "blur(10px)", transform: "translateY(8px) scaleY(1.1)", transformOrigin: "50% 100%", zIndex: 0 }}>
        {text}
      </span>
      {/* 赤縁 */}
      <span style={{ ...base, position: "absolute", inset: 0, color: "transparent", textShadow: outlineByStroke(7, "#CC0000"), zIndex: 1 }}>
        {text}
      </span>
      {/* 黒細縁（赤の外側にわずかに） */}
      <span style={{ ...base, position: "absolute", inset: 0, color: "transparent", textShadow: outlineByStroke(9.5, "rgba(0,0,0,0.75)"), zIndex: 0 }}>
        {text}
      </span>
      {/* 白塗り */}
      <span style={{ ...base, position: "relative", color: "#FFFFFF", textShadow: "0 1px 0 rgba(255,255,255,0.6)", zIndex: 2 }}>
        {text}
      </span>
    </span>
  );
};

// ---- レンダラー登録テーブル ----
// 新スタイルを追加する場合はここに追記するだけでOK
export const SUBTITLE_RENDERERS: Record<string, SubtitleRenderer> = {
  gorgeous_gold_shadow: GorgeousGoldShadow,
  white_black_impact_subtitle: WhiteBlackImpactSubtitle,
  red_white_statement_subtitle: RedWhiteStatementSubtitle,
};
