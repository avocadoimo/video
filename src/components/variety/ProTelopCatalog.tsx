import React from "react";
import {
  AbsoluteFill,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {DELA_GOTHIC_ONE_FONT_FAMILY} from "../../fonts";
import {telopOverrides} from "../../data/telop-overrides";

export const proTelopFontFaces = `
@font-face {
  font-family: 'CorporateLogoBold';
  src: url('${staticFile("fonts/Corporate-Logo-Bold-ver3.otf")}') format('opentype');
  font-weight: bold;
  font-style: normal;
}
@font-face {
  font-family: 'CorporateLogoMedium';
  src: url('${staticFile("fonts/Corporate-Logo-Medium-ver3.otf")}') format('opentype');
  font-weight: normal;
  font-style: normal;
}
@font-face {
  font-family: 'KozukaMincho';
  src: url('${staticFile("fonts/KozukaMinchoPr6N-M.otf")}') format('opentype');
  font-weight: normal;
  font-style: normal;
}
@font-face {
  font-family: 'KeiFont';
  src: url('${staticFile("fonts/keifont.ttf")}') format('truetype');
  font-weight: normal;
  font-style: normal;
}
@font-face {
  font-family: 'ChikaraDzuyoku';
  src: url('${staticFile("fonts/851CHIKARA-DZUYOKU_kanaA_004.ttf")}') format('truetype');
  font-weight: normal;
  font-style: normal;
}
@font-face {
  font-family: 'BuildingsTracks';
  src: url('${staticFile("fonts/BuildingsTracks_free/Buildingsandundertherailwaytracksfree_ver.otf")}') format('opentype');
  font-weight: normal;
  font-style: normal;
}
@font-face {
  font-family: 'KillGothicKanaNB';
  src: url('${staticFile("fonts/GN-KillGothic_U/GN-KillGothic-U-KanaNB.ttf")}') format('truetype');
  font-weight: normal;
  font-style: normal;
}
@font-face {
  font-family: 'KillGothicKanaNA';
  src: url('${staticFile("fonts/GN-KillGothic_U/GN-KillGothic-U-KanaNA.ttf")}') format('truetype');
  font-weight: normal;
  font-style: normal;
}
@font-face {
  font-family: 'KillGothicKanaO';
  src: url('${staticFile("fonts/GN-KillGothic_U/GN-KillGothic-U-KanaO.ttf")}') format('truetype');
  font-weight: normal;
  font-style: normal;
}
@font-face {
  font-family: 'SourceHanSansJPHeavy';
  src: url('${staticFile("fonts/SourceHanSansJP-Heavy.otf")}') format('opentype');
  font-weight: 900;
  font-style: normal;
}
@font-face {
  font-family: 'LINESeedJPHeavy';
  src: url('${staticFile("fonts/LINESeedJP/LINESeedJP_OTF_Eb.otf")}') format('opentype');
  font-weight: 900;
  font-style: normal;
}
@font-face {
  font-family: 'LINESeedJPBold';
  src: url('${staticFile("fonts/LINESeedJP/LINESeedJP_OTF_Bd.otf")}') format('opentype');
  font-weight: 700;
  font-style: normal;
}
@font-face {
  font-family: 'LINESeedJPRegular';
  src: url('${staticFile("fonts/LINESeedJP/LINESeedJP_OTF_Rg.otf")}') format('opentype');
  font-weight: 400;
  font-style: normal;
}
`;

const FONT_DELA = `${DELA_GOTHIC_ONE_FONT_FAMILY}, 'Noto Sans JP', sans-serif`;
const FONT_KEI = `'KeiFont', 'Noto Sans JP', sans-serif`;
const FONT_CORP_BOLD = `'CorporateLogoBold', 'Noto Sans JP', sans-serif`;
const FONT_CORP_MED = `'CorporateLogoMedium', 'Noto Sans JP', sans-serif`;
const FONT_KOZUKA = `'KozukaMincho', serif`;
const FONT_KAISEI = `'Kaisei Opti', serif`;
const FONT_DOT = `'DotGothic16', monospace`;
const FONT_LABEL = `'Noto Sans JP', sans-serif`;
const FONT_YUSEI = `'Yusei Magic', 'Noto Sans JP', sans-serif`;
const FONT_CHIKARA = `'ChikaraDzuyoku', 'Noto Sans JP', sans-serif`;
const FONT_BUILDINGS = `'BuildingsTracks', 'Noto Sans JP', sans-serif`;
const FONT_KILL_GOTHIC = `'KillGothicKanaNB', 'Noto Sans JP', sans-serif`;
const FONT_KILL_GOTHIC_NA = `'KillGothicKanaNA', 'Noto Sans JP', sans-serif`;
const FONT_KILL_GOTHIC_O = `'KillGothicKanaO', 'Noto Sans JP', sans-serif`;
const FONT_SOURCE_HAN_HEAVY = `'SourceHanSansJPHeavy', 'Noto Sans JP', sans-serif`;
const FONT_LINE_SEED_HEAVY = `'LINESeedJPHeavy', 'Noto Sans JP', sans-serif`;

const SAFE = {top: 54, right: 96, bottom: 54, left: 96};

export const PRO_TELOP_NAME_MAP: Record<number, string> = {
  1: "gorgeous_gold",
  2: "gorgeous_gold_shadow",
  3: "angry_warning_red_glow",
  4: "mask_judgement",
  5: "purple_brush_bar",
  6: "downtown_banner",
  7: "hanshin_fan_panel",
  8: "downtown_gold_subtitle",
  9: "ametalk_colorful_banner",
  10: "ametalk_nyokan_banner",
  11: "white_black_impact_subtitle",
  12: "red_white_statement_subtitle",
  13: "ikura_price_red_mincho",
  14: "font_quick_look",
  15: "dangerous_pick_compare",
  16: "talk_not_entering_compare",
  17: "dekiru_otoko_gold_kozuka",
  18: "premium_ramen_gold_glow",
  19: "horror_blur_purple",
  20: "horror_telop_viewer",
  21: "emotional_tears_white_glow",
  22: "despair_dripping_shadow",
  23: "noodle_sizzle_orange_glow",
  24: "spring_emo_pink",
  25: "retro_cafe_cream_brown",
  26: "transparent_light_blue",
  27: "dq_window_style",
  28: "tsukkomi_chikara_dzuyoku",
  29: "retro_game_bonus",
  30: "variety_full_overlay_30",
  31: "variety_split_burst_31",
  32: "variety_game_ticker_32",
  33: "variety_midnight_pop_33",
};

type Fill =
  | {kind: "solid"; color: string}
  | {kind: "gradient"; gradient: string};

type Recipe = {
  no: number;
  title: string;
  text: string;
  font: string;
  fill: Fill;
  innerStroke?: {color: string; width: number};
  outerStroke?: {color: string; width: number};
  dropShadow?: string;
  glow?: string;
  longShadow?: string;
  letterSpacing?: string;
  rotate?: number;
  scaleX?: number;
  position?: "center" | "top-left" | "top-right" | "bottom";
  frameStyle?: React.CSSProperties;
  panelStyle?: React.CSSProperties;
  panelDecor?: "gold-frame" | "scanline" | "double-white" | "pink-mc" | "geo";
  note?: string;
  bgOverride?: string;
  customRender?: "gorgeous_gold" | "gorgeous_gold_shadow" | "mask_judgement" | "purple_brush_bar" | "downtown_banner" | "hanshin_fan_panel" | "downtown_gold_subtitle" | "ametalk_colorful_banner" | "ametalk_nyokan_banner" | "white_black_impact_subtitle" | "red_white_statement_subtitle" | "ikura_price_red_mincho" | "font_quick_look" | "dangerous_pick_compare" | "talk_not_entering_compare" | "dekiru_otoko_gold_kozuka" | "horror_telop_viewer" | "tsukkomi_chikara_dzuyoku" | "variety_full_overlay_30" | "variety_split_burst_31" | "variety_game_ticker_32" | "variety_midnight_pop_33";
  hideMeta?: boolean;
};

const bgByGroup: Record<string, string> = {
  A: "radial-gradient(circle at center, #333333 0%, #000000 70%)",
  B: "radial-gradient(ellipse at center, #3a2a1a 0%, #1d1308 100%)",
  C: "linear-gradient(180deg, #24435f 0%, #0f1f35 100%)",
  D: "radial-gradient(ellipse at center, #2a1f1f 0%, #100909 100%)",
  E: "linear-gradient(180deg, #3f2f3f 0%, #1f1721 100%)",
  F: "linear-gradient(180deg, #101010 0%, #050505 100%)",
};

const outlineByStroke = (width: number, color: string): string => {
  const shadows: string[] = [];
  for (let angle = 0; angle < 360; angle += 15) {
    const r = (angle * Math.PI) / 180;
    shadows.push(`${(Math.cos(r) * width).toFixed(1)}px ${(Math.sin(r) * width).toFixed(1)}px 0 ${color}`);
  }
  return shadows.join(", ");
};

const LayeredTelop: React.FC<{recipe: Recipe}> = ({recipe}) => {
  const isDelaFont = recipe.font === FONT_DELA;

  const textBase: React.CSSProperties = {
    fontFamily: recipe.font,
    fontSize: 108,
    fontWeight: 400,
    lineHeight: 1.1,
    letterSpacing: isDelaFont ? "0" : (recipe.letterSpacing ?? "0.02em"),
    transform: `rotate(${recipe.rotate ?? 0}deg) scaleX(${recipe.scaleX ?? 1})`,
    transformOrigin: "50% 50%",
    display: "inline-block",
    whiteSpace: "nowrap",
    paintOrder: "stroke fill",
  };

  const fillStyle: React.CSSProperties =
    recipe.fill.kind === "gradient"
      ? {
          ...textBase,
          color: "transparent",
          backgroundImage: recipe.fill.gradient,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }
      : {
          ...textBase,
          color: recipe.fill.color,
        };

  return (
    <span style={{position: "relative", display: "inline-block", filter: recipe.glow}}>
      {recipe.outerStroke ? (
        <span
          style={{
            ...textBase,
            position: "absolute",
            inset: 0,
            color: "transparent",
            ...(isDelaFont
              ? {
                  textShadow: recipe.longShadow
                    ? `${outlineByStroke(recipe.outerStroke.width, recipe.outerStroke.color)}, ${recipe.longShadow}`
                    : outlineByStroke(recipe.outerStroke.width, recipe.outerStroke.color),
                }
              : {
                  WebkitTextStroke: `${recipe.outerStroke.width}px ${recipe.outerStroke.color}`,
                  textShadow: recipe.longShadow,
                }),
            zIndex: 1,
          }}
        >
          {recipe.text}
        </span>
      ) : null}
      {recipe.innerStroke ? (
        <span
          style={{
            ...textBase,
            position: "absolute",
            inset: 0,
            color: "transparent",
            ...(isDelaFont
              ? {textShadow: outlineByStroke(recipe.innerStroke.width, recipe.innerStroke.color)}
              : {WebkitTextStroke: `${recipe.innerStroke.width}px ${recipe.innerStroke.color}`}),
            zIndex: 2,
          }}
        >
          {recipe.text}
        </span>
      ) : null}
      <span
        style={{
          ...fillStyle,
          position: "relative",
          zIndex: 3,
          textShadow: recipe.dropShadow,
        }}
      >
        {recipe.text}
      </span>
    </span>
  );
};

const GorgeousGoldTelop: React.FC<{text: string}> = ({text}) => {
  const base: React.CSSProperties = {
    fontFamily: FONT_DELA,
    fontSize: 128,
    fontWeight: 400,
    lineHeight: 1.05,
    letterSpacing: "0",
    display: "inline-block",
    whiteSpace: "nowrap",
    paintOrder: "stroke fill",
  };

  return (
    <span style={{position: "relative", display: "inline-block"}}>
      <span
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          color: "transparent",
          textShadow: outlineByStroke(10, "#E8D27A"),
          filter: "blur(3px)",
          opacity: 0.62,
          zIndex: 1,
        }}
      >
        {text}
      </span>
      <span
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          color: "transparent",
          textShadow: outlineByStroke(9, "#D4AF37"),
          zIndex: 2,
        }}
      >
        {text}
      </span>
      <span
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          color: "transparent",
          textShadow: outlineByStroke(9, "#9A7A1E"),
          clipPath: "inset(48% 0 0 0)",
          transform: "translateY(2px)",
          zIndex: 3,
        }}
      >
        {text}
      </span>
      <span
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          color: "transparent",
          textShadow: outlineByStroke(4, "#FFFFFF"),
          zIndex: 4,
        }}
      >
        {text}
      </span>
      <span
        style={{
          ...base,
          position: "relative",
          color: "transparent",
          backgroundImage: "linear-gradient(180deg, #FF2A2A 0%, #E10000 48%, #C70000 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          textShadow: "0 1px 0 rgba(255,255,255,0.25)",
          zIndex: 5,
        }}
      >
        {text}
      </span>
    </span>
  );
};

const GorgeousGoldShadowTelop: React.FC<{text: string}> = ({text}) => {
  const base: React.CSSProperties = {
    fontFamily: FONT_DELA,
    fontSize: 122,
    fontWeight: 400,
    lineHeight: 1.05,
    letterSpacing: "0",
    display: "inline-block",
    whiteSpace: "nowrap",
  };

  return (
    <span style={{position: "relative", display: "inline-block"}}>
      {/* 外側の大きな光彩 */}
      <span
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          color: "transparent",
          textShadow: "0 0 14px #FFD700, 0 0 26px #FFD700, 0 0 38px #FFA500",
          filter: "blur(1.4px)",
          opacity: 0.72,
          zIndex: 1,
        }}
      >
        {text}
      </span>

      {/* 金の外縁（影側を濃く） */}
      <span
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          color: "transparent",
          textShadow: `${outlineByStroke(8, "#D4AF37")}, ${outlineByStroke(8, "#9A7A1E")}`,
          transform: "translateY(1.5px)",
          opacity: 0.95,
          zIndex: 2,
        }}
      >
        {text}
      </span>

      {/* 白の内縁 */}
      <span
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          color: "transparent",
          textShadow: outlineByStroke(4, "#FFFFFF"),
          zIndex: 3,
        }}
      >
        {text}
      </span>

      {/* 赤の塗り＋金属ハイライト */}
      <span
        style={{
          ...base,
          position: "relative",
          color: "#D90000",
          textShadow: "1px 1px 0px #FFFF66, -1px -1px 0px #B8860B, 0 0 2px #FFD700",
          zIndex: 4,
        }}
      >
        {text}
      </span>
    </span>
  );
};

const MaskJudgementTelop: React.FC = () => {
  return (
    <AbsoluteFill style={{background: "#0b0f2a"}}>
      {/* 左側: 写真領域のダミー */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "43%",
          background: "linear-gradient(180deg, #87a98d 0%, #6f8f79 100%)",
        }}
      />

      {/* 右側: テロップ領域 */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: "57%",
          background:
            "radial-gradient(ellipse at 52% 40%, rgba(25,70,150,0.42) 0%, rgba(6,18,60,1) 72%)",
        }}
      />

      {/* 上部の紫帯 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 40,
          background: "linear-gradient(180deg, #7a0da0 0%, #b326d4 45%, #6f0b8f 100%)",
          boxShadow: "0 2px 10px rgba(0,0,0,0.35)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 3,
          left: "64%",
          transform: "translateX(-50%)",
          color: "#FFFFFF",
          fontFamily: FONT_LABEL,
          fontWeight: 900,
          fontSize: 24,
          letterSpacing: "0.01em",
          textShadow: "0 2px 2px rgba(0,0,0,0.7)",
          whiteSpace: "nowrap",
        }}
      >
        何のお菓子か当てられる件
      </div>

      {/* 白ラベル */}
      <div
        style={{
          position: "absolute",
          top: 396,
          left: "74%",
          transform: "translateX(-50%)",
          background: "#FFFFFF",
          padding: "10px 30px 8px 30px",
          boxShadow: "0 4px 0 rgba(0,0,0,0.35)",
        }}
      >
        <span
          style={{
            fontFamily: FONT_LABEL,
            fontSize: 84,
            fontWeight: 900,
            color: "#000000",
            letterSpacing: "0.01em",
          }}
        >
          アイマスク
        </span>
      </div>

      {/* メイン文字（黄） */}
      <div
        style={{
          position: "absolute",
          top: 488,
          left: "74%",
          transform: "translateX(-50%)",
          fontFamily: FONT_LABEL,
          fontSize: 174,
          fontWeight: 900,
          color: "#FFF200",
          lineHeight: 1,
          whiteSpace: "nowrap",
          textShadow: `${outlineByStroke(5, "#0b1a58")}, 0 4px 0 rgba(0,0,0,0.45)`,
        }}
      >
        絶妙に
      </div>

      {/* メイン文字（赤） */}
      <div
        style={{
          position: "absolute",
          top: 628,
          left: "74%",
          transform: "translateX(-50%)",
          fontFamily: FONT_LABEL,
          fontSize: 192,
          fontWeight: 900,
          color: "#F22727",
          lineHeight: 1,
          whiteSpace: "nowrap",
          textShadow: `${outlineByStroke(5, "#0b1a58")}, 0 4px 0 rgba(0,0,0,0.45)`,
        }}
      >
        ダサい
      </div>
    </AbsoluteFill>
  );
};

const PurpleBrushBarTelop: React.FC = () => {
  return (
    <AbsoluteFill style={{background: "#111317"}}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: 1320,
          height: 152,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          background:
            "radial-gradient(circle at 12% 30%, rgba(203,129,255,0.30) 0%, transparent 36%), radial-gradient(circle at 82% 70%, rgba(255,109,215,0.22) 0%, transparent 40%), repeating-linear-gradient(35deg, rgba(255,255,255,0.06) 0 16px, rgba(255,255,255,0) 16px 32px), linear-gradient(180deg, #9a2adb 0%, #7b1fb4 100%)",
          boxShadow: "0 8px 20px rgba(0,0,0,0.45)",
        }}
      >
        <span
          style={{
            fontFamily: FONT_YUSEI,
            fontSize: 90,
            fontWeight: 400,
            color: "#FFFFFF",
            letterSpacing: "0.01em",
            whiteSpace: "nowrap",
            lineHeight: 1.1,
            textShadow: "0 2px 0 rgba(0,0,0,0.35), 0 0 4px rgba(255,255,255,0.22)",
          }}
        >
          やっぱり食感が落ちてる気がする
        </span>
      </div>
    </AbsoluteFill>
  );
};

const DowntownBannerTelop: React.FC = () => {
  const LayeredHeadline: React.FC<{
    text: string;
    color: string;
    size: number;
    outlineColor?: string;
    highlightOpacity?: number;
    shadowColor?: string;
  }> = ({text, color, size, outlineColor = "#101820", highlightOpacity = 0.28, shadowColor = "#1A232B"}) => {
    const base: React.CSSProperties = {
      fontFamily: FONT_LABEL,
      fontSize: size,
      fontWeight: 900,
      lineHeight: 1,
      letterSpacing: "-0.01em",
      whiteSpace: "nowrap",
      display: "inline-block",
    };

    return (
      <span style={{position: "relative", display: "inline-block"}}>
        <span
          style={{
            ...base,
            position: "absolute",
            top: 6,
            left: 12,
            color: shadowColor,
            textShadow: outlineByStroke(2, "#0A1118"),
            zIndex: 1,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...base,
            position: "absolute",
            inset: 0,
            color: "transparent",
            textShadow: outlineByStroke(3, outlineColor),
            zIndex: 2,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...base,
            position: "relative",
            color,
            zIndex: 3,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...base,
            position: "absolute",
            inset: 0,
            color: "transparent",
            textShadow: `0 -1px 0 rgba(255,255,255,${highlightOpacity})`,
            zIndex: 4,
          }}
        >
          {text}
        </span>
      </span>
    );
  };

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        background: "#1b1d20",
        paddingBottom: 64,
      }}
    >
      <div
        style={{
          width: 1780,
          height: 212,
          position: "relative",
          background: "#E7C23D",
          border: "2px solid #000000",
          padding: 4,
          boxShadow: "0 4px 0 #111",
        }}
      >
        {/* 四隅の白い角マーカー */}
        <div style={{position: "absolute", top: -2, left: -2, width: 12, height: 12, background: "#FFFFFF", border: "2px solid #000000"}} />
        <div style={{position: "absolute", top: -2, right: -2, width: 12, height: 12, background: "#FFFFFF", border: "2px solid #000000"}} />
        <div style={{position: "absolute", bottom: -2, left: -2, width: 12, height: 12, background: "#FFFFFF", border: "2px solid #000000"}} />
        <div style={{position: "absolute", bottom: -2, right: -2, width: 12, height: 12, background: "#FFFFFF", border: "2px solid #000000"}} />

        <div
          style={{
            width: "100%",
            height: "100%",
            background: "#5A0F16",
            padding: 2,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              background: "#E7C23D",
              border: "2px solid #000000",
              padding: 6,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                background: "#62DED4",
                border: "2px solid #000000",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div style={{display: "flex", alignItems: "baseline", gap: 14, whiteSpace: "nowrap", transform: "translateY(2px)"}}>
                <LayeredHeadline text="水曜日のダウンタウン風" color="#F3F6F7" size={94} />
                <LayeredHeadline
                  text="テロップ作り"
                  color="#FF0000"
                  size={100}
                  outlineColor="#0D1620"
                  highlightOpacity={0.12}
                  shadowColor="#1C2731"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const HanshinFanPanelTelop: React.FC = () => {
  const NamePlate: React.FC<{text: string; left: string}> = ({text, left}) => {
    const chars = Array.from(text);
    return (
      <div
        style={{
          position: "absolute",
          left,
          top: "64%",
          transform: "translateX(-50%)",
          background: "#1C42C8",
          border: "3px solid #CFE0FF",
          minWidth: 360,
          textAlign: "center",
          boxShadow: "0 4px 0 rgba(0,0,0,0.35)",
          display: "flex",
          alignItems: "stretch",
          justifyContent: "center",
          overflow: "hidden",
          whiteSpace: "nowrap",
        }}
      >
        {chars.map((ch, i) => (
          <span
            key={`${ch}-${i}`}
            style={{
              fontFamily: FONT_LABEL,
              fontSize: 78,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1,
              width: 102,
              height: 110,
              borderRight: i < chars.length - 1 ? "2px solid #CFE0FF" : "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "border-box",
            }}
          >
            {ch}
          </span>
        ))}
      </div>
    );
  };

  return (
    <AbsoluteFill style={{background: "#5B9CB6"}}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.10) 0 49.6%, rgba(0,0,0,0.8) 49.8% 50.2%, rgba(0,0,0,0.10) 50.4% 100%), linear-gradient(180deg, rgba(210,240,255,0.35) 0%, rgba(120,190,210,0.18) 100%)",
        }}
      />

      {/* 上部右側の番組情報（簡略再現） */}
      <div style={{position: "absolute", top: 20, right: 36, textAlign: "right"}}>
        <div
          style={{
            fontFamily: FONT_LABEL,
            fontSize: 68,
            fontWeight: 900,
            color: "#000",
            background: "#8FF2EA",
            display: "inline-block",
            padding: "2px 10px",
            lineHeight: 1.05,
          }}
        >
          水曜日のダウンタウン
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT_LABEL,
            fontSize: 70,
            fontWeight: 900,
            color: "#F6F100",
            textShadow: `${outlineByStroke(2, "#000")}`,
            lineHeight: 1,
          }}
        >
          10月9日(水)よる10時
        </div>
      </div>

      <NamePlate text="くっきー!" left="26%" />
      <NamePlate text="すゑひろがりず" left="74%" />

      {/* 下部大見出し */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 48,
          transform: "translateX(-50%)",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            fontFamily: FONT_KOZUKA,
            fontSize: 142,
            fontWeight: 700,
            color: "#FFFFFF",
            lineHeight: 1,
            letterSpacing: "-0.01em",
            textShadow:
              "0 2px 0 #C30019, 2px 4px 0 #C30019, 4px 6px 0 #C30019, 0 0 6px rgba(195,0,25,0.6), 0 0 16px rgba(195,0,25,0.45)",
          }}
        >
          審査員は熱狂的な阪神ファン
        </span>
      </div>
    </AbsoluteFill>
  );
};

const DowntownGoldSubtitleTelop: React.FC = () => {
  return (
    <AbsoluteFill style={{background: "#7BB5CA"}}>
      {/* スタジオ風のダミー背景 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.02) 44%, rgba(0,0,0,0.05) 100%), repeating-linear-gradient(90deg, rgba(180,40,40,0.75) 0 12px, transparent 12px 320px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "13%",
          left: "8%",
          right: "8%",
          height: "58%",
          background:
            "repeating-linear-gradient(180deg, rgba(0,0,0,0.12) 0 2px, rgba(0,0,0,0) 2px 32px), linear-gradient(180deg, #8ED4E3 0%, #7CC7D8 100%)",
          border: "4px solid rgba(0,0,0,0.25)",
        }}
      />

      {/* 右上の番組情報 */}
      <div style={{position: "absolute", top: 20, right: 30, textAlign: "right"}}>
        <div
          style={{
            fontFamily: FONT_LABEL,
            fontSize: 66,
            fontWeight: 900,
            color: "#000",
            background: "#7EF0E4",
            display: "inline-block",
            padding: "2px 10px",
            lineHeight: 1.05,
          }}
        >
          水曜日のダウンタウン
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT_LABEL,
            fontSize: 70,
            fontWeight: 900,
            color: "#F5F100",
            textShadow: `${outlineByStroke(2, "#000")}`,
            lineHeight: 1,
          }}
        >
          12月13日(水)よる10時
        </div>
      </div>

      {/* 下部の金色字幕テロップ */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 28,
          transform: "translateX(-50%)",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{position: "relative", display: "inline-block"}}>
          <span
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: FONT_KOZUKA,
              fontSize: 108,
              fontWeight: 700,
              letterSpacing: "-0.065em",
              lineHeight: 0.92,
              color: "rgba(0,0,0,0.62)",
              filter: "blur(7px)",
              textShadow: "0 0 14px rgba(0,0,0,0.72), 0 0 30px rgba(0,0,0,0.55), 0 0 48px rgba(0,0,0,0.42)",
              transform: "translateY(12px) scaleY(1.16)",
              transformOrigin: "50% 100%",
              zIndex: 1,
            }}
          >
            「No.1スベリ芸人」の称号は誰の手に?
          </span>
          <span
            style={{
              position: "relative",
              fontFamily: FONT_KOZUKA,
              fontSize: 108,
              fontWeight: 700,
              letterSpacing: "-0.065em",
              lineHeight: 0.92,
              color: "#FFD300",
              textShadow: "0 0 2px rgba(0,0,0,0.35)",
              transform: "scaleY(1.16)",
              transformOrigin: "50% 100%",
              zIndex: 2,
            }}
          >
            「No.1スベリ芸人」の称号は誰の手に?
          </span>
        </span>
      </div>
    </AbsoluteFill>
  );
};

const AmetalkColorfulBannerTelop: React.FC = () => {
  const StrokeWord: React.FC<{
    text: string;
    size: number;
    color?: string;
    gradient?: string;
    shadowColor?: string;
    auraColor?: string;
    auraBlur?: number;
    glossOpacity?: number;
  }> = ({
    text,
    size,
    color = "#E60012",
    gradient,
    shadowColor = "rgba(0,0,0,0.38)",
    auraColor = "rgba(255,255,255,0.45)",
    auraBlur = 10,
    glossOpacity = 0.42,
  }) => {
    return (
      <span style={{position: "relative", display: "inline-block", lineHeight: 1, whiteSpace: "nowrap"}}>
        {/* 背景オーラ */}
        <span
          style={{
            position: "absolute",
            inset: 0,
            fontFamily: FONT_LABEL,
            fontSize: size,
            fontWeight: 900,
            color: auraColor,
            filter: `blur(${auraBlur}px)`,
            transform: "translateY(2px)",
            zIndex: 0,
          }}
        >
          {text}
        </span>
        <span
          style={{
            position: "absolute",
            inset: 0,
            fontFamily: FONT_LABEL,
            fontSize: size,
            fontWeight: 900,
            color: "transparent",
            textShadow: `${outlineByStroke(3.4, "#FFFFFF")}, ${outlineByStroke(1.3, "rgba(255,255,255,0.6)")}, 3px 4px 0 ${shadowColor}`,
            zIndex: 1,
          }}
        >
          {text}
        </span>
        <span
          style={{
            position: "relative",
            fontFamily: FONT_LABEL,
            fontSize: size,
            fontWeight: 900,
            color: gradient ? "transparent" : color,
            backgroundImage: gradient,
            WebkitBackgroundClip: gradient ? "text" : undefined,
            WebkitTextFillColor: gradient ? "transparent" : undefined,
            zIndex: 2,
          }}
        >
          {text}
        </span>
        {/* 文字の上面ハイライト */}
        <span
          style={{
            position: "absolute",
            inset: 0,
            fontFamily: FONT_LABEL,
            fontSize: size,
            fontWeight: 900,
            color: "transparent",
            backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 40%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            opacity: glossOpacity,
            zIndex: 3,
          }}
        >
          {text}
        </span>
      </span>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 20% 30%, #ffb6d3 0%, #eec6a6 28%, #d6efe8 52%, #8dd3ff 76%, #a8f0dc 100%)",
      }}
    >
      {/* 上部左ラベル */}
      <div style={{position: "absolute", top: 14, left: 14, display: "flex", alignItems: "flex-start", gap: 8}}>
        <div
          style={{
            fontFamily: FONT_LABEL,
            fontSize: 56,
            fontWeight: 900,
            color: "#0A32CE",
            background: "rgba(255,255,255,0.90)",
            border: "2px solid rgba(255,255,255,0.95)",
            padding: "2px 10px 4px 10px",
            textShadow: `${outlineByStroke(1.5, "#FFFFFF")}`,
            lineHeight: 1.05,
            whiteSpace: "nowrap",
          }}
        >
          ファンクラブ&動画サービス
        </div>
        <div
          style={{
            fontFamily: FONT_LABEL,
            fontSize: 58,
            fontWeight: 900,
            color: "#FFFFFF",
            background: "linear-gradient(180deg, #FF001A 0%, #D60012 100%)",
            border: "2px solid #FFFFFF",
            padding: "2px 14px 4px 14px",
            lineHeight: 1,
            textShadow: `${outlineByStroke(1.5, "#5A0000")}`,
            whiteSpace: "nowrap",
          }}
        >
          入会受付中!!
        </div>
      </div>

      {/* 上部右ロゴ帯 */}
      <div style={{position: "absolute", top: 14, right: 14, textAlign: "right"}}>
        <div
          style={{
            fontFamily: FONT_LABEL,
            fontSize: 56,
            fontWeight: 900,
            color: "#111",
            background: "linear-gradient(90deg, #7EF0E4 0%, #9EF4EC 100%)",
            borderRadius: 12,
            border: "4px solid rgba(255,255,255,0.88)",
            display: "inline-block",
            padding: "4px 16px 6px 16px",
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          アメトーーク CLUB
        </div>
      </div>

      {/* 下部の情報群 */}
      <div
        style={{
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 16,
          display: "flex",
          alignItems: "flex-end",
          gap: 12,
        }}
      >
        {/* 左下 紫情報ボックス */}
        <div
          style={{
            width: 190,
            height: 164,
            background: "linear-gradient(180deg, #7D2FD2 0%, #4B1BA6 100%)",
            border: "4px solid #D8C7FF",
            boxShadow: "0 4px 0 rgba(0,0,0,0.35)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFFFFF",
            fontFamily: FONT_LABEL,
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          <div style={{fontSize: 56, fontWeight: 900}}>オリジナル</div>
          <div style={{fontSize: 66, fontWeight: 900, marginTop: 4}}>120作以上</div>
        </div>

        {/* 右側メイン多色テロップ */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 8,
            whiteSpace: "nowrap",
            transform: "scaleX(0.97)",
            transformOrigin: "50% 100%",
          }}
        >
          <StrokeWord
            text="賞レース"
            size={98}
            gradient="linear-gradient(180deg,#FFF07A 0%,#FFD43A 42%,#F0A400 100%)"
            auraColor="rgba(255,245,180,0.65)"
            auraBlur={8}
            glossOpacity={0.48}
          />
          <StrokeWord
            text="予想ダービー"
            size={100}
            gradient="linear-gradient(90deg,#E50016 0%, #E50016 40%, #4AA2FF 50%, #1F73E6 100%)"
            auraColor="rgba(210,230,255,0.62)"
            auraBlur={9}
            glossOpacity={0.45}
          />
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              height: 106,
              padding: "0 16px",
              background: "linear-gradient(180deg,#FF001A 0%,#D60012 100%)",
              border: "3px solid #FFFFFF",
              boxShadow: "4px 5px 0 rgba(0,0,0,0.35)",
              boxSizing: "border-box",
            }}
          >
            <span
              style={{
                fontFamily: FONT_LABEL,
                fontSize: 90,
                fontWeight: 900,
                lineHeight: 1,
                color: "#FFF100",
                textShadow: `${outlineByStroke(1.2, "rgba(120,0,0,0.25)")}`,
              }}
            >
              2025
            </span>
          </span>
          <StrokeWord text="答え合わせ" size={98} color="#E60012" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const AmetalkNyokanBannerTelop: React.FC = () => {
  const LayeredWord: React.FC<{
    text: string;
    size: number;
    gradient: string;
    shadowColor: string;
    auraColor?: string;
    auraBlur?: number;
    strokeWidth?: number;
    glossOpacity?: number;
  }> = ({
    text,
    size,
    gradient,
    shadowColor,
    auraColor = "rgba(255,255,255,0.65)",
    auraBlur = 14,
    strokeWidth = 4.6,
    glossOpacity = 0.36,
  }) => {
    const base: React.CSSProperties = {
      fontFamily: FONT_LABEL,
      fontSize: size,
      fontWeight: 900,
      lineHeight: 1,
      letterSpacing: "-0.02em",
      whiteSpace: "nowrap",
      display: "inline-block",
    };

    return (
      <span style={{position: "relative", display: "inline-block"}}>
        <span
          style={{
            ...base,
            position: "absolute",
            inset: 0,
            color: auraColor,
            filter: `blur(${auraBlur}px)`,
            opacity: 0.74,
            transform: "translateY(3px)",
            zIndex: 0,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...base,
            position: "absolute",
            inset: 0,
            color: shadowColor,
            textShadow: outlineByStroke(1.6, "rgba(0,0,0,0.55)"),
            transform: "translate(6px, 8px)",
            zIndex: 1,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...base,
            position: "absolute",
            inset: 0,
            color: "transparent",
            textShadow: outlineByStroke(strokeWidth, "#FFFFFF"),
            zIndex: 2,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...base,
            position: "relative",
            color: "transparent",
            backgroundImage: gradient,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            zIndex: 3,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...base,
            position: "absolute",
            inset: 0,
            color: "transparent",
            backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 44%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            opacity: glossOpacity,
            zIndex: 4,
          }}
        >
          {text}
        </span>
      </span>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 22% 28%, #f4bcba 0%, #dfcfb8 28%, #a6d6e0 52%, #95cff6 78%, #b9e5dd 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 20% 10%, rgba(255,255,255,0.32) 0%, transparent 34%), radial-gradient(circle at 82% 88%, rgba(255,255,255,0.2) 0%, transparent 38%)",
        }}
      />

      <div style={{position: "absolute", top: 12, left: 12, display: "flex", flexDirection: "column", gap: 6}}>
        <div
          style={{
            fontFamily: FONT_LABEL,
            fontSize: 58,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1,
            whiteSpace: "nowrap",
            textShadow: `${outlineByStroke(3.5, "#1541D8")}, 1px 2px 0 rgba(0,0,0,0.38)`,
          }}
        >
          ファンクラブ&動画サービス
        </div>
        <div
          style={{
            fontFamily: FONT_LABEL,
            fontSize: 64,
            fontWeight: 900,
            color: "#FFFFFF",
            background: "linear-gradient(180deg,#FF0030 0%, #D70018 100%)",
            border: "3px solid #FFFFFF",
            padding: "3px 14px 5px 14px",
            lineHeight: 1,
            whiteSpace: "nowrap",
            boxShadow: "2px 3px 0 rgba(0,0,0,0.4)",
            textShadow: `${outlineByStroke(1.4, "#5A0000")}`,
            width: "fit-content",
          }}
        >
          入会受付中!!
        </div>
      </div>

      <div style={{position: "absolute", top: 10, right: 14}}>
        <div
          style={{
            background: "linear-gradient(180deg,#9CF8EF 0%, #63DAE0 100%)",
            borderRadius: 14,
            border: "4px solid rgba(255,255,255,0.9)",
            overflow: "hidden",
            boxShadow: "0 3px 0 rgba(0,0,0,0.28)",
          }}
        >
          <div
            style={{
              height: 12,
              background:
                "linear-gradient(90deg,#ff8cb7 0%,#f9d05c 22%,#8ce476 46%,#6ed8ff 70%,#9ea4ff 100%)",
            }}
          />
          <div style={{padding: "4px 16px 2px 16px", textAlign: "center"}}>
            <div
              style={{
                fontFamily: FONT_LABEL,
                fontSize: 58,
                fontWeight: 900,
                color: "#212121",
                lineHeight: 1,
                whiteSpace: "nowrap",
              }}
            >
              アメトーーク <span style={{color: "#F0DB38"}}>CLUB</span>
            </div>
            <div
              style={{
                marginTop: 2,
                fontFamily: FONT_LABEL,
                fontSize: 30,
                fontWeight: 700,
                color: "#E8FFFC",
                textShadow: "0 1px 0 rgba(0,0,0,0.18)",
                lineHeight: 1,
                whiteSpace: "nowrap",
              }}
            >
              ame-talk CLUB
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 130,
          bottom: 132,
          transform: "rotate(-11deg)",
          background: "linear-gradient(180deg,#FF2B2B 0%, #D00011 100%)",
          border: "3px solid #FFFFFF",
          boxShadow: "0 4px 0 rgba(0,0,0,0.4)",
          padding: "6px 20px 8px 20px",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            fontFamily: FONT_KOZUKA,
            fontSize: 74,
            fontWeight: 700,
            color: "#101010",
            lineHeight: 1,
            textShadow: `${outlineByStroke(1.3, "#FFFFFF")}`,
          }}
        >
          1月1日配信
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 16,
          transform: "translateX(-50%) scaleX(0.965)",
          transformOrigin: "50% 100%",
          display: "flex",
          alignItems: "flex-end",
          gap: 2,
          whiteSpace: "nowrap",
        }}
      >
        <LayeredWord
          text="尿管"
          size={140}
          gradient="linear-gradient(180deg,#39BEFF 0%, #1A7BFF 60%, #0F52D7 100%)"
          shadowColor="#112F8E"
          auraColor="rgba(154,212,255,0.72)"
          auraBlur={16}
          strokeWidth={4.8}
          glossOpacity={0.4}
        />
        <LayeredWord
          text="結石"
          size={140}
          gradient="linear-gradient(180deg,#F7F7F7 0%, #BFC2CB 45%, #7F838E 100%)"
          shadowColor="#3A3C45"
          auraColor="rgba(255,255,255,0.72)"
          auraBlur={14}
          strokeWidth={4.8}
          glossOpacity={0.43}
        />
        <LayeredWord
          text="芸人"
          size={140}
          gradient="linear-gradient(180deg,#9D89FF 0%, #7A4BFF 52%, #5723D8 100%)"
          shadowColor="#35257D"
          auraColor="rgba(194,174,255,0.72)"
          auraBlur={15}
          strokeWidth={4.8}
          glossOpacity={0.36}
        />
      </div>
    </AbsoluteFill>
  );
};

const WhiteBlackImpactSubtitleTelop: React.FC = () => {
  const text = "1回 死んだ";

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #efefeb 0%, #e4e4e0 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(90deg, rgba(120,120,110,0.1) 0 2px, rgba(255,255,255,0) 2px 80px)",
          opacity: 0.6,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 74,
          transform: "translateX(-50%)",
          whiteSpace: "nowrap",
          lineHeight: 1,
        }}
      >
        <span style={{position: "relative", display: "inline-block"}}>
          <span
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: FONT_KOZUKA,
              fontSize: 172,
              fontWeight: 700,
              letterSpacing: "-0.005em",
              color: "rgba(0,0,0,0.78)",
              textShadow:
                "0 0 20px rgba(0,0,0,0.78), 0 0 36px rgba(0,0,0,0.66), 0 0 60px rgba(0,0,0,0.52)",
              transform: "translateY(9px) scaleY(1.05)",
              transformOrigin: "50% 100%",
              zIndex: 0,
            }}
          >
            {text}
          </span>
          <span
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: FONT_KOZUKA,
              fontSize: 172,
              fontWeight: 700,
              color: "rgba(24,24,24,0.66)",
              transform: "translate(3px, 4px)",
              filter: "blur(0.4px)",
              zIndex: 1,
            }}
          >
            {text}
          </span>
          <span
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: FONT_KOZUKA,
              fontSize: 172,
              fontWeight: 700,
              color: "transparent",
              textShadow: `${outlineByStroke(5.8, "rgba(0,0,0,0.9)")}, 0 0 3px rgba(0,0,0,0.22)`,
              zIndex: 2,
            }}
          >
            {text}
          </span>
          <span
            style={{
              position: "relative",
              fontFamily: FONT_KOZUKA,
              fontSize: 172,
              fontWeight: 700,
              color: "#F7F7F3",
              textShadow: "0 1px 0 rgba(255,255,255,0.55)",
              zIndex: 3,
            }}
          >
            {text}
          </span>
        </span>
      </div>
    </AbsoluteFill>
  );
};

const RedWhiteStatementSubtitleTelop: React.FC = () => {
  const lines = ["言葉が通じないんだから", "殴るしかない"];
  const base: React.CSSProperties = {
    fontFamily: FONT_KOZUKA,
    fontSize: 158,
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "-0.01em",
    whiteSpace: "nowrap",
    display: "inline-block",
  };

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 38% 42%, #3d4352 0%, #252b39 32%, #171b24 66%, #0f1218 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 18% 84%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.02) 32%, rgba(0,0,0,0) 62%)",
          mixBlendMode: "screen",
          opacity: 0.45,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 52,
          bottom: 66,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 6,
          lineHeight: 0.98,
        }}
      >
        {lines.map((line) => (
          <div key={line} style={{position: "relative", display: "inline-block"}}>
            <span
              style={{
                ...base,
                position: "absolute",
                inset: 0,
                color: "rgba(190,18,32,0.56)",
                filter: "blur(7px)",
                transform: "translate(0, 12px)",
                textShadow:
                  "0 0 16px rgba(230,32,48,0.56), 0 0 30px rgba(166,0,10,0.42), 0 0 46px rgba(115,0,8,0.3)",
                zIndex: 0,
              }}
            >
              {line}
            </span>
            <span
              style={{
                ...base,
                position: "absolute",
                inset: 0,
                color: "transparent",
                textShadow: `${outlineByStroke(9.2, "#111111")}, 0 11px 18px rgba(0,0,0,0.5)`,
                zIndex: 1,
              }}
            >
              {line}
            </span>
            <span
              style={{
                ...base,
                position: "absolute",
                inset: 0,
                color: "transparent",
                textShadow: `${outlineByStroke(5.4, "#D40014")}`,
                zIndex: 2,
              }}
            >
              {line}
            </span>
            <span
              style={{
                ...base,
                position: "relative",
                color: "#F7F4F0",
                textShadow: "0 1px 0 rgba(255,255,255,0.5), 0 0 1px rgba(255,255,255,0.35)",
                zIndex: 3,
              }}
            >
              {line}
            </span>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const IkuraPriceRedMinchoTelop: React.FC<{text: string}> = ({text}) => {
  const base: React.CSSProperties = {
    fontFamily: FONT_KOZUKA,
    fontSize: 174,
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "0.01em",
    whiteSpace: "nowrap",
    display: "inline-block",
  };

  const layerBase: React.CSSProperties = {
    ...base,
    position: "absolute",
    top: 0,
    left: 0,
    pointerEvents: "none",
  };

  return (
    <span style={{position: "relative", display: "inline-block", lineHeight: 1}}>
      {/* 計測専用: 全レイヤーの原点をこの文字ボックスに合わせる */}
      <span style={{...base, visibility: "hidden"}}>{text}</span>
      <span
        style={{
          ...layerBase,
          color: "transparent",
          textShadow:
            `${outlineByStroke(13, "rgba(0,0,0,0.94)")}, ` +
            "8px 10px 0 rgba(0,0,0,0.78), 10px 14px 18px rgba(0,0,0,0.56)",
          zIndex: 0,
        }}
      >
        {text}
      </span>
      <span
        style={{
          ...layerBase,
          color: "transparent",
          textShadow: `${outlineByStroke(8.2, "#FFFFFF")}`,
          zIndex: 1,
        }}
      >
        {text}
      </span>
      <span
        style={{
          ...layerBase,
          color: "transparent",
          textShadow: `${outlineByStroke(3.2, "#960000")}`,
          opacity: 0.78,
          zIndex: 2,
        }}
      >
        {text}
      </span>
      <span
        style={{
          ...layerBase,
          color: "transparent",
          backgroundImage: "linear-gradient(180deg, #FF0000 0%, #E10000 46%, #B80000 78%, #7A0000 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          zIndex: 3,
        }}
      >
        {text}
      </span>
      <span
        style={{
          ...layerBase,
          color: "transparent",
          backgroundImage:
            "linear-gradient(180deg, rgba(255,92,92,0.42) 0%, rgba(255,55,55,0.14) 38%, rgba(255,0,0,0) 56%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          mixBlendMode: "normal",
          zIndex: 4,
          pointerEvents: "none",
        }}
      >
        {text}
      </span>
    </span>
  );
};

type FontQuickItem = {
  label: string;
  family: string;
  source: string;
};

const FONT_QUICK_ITEMS: FontQuickItem[] = [
  {label: "Dela Gothic One", family: FONT_DELA, source: "Google Fonts"},
  {label: "Noto Sans JP", family: FONT_LABEL, source: "Google Fonts"},
  {label: "Yusei Magic", family: FONT_YUSEI, source: "Google Fonts"},
  {label: "Kaisei Opti", family: FONT_KAISEI, source: "Google Fonts"},
  {label: "DotGothic16", family: FONT_DOT, source: "Google Fonts"},
  {label: "Corporate Logo Bold", family: FONT_CORP_BOLD, source: "Corporate-Logo-Bold-ver3.otf"},
  {label: "Corporate Logo Medium", family: FONT_CORP_MED, source: "Corporate-Logo-Medium-ver3.otf"},
  {label: "Kozuka Mincho", family: FONT_KOZUKA, source: "KozukaMinchoPr6N-M.otf"},
  {label: "Kei Font", family: FONT_KEI, source: "keifont.ttf"},
  {label: "851 Chikara Dzuyoku", family: FONT_CHIKARA, source: "851CHIKARA-DZUYOKU_kanaA_004.ttf"},
  {label: "Buildings Tracks", family: FONT_BUILDINGS, source: "BuildingsTracks_free/*.otf"},
  {label: "GN KillGothic Kana NA", family: FONT_KILL_GOTHIC_NA, source: "GN-KillGothic-U-KanaNA.ttf"},
  {label: "GN KillGothic Kana NB", family: FONT_KILL_GOTHIC, source: "GN-KillGothic-U-KanaNB.ttf"},
  {label: "GN KillGothic Kana O", family: FONT_KILL_GOTHIC_O, source: "GN-KillGothic-U-KanaO.ttf"},
  {label: "LINE Seed JP Heavy", family: FONT_LINE_SEED_HEAVY, source: "LINESeedJP/LINESeedJP_OTF_Eb.otf"},
];

const FontQuickLookTelop: React.FC = () => {
  const sample = "超かぐや姫 Aa123 あア漢";

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg,#1f2937 0%, #0f172a 55%, #020617 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 58,
          right: 58,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{fontFamily: FONT_LABEL, fontSize: 44, color: "#F8FAFC", fontWeight: 900}}>
            Font Quick Look
          </div>
          <div style={{fontFamily: FONT_LABEL, fontSize: 21, color: "#93C5FD", fontWeight: 700}}>
            No.14 使えるフォント比較（追加分を含む）
          </div>
        </div>
        <div style={{fontFamily: FONT_LABEL, fontSize: 18, color: "#CBD5E1", fontWeight: 700}}>
          Sample: {sample}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 130,
          left: 52,
          right: 52,
          bottom: 40,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px 16px",
        }}
      >
        {FONT_QUICK_ITEMS.map((item) => (
          <div
            key={item.label}
            style={{
              border: "1px solid rgba(148,163,184,0.45)",
              borderRadius: 12,
              background: "rgba(15,23,42,0.55)",
              padding: "10px 14px 12px 14px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 2px 10px rgba(0,0,0,0.28)",
            }}
          >
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10}}>
              <span style={{fontFamily: FONT_LABEL, fontSize: 21, color: "#FACC15", fontWeight: 900}}>
                {item.label}
              </span>
              <span style={{fontFamily: FONT_LABEL, fontSize: 13, color: "#A5B4FC", fontWeight: 700}}>
                {item.source}
              </span>
            </div>
            <div style={{fontFamily: item.family, fontSize: 46, color: "#F8FAFC", lineHeight: 1.08, letterSpacing: "0.01em"}}>
              {sample}
            </div>
            <div style={{fontFamily: FONT_LABEL, fontSize: 14, color: "#94A3B8"}}>
              CSS: {item.family}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const DangerousPickCompareTelop: React.FC = () => {
  const chosen = {id: "A", label: "Dela Gothic One", family: FONT_DELA, isDela: true};

  const renderWord3D = ({
    text,
    left,
    top,
    size,
    fill,
    side,
    fontFamily,
    isDela,
    showHighlight = true,
  }: {
    text: string;
    left: number;
    top: number;
    size: number;
    fill: string;
    side: string;
    fontFamily: string;
    isDela: boolean;
    showHighlight?: boolean;
  }) => {
    const base: React.CSSProperties = {
      position: "absolute",
      left,
      top,
      fontFamily,
      fontSize: size,
      fontWeight: isDela ? 400 : 900,
      letterSpacing: isDela ? "0" : "-0.01em",
      lineHeight: 1,
      whiteSpace: "nowrap",
    };

    const sideTones = ["#111317", side, "#596070"];
    const sideOffsets = [
      {x: 4, y: 0},
      {x: 7, y: 1},
      {x: 10, y: 2},
    ];

    return (
      <span style={{position: "absolute", left, top, display: "inline-block"}}>
        {sideOffsets.map((offset, idx) => (
          <span
            key={`${text}-side-${idx}`}
            style={{
              ...base,
              position: "absolute",
              left: 0,
              top: 0,
              color: "transparent",
              clipPath: "inset(0 -26px 0 68%)",
              textShadow: `${offset.x}px ${offset.y}px 0 ${sideTones[idx]}`,
              zIndex: 1 + idx,
            }}
          >
            {text}
          </span>
        ))}
        <span
          style={{
            ...base,
            position: "absolute",
            left: 0,
            top: 0,
            color: fill,
            textShadow: `${outlineByStroke(5.8, "#111111")}, 0 3px 0 rgba(0,0,0,0.45)`,
            zIndex: 5,
          }}
        >
          {text}
        </span>
        {showHighlight ? (
          <span
            style={{
              ...base,
              position: "absolute",
              left: 0,
              top: 0,
              color: "transparent",
              clipPath: "inset(0 0 62% 0)",
              textShadow: "0 -1px 0 rgba(255,255,255,0.45)",
              zIndex: 6,
            }}
          >
            {text}
          </span>
        ) : null}
      </span>
    );
  };

  const renderPhrase = (fontFamily: string, isDela: boolean) => (
    <div style={{position: "relative", width: 760, height: 160}}>
      {renderWord3D({
        text: "まずいな…",
        left: 0,
        top: 0,
        size: 82,
        fill: "#F3F4F6",
        side: "#2F3340",
        fontFamily,
        isDela,
        showHighlight: true,
      })}
      {renderWord3D({
        text: "まずい人",
        left: 0,
        top: 66,
        size: 96,
        fill: "#34E6ED",
        side: "#1E7075",
        fontFamily,
        isDela,
        showHighlight: false,
      })}
      {renderWord3D({
        text: "選んだ",
        left: 360,
        top: 66,
        size: 96,
        fill: "#F3F4F6",
        side: "#2F3340",
        fontFamily,
        isDela,
        showHighlight: true,
      })}
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, #e5e7eb 0%, #eef2f7 57%, #1f3fa8 57%, #1f3fa8 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 54,
          right: 54,
          fontFamily: FONT_LABEL,
          color: "#E2E8F0",
          fontSize: 24,
          fontWeight: 900,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{color: "#FACC15"}}>No.15 採用版（A: Dela Gothic One）</span>
        <span style={{fontSize: 16, color: "#BFDBFE"}}>「まずいな… まずい人 選んだ」</span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 120,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            border: "2px solid rgba(255,255,255,0.35)",
            borderRadius: 12,
            background:
              "linear-gradient(90deg, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.18) 56%, rgba(14,33,94,0.46) 56%, rgba(14,33,94,0.46) 100%)",
            padding: "10px 18px",
            position: "relative",
            overflow: "hidden",
            width: 820,
            height: 190,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 10,
              right: 14,
              fontFamily: FONT_LABEL,
              fontSize: 18,
              fontWeight: 900,
              color: "#FDE047",
              textShadow: "0 1px 0 rgba(0,0,0,0.5)",
            }}
          >
            採用フォント: {chosen.label}
          </div>
          <div style={{position: "absolute", left: 18, bottom: 10}}>
            {renderPhrase(chosen.family, chosen.isDela)}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const TalkNotEnteringCompareTelop: React.FC = () => {
  const text = "もうね話入ってこない";

  const renderSample = () => {
    const base: React.CSSProperties = {
      fontFamily: `'KillGothicKanaO', sans-serif`,
      fontSize: 104,
      fontWeight: 400,
      letterSpacing: "0.05em",
      lineHeight: 1,
      whiteSpace: "nowrap",
      display: "inline-block",
    };

    const layerBase: React.CSSProperties = {
      ...base,
      position: "absolute",
      top: 0,
      left: 0,
      pointerEvents: "none",
    };

    return (
      <span style={{position: "relative", display: "inline-block", lineHeight: 1}}>
        <span style={{...base, visibility: "hidden"}}>{text}</span>
        {/* Layer 1: 外側の黒縁 + ドロップシャドウ */}
        <span
          style={{
            ...layerBase,
            color: "transparent",
            textShadow: `${outlineByStroke(12, "#000000")}, 4px 6px 8px rgba(0, 0, 0, 0.7)`,
            zIndex: 1,
          }}
          aria-hidden="true"
        >
          {text}
        </span>

        {/* Layer 2: 内側の白縁 */}
        <span
          style={{
            ...layerBase,
            color: "transparent",
            textShadow: `${outlineByStroke(2.6, "rgba(255,255,255,0.78)")}`,
            zIndex: 2,
          }}
          aria-hidden="true"
        >
          {text}
        </span>

        {/* Layer 3: 本体ベース（白縁のにじみ抑制） */}
        <span
          style={{
            ...layerBase,
            color: "#2B0D4E",
            zIndex: 3,
          }}
          aria-hidden="true"
        >
          {text}
        </span>

        {/* Layer 4: 本体（黒→紫グラデ） */}
        <span
          style={{
            ...layerBase,
            color: "transparent",
            backgroundImage: "linear-gradient(180deg, #0a0014 0%, #450482 45%, #7e12d6 100%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            zIndex: 4,
          }}
          aria-hidden="true"
        >
          {text}
        </span>
      </span>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg,#111827 0%, #0b1220 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 24,
          left: 54,
          right: 54,
          fontFamily: FONT_LABEL,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{fontSize: 24, fontWeight: 900, color: "#E2E8F0"}}>No.16 「もうね話入ってこない」採用版</span>
        <span style={{fontSize: 16, fontWeight: 700, color: "#C7D2FE"}}>KillGothicKanaO / 3層構造</span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 120,
          display: "flex",
          justifyContent: "center",
        }}
      >
        {renderSample()}
      </div>
    </AbsoluteFill>
  );
};

// Reusable template: Kozuka Mincho + gold fill gradient + black outline + black aura + mild yellow glow.
const DekiRuOtokoGoldKozukaTelop: React.FC = () => {
  const text = "こんなにできる男だったんだ";
  const renderSample = () => {
    const base: React.CSSProperties = {
      fontFamily: FONT_KOZUKA,
      fontSize: 104,
      fontWeight: 400,
      lineHeight: 1,
      letterSpacing: "0.01em",
      whiteSpace: "nowrap",
      display: "inline-block",
    };

    const layerBase: React.CSSProperties = {
      ...base,
      position: "absolute",
      top: 0,
      left: 0,
      pointerEvents: "none",
    };

    return (
      <span style={{position: "relative", display: "inline-block", lineHeight: 1}}>
        {/* No.13と同様、最前面のテキストボックスを基準に全レイヤーを重ねる */}
        <span style={{...base, visibility: "hidden"}}>{text}</span>
        <span
          style={{
            ...layerBase,
            color: "transparent",
            filter: "blur(3.8px)",
            textShadow:
              `${outlineByStroke(7.4, "rgba(0,0,0,0.92)")}, 2px 6px 0 rgba(0,0,0,0.64), 0 0 26px rgba(0,0,0,0.66)`,
            zIndex: 1,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...layerBase,
            color: "transparent",
            textShadow: `${outlineByStroke(6.2, "#000000")}`,
            zIndex: 2,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...layerBase,
            color: "transparent",
            textShadow: `${outlineByStroke(2.2, "rgba(0,0,0,0.95)")}`,
            zIndex: 3,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...layerBase,
            color: "transparent",
            backgroundImage:
              "linear-gradient(180deg, #FFE65A 0%, #FFD92C 24%, #B77A12 50%, #D29A20 74%, #FFE65A 100%)",
            backgroundSize: "100% 100%",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            zIndex: 4,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...layerBase,
            color: "transparent",
            backgroundImage:
              "linear-gradient(180deg, rgba(255,246,180,0.78) 0%, rgba(255,236,125,0.35) 38%, rgba(255,236,125,0) 58%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            zIndex: 5,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...layerBase,
            color: "transparent",
            textShadow:
              "0 0 4px rgba(231,255,78,0.42), 0 0 10px rgba(210,238,25,0.30), 0 0 16px rgba(180,220,0,0.22)",
            zIndex: 0,
          }}
        >
          {text}
        </span>
      </span>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg,#5A6468 0%, #475155 40%, #2F363A 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 88,
          display: "flex",
          justifyContent: "center",
        }}
      >
        {renderSample()}
      </div>
    </AbsoluteFill>
  );
};

const HorrorTelopViewerTelop: React.FC = () => {
  const text = "早くなぶり殺されてほしい";
  const mainColor = "#e60000";
  const outlineColor = "#000000";

  const outlineByStrokeFine = (width: number, color: string): string => {
    const shadows: string[] = [];
    for (let i = 0; i < 360; i += 10) {
      const rad = (i * Math.PI) / 180;
      const x = (Math.cos(rad) * width).toFixed(2);
      const y = (Math.sin(rad) * width).toFixed(2);
      shadows.push(`${x}px ${y}px 0px ${color}`);
    }
    return shadows.join(", ");
  };

  const baseStyle: React.CSSProperties = {
    fontSize: 104,
    fontWeight: 400,
    letterSpacing: "-0.05em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    display: "inline-block",
  };

  const layerBase: React.CSSProperties = {
    ...baseStyle,
    position: "absolute",
    top: 0,
    left: 0,
    pointerEvents: "none",
  };

  const variations = [
    {
      label: "採用: HG明朝B / HG明朝E（太字）",
      fontFamily: "'HG明朝B', 'HGP明朝B', 'HGS明朝B', 'HG明朝E', 'HGP明朝E', 'HGS明朝E', serif",
      strokeWidth: 16,
      fontWeight: 700,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        padding: 40,
        backgroundColor: "#222",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        gap: 28,
      }}
    >
      {variations.map((v, index) => {
        const scopedBase: React.CSSProperties = {
          ...baseStyle,
          fontFamily: v.fontFamily,
          fontWeight: v.fontWeight ?? 400,
        };
        const scopedLayer: React.CSSProperties = {
          ...layerBase,
          fontFamily: v.fontFamily,
          fontWeight: v.fontWeight ?? 400,
        };

        return (
        <div key={index}>
          <p style={{marginBottom: 10, fontSize: 16, color: "#aaa", fontFamily: FONT_LABEL}}>{v.label}</p>
          <div
            style={{
              display: "inline-block",
              padding: "12px 18px",
              background: "rgba(0,0,0,0.92)",
              borderRadius: 10,
              boxShadow: "0 6px 14px rgba(0,0,0,0.55)",
            }}
          >
            <span style={{position: "relative", display: "inline-block", lineHeight: 1}}>
              <span style={{...scopedBase, visibility: "hidden"}}>{text}</span>

              {/* Layer 1: 文字の外側黒縁（控えめ） */}
              <span
                style={{
                  ...scopedLayer,
                  zIndex: 1,
                  color: "transparent",
                  textShadow: `${outlineByStrokeFine(Math.max(2.6, v.strokeWidth * 0.22), outlineColor)}, 2px 3px 6px rgba(0, 0, 0, 0.6)`,
                }}
                aria-hidden="true"
              >
                {text}
              </span>

              {/* Layer 2: 赤本体 */}
              <span
                style={{
                  ...scopedLayer,
                  zIndex: 2,
                  color: mainColor,
                }}
                aria-hidden="true"
              >
                {text}
              </span>
            </span>
          </div>
        </div>
        );
      })}
    </AbsoluteFill>
  );
};

const TsukkomiChikaraTelop: React.FC = () => {
  const text = "なんでやねん！";
  const base: React.CSSProperties = {
    fontFamily: FONT_CHIKARA,
    fontSize: 178,
    fontWeight: 400,
    letterSpacing: "0.01em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    display: "inline-block",
  };
  const layerBase: React.CSSProperties = {
    ...base,
    position: "absolute",
    top: 0,
    left: 0,
    pointerEvents: "none",
  };

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #1e2530 0%, #0d1117 65%, #080b10 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 120,
          transform: "translateX(-50%)",
          lineHeight: 1,
        }}
      >
        <span style={{position: "relative", display: "inline-block", lineHeight: 1}}>
          <span style={{...base, visibility: "hidden"}}>{text}</span>
          <span
            style={{
              ...layerBase,
              color: "transparent",
              textShadow: `${outlineByStroke(14, "rgba(0,0,0,0.95)")}, 5px 7px 12px rgba(0,0,0,0.75)`,
              zIndex: 1,
            }}
            aria-hidden="true"
          >
            {text}
          </span>
          <span
            style={{
              ...layerBase,
              color: "transparent",
              textShadow: outlineByStroke(5.2, "#FFFFFF"),
              zIndex: 2,
            }}
            aria-hidden="true"
          >
            {text}
          </span>
          <span
            style={{
              ...layerBase,
              color: "#E60000",
              zIndex: 3,
              filter: "drop-shadow(0 0 6px rgba(230,0,0,0.25))",
            }}
            aria-hidden="true"
          >
            {text}
          </span>
        </span>
      </div>
    </AbsoluteFill>
  );
};

const VarietyFullOverlay30Telop: React.FC = () => {
  const subtitle = "失格だ! 地獄へ落ちろ!";
  const readableFont = FONT_SOURCE_HAN_HEAVY;
  const subBase: React.CSSProperties = {
    fontFamily: readableFont,
    fontSize: 122,
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "0.01em",
    whiteSpace: "nowrap",
    display: "inline-block",
  };
  const subLayer: React.CSSProperties = {
    ...subBase,
    position: "absolute",
    top: 0,
    left: 0,
    pointerEvents: "none",
  };

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #ececf0 0%, #d4dbe7 100%)",
      }}
    >
      {/* Main board / studio placeholder */}
      <div
        style={{
          position: "absolute",
          left: 126,
          right: 126,
          top: 96,
          bottom: 86,
          border: "3px solid #C7CCD3",
          borderRadius: 4,
          background: "linear-gradient(180deg,#FCFCFD 0%, #EEF1F5 100%)",
          boxShadow: "0 2px 0 rgba(0,0,0,0.14)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          width: 232,
          background:
            "radial-gradient(circle at 35% 35%, rgba(255,226,165,0.45) 0%, rgba(255,122,149,0.28) 42%, rgba(255,120,170,0.18) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0.04) 34%, rgba(0,0,0,0.05) 100%)",
        }}
      />

      {/* Top-left dual bars */}
      <div style={{position: "absolute", top: 8, left: 12, width: 760}}>
        <div
          style={{
            width: 760,
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "nowrap",
          }}
        >
          <div
            style={{
              flex: 1,
            position: "relative",
            borderRadius: 9,
            border: "3px solid #F6FAFF",
            boxShadow: "0 3px 0 rgba(0,0,0,0.32)",
            background: "#57C9FF",
            overflow: "hidden",
            height: 72,
          }}
        >
          <div
            style={{
              fontFamily: readableFont,
              fontSize: 42,
              fontWeight: 900,
              color: "#FFE74A",
              lineHeight: 1,
              padding: "12px 14px 0 14px",
              textShadow: `${outlineByStroke(2.4, "#1A1A1A")}, 0 1px 0 rgba(255,255,255,0.22)`,
              whiteSpace: "nowrap",
            }}
          >
            雰囲気こわな 昇格試験! ~千鳥ノブの作品~
          </div>
          </div>
          <div
            style={{
              width: 88,
              height: 72,
              borderRadius: 999,
              border: "3px solid #D7FFD7",
              background: "linear-gradient(180deg,#4BF58A 0%, #28C766 100%)",
              boxShadow: "0 2px 0 rgba(0,0,0,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: readableFont,
              fontSize: 28,
              fontWeight: 900,
              color: "#FFFFFF",
              textShadow: "0 1px 0 rgba(0,0,0,0.36)",
              lineHeight: 1,
            }}
          >
            新作
          </div>
        </div>
        <div
          style={{
            marginTop: 10,
            width: 360,
            minHeight: 48,
            borderRadius: 7,
            border: "2px solid #E8FFD5",
            background: "linear-gradient(180deg,#F8FF8E 0%, #9BDF4A 100%)",
            display: "flex",
            alignItems: "center",
            padding: "7px 14px 6px 14px",
            boxShadow: "0 2px 0 rgba(0,0,0,0.24)",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              fontFamily: readableFont,
              fontSize: 28,
              fontWeight: 900,
              color: "#1A1A1A",
              textShadow: "0 1px 0 rgba(255,255,255,0.35)",
              lineHeight: 1,
              whiteSpace: "nowrap",
            }}
          >
            ロバート 秋山
          </div>
        </div>
      </div>

      {/* Top-right colorful heading */}
      <div
        style={{
          position: "absolute",
          top: 10,
          right: 14,
          width: 610,
          textAlign: "right",
        }}
      >
        <div
          style={{
            fontFamily: readableFont,
            fontSize: 58,
            fontWeight: 900,
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{color: "#FFE962", textShadow: `${outlineByStroke(2.6, "#141414")}`}}>天才 成田悠輔</span>
          <span style={{color: "#FF70C8", textShadow: `${outlineByStroke(2.6, "#141414")}`}}>に見てもらいたい!</span>
        </div>
        <div
          style={{
            marginTop: 1,
            fontFamily: readableFont,
            fontSize: 62,
            fontWeight: 900,
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{color: "#FFE95D", textShadow: `${outlineByStroke(2.5, "#1A1A1A")}`}}>解読不能な</span>
          <span style={{color: "#47A3FF", textShadow: `${outlineByStroke(2.5, "#1A1A1A")}`}}>クセが</span>
          <span style={{color: "#FF65CC", textShadow: `${outlineByStroke(2.5, "#1A1A1A")}`}}>スゴい</span>
          <span style={{color: "#49E06A", textShadow: `${outlineByStroke(2.5, "#1A1A1A")}`}}>ネタ</span>
        </div>
      </div>

      {/* Left reaction frame */}
      <div style={{position: "absolute", top: 116, left: 28}}>
        <div
          style={{
            width: 146,
            height: 146,
            borderRadius: 18,
            border: "5px solid #56B4FF",
            boxShadow: "0 2px 0 rgba(0,0,0,0.36), inset 0 0 0 3px #ffffff",
            background: "linear-gradient(180deg,#FFFFFF 0%, #DFE6F5 100%)",
          }}
        />
      </div>

      {/* Right reaction frame */}
      <div style={{position: "absolute", top: 116, right: 26}}>
        <div
          style={{
            width: 146,
            height: 146,
            borderRadius: 18,
            border: "5px solid #63E06A",
            boxShadow: "0 2px 0 rgba(0,0,0,0.36), inset 0 0 0 3px #ffffff",
            background: "linear-gradient(180deg,#FFFFFF 0%, #E4F3DF 100%)",
          }}
        />
      </div>

      {/* Bottom subtitle */}
      <div style={{position: "absolute", left: 0, right: 0, bottom: 4, textAlign: "center", lineHeight: 1}}>
        <span style={{position: "relative", display: "inline-block", lineHeight: 1}}>
          <span style={{...subBase, visibility: "hidden"}}>{subtitle}</span>
          <span
            style={{
              ...subLayer,
              color: "transparent",
              textShadow: `${outlineByStroke(11.6, "rgba(255,70,120,0.8)")}, 0 0 24px rgba(255,88,134,0.45)`,
              zIndex: 1,
            }}
            aria-hidden="true"
          >
            {subtitle}
          </span>
          <span
            style={{
              ...subLayer,
              color: "transparent",
              textShadow: `${outlineByStroke(8.2, "#000000")}`,
              zIndex: 2,
            }}
            aria-hidden="true"
          >
            {subtitle}
          </span>
          <span
            style={{
              ...subLayer,
              color: "transparent",
              textShadow: `${outlineByStroke(2.2, "#FFFFFF")}`,
              zIndex: 3,
            }}
            aria-hidden="true"
          >
            {subtitle}
          </span>
          <span
            style={{
              ...subLayer,
              color: "#020202",
              zIndex: 4,
            }}
            aria-hidden="true"
          >
            {subtitle}
          </span>
        </span>
      </div>
    </AbsoluteFill>
  );
};

const VarietySplitBurst31Telop: React.FC = () => {
  const subtitle = "当たり前だっつーの!";
  const readableFont = FONT_SOURCE_HAN_HEAVY;
  const subBase: React.CSSProperties = {
    fontFamily: readableFont,
    fontSize: 156,
    fontWeight: 900,
    lineHeight: 1,
    letterSpacing: "0.005em",
    whiteSpace: "nowrap",
    display: "inline-block",
  };
  const subLayer: React.CSSProperties = {
    ...subBase,
    position: "absolute",
    top: 0,
    left: 0,
    pointerEvents: "none",
  };

  return (
    <AbsoluteFill style={{background: "linear-gradient(180deg,#e7ddcf 0%, #d0b79e 52%, #b58f70 100%)"}}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 14% 24%, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 38%), radial-gradient(circle at 82% 18%, rgba(255,226,168,0.24) 0%, rgba(255,226,168,0) 34%), repeating-linear-gradient(130deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 18px, rgba(0,0,0,0.02) 18px, rgba(0,0,0,0.02) 36px)",
        }}
      />

      <div style={{position: "absolute", top: 14, left: 20}}>
        <div
          style={{
            width: 520,
            height: 72,
            borderRadius: 6,
            border: "3px solid #DAB66B",
            background: "linear-gradient(180deg,#2D2A28 0%, #101010 100%)",
            boxShadow: "0 2px 0 rgba(0,0,0,0.35)",
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            boxSizing: "border-box",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -120,
              top: 0,
              width: 260,
              height: "100%",
              transform: "skewX(-20deg)",
              background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,220,140,0.22) 50%, rgba(255,255,255,0) 100%)",
            }}
          />
          <span
            style={{
              fontFamily: FONT_LINE_SEED_HEAVY,
              fontSize: 48,
              fontWeight: 900,
              color: "#F8E8D0",
              lineHeight: 1,
              whiteSpace: "nowrap",
              textShadow: `${outlineByStroke(1.9, "#1A1A1A")}`,
            }}
          >
            ゴールデンストーンズ
          </span>
        </div>
        <div
          style={{
            marginTop: 6,
            width: 272,
            height: 40,
            borderRadius: 4,
            border: "2px solid #9C8458",
            background: "linear-gradient(180deg,#21201F 0%, #0D0D0D 100%)",
            boxShadow: "0 2px 0 rgba(0,0,0,0.32)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{fontFamily: FONT_LINE_SEED_HEAVY, fontSize: 31, fontWeight: 900, color: "#FFF7E7", lineHeight: 1}}>
            ゲスト 坂上忍
          </span>
        </div>
      </div>

      <div style={{position: "absolute", top: 14, right: 18, width: 760}}>
        <div
          style={{
            height: 62,
            borderRadius: 8,
            border: "3px solid #FBE3A0",
            background: "linear-gradient(180deg,#D42A2A 0%, #991515 100%)",
            boxShadow: "0 2px 0 rgba(0,0,0,0.3)",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            padding: "0 16px",
            boxSizing: "border-box",
          }}
        >
          <span style={{fontFamily: FONT_LINE_SEED_HEAVY, fontSize: 46, fontWeight: 900, color: "#FFE66B", lineHeight: 1, textShadow: `${outlineByStroke(2, "#141414")}`}}>
            手先に全集中! ツンデツンデゲーム
          </span>
        </div>
        <div style={{marginTop: 7, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10}}>
          <div
            style={{
              height: 44,
              padding: "0 14px",
              borderRadius: 6,
              border: "2px solid #CFCFCF",
              background: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              boxSizing: "border-box",
            }}
          >
            <span style={{fontFamily: FONT_KOZUKA, fontSize: 42, fontWeight: 700, color: "#7C0B0B", lineHeight: 1}}>Final</span>
          </div>
          <div
            style={{
              height: 44,
              padding: "0 16px",
              borderRadius: 6,
              border: "2px solid #A7E8A6",
              background: "linear-gradient(180deg,#20AB43 0%, #146F2E 100%)",
              display: "flex",
              alignItems: "center",
              boxSizing: "border-box",
            }}
          >
            <span style={{fontFamily: FONT_LINE_SEED_HEAVY, fontSize: 40, fontWeight: 900, color: "#F3FFEC", lineHeight: 1, textShadow: `${outlineByStroke(1.6, "#1B2A16")}`}}>
              マトリョーシカ積める?
            </span>
          </div>
        </div>
      </div>

      <div style={{position: "absolute", left: 0, right: 0, bottom: 30, textAlign: "center", lineHeight: 1}}>
        <span style={{position: "relative", display: "inline-block", lineHeight: 1}}>
          <span style={{...subBase, visibility: "hidden"}}>{subtitle}</span>
          <span
            style={{
              ...subLayer,
              color: "transparent",
              textShadow: `${outlineByStroke(13, "rgba(255,210,110,0.55)")}, 0 0 24px rgba(255,173,87,0.45)`,
              zIndex: 1,
            }}
            aria-hidden="true"
          >
            {subtitle}
          </span>
          <span
            style={{
              ...subLayer,
              color: "transparent",
              textShadow: `${outlineByStroke(8.8, "#25303F")}`,
              zIndex: 2,
            }}
            aria-hidden="true"
          >
            {subtitle}
          </span>
          <span
            style={{
              ...subLayer,
              color: "transparent",
              textShadow: `${outlineByStroke(3.2, "#FFFFFF")}`,
              zIndex: 3,
            }}
            aria-hidden="true"
          >
            {subtitle}
          </span>
          <span
            style={{
              ...subLayer,
              color: "transparent",
              backgroundImage: "linear-gradient(180deg,#FF8C40 0%, #F24C2B 46%, #B11813 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              zIndex: 4,
            }}
            aria-hidden="true"
          >
            {subtitle}
          </span>
        </span>
      </div>
    </AbsoluteFill>
  );
};

const VarietyGameTicker32Telop: React.FC = () => {
  const sonicImage = staticFile("images/no32-left.webp");
  const blueFont = FONT_SOURCE_HAN_HEAVY;
  const headline = "超かぐや姫！劇場版";
  const rateLabel = "初週着席率";
  const rateValue = "98％突破";
  const topRowTextBase: React.CSSProperties = {
    fontFamily: blueFont,
    fontSize: 98,
    fontWeight: 900,
    letterSpacing: "-0.02em",
    lineHeight: 1,
    display: "inline-block",
  };
  const midRowTextBase: React.CSSProperties = {
    ...topRowTextBase,
    fontSize: 102,
    letterSpacing: "-0.025em",
  };
  const midTagTextBase: React.CSSProperties = {
    ...topRowTextBase,
    fontSize: 84,
  };

  return (
    <AbsoluteFill style={{backgroundColor: "#D7D7D7"}}>
      <div
        style={{
          position: "absolute",
          left: 20,
          top: 20,
          zIndex: 40,
          transform: "scale(0.38)",
          transformOrigin: "top left",
          width: 2160,
          height: 500,
          borderRadius: "14px 14px 96px 14px",
          border: "4px solid #3F1F0F",
          background: "linear-gradient(180deg,#F9E47D 0%, #E0B744 55%, #B27B1A 100%)",
          boxShadow: "0 2px 0 #2A1208",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 8,
            borderRadius: "10px 10px 84px 10px",
            border: "3px solid #FBE176",
            background: "#0C0F16",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 16% 80%, rgba(122,214,255,0.25) 0%, rgba(122,214,255,0) 40%), radial-gradient(circle at 82% 86%, rgba(255,228,96,0.2) 0%, rgba(255,228,96,0) 35%), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 3px, rgba(0,0,0,0.02) 3px, rgba(0,0,0,0.02) 7px)",
            }}
          />

          {/* Top strip */}
          <div
            style={{
              position: "absolute",
              top: 18,
              left: 16,
              right: 16,
              height: 165,
              borderRadius: 4,
              border: "2px solid #8EDBFF",
              background: "linear-gradient(90deg,#0D4A98 0%, #116ED4 62%, #1B7FE8 100%)",
              boxShadow: "inset 0 -10px 22px rgba(0,0,0,0.35)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 6px)",
              }}
            />
          </div>

          {/* Mid strip */}
          <div
            style={{
              position: "absolute",
              top: 195,
              left: 16,
              right: 16,
              height: 136,
              borderRadius: 4,
              border: "2px solid #7DB1E8",
              background: "linear-gradient(90deg,#0A1E42 0%, #0C3469 52%, #164179 100%)",
              boxShadow: "inset 0 12px 24px rgba(0,0,0,0.45)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 8px)",
              }}
            />
          </div>

          {/* Bottom cyan strip */}
          <div
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: 16,
              height: 104,
              borderRadius: "0 0 78px 0",
              border: "2px solid #5295CC",
              background: "linear-gradient(180deg,#2A8FDF 0%, #64C4F2 100%)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.2) 14%, rgba(255,255,255,0) 15%) 0 0/16px 16px",
              }}
            />
          </div>

          {/* Rainbow corner */}
          <div
            style={{
              position: "absolute",
              right: -40,
              bottom: -28,
              width: 340,
              height: 200,
              transform: "rotate(-12deg)",
              background:
                "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 40%, #FFE65D 40%, #FFE65D 52%, #FFB41D 52%, #FFB41D 63%, #FF7A00 63%, #FF7A00 74%, #FF3A1F 74%, #FF3A1F 84%, #191919 84%, #191919 100%)",
              opacity: 0.95,
            }}
          />

          {/* Left Sonic panel */}
          <div
            style={{
              position: "absolute",
              left: 20,
              top: 34,
              width: 300,
              height: 418,
              borderRadius: 6,
              border: "3px solid #79CDFF",
              background: "linear-gradient(180deg,#0F58B1 0%, #0F2E72 100%)",
              boxShadow: "inset 0 -14px 24px rgba(0,0,0,0.45)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `url(${sonicImage})`,
                backgroundSize: "cover",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center calc(100% - 30px)",
              }}
            />
          </div>

          {/* Top text */}
          <div
            style={{
              position: "absolute",
              left: 360,
              right: 84,
              top: 54,
              display: "flex",
              justifyContent: "center",
              alignItems: "baseline",
              whiteSpace: "nowrap",
              gap: 10,
              fontFamily: blueFont,
              lineHeight: 1,
            }}
          >
            <span
              style={{
                ...topRowTextBase,
                fontSize: 116,
                color: "#F3FBFF",
                textShadow: `${outlineByStroke(4.6, "#2B69BC")}, ${outlineByStroke(7.4, "#0D356F")}, 2px 2px 0 #04172E`,
              }}
            >
              {headline}
            </span>
          </div>

          {/* Mid text */}
          <div
            style={{
              position: "absolute",
              left: 360,
              right: 84,
              top: 214,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              whiteSpace: "nowrap",
              gap: 16,
              fontFamily: blueFont,
            }}
          >
            <span
              style={{
                ...midRowTextBase,
                fontSize: 128,
                color: "#8EE1FF",
                textShadow: `${outlineByStroke(4.6, "#2A72C8")}, ${outlineByStroke(7.2, "#0A396F")}, 2px 2px 0 #041A35`,
              }}
            >
              {rateLabel}
            </span>
            <span
              style={{
                ...midTagTextBase,
                fontSize: 134,
                padding: "8px 20px 10px 20px",
                borderRadius: 6,
                border: "3px solid #F4F8FF",
                background: "linear-gradient(180deg,#FF3F2F 0%, #D81812 100%)",
                color: "#FFF066",
                boxShadow: "0 3px 0 #8A140E",
                textShadow: `${outlineByStroke(1.8, "#A32208")}, 2px 2px 0 rgba(42,10,4,0.58)`,
              }}
            >
              {rateValue}
            </span>
          </div>
        </div>
      </div>

      {/* Comparison: red/white variant (reference lock) */}
      <div
        style={{
          display: "none",
          position: "absolute",
          left: "50%",
          top: 590,
          transform: "translateX(-50%) scale(0.5)",
          transformOrigin: "top center",
          width: 1800,
          height: 500,
          borderRadius: "14px 14px 96px 14px",
          border: "none",
          background: "#F8F8F8",
          boxShadow: "0 2px 0 rgba(0,0,0,0.28)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 6,
            borderRadius: "10px 10px 84px 10px",
            background: "#110202",
            boxShadow: "0 2px 0 rgba(0,0,0,0.28)",
            overflow: "hidden",
          }}
        >
          {/* 3D frame ring: radial split (outer red band + inner red band) */}
          {/* Outer red band */}
          <div
            style={{
              position: "absolute",
              inset: 4,
              borderRadius: "8px 8px 78px 8px",
              background:
                "linear-gradient(180deg, #FFC6D0 0%, #FF7390 24%, #FF2A52 50%, #DF1940 72%, #A90D2D 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.62), inset 0 -7px 12px rgba(39,1,11,0.52)",
            }}
          />
          {/* Top gloss on outer band */}
          <div
            style={{
              position: "absolute",
              left: 14,
              right: 14,
              top: 10,
              height: 7,
              borderRadius: 7,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.08) 100%)",
              pointerEvents: "none",
            }}
          />
          {/* Black separator between outer and inner bands */}
          <div
            style={{
              position: "absolute",
              inset: 11,
              borderRadius: "7px 7px 73px 7px",
              background: "#1A0207",
              pointerEvents: "none",
            }}
          />
          {/* Inner red band */}
          <div
            style={{
              position: "absolute",
              inset: 13,
              borderRadius: "7px 7px 71px 7px",
              background:
                "linear-gradient(180deg, #FF5E7D 0%, #DC2950 38%, #A31737 70%, #661127 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,215,224,0.24), inset 0 -9px 13px rgba(8,0,3,0.66)",
              pointerEvents: "none",
            }}
          />
          {/* Specular ridge on inner band */}
          <div
            style={{
              position: "absolute",
              left: 20,
              right: 20,
              top: 18,
              height: 5,
              borderRadius: 6,
              background:
                "linear-gradient(180deg, rgba(255,235,240,0.40) 0%, rgba(255,255,255,0) 100%)",
              pointerEvents: "none",
            }}
          />
          {/* Inner black frame line */}
          <div
            style={{
              position: "absolute",
              inset: 20,
              borderRadius: "8px 8px 67px 8px",
              background: "#150205",
            }}
          />

          {/* Inner board */}
          <div
            style={{
              position: "absolute",
              inset: 22,
              borderRadius: "8px 8px 66px 8px",
              background: "#FFFFFF",
              boxShadow:
                "inset 0 0 0 1px rgba(255,255,255,0.82), inset 0 0 0 4px rgba(64,13,13,0.14), inset 0 8px 14px rgba(255,255,255,0.28), inset 0 -10px 16px rgba(0,0,0,0.11)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background:
                  "radial-gradient(circle at 14% 0%, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0) 36%)",
              }}
            />

          {/* Red separators */}
          <div
            style={{
              position: "absolute",
              left: 12,
              right: 12,
              top: 188,
              height: 4,
              background: "#EC1717",
              boxShadow: "0 1px 0 #5A0A0A",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 12,
              right: 12,
              top: 338,
              height: 4,
              background: "#EC1717",
              boxShadow: "0 1px 0 #5A0A0A",
            }}
          />

          {/* Polka dots only below the lower red separator */}
          <div
            style={{
              position: "absolute",
              left: 12,
              right: 12,
              top: 344,
              bottom: 12,
              borderRadius: 0,
              background:
                "radial-gradient(circle, rgba(226,231,231,0.9) 0 18%, rgba(0,0,0,0) 19%) 0 0/32px 32px, radial-gradient(circle, rgba(214,220,220,0.86) 0 18%, rgba(0,0,0,0) 19%) 16px 16px/32px 32px",
              opacity: 0.8,
              pointerEvents: "none",
            }}
          />

          {/* Bottom-right curved bar: reference-like fan ribbons */}
          <div
            style={{
              position: "absolute",
              left: 930,
              right: 0,
              top: 342,
              bottom: 0,
              borderRadius: "0 0 66px 0",
              overflow: "hidden",
              pointerEvents: "none",
            }}
          >
            <svg
              viewBox="0 0 858 146"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              style={{display: "block"}}
            >
              <path d="M430 146 C570 142 706 84 858 6 L858 146 Z" fill="#FFB1A0" opacity={0.96} />
              <path d="M492 146 C615 143 731 94 858 22 L858 146 Z" fill="#FF816A" opacity={0.98} />
              <path d="M548 146 C652 144 751 106 858 40 L858 146 Z" fill="#F63F31" opacity={0.99} />
              <path d="M604 146 C690 144 773 118 858 60 L858 146 Z" fill="#DE1E1D" opacity={0.99} />
              <path d="M660 146 C728 145 797 130 858 80 L858 146 Z" fill="#BE1A21" opacity={0.99} />
              <path d="M718 146 C774 146 827 139 858 102 L858 146 Z" fill="#8D1016" opacity={0.98} />
              <path d="M430 146 C600 146 742 143 858 134 L858 146 Z" fill="#6B0B12" opacity={0.50} />
              <path
                d="M506 146 C628 142 740 94 858 24"
                fill="none"
                stroke="#FFD9D0"
                strokeWidth="1.8"
                opacity={0.36}
              />
            </svg>
          </div>

          {/* Knuckles image */}
          <div
            style={{
              position: "absolute",
              left: 12,
              top: 30,
              width: 300,
              height: 426,
              backgroundImage: `url(${sonicImage})`,
              backgroundSize: "contain",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "left calc(100% - 30px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 328,
              top: 56,
              display: "flex",
              alignItems: "baseline",
              whiteSpace: "nowrap",
              gap: 8,
              lineHeight: 1,
            }}
          >
            <span
              style={{
                ...topRowTextBase,
                fontSize: 98,
                color: "#111111",
              }}
            >
              セガのゲーム機
            </span>
            <span
              style={{
                ...topRowTextBase,
                fontSize: 98,
                marginLeft: 16,
                color: "#EC1717",
              }}
            >
              「メガドライブ」
            </span>
          </div>

          <div
            style={{
              position: "absolute",
              left: 328,
              top: 208,
              display: "flex",
              alignItems: "baseline",
              whiteSpace: "nowrap",
              gap: 8,
            }}
          >
            <span
              style={{
                ...topRowTextBase,
                fontSize: 98,
                color: "#111111",
              }}
            >
              カズレーザー先生が
            </span>
            <span
              style={{
                ...topRowTextBase,
                fontSize: 98,
                marginLeft: 16,
                color: "#EC1717",
              }}
            >
              解説&分析
            </span>
          </div>
          </div>
        </div>

      </div>
    </AbsoluteFill>
  );
};

const VarietyMidnightPop33Telop: React.FC = () => {
  const sonicImage = staticFile("images/no32-left.webp");
  const roomBg = staticFile("backgrounds/room_background.jpg");
  const metanImage = staticFile("images/metan/normal_close.png");
  const zundamonImage = staticFile("images/zundamon/normal_close.png");
  const sceneSubtitle = "…ずんだもん、どうしたの？\nドア越しにも嘆きが聞こえてきたけど…";
  const redFont = FONT_SOURCE_HAN_HEAVY;
  const headline = "超かぐや姫！劇場版";
  const rateLabel = "初週着席率";
  const rateValue = "98％突破";
  const topRowTextBase: React.CSSProperties = {
    fontFamily: redFont,
    fontSize: 98,
    fontWeight: 900,
    letterSpacing: "-0.02em",
    lineHeight: 1,
    display: "inline-block",
  };

  return (
    <AbsoluteFill style={{backgroundColor: "#0F1621"}}>
      {/* Recreated talk-show page (background + characters + subtitle + image) */}
      <img
        src={roomBg}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(3,8,14,0.26) 0%, rgba(3,8,14,0.42) 54%, rgba(3,8,14,0.56) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 240,
          transform: "translateX(-50%)",
          width: 560,
          height: 314,
          borderRadius: 12,
          border: "3px solid rgba(255,255,255,0.92)",
          background: "#0C0E12",
          boxShadow: "0 12px 28px rgba(0,0,0,0.45), inset 0 0 0 2px rgba(255,255,255,0.18)",
          overflow: "hidden",
          zIndex: 18,
        }}
      >
        <img
          src={sonicImage}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 35%",
            filter: "saturate(1.05) contrast(1.03)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 12,
            top: 10,
            padding: "4px 10px",
            borderRadius: 6,
            background: "rgba(0,0,0,0.76)",
            color: "#FFFFFF",
            fontFamily: FONT_LABEL,
            fontSize: 22,
            fontWeight: 800,
            textShadow: `${outlineByStroke(1.2, "rgba(0,0,0,0.5)")}`,
          }}
        >
          参考画像
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: -16,
          bottom: 52,
          width: 560,
          height: 800,
          zIndex: 19,
          filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.45))",
        }}
      >
        <img
          src={metanImage}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "left bottom",
            transform: "scaleX(-1)",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          right: -6,
          bottom: 44,
          width: 560,
          height: 810,
          zIndex: 19,
          filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.45))",
        }}
      >
        <img
          src={zundamonImage}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "right bottom",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          bottom: 26,
          minHeight: 170,
          borderRadius: 12,
          background:
            "linear-gradient(180deg, rgba(8,12,18,0.78) 0%, rgba(8,12,18,0.58) 100%)",
          boxShadow: "0 10px 22px rgba(0,0,0,0.35)",
          padding: "20px 28px 24px",
          zIndex: 24,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "4px 12px 5px",
            borderRadius: 8,
            background: "linear-gradient(180deg,#FF5BB8 0%, #DC2E95 100%)",
            color: "#FFFFFF",
            fontFamily: FONT_LABEL,
            fontSize: 28,
            fontWeight: 900,
            textShadow: `${outlineByStroke(1.2, "rgba(62,7,37,0.62)")}`,
          }}
        >
          めたん
        </div>
        <div
          style={{
            marginTop: 10,
            color: "#FFFFFF",
            fontFamily: FONT_LINE_SEED_HEAVY,
            fontSize: 58,
            fontWeight: 900,
            lineHeight: 1.22,
            whiteSpace: "pre-line",
            letterSpacing: "0.01em",
            textShadow: `${outlineByStroke(2.3, "rgba(0,0,0,0.86)")}, 0 2px 10px rgba(0,0,0,0.55)`,
          }}
        >
          {sceneSubtitle}
        </div>
      </div>

      {/* Existing telop kept on top-left */}
      <div
        style={{
          position: "absolute",
          left: 20,
          top: 20,
          zIndex: 40,
          transform: "scale(0.36)",
          transformOrigin: "top left",
          width: 2160,
          height: 500,
          borderRadius: "14px 14px 96px 14px",
          border: "none",
          background: "#F8F8F8",
          boxShadow: "0 2px 0 rgba(0,0,0,0.28)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 6,
            borderRadius: "10px 10px 84px 10px",
            background: "#110202",
            boxShadow: "0 2px 0 rgba(0,0,0,0.28)",
            overflow: "hidden",
          }}
        >
          {/* 3D frame ring: radial split (outer red band + inner red band) */}
          {/* Outer red band */}
          <div
            style={{
              position: "absolute",
              inset: 4,
              borderRadius: "8px 8px 78px 8px",
              background:
                "linear-gradient(180deg, #FFC6D0 0%, #FF7390 24%, #FF2A52 50%, #DF1940 72%, #A90D2D 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.62), inset 0 -7px 12px rgba(39,1,11,0.52)",
            }}
          />
          {/* Top gloss on outer band */}
          <div
            style={{
              position: "absolute",
              left: 14,
              right: 14,
              top: 10,
              height: 7,
              borderRadius: 7,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.08) 100%)",
              pointerEvents: "none",
            }}
          />
          {/* Black separator between outer and inner bands */}
          <div
            style={{
              position: "absolute",
              inset: 11,
              borderRadius: "7px 7px 73px 7px",
              background: "#1A0207",
              pointerEvents: "none",
            }}
          />
          {/* Inner red band */}
          <div
            style={{
              position: "absolute",
              inset: 13,
              borderRadius: "7px 7px 71px 7px",
              background:
                "linear-gradient(180deg, #FF5E7D 0%, #DC2950 38%, #A31737 70%, #661127 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,215,224,0.24), inset 0 -9px 13px rgba(8,0,3,0.66)",
              pointerEvents: "none",
            }}
          />
          {/* Specular ridge on inner band */}
          <div
            style={{
              position: "absolute",
              left: 20,
              right: 20,
              top: 18,
              height: 5,
              borderRadius: 6,
              background:
                "linear-gradient(180deg, rgba(255,235,240,0.40) 0%, rgba(255,255,255,0) 100%)",
              pointerEvents: "none",
            }}
          />
          {/* Inner black frame line */}
          <div
            style={{
              position: "absolute",
              inset: 20,
              borderRadius: "8px 8px 67px 8px",
              background: "#150205",
            }}
          />

          {/* Inner board */}
          <div
            style={{
              position: "absolute",
              inset: 22,
              borderRadius: "8px 8px 66px 8px",
              background: "#FFFFFF",
              boxShadow:
                "inset 0 0 0 1px rgba(255,255,255,0.82), inset 0 0 0 4px rgba(64,13,13,0.14), inset 0 8px 14px rgba(255,255,255,0.28), inset 0 -10px 16px rgba(0,0,0,0.11)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background:
                  "radial-gradient(circle at 14% 0%, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0) 36%)",
              }}
            />

            {/* Red separators */}
            <div
              style={{
                position: "absolute",
                left: 12,
                right: 12,
                top: 188,
                height: 4,
                background: "#EC1717",
                boxShadow: "0 1px 0 #5A0A0A",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 12,
                right: 12,
                top: 338,
                height: 4,
                background: "#EC1717",
                boxShadow: "0 1px 0 #5A0A0A",
              }}
            />

            {/* Polka dots only below the lower red separator */}
            <div
              style={{
                position: "absolute",
                left: 12,
                right: 12,
                top: 344,
                bottom: 12,
                borderRadius: 0,
                background:
                  "radial-gradient(circle, rgba(226,231,231,0.9) 0 18%, rgba(0,0,0,0) 19%) 0 0/32px 32px, radial-gradient(circle, rgba(214,220,220,0.86) 0 18%, rgba(0,0,0,0) 19%) 16px 16px/32px 32px",
                opacity: 0.8,
                pointerEvents: "none",
              }}
            />

            {/* Bottom-right curved bar: reference-like fan ribbons */}
            <div
              style={{
                position: "absolute",
                left: 930,
                right: 0,
                top: 342,
                bottom: 0,
                borderRadius: "0 0 66px 0",
                overflow: "hidden",
                pointerEvents: "none",
              }}
            >
              <svg
                viewBox="0 0 858 146"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                style={{display: "block"}}
              >
                <path d="M430 146 C570 142 706 84 858 6 L858 146 Z" fill="#FFB1A0" opacity={0.96} />
                <path d="M492 146 C615 143 731 94 858 22 L858 146 Z" fill="#FF816A" opacity={0.98} />
                <path d="M548 146 C652 144 751 106 858 40 L858 146 Z" fill="#F63F31" opacity={0.99} />
                <path d="M604 146 C690 144 773 118 858 60 L858 146 Z" fill="#DE1E1D" opacity={0.99} />
                <path d="M660 146 C728 145 797 130 858 80 L858 146 Z" fill="#BE1A21" opacity={0.99} />
                <path d="M718 146 C774 146 827 139 858 102 L858 146 Z" fill="#8D1016" opacity={0.98} />
                <path d="M430 146 C600 146 742 143 858 134 L858 146 Z" fill="#6B0B12" opacity={0.50} />
                <path
                  d="M506 146 C628 142 740 94 858 24"
                  fill="none"
                  stroke="#FFD9D0"
                  strokeWidth="1.8"
                  opacity={0.36}
                />
              </svg>
            </div>

            {/* Left image */}
            <div
              style={{
                position: "absolute",
                left: 12,
                top: 30,
                width: 300,
                height: 426,
                backgroundImage: `url(${sonicImage})`,
                backgroundSize: "contain",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "left calc(100% - 30px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 360,
                right: 84,
                top: 54,
                display: "flex",
                justifyContent: "center",
                alignItems: "baseline",
                whiteSpace: "nowrap",
                gap: 10,
                lineHeight: 1,
              }}
            >
              <span
                style={{
                  ...topRowTextBase,
                  fontSize: 116,
                  color: "#111111",
                }}
              >
                {headline}
              </span>
            </div>

            <div
              style={{
                position: "absolute",
                left: 360,
                right: 84,
                top: 208,
                display: "flex",
                justifyContent: "center",
                alignItems: "baseline",
                whiteSpace: "nowrap",
                gap: 16,
              }}
            >
              <span
                style={{
                  ...topRowTextBase,
                  fontSize: 126,
                  color: "#111111",
                }}
              >
                {rateLabel}
              </span>
              <span
                style={{
                  ...topRowTextBase,
                  fontSize: 132,
                  color: "#EC1717",
                }}
              >
                {rateValue}
              </span>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const DecorPanel: React.FC<{kind?: Recipe["panelDecor"]; children: React.ReactNode}> = ({kind, children}) => {
  const common: React.CSSProperties = {
    position: "relative",
    borderRadius: 10,
    padding: "14px 22px",
  };

  if (kind === "gold-frame") {
    return (
      <div style={{...common, background: "linear-gradient(180deg,#8B0000 0%,#111 100%)", border: "3px solid #DAA520"}}>
        {children}
      </div>
    );
  }

  if (kind === "scanline") {
    return (
      <div
        style={{
          ...common,
          background:
            "repeating-linear-gradient(180deg, #101010 0px, #101010 3px, #1a1a1a 3px, #1a1a1a 6px)",
          border: "2px solid #333",
        }}
      >
        {children}
      </div>
    );
  }

  if (kind === "double-white") {
    return (
      <div style={{...common, background: "#000", border: "3px solid #fff", boxShadow: "inset 0 0 0 3px #fff"}}>{children}</div>
    );
  }

  if (kind === "pink-mc") {
    return (
      <div style={{...common, background: "#FFB6C1", border: "3px solid #000"}}>{children}</div>
    );
  }

  if (kind === "geo") {
    return (
      <div
        style={{
          ...common,
          background:
            "linear-gradient(135deg,#000 25%,#1b1b1b 25%,#1b1b1b 50%,#000 50%,#000 75%,#1b1b1b 75%,#1b1b1b 100%)",
          backgroundSize: "16px 16px",
          border: "2px solid #fff",
        }}
      >
        {children}
      </div>
    );
  }

  return <div style={common}>{children}</div>;
};

const recipes: Recipe[] = [
  {no: 1, title: "ゴージャス金フチ", text: "豪華なテロップ", font: FONT_DELA, fill: {kind: "solid", color: "#FF0000"}, customRender: "gorgeous_gold", bgOverride: "#000000", note: "画像再現: 赤塗り+白内縁+金外縁+強い光彩"},
  {no: 2, title: "金色の衝撃", text: "2時間特集", font: FONT_DELA, fill: {kind: "solid", color: "#D90000"}, customRender: "gorgeous_gold_shadow", bgOverride: "#000000", note: "ストローク不使用: text-shadow多層で境界アーティファクト回避"},
  {no: 3, title: "激怒・警告", text: "キレ始めてる", font: FONT_DELA, fill: {kind: "solid", color: "#CC0000"}, innerStroke: {color: "#FFFFFF", width: 6}, glow: "drop-shadow(0 0 8px #FF0000) drop-shadow(0 0 18px #FF0000)", note: "赤光彩"},
  {no: 4, title: "絶妙にダサい判定", text: "絶妙にダサい", font: FONT_DELA, fill: {kind: "solid", color: "#00FF00"}, customRender: "mask_judgement", note: "写真なしで右側テロップ部分を再現"},
  {no: 5, title: "紫帯・手書き白テロップ", text: "やっぱり食感が落ちてる気がする", font: FONT_KEI, fill: {kind: "solid", color: "#FFFFFF"}, customRender: "purple_brush_bar", bgOverride: "#151515", note: "紫の柄帯+白手書き風テロップ"},
  {no: 6, title: "水曜日のダウンタウン風バナー", text: "水曜日のダウンタウン風テロップ作り", font: FONT_LABEL, fill: {kind: "solid", color: "#FFFFFF"}, customRender: "downtown_banner", bgOverride: "#1b1d20", hideMeta: true, note: "水色帯+黄枠+白/赤2色見出し"},

  {no: 7, title: "水ダウ風・名前テロップ", text: "審査員は熱狂的な阪神ファン", font: FONT_LABEL, fill: {kind: "solid", color: "#FFFFFF"}, customRender: "hanshin_fan_panel", hideMeta: true, note: "青の名前プレート2枚+白大見出し(赤影)"},
  {no: 8, title: "水ダウ風・金字幕テロップ", text: "「No.1スベリ芸人」の称号は誰の手に?", font: FONT_KOZUKA, fill: {kind: "solid", color: "#FFD300"}, customRender: "downtown_gold_subtitle", hideMeta: true, note: "下部金色字幕+右上番組情報"},
  {no: 9, title: "アメトーク風・カラフル告知", text: "賞レース予想ダービー2025答え合わせ", font: FONT_LABEL, fill: {kind: "solid", color: "#E60012"}, customRender: "ametalk_colorful_banner", hideMeta: true, note: "上部告知+下部多色テロップ"},
  {no: 10, title: "アメトーク風・尿管結石芸人", text: "尿管結石芸人", font: FONT_LABEL, fill: {kind: "solid", color: "#FFFFFF"}, customRender: "ametalk_nyokan_banner", hideMeta: true, note: "上部告知+斜め日付タグ+下部3色大見出し"},
  {no: 11, title: "白太字・黒フチ字幕", text: "1回 死んだ", font: FONT_KOZUKA, fill: {kind: "solid", color: "#FFFFFF"}, customRender: "white_black_impact_subtitle", hideMeta: true, note: "白塗り+黒極太フチ+右下影"},
  {no: 12, title: "赤白・黒フチ字幕", text: "言葉が通じないんだから 殴るしかない", font: FONT_KOZUKA, fill: {kind: "solid", color: "#FFFFFF"}, customRender: "red_white_statement_subtitle", hideMeta: true, note: "白塗り+赤中フチ+黒外フチ+赤オーラ"},

  {
    no: 13,
    title: "いくら1本・赤白黒ミンチョ",
    text: "いくら1本",
    font: FONT_KOZUKA,
    fill: {kind: "solid", color: "#FFFFFF"},
    customRender: "ikura_price_red_mincho",
    bgOverride: "radial-gradient(circle at 50% 0%, #a8998a 0%, #5e4a3d 32%, #2e221a 62%, #110d0a 100%)",
    note: "赤グラデ塗り+白フチ+黒外影（寿司価格テロップ風）",
  },
  {
    no: 14,
    title: "フォント早見表",
    text: "Font Quick Look",
    font: FONT_LABEL,
    fill: {kind: "solid", color: "#FFFFFF"},
    customRender: "font_quick_look",
    hideMeta: true,
    note: "利用可能フォントをまとめて比較",
  },
  {
    no: 15,
    title: "まずいな…（A採用）",
    text: "まずい人選んだ",
    font: FONT_DELA,
    fill: {kind: "solid", color: "#FFFFFF"},
    customRender: "dangerous_pick_compare",
    hideMeta: true,
    note: "Dela Gothic One（候補A）採用",
  },
  {
    no: 16,
    title: "もうね話入ってこない（KillGothicKanaO採用）",
    text: "もうね話入ってこない",
    font: FONT_KILL_GOTHIC_O,
    fill: {kind: "solid", color: "#FFFFFF"},
    customRender: "talk_not_entering_compare",
    hideMeta: true,
    note: "KillGothicKanaO固定 / 黒外縁+白内縁+黒→紫グラデ（3層）",
  },
  {
    no: 17,
    title: "こんなにできる男だったんだ（小塚明朝採用）",
    text: "こんなにできる男だったんだ",
    font: FONT_KOZUKA,
    fill: {kind: "solid", color: "#FFD92D"},
    customRender: "dekiru_otoko_gold_kozuka",
    hideMeta: true,
    note: "黄グラデ塗り+黒枠+黄発光+黒オーラ",
  },

  {no: 18, title: "高級ラーメン", text: "魚介スープ", font: FONT_KOZUKA, fill: {kind: "gradient", gradient: "linear-gradient(180deg,#CC0000 0%,#660000 100%)"}, innerStroke: {color: "#FFFFFF", width: 3}, glow: "drop-shadow(0 0 6px #FFD700)"},
  {no: 19, title: "恐怖・ホラー", text: "恐怖の映像", font: FONT_KOZUKA, fill: {kind: "solid", color: "#4B0082"}, innerStroke: {color: "#FFFFFF", width: 3}, dropShadow: "0 0 8px rgba(0,0,0,0.9)", panelStyle: {filter: "blur(0.15px)"}},
  {
    no: 20,
    title: "ホラーテロップ（HG明朝B/E採用）",
    text: "早くなぶり殺されてほしい",
    font: "'HG明朝B', 'HG明朝E', serif",
    fill: {kind: "solid", color: "#E60000"},
    customRender: "horror_telop_viewer",
    hideMeta: true,
    note: "HG明朝B/E太字 + 黒ザブトン+赤本体+黒外縁",
  },
  {no: 21, title: "感動・涙", text: "感動の瞬間", font: FONT_KOZUKA, fill: {kind: "solid", color: "#E0FFFF"}, innerStroke: {color: "#FFFFFF", width: 3}, glow: "drop-shadow(0 0 8px #FFFFFF)"},
  {no: 22, title: "絶望", text: "絶望", font: FONT_KOZUKA, fill: {kind: "gradient", gradient: "linear-gradient(180deg,#FFFFFF 0%,#999999 50%,#111111 100%)"}, innerStroke: {color: "#300030", width: 6}, longShadow: "0 12px 0 rgba(20,0,20,0.7)"},

  {no: 23, title: "麺のシズル感", text: "細めでツルッと", font: FONT_KAISEI, fill: {kind: "solid", color: "#FFFFFF"}, glow: "drop-shadow(0 0 6px #FF8C00) drop-shadow(0 0 14px #FF8C00)"},
  {no: 24, title: "春のエモさ", text: "春、来た。", font: FONT_KAISEI, fill: {kind: "solid", color: "#FFB7C5"}, innerStroke: {color: "#FFFFFF", width: 2}, dropShadow: "3px 3px 0 #FF69B4"},
  {no: 25, title: "純喫茶", text: "昭和の味", font: FONT_KAISEI, fill: {kind: "solid", color: "#FFFDD0"}, innerStroke: {color: "#8B4513", width: 5}},
  {no: 26, title: "透明感", text: "静かな余韻", font: FONT_KAISEI, fill: {kind: "solid", color: "#FFFFFF"}, innerStroke: {color: "#87CEEB", width: 3}, dropShadow: "2px 2px 0 rgba(135,206,235,0.55)"},

  {no: 27, title: "ドラクエ風", text: "ぼうけんを はじめる", font: FONT_DOT, fill: {kind: "solid", color: "#FFFFFF"}, panelDecor: "double-white", position: "bottom"},
  {
    no: 28,
    title: "ツッコミ・チカラズヨク",
    text: "なんでやねん！",
    font: FONT_CHIKARA,
    fill: {kind: "solid", color: "#FFD700"},
    customRender: "tsukkomi_chikara_dzuyoku",
    hideMeta: true,
    note: "ChikaraDzuyoku / 黒極太縁 + 白内縁 + 赤ベタ塗り",
  },
  {no: 29, title: "レトロゲーム", text: "1UP BONUS", font: FONT_DOT, fill: {kind: "gradient", gradient: "linear-gradient(90deg,#00FF66,#FF9900)"}, innerStroke: {color: "#000000", width: 3}, dropShadow: "5px 5px 0 #000000"},
  {
    no: 30,
    title: "バラエティ総合オーバーレイ（失格だ!）",
    text: "失格だ! 地獄へ落ちろ!",
    font: FONT_LABEL,
    fill: {kind: "solid", color: "#000000"},
    customRender: "variety_full_overlay_30",
    hideMeta: true,
    note: "左上2段帯+右上マルチカラー2行+下字幕(黒本体/白縁/ピンク外光)",
  },
  {
    no: 31,
    title: "ゴールド系・王道リアクション字幕",
    text: "当たり前だっつーの!",
    font: FONT_SOURCE_HAN_HEAVY,
    fill: {kind: "solid", color: "#0A0A0A"},
    customRender: "variety_split_burst_31",
    hideMeta: true,
    note: "左上黒金ロゴ+右上赤情報帯+Final/緑タグ+赤橙グラデ字幕",
  },
  {
    no: 32,
    title: "SEGA情報バナー完全再現",
    text: "セガのゲーム機「メガドライブ」",
    font: FONT_SOURCE_HAN_HEAVY,
    fill: {kind: "gradient", gradient: "linear-gradient(180deg,#4CB6FF 0%, #2384F0 54%, #1760C5 100%)"},
    customRender: "variety_game_ticker_32",
    hideMeta: true,
    note: "単体バナー: 金黒フレーム+2段ブルー帯+ソニック枠+虹コーナー+強縁文字",
  },
  {
    no: 33,
    title: "トーク番組系・ピンクロゴ字幕",
    text: "「俺が守ってあげないと」",
    font: FONT_LINE_SEED_HEAVY,
    fill: {kind: "solid", color: "#FFFFFF"},
    customRender: "variety_midnight_pop_33",
    hideMeta: true,
    note: "左上パステル2段帯+右上丸ロゴ+白本体/黄緑中縁/黒外縁の台詞字幕",
  },
];

type CatalogItem = {
  id: string;
  group: "A" | "B" | "C" | "D" | "E" | "F";
  recipe: Recipe;
};

const catalogItems: CatalogItem[] = recipes.map((recipe) => ({
  id: PRO_TELOP_NAME_MAP[recipe.no] ?? `recipe_${recipe.no.toString().padStart(2, "0")}`,
  group:
    recipe.no <= 6
      ? "A"
      : recipe.no <= 12
        ? "B"
        : recipe.no <= 17
          ? "C"
          : recipe.no <= 22
            ? "D"
            : recipe.no <= 26
              ? "E"
              : "F",
  recipe,
}));

const ItemPreview: React.FC<{item: CatalogItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const recipe = item.recipe;
  const telopName = PRO_TELOP_NAME_MAP[recipe.no] ?? `recipe_${recipe.no.toString().padStart(2, "0")}`;
  const appear = spring({frame, fps, config: {damping: 10, stiffness: 100}});

  const fullscreenCustom =
    recipe.customRender === "mask_judgement"
      ? <MaskJudgementTelop />
        : recipe.customRender === "purple_brush_bar"
          ? <PurpleBrushBarTelop />
        : recipe.customRender === "downtown_banner"
          ? <DowntownBannerTelop />
        : recipe.customRender === "hanshin_fan_panel"
          ? <HanshinFanPanelTelop />
        : recipe.customRender === "downtown_gold_subtitle"
          ? <DowntownGoldSubtitleTelop />
        : recipe.customRender === "ametalk_colorful_banner"
          ? <AmetalkColorfulBannerTelop />
        : recipe.customRender === "ametalk_nyokan_banner"
          ? <AmetalkNyokanBannerTelop />
        : recipe.customRender === "white_black_impact_subtitle"
          ? <WhiteBlackImpactSubtitleTelop />
        : recipe.customRender === "red_white_statement_subtitle"
          ? <RedWhiteStatementSubtitleTelop />
        : recipe.customRender === "font_quick_look"
          ? <FontQuickLookTelop />
        : recipe.customRender === "dangerous_pick_compare"
          ? <DangerousPickCompareTelop />
        : recipe.customRender === "talk_not_entering_compare"
          ? <TalkNotEnteringCompareTelop />
        : recipe.customRender === "dekiru_otoko_gold_kozuka"
          ? <DekiRuOtokoGoldKozukaTelop />
        : recipe.customRender === "horror_telop_viewer"
          ? <HorrorTelopViewerTelop />
        : recipe.customRender === "tsukkomi_chikara_dzuyoku"
          ? <TsukkomiChikaraTelop />
        : recipe.customRender === "variety_full_overlay_30"
          ? <VarietyFullOverlay30Telop />
        : recipe.customRender === "variety_split_burst_31"
          ? <VarietySplitBurst31Telop />
        : recipe.customRender === "variety_game_ticker_32"
          ? <VarietyGameTicker32Telop />
        : recipe.customRender === "variety_midnight_pop_33"
          ? <VarietyMidnightPop33Telop />
          : null;

  if (fullscreenCustom) {
    return (
      <AbsoluteFill>
        {!recipe.hideMeta ? (
          <div
            style={{
              position: "absolute",
              top: SAFE.top,
              left: SAFE.left,
              background: "rgba(0,0,0,0.75)",
              padding: "8px 14px",
              borderRadius: 8,
              borderLeft: "4px solid #FFD700",
              zIndex: 400,
            }}
          >
            <div style={{fontFamily: FONT_LABEL, color: "#FFD700", fontSize: 20, fontWeight: 700}}>
              No.{recipe.no.toString().padStart(2, "0")} [{item.group}] {recipe.title}
            </div>
            <div style={{fontFamily: FONT_LABEL, color: "#8CD2FF", fontSize: 14, fontWeight: 700}}>
              Name: {telopName}
            </div>
            <div style={{fontFamily: FONT_LABEL, color: "#DDD", fontSize: 14}}>{recipe.note ?? ""}</div>
          </div>
        ) : null}
        {fullscreenCustom}
      </AbsoluteFill>
    );
  }

  const positionStyle: React.CSSProperties =
    recipe.position === "top-left"
      ? {top: SAFE.top, left: SAFE.left}
      : recipe.position === "top-right"
        ? {top: SAFE.top, right: SAFE.right}
        : recipe.position === "bottom"
          ? {bottom: SAFE.bottom + 24, left: "50%", transform: `translateX(-50%) scale(${appear})`}
          : {top: "50%", left: "50%", transform: `translate(-50%, -50%) scale(${appear})`};

  const content =
    recipe.customRender === "gorgeous_gold"
      ? <GorgeousGoldTelop text={recipe.text} />
      : recipe.customRender === "gorgeous_gold_shadow"
        ? <GorgeousGoldShadowTelop text={recipe.text} />
        : recipe.customRender === "ikura_price_red_mincho"
          ? <IkuraPriceRedMinchoTelop text={recipe.text} />
        : recipe.customRender === "purple_brush_bar"
          ? <PurpleBrushBarTelop />
          : recipe.customRender === "downtown_banner"
            ? <DowntownBannerTelop />
        : <LayeredTelop recipe={recipe} />;

  const body = <div style={recipe.frameStyle}>{content}</div>;

  return (
    <AbsoluteFill style={{background: recipe.bgOverride ?? bgByGroup[item.group]}}>
      {!recipe.hideMeta ? (
        <div
          style={{
            position: "absolute",
            top: SAFE.top,
            left: SAFE.left,
            background: "rgba(0,0,0,0.75)",
            padding: "8px 14px",
            borderRadius: 8,
            borderLeft: "4px solid #FFD700",
            zIndex: 300,
          }}
        >
          <div style={{fontFamily: FONT_LABEL, color: "#FFD700", fontSize: 20, fontWeight: 700}}>
            No.{recipe.no.toString().padStart(2, "0")} [{item.group}] {recipe.title}
          </div>
          <div style={{fontFamily: FONT_LABEL, color: "#8CD2FF", fontSize: 14, fontWeight: 700}}>
            Name: {telopName}
          </div>
          <div style={{fontFamily: FONT_LABEL, color: "#DDD", fontSize: 14}}>{recipe.note ?? ""}</div>
        </div>
      ) : null}

      <div style={{position: "absolute", ...positionStyle, zIndex: 200}}>
        {recipe.panelDecor || recipe.panelStyle ? (
          <div style={recipe.panelStyle}>
            <DecorPanel kind={recipe.panelDecor}>{body}</DecorPanel>
          </div>
        ) : (
          body
        )}
      </div>
    </AbsoluteFill>
  );
};

export const ProTelopCatalog: React.FC = () => {
  const {fps} = useVideoConfig();
  const durationPerItem = fps * 3;

  return (
    <AbsoluteFill>
      <style>{proTelopFontFaces}</style>
      {catalogItems.map((item, index) => (
        <Sequence
          key={item.id}
          from={index * durationPerItem}
          durationInFrames={durationPerItem}
        >
          <ItemPreview item={item} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const PRO_TELOP_NAME_CATALOG = recipes.map((recipe) => ({
  no: recipe.no,
  name: PRO_TELOP_NAME_MAP[recipe.no] ?? `recipe_${recipe.no.toString().padStart(2, "0")}`,
  title: recipe.title,
}));

export const PRO_TELOP_CATALOG_ITEM_COUNT = catalogItems.length;

// ── Pro テロップをスタイルIDで描画するコンポーネント ────────────────
export type ProTelopRendererProps = {
  styleId: string;
  text: string;
  fontSize?: number;
  x?: string;
  y?: string;
};

export const ProTelopRenderer: React.FC<ProTelopRendererProps> = ({
  styleId,
  text,
  fontSize = 80,
  x = "50%",
  y = "35%",
}) => {
  const recipe = recipes.find(
    (r) => (PRO_TELOP_NAME_MAP[r.no] ?? `recipe_${r.no.toString().padStart(2, "0")}`) === styleId
  );
  if (!recipe) return null;

  // customRender 専用コンポーネントがある場合はそちらを使う
  if (recipe.customRender) {
    const CustomMap: Partial<Record<string, React.FC>> = {
      mask_judgement: MaskJudgementTelop,
      purple_brush_bar: PurpleBrushBarTelop,
      downtown_banner: DowntownBannerTelop,
      hanshin_fan_panel: HanshinFanPanelTelop,
      downtown_gold_subtitle: DowntownGoldSubtitleTelop,
      ametalk_colorful_banner: AmetalkColorfulBannerTelop,
      ametalk_nyokan_banner: AmetalkNyokanBannerTelop,
      white_black_impact_subtitle: WhiteBlackImpactSubtitleTelop,
      red_white_statement_subtitle: RedWhiteStatementSubtitleTelop,
      tsukkomi_chikara_dzuyoku: TsukkomiChikaraTelop,
      variety_full_overlay_30: VarietyFullOverlay30Telop,
      variety_split_burst_31: VarietySplitBurst31Telop,
      variety_game_ticker_32: VarietyGameTicker32Telop,
      variety_midnight_pop_33: VarietyMidnightPop33Telop,
    };
    const CustomComp = CustomMap[recipe.customRender];
    if (CustomComp) {
      return (
        <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", zIndex: 100 }}>
          <CustomComp />
        </div>
      );
    }
  }

  // 通常の LayeredTelop をスケールして描画
  const scale = fontSize / 108;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${scale})`,
        transformOrigin: "50% 50%",
        zIndex: 100,
      }}
    >
      <LayeredTelop recipe={{ ...recipe, text }} />
    </div>
  );
};

// Pro テロップかどうか判定するヘルパー
export const isProTelopId = (styleId: string): boolean => {
  return Object.values(PRO_TELOP_NAME_MAP).includes(styleId);
};

// styleId からレシピを取得するヘルパー
export const getProRecipe = (styleId: string): Recipe | null => {
  return recipes.find(
    (r) => (PRO_TELOP_NAME_MAP[r.no] ?? `recipe_${r.no.toString().padStart(2, "0")}`) === styleId
  ) ?? null;
};

// 字幕用スタイルレイヤー定義（BudouXText で描画するための情報）
export type SubtitleStyleLayer = {
  style: React.CSSProperties;
  isAbsolute: boolean; // true = position:absolute/inset:0 の重ね描画レイヤー
};

// styleId から字幕用レイヤー配列を返す（改行・BudouX は Subtitle.tsx 側で処理）
export const getProSubtitleLayers = (styleId: string, fontSize: number): SubtitleStyleLayer[] | null => {
  // GUIエディターからのオーバーライド値を取得
  const ov = telopOverrides[styleId] ?? {};

  // 共通ベース（改行・折り返しは Subtitle.tsx 側で BudouXText が担う）
  // GUIオーバーライドはコードのextraより最終的に優先される
  const b = (font: string, extra?: React.CSSProperties): React.CSSProperties => ({
    fontFamily: font,
    fontSize,
    fontWeight: 400,
    lineHeight: 1.4,
    letterSpacing: font === FONT_DELA ? "0" : "0.02em",
    ...extra,
    // GUIオーバーライドが最終優先
    ...(ov.fontWeight !== undefined ? { fontWeight: ov.fontWeight as React.CSSProperties["fontWeight"] } : {}),
    ...(ov.letterSpacing !== undefined ? { letterSpacing: ov.letterSpacing } : {}),
  });
  const abs = (style: React.CSSProperties): SubtitleStyleLayer => ({ style, isAbsolute: true });
  // rel: fillColorオーバーライドを自動適用（gradientスタイルは対象外）
  const rel = (style: React.CSSProperties): SubtitleStyleLayer => {
    const overridden = ov.fillColor && style.color && style.color !== "transparent" && !style.backgroundImage
      ? { ...style, color: ov.fillColor }
      : style;
    return { style: overridden, isAbsolute: false };
  };

  // ── No.1 gorgeous_gold ────────────────────────────────────────────
  if (styleId === "gorgeous_gold") {
    const f = b(FONT_DELA);
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(10, "#E8D27A"), filter: "blur(1.4px)", opacity: 0.62 }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(9, "#D4AF37") }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(4, "#FFFFFF") }),
      rel({ ...f, color: "transparent", backgroundImage: "linear-gradient(180deg,#FF2A2A 0%,#E10000 48%,#C70000 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", textShadow: "0 1px 0 rgba(255,255,255,0.25)" }),
    ];
  }

  // ── No.2 gorgeous_gold_shadow ────────────────────────────────────
  if (styleId === "gorgeous_gold_shadow") {
    const f = b(FONT_DELA);
    return [
      abs({ ...f, color: "transparent", textShadow: "0 0 14px #FFD700, 0 0 26px #FFD700, 0 0 38px #FFA500", filter: "blur(1.4px)", opacity: 0.72 }),
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(8, "#D4AF37")}, ${outlineByStroke(8, "#9A7A1E")}`, transform: "translateY(1.5px)", opacity: 0.95 }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(4, "#FFFFFF") }),
      rel({ ...f, color: "#D90000", textShadow: "1px 1px 0px #FFFF66, -1px -1px 0px #B8860B, 0 0 2px #FFD700" }),
    ];
  }

  // ── No.3 angry_warning_red_glow ───────────────────────────────────
  if (styleId === "angry_warning_red_glow") {
    const f = b(FONT_DELA, { filter: "drop-shadow(0 0 8px #FF0000) drop-shadow(0 0 18px #FF0000)" });
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(6, "#FFFFFF") }),
      rel({ ...f, color: "#CC0000" }),
    ];
  }

  // ── No.4 mask_judgement ───────────────────────────────────────────
  // レイアウト系 → テキスト部分のみ抽出: 白+黒縁
  if (styleId === "mask_judgement") {
    const f = b(FONT_DELA);
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(8, "#000000") }),
      rel({ ...f, color: "#FFFFFF" }),
    ];
  }

  // ── No.5 purple_brush_bar ────────────────────────────────────────
  // 手書き系: Yusei Magic 白 (コンポーネント実装準拠)
  if (styleId === "purple_brush_bar") {
    const f = b(FONT_YUSEI, { fontWeight: 400, letterSpacing: "0.01em" });
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(4, "#4A0080") }),
      rel({ ...f, color: "#FFFFFF" }),
    ];
  }

  // ── No.6 downtown_banner ─────────────────────────────────────────
  // レイアウト系 → テキスト部分: Noto Sans JP Bold 白+黒縁
  if (styleId === "downtown_banner") {
    const f = b(FONT_LABEL, { fontWeight: 900, letterSpacing: "-0.01em" });
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(6, "#000000") }),
      rel({ ...f, color: "#FFFFFF" }),
    ];
  }

  // ── No.7 hanshin_fan_panel ──────────────────────────────────────
  // 白大見出し+赤影
  if (styleId === "hanshin_fan_panel") {
    const f = b(FONT_LABEL, { fontWeight: 900 });
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(6, "#CC0000") }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(3, "#000000") }),
      rel({ ...f, color: "#FFFFFF", textShadow: "3px 3px 0 #CC0000" }),
    ];
  }

  // ── No.8 downtown_gold_subtitle ─────────────────────────────────
  // 金色字幕: 小塚明朝 fontWeight:700 letterSpacing:"-0.065em"
  if (styleId === "downtown_gold_subtitle") {
    const f = b(FONT_KOZUKA, { fontWeight: 700, letterSpacing: "-0.065em" });
    return [
      abs({ ...f, color: "rgba(0,0,0,0.62)", filter: "blur(7px)", transform: "translateY(12px) scaleY(1.16)", transformOrigin: "50% 100%", textShadow: "0 0 14px rgba(0,0,0,0.72), 0 0 30px rgba(0,0,0,0.55), 0 0 48px rgba(0,0,0,0.42)" }),
      rel({ ...f, color: "#FFD300", textShadow: "0 0 2px rgba(0,0,0,0.35)" }),
    ];
  }

  // ── No.9 ametalk_colorful_banner ────────────────────────────────
  // 多色見出し → 赤+黒縁 fontWeight:900
  if (styleId === "ametalk_colorful_banner") {
    const f = b(FONT_LABEL, { fontWeight: 900 });
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(6, "#000000") }),
      rel({ ...f, color: "#E60012", textShadow: "2px 2px 0 rgba(0,0,0,0.4)" }),
    ];
  }

  // ── No.10 ametalk_nyokan_banner ─────────────────────────────────
  // 3色大見出し → 白+黒縁 fontWeight:900 letterSpacing:"-0.02em"
  if (styleId === "ametalk_nyokan_banner") {
    const f = b(FONT_LABEL, { fontWeight: 900, letterSpacing: "-0.02em" });
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(7, "#000000") }),
      rel({ ...f, color: "#FFFFFF", textShadow: "2px 2px 0 rgba(0,0,0,0.5)" }),
    ];
  }

  // ── No.11 white_black_impact_subtitle ───────────────────────────
  // 実装: 黒オーラ影 → 黒ドロップシャドウ → 黒細縁 → 白塗り
  if (styleId === "white_black_impact_subtitle") {
    const f = b(FONT_KOZUKA, { fontWeight: 700, letterSpacing: "-0.005em" });
    return [
      abs({ ...f, color: "rgba(0,0,0,0.78)", textShadow: "0 0 20px rgba(0,0,0,0.78), 0 0 36px rgba(0,0,0,0.66), 0 0 60px rgba(0,0,0,0.52)", transform: "translateY(9px) scaleY(1.05)", transformOrigin: "50% 100%" }),
      abs({ ...f, color: "rgba(24,24,24,0.66)", transform: "translate(3px,4px)", filter: "blur(0.4px)" }),
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(5.8, "rgba(0,0,0,0.9)")}, 0 0 3px rgba(0,0,0,0.22)` }),
      rel({ ...f, color: "#F7F7F3", textShadow: "0 1px 0 rgba(255,255,255,0.55)" }),
    ];
  }

  // ── No.12 red_white_statement_subtitle ──────────────────────────
  // 実装: 赤光彩blur → 黒太縁+影 → 赤縁 → 白塗り
  if (styleId === "red_white_statement_subtitle") {
    const f = b(FONT_KOZUKA, { fontWeight: 700, letterSpacing: "-0.01em" });
    return [
      abs({ ...f, color: "rgba(190,18,32,0.56)", filter: "blur(7px)", transform: "translate(0,12px)", textShadow: "0 0 16px rgba(230,32,48,0.56), 0 0 30px rgba(166,0,10,0.42), 0 0 46px rgba(115,0,8,0.3)" }),
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(9.2, "#111111")}, 0 11px 18px rgba(0,0,0,0.5)` }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(5.4, "#D40014") }),
      rel({ ...f, color: "#F7F4F0", textShadow: "0 1px 0 rgba(255,255,255,0.5), 0 0 1px rgba(255,255,255,0.35)" }),
    ];
  }

  // ── No.13 ikura_price_red_mincho ────────────────────────────────
  // 実装: 黒太縁+白中縁+赤縁+赤グラデ塗り fontWeight:700
  if (styleId === "ikura_price_red_mincho") {
    const f = b(FONT_KOZUKA, { fontWeight: 700, letterSpacing: "0.01em" });
    return [
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(13, "rgba(0,0,0,0.94)")}, 8px 10px 0 rgba(0,0,0,0.78), 10px 14px 18px rgba(0,0,0,0.56)` }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(8.2, "#FFFFFF") }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(3.2, "#960000"), opacity: 0.78 }),
      rel({ ...f, color: "transparent", backgroundImage: "linear-gradient(180deg,#FF0000 0%,#E10000 46%,#B80000 78%,#7A0000 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }),
    ];
  }

  // ── No.14 font_quick_look ────────────────────────────────────────
  // フォント早見表 → 字幕用: Noto Sans JP Bold 白+黒縁
  if (styleId === "font_quick_look") {
    const f = b(FONT_LABEL, { fontWeight: 900 });
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(6, "#000000") }),
      rel({ ...f, color: "#FFFFFF" }),
    ];
  }

  // ── No.15 dangerous_pick_compare ────────────────────────────────
  // Dela Gothic 白+黒縁+ドロップシャドウ
  if (styleId === "dangerous_pick_compare") {
    const f = b(FONT_DELA);
    return [
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(5.8, "#111111")}, 0 3px 0 rgba(0,0,0,0.45)` }),
      rel({ ...f, color: "#F3F4F6" }),
    ];
  }

  // ── No.16 talk_not_entering_compare ─────────────────────────────
  if (styleId === "talk_not_entering_compare") {
    const f = b(FONT_KILL_GOTHIC_O, { letterSpacing: "0.05em" });
    return [
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(12, "#000000")}, 4px 6px 8px rgba(0,0,0,0.7)` }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(2.6, "rgba(255,255,255,0.78)") }),
      rel({ ...f, color: "transparent", backgroundImage: "linear-gradient(180deg,#0a0014 0%,#450482 45%,#7e12d6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }),
    ];
  }

  // ── No.17 dekiru_otoko_gold_kozuka ──────────────────────────────
  if (styleId === "dekiru_otoko_gold_kozuka") {
    const f = b(FONT_KOZUKA, { letterSpacing: "0.01em" });
    return [
      abs({ ...f, color: "transparent", filter: "blur(3.8px)", textShadow: `${outlineByStroke(7.4, "rgba(0,0,0,0.92)")}, 2px 6px 0 rgba(0,0,0,0.64), 0 0 26px rgba(0,0,0,0.66)` }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(6.2, "#000000") }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(2.2, "rgba(0,0,0,0.95)") }),
      abs({ ...f, color: "transparent", backgroundImage: "linear-gradient(180deg,#FFE65A 0%,#FFD92C 24%,#B77A12 50%,#D29A20 74%,#FFE65A 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }),
      rel({ ...f, color: "transparent", backgroundImage: "linear-gradient(180deg,rgba(255,246,180,0.78) 0%,rgba(255,236,125,0.35) 38%,rgba(255,236,125,0) 58%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }),
    ];
  }

  // ── No.18〜29: recipe ベース（outerStroke / innerStroke / fill から自動生成）──
  // No.20, No.27 は専用フォント・スタイルを個別定義
  if (styleId === "horror_telop_viewer") {
    const f = b("'HG明朝B','HGP明朝B','HG明朝E','HGP明朝E',serif", { fontWeight: 700, letterSpacing: "-0.05em" });
    return [
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(8, "#000000")}, 2px 3px 6px rgba(0,0,0,0.6)` }),
      rel({ ...f, color: "#E60000" }),
    ];
  }

  // ── No.28 tsukkomi_chikara_dzuyoku ──────────────────────────────
  if (styleId === "tsukkomi_chikara_dzuyoku") {
    const f = b(FONT_CHIKARA, { fontWeight: 400 });
    return [
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(16, "#000000") }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(6, "#FFFFFF") }),
      rel({ ...f, color: "#FF0000" }),
    ];
  }

  // ── No.30 variety_full_overlay_30 ──────────────────────────────
  if (styleId === "variety_full_overlay_30") {
    const f = b(FONT_SOURCE_HAN_HEAVY, { fontWeight: 700, letterSpacing: "0.01em" });
    return [
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(11.6, "rgba(255,70,120,0.8)")}, 0 0 24px rgba(255,88,134,0.45)` }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(8.2, "#000000") }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(2.2, "#FFFFFF") }),
      rel({ ...f, color: "#020202" }),
    ];
  }

  // ── No.31 variety_split_burst_31 ───────────────────────────────
  if (styleId === "variety_split_burst_31") {
    const f = b(FONT_SOURCE_HAN_HEAVY, { fontWeight: 900, letterSpacing: "0.005em" });
    return [
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(13, "rgba(255,210,110,0.55)")}, 0 0 24px rgba(255,173,87,0.45)` }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(8.8, "#25303F") }),
      abs({ ...f, color: "transparent", textShadow: outlineByStroke(3.2, "#FFFFFF") }),
      rel({ ...f, color: "transparent", backgroundImage: "linear-gradient(180deg,#FF8C40 0%,#F24C2B 46%,#B11813 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }),
    ];
  }

  // ── No.32 variety_game_ticker_32 ───────────────────────────────
  if (styleId === "variety_game_ticker_32") {
    const f = b(FONT_SOURCE_HAN_HEAVY, { fontWeight: 900, letterSpacing: "-0.02em" });
    return [
      abs({ ...f, color: "transparent", textShadow: `${outlineByStroke(4.6, "#2B69BC")}, ${outlineByStroke(7.4, "#0D356F")}, 2px 2px 0 #04172E` }),
      rel({ ...f, color: "#F3FBFF" }),
    ];
  }

  // ── No.33 variety_midnight_pop_33 ──────────────────────────────
  if (styleId === "variety_midnight_pop_33") {
    const f = b(FONT_LINE_SEED_HEAVY, { fontWeight: 900, letterSpacing: "0.01em" });
    return [
      rel({ ...f, color: "#FFFFFF", textShadow: `${outlineByStroke(2.3, "rgba(0,0,0,0.86)")}, 0 2px 10px rgba(0,0,0,0.55)` }),
    ];
  }

  // ── recipe ベースのフォールバック（No.18-26, No.27, No.29）───────
  const recipe = getProRecipe(styleId);
  if (!recipe) return null;
  const f = b(recipe.font, { filter: recipe.glow });
  const layers: SubtitleStyleLayer[] = [];
  if (recipe.outerStroke) {
    layers.push(abs({ ...f, color: "transparent",
      textShadow: recipe.longShadow
        ? `${outlineByStroke(recipe.outerStroke.width, recipe.outerStroke.color)}, ${recipe.longShadow}`
        : outlineByStroke(recipe.outerStroke.width, recipe.outerStroke.color) }));
  }
  if (recipe.innerStroke) {
    layers.push(abs({ ...f, color: "transparent",
      textShadow: outlineByStroke(recipe.innerStroke.width, recipe.innerStroke.color) }));
  }
  const fillStyle: React.CSSProperties = recipe.fill.kind === "gradient"
    ? { ...f, color: "transparent", backgroundImage: recipe.fill.gradient,
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        textShadow: recipe.dropShadow }
    : { ...f, color: recipe.fill.color, textShadow: recipe.dropShadow };
  layers.push(rel(fillStyle));
  return layers.length > 0 ? layers : null;
};

// Pro テロップのレシピを字幕用スタイル定義に変換するヘルパー
export type ProSubtitleStyleDef = {
  fontFamily: string;
  color: string; // solid color or CSS gradient string
  stroke?: string;
  shadow?: string;
  fontWeight?: number;
  letterSpacing?: string;
};

export const getProSubtitleStyleDef = (styleId: string): ProSubtitleStyleDef | null => {
  const recipe = recipes.find(
    (r) => (PRO_TELOP_NAME_MAP[r.no] ?? `recipe_${r.no.toString().padStart(2, "0")}`) === styleId
  );
  if (!recipe) return null;

  // fill → color
  const color =
    recipe.fill.kind === "gradient"
      ? recipe.fill.gradient
      : recipe.fill.color;

  // stroke → text-shadow 形式の stroke 文字列
  let stroke: string | undefined;
  if (recipe.outerStroke) {
    stroke = `${recipe.outerStroke.width}px ${recipe.outerStroke.color}`;
  } else if (recipe.innerStroke) {
    stroke = `${recipe.innerStroke.width}px ${recipe.innerStroke.color}`;
  }

  return {
    fontFamily: recipe.font,
    color,
    stroke,
    shadow: recipe.dropShadow,
    fontWeight: 900,
    letterSpacing: recipe.letterSpacing ?? "0.02em",
  };
};
