import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// チャートデータの型定義
export interface BarLineChartData {
  title?: string;
  labels: string[];
  bars: {
    label: string;
    values: number[];
    color?: string;
  };
  line: {
    label: string;
    values: number[];
    color?: string;
  };
}

interface BarLineChartProps {
  data: BarLineChartData;
  width?: number;
  height?: number;
  animationDuration?: number; // フレーム数
}

export const BarLineChart: React.FC<BarLineChartProps> = ({
  data,
  width = 1520,
  height = 600,
  animationDuration = 90,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { title, labels, bars, line } = data;

  // チャートエリアの設定
  const padding = { top: 60, right: 100, bottom: 60, left: 80 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // データの最大値を計算
  const maxBarValue = Math.max(...bars.values) * 1.2;
  const maxLineValue = Math.max(...line.values) * 1.2;

  // 棒の幅と間隔
  const barCount = labels.length;
  const barWidth = (chartWidth / barCount) * 0.6;
  const barGap = (chartWidth / barCount) * 0.4;

  // 色設定
  const barColor = bars.color || "#4CAF50";
  const lineColor = line.color || "#0B84F3";

  // アニメーション進捗（0〜1）
  const overallProgress = interpolate(
    frame,
    [0, animationDuration],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  // 棒グラフのアニメーション（順番に成長）
  const getBarProgress = (index: number) => {
    const staggerDelay = index * (animationDuration / barCount / 2);
    const barDuration = animationDuration * 0.6;

    return spring({
      frame: frame - staggerDelay,
      fps,
      config: { damping: 15, stiffness: 80 },
    });
  };

  // 折れ線のアニメーション（棒の後を追従）
  const lineProgress = interpolate(
    frame,
    [animationDuration * 0.3, animationDuration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 折れ線のパスを生成
  const generateLinePath = () => {
    const points = line.values.map((value, index) => {
      const x = padding.left + (chartWidth / barCount) * (index + 0.5);
      const y = padding.top + chartHeight - (value / maxLineValue) * chartHeight;
      return { x, y };
    });

    // 進捗に応じてパスを部分的に描画
    const visiblePoints = Math.ceil(lineProgress * points.length);
    const pathPoints = points.slice(0, visiblePoints);

    if (pathPoints.length < 2) return "";

    return pathPoints
      .map((point, i) => (i === 0 ? `M ${point.x} ${point.y}` : `L ${point.x} ${point.y}`))
      .join(" ");
  };

  // 現在の折れ線の先端位置
  const getCurrentLineEnd = () => {
    const index = Math.min(
      Math.floor(lineProgress * line.values.length),
      line.values.length - 1
    );
    const x = padding.left + (chartWidth / barCount) * (index + 0.5);
    const y = padding.top + chartHeight - (line.values[index] / maxLineValue) * chartHeight;
    return { x, y };
  };

  const lineEnd = getCurrentLineEnd();

  // パルスアニメーション（先端のドット）
  const pulseScale = 1 + Math.sin(frame * 0.3) * 0.2;

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.1)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* タイトル */}
      {title && (
        <div
          style={{
            position: "absolute",
            top: 16,
            left: padding.left,
            fontSize: 24,
            fontWeight: "bold",
            color: "#333333",
          }}
        >
          {title}
        </div>
      )}

      <svg width={width} height={height}>
        {/* グリッド線（横） */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <line
            key={`grid-${i}`}
            x1={padding.left}
            y1={padding.top + chartHeight * (1 - ratio)}
            x2={width - padding.right}
            y2={padding.top + chartHeight * (1 - ratio)}
            stroke="#E0E0E0"
            strokeWidth={1}
            strokeDasharray={ratio === 0 ? "0" : "4,4"}
          />
        ))}

        {/* 左Y軸ラベル（棒グラフ用） */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <text
            key={`y-left-${i}`}
            x={padding.left - 10}
            y={padding.top + chartHeight * (1 - ratio) + 4}
            textAnchor="end"
            fontSize={12}
            fill="#666666"
          >
            {Math.round(maxBarValue * ratio)}
          </text>
        ))}

        {/* 右Y軸ラベル（折れ線用） */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <text
            key={`y-right-${i}`}
            x={width - padding.right + 10}
            y={padding.top + chartHeight * (1 - ratio) + 4}
            textAnchor="start"
            fontSize={12}
            fill={lineColor}
          >
            {(maxLineValue * ratio).toFixed(1)}%
          </text>
        ))}

        {/* 棒グラフ */}
        {bars.values.map((value, index) => {
          const barProgress = getBarProgress(index);
          const barHeight = (value / maxBarValue) * chartHeight * barProgress;
          const x = padding.left + (chartWidth / barCount) * index + barGap / 2;
          const y = padding.top + chartHeight - barHeight;

          return (
            <g key={`bar-${index}`}>
              {/* 棒グラフ本体 */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={barColor}
                rx={4}
                ry={4}
              />
              {/* 値ラベル */}
              <text
                x={x + barWidth / 2}
                y={y - 8}
                textAnchor="middle"
                fontSize={14}
                fontWeight="bold"
                fill="#333333"
                opacity={barProgress}
              >
                {value}
              </text>
            </g>
          );
        })}

        {/* X軸ラベル */}
        {labels.map((label, index) => {
          const x = padding.left + (chartWidth / barCount) * (index + 0.5);
          return (
            <text
              key={`x-${index}`}
              x={x}
              y={height - padding.bottom + 30}
              textAnchor="middle"
              fontSize={14}
              fill="#333333"
            >
              {label}
            </text>
          );
        })}

        {/* 折れ線グラフ（グロー効果） */}
        <path
          d={generateLinePath()}
          fill="none"
          stroke={lineColor}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
        />

        {/* グロー効果のフィルター定義 */}
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 折れ線のデータポイント */}
        {line.values.map((value, index) => {
          const pointProgress = interpolate(
            lineProgress,
            [(index / line.values.length), ((index + 1) / line.values.length)],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

          if (pointProgress <= 0) return null;

          const x = padding.left + (chartWidth / barCount) * (index + 0.5);
          const y = padding.top + chartHeight - (value / maxLineValue) * chartHeight;

          return (
            <circle
              key={`point-${index}`}
              cx={x}
              cy={y}
              r={6}
              fill="#FFFFFF"
              stroke={lineColor}
              strokeWidth={3}
              opacity={pointProgress}
            />
          );
        })}

        {/* 先端のパルスドット */}
        {lineProgress > 0 && (
          <circle
            cx={lineEnd.x}
            cy={lineEnd.y}
            r={10 * pulseScale}
            fill={lineColor}
            opacity={0.4}
          />
        )}

        {/* 凡例 */}
        <g transform={`translate(${padding.left}, ${height - 20})`}>
          <rect x={0} y={-10} width={16} height={16} fill={barColor} rx={2} />
          <text x={22} y={3} fontSize={12} fill="#333333">{bars.label}</text>

          <line x1={120} y1={-2} x2={140} y2={-2} stroke={lineColor} strokeWidth={3} />
          <circle cx={130} cy={-2} r={4} fill="#FFFFFF" stroke={lineColor} strokeWidth={2} />
          <text x={148} y={3} fontSize={12} fill="#333333">{line.label}</text>
        </g>
      </svg>
    </div>
  );
};

export default BarLineChart;
