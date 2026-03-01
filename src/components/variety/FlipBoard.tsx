import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import React from "react";

/**
 * FlipBoard - めくりフリップボード
 * テレビの解説でよく見る「めくりフリップ」
 */
export const FlipBoard: React.FC<{
  items: Array<{
    label: string;
    value: string;
    color?: string;
  }>;
  revealAt?: number[]; // 各項目が表示されるフレーム
  title?: string;
  style?: "ranking" | "list" | "comparison";
}> = ({ items, revealAt, title, style = "list" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // デフォルトの表示タイミング
  const defaultRevealAt = items.map((_, i) => i * 30 + 30);
  const timings = revealAt || defaultRevealAt;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        padding: 40,
      }}
    >
      {/* タイトル */}
      {title && (
        <div
          style={{
            fontSize: 36,
            fontWeight: 900,
            color: "#FFFFFF",
            textShadow: "3px 3px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000",
            marginBottom: 20,
            textAlign: "center",
          }}
        >
          {title}
        </div>
      )}

      {/* 項目リスト */}
      {items.map((item, index) => {
        const revealFrame = timings[index] || 0;
        const isRevealed = frame >= revealFrame;
        const localFrame = Math.max(0, frame - revealFrame);

        const flipProgress = spring({
          frame: localFrame,
          fps,
          config: { damping: 12, stiffness: 150 },
        });

        // フリップアニメーション（Y軸回転）
        const rotateX = interpolate(flipProgress, [0, 1], [-90, 0]);
        const opacity = interpolate(flipProgress, [0, 0.5, 1], [0, 0.5, 1]);

        const itemColor = item.color || (style === "ranking" ? getRankColor(index) : "#FFD700");

        return (
          <div
            key={index}
            style={{
              display: "flex",
              alignItems: "stretch",
              perspective: 1000,
              minHeight: 60,
            }}
          >
            {/* 番号/ラベル部分 */}
            <div
              style={{
                width: style === "ranking" ? 80 : 200,
                background: itemColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: style === "ranking" ? 32 : 24,
                fontWeight: 900,
                color: "#FFFFFF",
                textShadow: "2px 2px 0 rgba(0,0,0,0.5)",
                borderRadius: "8px 0 0 8px",
              }}
            >
              {style === "ranking" ? index + 1 : item.label}
            </div>

            {/* 値部分（フリップアニメーション） */}
            <div
              style={{
                flex: 1,
                background: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                padding: "0 24px",
                borderRadius: "0 8px 8px 0",
                transform: isRevealed ? `rotateX(${rotateX}deg)` : "rotateX(-90deg)",
                transformOrigin: "top",
                opacity: isRevealed ? opacity : 0,
                boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
              }}
            >
              {isRevealed && (
                <span
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#333333",
                  }}
                >
                  {style === "ranking" ? item.label : item.value}
                </span>
              )}
              {!isRevealed && (
                <span
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#CCCCCC",
                  }}
                >
                  ???
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ランキング用カラー
const getRankColor = (index: number): string => {
  const colors = ["#FFD700", "#C0C0C0", "#CD7F32", "#4169E1", "#9370DB"];
  return colors[index] || "#666666";
};

/**
 * RankingReveal - ランキング発表演出
 */
export const RankingReveal: React.FC<{
  rank: number;
  label: string;
  detail?: string;
  delay?: number;
}> = ({ rank, label, detail, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  // ランク番号のアニメーション
  const rankProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 6, stiffness: 80 },
  });

  // テキストのアニメーション
  const textProgress = spring({
    frame: Math.max(0, localFrame - 15),
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  const rankScale = interpolate(rankProgress, [0, 0.5, 1], [0, 1.3, 1]);
  const rankColor = getRankColor(rank - 1);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 30,
      }}
    >
      {/* ランク番号 */}
      <div
        style={{
          fontSize: 200,
          fontWeight: 900,
          color: rankColor,
          textShadow: `
            4px 4px 0 #000,
            -2px -2px 0 #000,
            2px -2px 0 #000,
            -2px 2px 0 #000,
            0 0 30px ${rankColor}
          `,
          transform: `scale(${rankScale})`,
        }}
      >
        {rank}
      </div>

      {/* 位の文字 */}
      <div
        style={{
          fontSize: 48,
          fontWeight: 700,
          color: "#FFFFFF",
          textShadow: "2px 2px 0 #000",
          marginTop: -40,
          transform: `scale(${rankProgress})`,
        }}
      >
        位
      </div>

      {/* ラベル */}
      <div
        style={{
          fontSize: 64,
          fontWeight: 900,
          color: "#FFFFFF",
          textShadow: "3px 3px 0 #000",
          opacity: textProgress,
          transform: `translateY(${interpolate(textProgress, [0, 1], [50, 0])}px)`,
        }}
      >
        {label}
      </div>

      {/* 詳細 */}
      {detail && (
        <div
          style={{
            fontSize: 32,
            color: "#CCCCCC",
            opacity: interpolate(textProgress, [0.5, 1], [0, 1]),
          }}
        >
          {detail}
        </div>
      )}
    </AbsoluteFill>
  );
};

export default FlipBoard;
