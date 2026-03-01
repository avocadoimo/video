import React from "react";
import {
  Audio,
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { getProSubtitleLayers, proTelopFontFaces } from "../variety/ProTelopCatalog";

type TimedSegment = {
  startSec: number;
  endSec: number;
};

type LeftInfoKind = "credit" | "location";
type LeftInfoSegment = TimedSegment & {
  kind: LeftInfoKind;
  lines: string[];
};

type BottomVariant =
  | "effectCyan"
  | "rankingBar"
  | "purpleSingle"
  | "orangeSingle"
  | "greenLong"
  | "greenShort"
  | "pinkTwoLine"
  | "cyanSingle"
  | "whiteName"
  | "orangeTwoLine";

type BottomSegment = TimedSegment & {
  variant: BottomVariant;
  lines: string[];
};

type NarrationSegment = {
  startSec: number;
  file: string;
  text: string;
};

type LayerDef = React.CSSProperties;

const FONT_HEAVY =
  "'SourceHanSansJPHeavy', 'LINESeedJPHeavy', 'Noto Sans JP', 'Hiragino Sans', sans-serif";
const FONT_BOLD = "'LINESeedJPBold', 'SourceHanSansJPHeavy', 'Noto Sans JP', sans-serif";
const FONT_MINCHO = "'KozukaMincho', 'Yu Mincho', serif";
const FONT_SOURCE_HAN_SERIF = "'SourceHanSerifJP', 'KozukaMincho', 'Yu Mincho', serif";
const FONT_KAISEI = "'Kaisei Opti', 'Yu Mincho', serif";

const RIGHT_HEADLINE = {
  startSec: 11.73,
  endSec: 94.33,
};

const EMPHASIS_RED = {
  startSec: 81.13,
  endSec: 84.13,
  text: "鬼滅の刃",
};

const LEFT_INFO_SEGMENTS: LeftInfoSegment[] = [
  {
    startSec: 9.1,
    endSec: 57.0,
    kind: "credit",
    lines: ["配給: 東宝・アニプレックス", "©吾峠呼世晴/集英社・アニプレックス・ufotable"],
  },
  {
    startSec: 57.0,
    endSec: 65.1,
    kind: "location",
    lines: ["フランス・パリ"],
  },
  {
    startSec: 65.2,
    endSec: 81.0,
    kind: "location",
    lines: ["舞台挨拶", "ル・グラン・レックス"],
  },
];

const BOTTOM_SEGMENTS: BottomSegment[] = [
  {
    startSec: 0.83,
    endSec: 4.67,
    variant: "effectCyan",
    lines: ["ヒノカミ神楽"],
  },
  {
    startSec: 4.67,
    endSec: 9.03,
    variant: "effectCyan",
    lines: ["円舞一閃"],
  },
  {
    startSec: 14.5,
    endSec: 23.57,
    variant: "rankingBar",
    lines: ["劇場版「鬼滅の刃」無限城編 第一章 猗窩座再来", "興行通信社調べ(9/5～7)"],
  },
  {
    startSec: 23.57,
    endSec: 30.3,
    variant: "purpleSingle",
    lines: ["公開から8週連続1位"],
  },
  {
    startSec: 30.3,
    endSec: 30.93,
    variant: "orangeSingle",
    lines: ["累計興行収入314億円超"],
  },
  {
    startSec: 30.93,
    endSec: 39.0,
    variant: "greenLong",
    lines: ["『劇場版「鬼滅の刃」無限列車編』(2020年公開)", "公開59日間で興収300億円突破"],
  },
  {
    startSec: 39.0,
    endSec: 43.2,
    variant: "greenShort",
    lines: ["46日間で達成", "最速記録を塗り替えた"],
  },
  {
    startSec: 43.2,
    endSec: 51.5,
    variant: "pinkTwoLine",
    lines: ["国内歴代興収2位", "「千と千尋の神隠し」(約316億円)に迫る"],
  },
  {
    startSec: 51.5,
    endSec: 57.0,
    variant: "cyanSingle",
    lines: ["勝つんだ 禰豆子さんと二人で 猗窩座に"],
  },
  {
    startSec: 57.0,
    endSec: 65.1,
    variant: "whiteName",
    lines: ["竈門炭治郎の声優", "花江夏樹"],
  },
  {
    startSec: 84.53,
    endSec: 94.33,
    variant: "orangeTwoLine",
    lines: ["「劇場版『鬼滅の刃』無限城編 第一章 猗窩座再来」", "世界150以上の国と地域で上映予定"],
  },
];

const NARRATION_SEGMENTS: NarrationSegment[] = [
  {
    startSec: 0.8,
    file: "kimetsu_news_01_tsumugi.wav",
    text: "劇場版、鬼滅の刃、無限城編第一章、猗窩座再来が、公開最速で興行収入三百億円を突破しました。",
  },
  {
    startSec: 10.2,
    file: "kimetsu_news_02_tsumugi.wav",
    text: "フランス、パリで行われた舞台挨拶でも、大きな注目を集めています。",
  },
  {
    startSec: 14.6,
    file: "kimetsu_news_03_tsumugi.wav",
    text: "今週の全国映画動員ランキングでは、第一位を獲得しました。",
  },
  {
    startSec: 23.7,
    file: "kimetsu_news_04_tsumugi.wav",
    text: "公開から、八週連続で首位を維持しています。",
  },
  {
    startSec: 30.2,
    file: "kimetsu_news_05_tsumugi.wav",
    text: "累計興行収入は、三百十四億円を超えました。",
  },
  {
    startSec: 33.0,
    file: "kimetsu_news_06_tsumugi.wav",
    text: "公開四十六日で三百億円を達成し、これまでの最速記録を塗り替えています。",
  },
  {
    startSec: 43.4,
    file: "kimetsu_news_07_tsumugi.wav",
    text: "国内歴代興収二位の、千と千尋の神隠し、およそ三百十六億円にも迫る勢いです。",
  },
  {
    startSec: 57.1,
    file: "kimetsu_news_08_tsumugi.wav",
    text: "パリでのイベントには、竈門炭治郎役の花江夏樹さんが登壇しました。",
  },
  {
    startSec: 66.0,
    file: "kimetsu_news_09_tsumugi.wav",
    text: "会場では、現地ファンの熱気に包まれ、コールアンドレスポンスで盛り上がりを見せました。",
  },
  {
    startSec: 81.4,
    file: "kimetsu_news_10_tsumugi.wav",
    text: "鬼滅の刃のコールが響く中、舞台挨拶は大成功となりました。",
  },
  {
    startSec: 84.6,
    file: "kimetsu_news_11_tsumugi.wav",
    text: "無限城編第一章は、今後、世界百五十以上の国と地域で上映される予定です。",
  },
];

const toFrame = (seconds: number, fps: number): number => Math.round(seconds * fps);

const pickActiveSegment = <T extends TimedSegment>(
  segments: readonly T[],
  frame: number,
  fps: number
): T | null => {
  const active = segments.find((segment) => {
    const start = toFrame(segment.startSec, fps);
    const end = toFrame(segment.endSec, fps);
    return frame >= start && frame < end;
  });
  return active ?? null;
};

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

const outlineByStroke = (width: number, color: string): string => {
  const shadows: string[] = [];
  for (let angle = 0; angle < 360; angle += 15) {
    const r = (angle * Math.PI) / 180;
    shadows.push(`${(Math.cos(r) * width).toFixed(1)}px ${(Math.sin(r) * width).toFixed(1)}px 0 ${color}`);
  }
  return shadows.join(", ");
};

const calcFitScale = (text: string, fontSize: number, maxWidth: number, ratio = 0.94): number => {
  const estimated = text.length * fontSize * ratio;
  if (estimated <= maxWidth) return 1;
  return Math.max(0.72, maxWidth / estimated);
};

const LayeredText: React.FC<{
  text: string;
  baseStyle: React.CSSProperties;
  layers: LayerDef[];
}> = ({ text, baseStyle, layers }) => {
  return (
    <span style={{ position: "relative", display: "inline-block", lineHeight: 1 }}>
      <span style={{ ...baseStyle, visibility: "hidden" }}>{text}</span>
      {layers.map((layer, index) => (
        <span
          key={`${text}-${index}`}
          style={{
            ...baseStyle,
            position: "absolute",
            top: 0,
            left: 0,
            lineHeight: 1,
            pointerEvents: "none",
            ...layer,
          }}
          aria-hidden="true"
        >
          {text}
        </span>
      ))}
    </span>
  );
};

const ProLayeredText: React.FC<{
  text: string;
  styleId: string;
  fontSize: number;
  maxWidth?: number;
}> = ({ text, styleId, fontSize, maxWidth = 1760 }) => {
  const fit = calcFitScale(text, fontSize, maxWidth);
  const adjustedFontSize = Math.max(26, fontSize * fit);
  const layers = getProSubtitleLayers(styleId, adjustedFontSize);
  const wrapperStyle: React.CSSProperties = {
    position: "relative",
    display: "inline-block",
    lineHeight: 1,
  };

  if (!layers) {
    return (
      <span
        style={{
          ...wrapperStyle,
          fontFamily: FONT_HEAVY,
          fontSize: adjustedFontSize,
          fontWeight: 700,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    );
  }

  return (
    <span style={wrapperStyle}>
      <span
        style={{ fontFamily: FONT_HEAVY, fontSize: adjustedFontSize, lineHeight: 1, visibility: "hidden", whiteSpace: "nowrap" }}
      >
        {text}
      </span>
      {layers.map((layer, index) => (
        <span
          key={`${styleId}-${text}-${index}`}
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
  maxWidth = 1760,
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
        {
          color: "transparent",
          textShadow: `0 0 10px rgba(255,255,255,0.88), 0 0 18px rgba(255,255,255,0.62)`,
          filter: "blur(1.5px)",
          opacity: 0.82,
        },
        {
          color: "transparent",
          WebkitTextStroke: `${strokeWidth}px #FFFFFF`,
          paintOrder: "stroke fill",
        },
        {
          color: "transparent",
          WebkitTextStroke: "1.4px #FFFFFF",
          paintOrder: "stroke fill",
        },
        {
          color,
          WebkitTextStroke: "0px transparent",
          paintOrder: "stroke fill",
          filter: `drop-shadow(0 2px 6px ${shadowColor})`,
        },
        {
          color: "transparent",
          WebkitTextStroke: "0.7px rgba(255,255,255,0.46)",
          paintOrder: "stroke fill",
          opacity: 0.72,
        },
      ]}
    />
  );
};

const RightTopHeadline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = toFrame(RIGHT_HEADLINE.startSec, fps);
  const end = toFrame(RIGHT_HEADLINE.endSec, fps);
  const headlinePrimary = "「鬼滅の刃」";
  const headlineSecondary = "最速で300億突破";
  const headlineFontSize = 62;
  const headlineScale = calcFitScale(
    `${headlinePrimary}${headlineSecondary}`,
    headlineFontSize,
    790,
    0.9
  );

  if (frame < start || frame >= end) {
    return null;
  }

  const opacity = getInOutOpacity(frame, start, end);
  const slideX = interpolate(frame, [start, start + 7, start + 12], [120, -5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 980,
        top: 14,
        width: 902,
        height: 118,
        borderRadius: 58,
        border: "5px solid #EC4E80",
        background: "linear-gradient(180deg, #FFFFFF 0%, #FFF9FB 68%, #FDECF3 100%)",
        boxShadow: "0 5px 10px rgba(0,0,0,0.24)",
        transform: `translateX(${slideX}px)`,
        opacity,
        zIndex: 80,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 18% -50%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 64%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 30,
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
        <span style={{ color: "#E50022", fontSize: headlineFontSize, fontWeight: 900 }}>{headlinePrimary}</span>
        <span style={{ color: "#1E232C", fontSize: headlineFontSize, fontWeight: 900 }}>{headlineSecondary}</span>
      </div>
      <div
        style={{
          position: "absolute",
          right: -1,
          bottom: -1,
          width: 214,
          height: 31,
          borderTopLeftRadius: 20,
          background: "linear-gradient(180deg, #FE6FA6 0%, #D94C85 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 18,
          bottom: 4,
          fontFamily: FONT_BOLD,
          fontSize: 24,
          fontWeight: 700,
          color: "#FFFFFF",
          letterSpacing: "0.02em",
          textShadow: "0 1px 3px rgba(0,0,0,0.3)",
        }}
      >
        ENTERTAINMENT
      </div>
    </div>
  );
};

const LeftInfo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = pickActiveSegment(LEFT_INFO_SEGMENTS, frame, fps);

  if (!active) {
    return null;
  }

  const start = toFrame(active.startSec, fps);
  const end = toFrame(active.endSec, fps);
  const opacity = getInOutOpacity(frame, start, end);
  const y = interpolate(frame, [start, start + 6], [8, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (active.kind === "credit") {
    return (
      <div
        style={{
          position: "absolute",
          left: 148,
          top: 184,
          transform: `translateY(${y}px)`,
          opacity,
          zIndex: 48,
          pointerEvents: "none",
          color: "#FFFFFF",
          fontFamily: FONT_HEAVY,
          textShadow: "0 3px 7px rgba(0,0,0,0.72)",
          letterSpacing: "0.005em",
          lineHeight: 1.12,
        }}
      >
        <div style={{ fontSize: 45, fontWeight: 900 }}>{active.lines[0]}</div>
        <div style={{ marginTop: 7, fontSize: 30, fontWeight: 700 }}>{active.lines[1]}</div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 86,
        top: 904,
        transform: `translateY(${y}px)`,
        opacity,
        zIndex: 49,
        display: "flex",
        alignItems: "flex-start",
        gap: 14,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 999,
          background: "linear-gradient(180deg, #FF67A8 0%, #E83982 100%)",
          border: "3px solid #FFFFFF",
          boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 17,
          color: "#FFFFFF",
          lineHeight: 1,
        }}
      >
        ●
      </div>
      <div
        style={{
          color: "#FFFFFF",
          fontFamily: FONT_HEAVY,
          textShadow: "0 3px 6px rgba(0,0,0,0.72)",
          lineHeight: 1.08,
          letterSpacing: "-0.005em",
        }}
      >
        {active.lines.map((line, index) => (
          <div
            key={`${line}-${index}`}
            style={{
              marginTop: index === 0 ? 0 : 5,
              fontSize: active.lines.length === 1 ? 58 : 52,
              fontWeight: 900,
            }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};

const RankingBar: React.FC<{ title: string; source: string; opacity: number; y: number }> = ({
  title,
  source,
  opacity,
  y,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 165,
        top: 760,
        width: 1592,
        height: 252,
        transform: `translateY(${y}px)`,
        opacity,
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            width: 150,
            height: 68,
            borderRadius: 34,
            background: "#FFFFFF",
            boxShadow: "0 3px 8px rgba(0,0,0,0.18)",
            border: "2px solid #FFD7E6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#F46096",
            fontFamily: FONT_BOLD,
            fontSize: 55,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "-0.02em",
          }}
        >
          今週の
        </div>
        <div
          style={{
            width: 642,
            height: 68,
            borderRadius: 34,
            background: "linear-gradient(180deg, #FFA5CF 0%, #EF2A99 72%, #D60D77 100%)",
            boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT_BOLD,
            fontSize: 49,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "-0.015em",
            color: "#FFFFFF",
            textShadow: `${outlineByStroke(8, "#D4AF37")}, ${outlineByStroke(8, "#9A7A1E")}, ${outlineByStroke(3.2, "#FFFFFF")}, 0 2px 2px rgba(0,0,0,0.24)`,
          }}
        >
          全国映画動員ランキング
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 18,
          top: 58,
          color: "#FFFFFF",
          fontFamily: FONT_BOLD,
          fontSize: 30,
          fontWeight: 700,
          lineHeight: 1,
          textShadow: "0 2px 5px rgba(0,0,0,0.75)",
        }}
      >
        {source}
      </div>

      <div
        style={{
          marginTop: 13,
          width: 1592,
          height: 132,
          borderRadius: 66,
          border: "5px solid #F9AFC8",
          background: "linear-gradient(180deg, #FFFFFF 0%, #FFF8FB 100%)",
          boxShadow: "0 4px 10px rgba(0,0,0,0.22)",
          display: "flex",
          alignItems: "center",
          paddingLeft: 16,
          paddingRight: 24,
          gap: 18,
        }}
      >
        <div
          style={{
            width: 94,
            height: 94,
            borderRadius: 999,
            border: "5px solid #FFFFFF",
            background: "linear-gradient(180deg, #FF6F00 0%, #DE001D 92%)",
            boxShadow: "0 2px 7px rgba(0,0,0,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFFFFF",
            fontFamily: FONT_BOLD,
            fontSize: 71,
            fontWeight: 900,
            lineHeight: 1,
          }}
        >
          1
        </div>
        <div style={{ color: "#A9A9A9", fontFamily: FONT_HEAVY, fontSize: 70, fontWeight: 700, lineHeight: 1 }}>
          →
        </div>
        <div
          style={{
            fontFamily: FONT_SOURCE_HAN_SERIF,
            color: "#22262D",
            fontSize: 60,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: "-0.015em",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </div>
      </div>
    </div>
  );
};

const BottomTelop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = pickActiveSegment(BOTTOM_SEGMENTS, frame, fps);

  if (!active) {
    return null;
  }

  const start = toFrame(active.startSec, fps);
  const end = toFrame(active.endSec, fps);
  const opacity = getInOutOpacity(frame, start, end);
  const y = interpolate(frame, [start, start + 8], [14, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (active.variant === "rankingBar") {
    return <RankingBar title={active.lines[0]} source={active.lines[1]} opacity={opacity} y={y} />;
  }

  if (active.variant === "effectCyan") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 52,
          textAlign: "center",
          transform: `translateY(${y}px)`,
          opacity,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        <GlowLine
          text={active.lines[0]}
          color="#47EEFF"
          size={68}
          fontFamily={FONT_HEAVY}
          strokeWidth={8}
          edgeColor="rgba(33,152,180,0.86)"
          shadowColor="rgba(0,0,0,0.28)"
          maxWidth={1400}
        />
      </div>
    );
  }

  if (active.variant === "purpleSingle") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 43,
          textAlign: "center",
          transform: `translateY(${y}px)`,
          opacity,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        <GlowLine
          text={active.lines[0]}
          color="#8A5AE8"
          size={74}
          fontFamily={FONT_MINCHO}
          strokeWidth={8.4}
          edgeColor="rgba(139,94,224,0.86)"
          shadowColor="rgba(0,0,0,0.27)"
          letterSpacing="0em"
          weight={700}
          maxWidth={1500}
        />
      </div>
    );
  }

  if (active.variant === "orangeSingle") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 40,
          textAlign: "center",
          transform: `translateY(${y}px)`,
          opacity,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        <GlowLine
          text={active.lines[0]}
          color="#FFFFFF"
          size={67}
          fontFamily={FONT_KAISEI}
          strokeWidth={2.2}
          edgeColor="rgba(255,235,205,0.86)"
          shadowColor="rgba(0,0,0,0.28)"
          letterSpacing="0em"
          weight={700}
          maxWidth={1300}
        />
      </div>
    );
  }

  if (active.variant === "greenLong") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 40,
          textAlign: "center",
          transform: `translateY(${y}px)`,
          opacity,
          zIndex: 60,
          pointerEvents: "none",
          lineHeight: 1.04,
        }}
      >
        <GlowLine
          text={active.lines[0]}
          color="#A7EB80"
          size={52}
          fontFamily={FONT_BOLD}
          strokeWidth={6.7}
          edgeColor="rgba(87,176,74,0.84)"
          shadowColor="rgba(0,0,0,0.25)"
          letterSpacing="0em"
          maxWidth={1680}
        />
        <div style={{ height: 4 }} />
        <GlowLine
          text={active.lines[1]}
          color="#A7EB80"
          size={62}
          fontFamily={FONT_BOLD}
          strokeWidth={7.8}
          edgeColor="rgba(87,176,74,0.84)"
          shadowColor="rgba(0,0,0,0.25)"
          letterSpacing="0em"
          maxWidth={1520}
        />
      </div>
    );
  }

  if (active.variant === "greenShort") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 39,
          textAlign: "center",
          transform: `translateY(${y}px)`,
          opacity,
          zIndex: 60,
          pointerEvents: "none",
          lineHeight: 1.04,
        }}
      >
        <GlowLine
          text={active.lines[0]}
          color="#81E156"
          size={60}
          fontFamily={FONT_BOLD}
          strokeWidth={7.7}
          edgeColor="rgba(73,166,56,0.84)"
          shadowColor="rgba(0,0,0,0.24)"
          letterSpacing="0em"
          maxWidth={1320}
        />
        <div style={{ height: 4 }} />
        <GlowLine
          text={active.lines[1]}
          color="#81E156"
          size={70}
          fontFamily={FONT_BOLD}
          strokeWidth={8.4}
          edgeColor="rgba(73,166,56,0.84)"
          shadowColor="rgba(0,0,0,0.24)"
          letterSpacing="0em"
          maxWidth={1380}
        />
      </div>
    );
  }

  if (active.variant === "pinkTwoLine") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 38,
          textAlign: "center",
          transform: `translateY(${y}px)`,
          opacity,
          zIndex: 60,
          pointerEvents: "none",
          lineHeight: 1.04,
        }}
      >
        <GlowLine
          text={active.lines[0]}
          color="#FF8BB5"
          size={58}
          fontFamily={FONT_BOLD}
          strokeWidth={7.4}
          edgeColor="rgba(211,84,142,0.86)"
          shadowColor="rgba(0,0,0,0.25)"
          letterSpacing="0em"
          maxWidth={1330}
        />
        <div style={{ height: 4 }} />
        <GlowLine
          text={active.lines[1]}
          color="#FF8BB5"
          size={63}
          fontFamily={FONT_BOLD}
          strokeWidth={8.1}
          edgeColor="rgba(211,84,142,0.86)"
          shadowColor="rgba(0,0,0,0.25)"
          letterSpacing="0em"
          maxWidth={1540}
        />
      </div>
    );
  }

  if (active.variant === "cyanSingle") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 40,
          textAlign: "center",
          transform: `translateY(${y}px)`,
          opacity,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        <GlowLine
          text={active.lines[0]}
          color="#8AEEFF"
          size={53}
          fontFamily={FONT_BOLD}
          strokeWidth={6.4}
          edgeColor="rgba(63,168,186,0.83)"
          shadowColor="rgba(0,0,0,0.23)"
          letterSpacing="0em"
          maxWidth={1540}
        />
      </div>
    );
  }

  if (active.variant === "whiteName") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 30,
          textAlign: "center",
          transform: `translateY(${y}px)`,
          opacity,
          zIndex: 61,
          pointerEvents: "none",
          lineHeight: 1.05,
        }}
      >
        <GlowLine
          text={active.lines[0]}
          color="#FFFFFF"
          size={50}
          fontFamily={FONT_BOLD}
          strokeWidth={8}
          edgeColor="rgba(233,233,233,0.9)"
          shadowColor="rgba(0,0,0,0.2)"
          letterSpacing="0em"
          maxWidth={1200}
        />
        <div style={{ height: 5 }} />
        <GlowLine
          text={active.lines[1]}
          color="#FFFFFF"
          size={68}
          fontFamily={FONT_BOLD}
          strokeWidth={8.6}
          edgeColor="rgba(233,233,233,0.9)"
          shadowColor="rgba(0,0,0,0.2)"
          letterSpacing="0em"
          maxWidth={900}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 36,
        textAlign: "center",
        transform: `translateY(${y}px)`,
        opacity,
        zIndex: 62,
        pointerEvents: "none",
        lineHeight: 1.04,
      }}
    >
      <ProLayeredText text={active.lines[0]} styleId="variety_split_burst_31" fontSize={53} maxWidth={1760} />
      <div style={{ height: 5 }} />
      <ProLayeredText text={active.lines[1]} styleId="variety_split_burst_31" fontSize={79} maxWidth={1760} />
    </div>
  );
};

const EmphasisCaption: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = toFrame(EMPHASIS_RED.startSec, fps);
  const end = toFrame(EMPHASIS_RED.endSec, fps);

  if (frame < start || frame >= end) {
    return null;
  }

  const local = frame - start;
  const scaleSpring = spring({
    frame: local,
    fps,
    config: {
      damping: 10,
      stiffness: 245,
      mass: 0.62,
    },
  });
  const scale = interpolate(scaleSpring, [0, 0.62, 1], [0.86, 1.11, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = getInOutOpacity(frame, start, end);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 88,
        textAlign: "center",
        transform: `scale(${scale})`,
        opacity,
        zIndex: 70,
        pointerEvents: "none",
      }}
    >
      <LayeredText
        text={EMPHASIS_RED.text}
        baseStyle={{
          fontFamily: FONT_HEAVY,
          fontSize: 82,
          fontWeight: 900,
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
        }}
        layers={[
          {
            color: "transparent",
            textShadow: `${outlineByStroke(11.8, "rgba(255,255,255,0.78)")}, 0 0 18px rgba(255,255,255,0.84), 0 0 28px rgba(255,255,255,0.56)`,
            filter: "blur(1.6px)",
            opacity: 0.84,
          },
          {
            color: "transparent",
            textShadow: outlineByStroke(7, "#FFFFFF"),
          },
          {
            color: "transparent",
            textShadow: outlineByStroke(1.9, "rgba(245,88,109,0.86)"),
          },
          {
            color: "#ED1129",
            filter: "drop-shadow(0 2px 5px rgba(0,0,0,0.24))",
          },
        ]}
      />
    </div>
  );
};

const NarrationAudioLayer: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      {NARRATION_SEGMENTS.map((segment) => (
        <Sequence key={segment.file} from={toFrame(segment.startSec, fps)}>
          <Audio src={staticFile(`voices/${segment.file}`)} volume={1} />
        </Sequence>
      ))}
    </>
  );
};

const NewsBackdrop: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 20% 0%, #2A2F3E 0%, #131722 38%, #0A0D14 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 24%, rgba(0,0,0,0.24) 100%)",
        }}
      />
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
        劇場版「鬼滅の刃」速報
      </div>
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
        BOX OFFICE BREAKING NEWS / PARIS STAGE GREETING / GLOBAL RELEASE UPDATE
      </div>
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
};

export const KimetsuTelopRecreation: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", fontFamily: FONT_HEAVY }}>
      <style>{proTelopFontFaces}</style>
      <NewsBackdrop />
      <NarrationAudioLayer />
      <LeftInfo />
      <RightTopHeadline />
      <BottomTelop />
      <EmphasisCaption />
    </AbsoluteFill>
  );
};
