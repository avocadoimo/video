import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Main, MainEditorBindings } from "../../Main";
import { scriptData } from "../../data/script";
import { MainLivePanel } from "./MainLivePanel";
import { buildLineSegments, cloneLiveLine } from "./main-live-helpers";
import { LineSegment, LiveScriptLine, ScreenEffect, TimingOverride } from "./main-live-types";

export const MainDirector: React.FC = () => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const [liveLines, setLiveLines] = useState<LiveScriptLine[]>(
    () => (scriptData as LiveScriptLine[]).map(cloneLiveLine)
  );
  const [selectedLineId, setSelectedLineId] = useState<number | null>(
    () => (scriptData[0]?.id ?? null)
  );
  const [timingOverrides, setTimingOverrides] = useState<Record<number, TimingOverride>>({});
  const [screenEffect, setScreenEffect] = useState<ScreenEffect>("none");
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);

  const lineSegments = useMemo(
    () => buildLineSegments(liveLines, timingOverrides),
    [liveLines, timingOverrides]
  );
  const lineSegmentMap = useMemo(
    () => new Map<number, LineSegment>(lineSegments.map((segment) => [segment.id, segment])),
    [lineSegments]
  );
  const selectedTiming = selectedLineId === null ? undefined : lineSegmentMap.get(selectedLineId);

  // 再生フレームに連動して行を自動選択
  useEffect(() => {
    if (!autoFollow) return;
    const seg = lineSegments.find((s) => frame >= s.start && frame < s.end);
    if (seg && seg.id !== selectedLineId) {
      setSelectedLineId(seg.id);
    }
  }, [frame, lineSegments, autoFollow]);

  const updateLine = (lineId: number, updater: (line: LiveScriptLine) => LiveScriptLine) => {
    setLiveLines((prev) =>
      prev.map((line) => (line.id === lineId ? updater(cloneLiveLine(line)) : line))
    );
  };

  const updateSelectedTiming = (patch: Partial<TimingOverride>) => {
    if (selectedLineId === null || !selectedTiming) return;
    const nextStart = patch.start ?? selectedTiming.start;
    const nextEnd = patch.end ?? selectedTiming.end;
    const normalizedStart = Math.max(0, Math.round(nextStart));
    const normalizedEnd = Math.max(normalizedStart + 1, Math.round(nextEnd));
    setTimingOverrides((prev) => ({
      ...prev,
      [selectedLineId]: { start: normalizedStart, end: normalizedEnd },
    }));
  };

  const bindings: MainEditorBindings = {
    liveLines,
    setLiveLines,
    selectedLineId,
    setSelectedLineId,
    timingOverrides,
    setTimingOverrides,
    screenEffect,
    setScreenEffect,
    isPanelCollapsed,
    setIsPanelCollapsed,
  };

  // レイアウト定数
  // キャンバス: 2560×1080、ヘッダーなし
  const GAP = 20;
  const BORDER = 6;
  const PANEL_W = 740;
  const PREVIEW_AREA_W = 2560 - PANEL_W - GAP * 3; // 1780px
  const PREVIEW_AREA_H = 1080 - GAP * 2;            // 1040px
  // 16:9 を維持しながら PREVIEW_AREA に収める
  const scaleByW = PREVIEW_AREA_W / 1920;
  const scaleByH = PREVIEW_AREA_H / 1080;
  const SCALE = Math.min(scaleByW, scaleByH);
  const SCALED_W = Math.round(1920 * SCALE);
  const SCALED_H = Math.round(1080 * SCALE);

  return (
    <AbsoluteFill
      style={{
        background: "#e8eaf0",
        fontFamily: "'M PLUS Rounded 1c', 'Noto Sans JP', sans-serif",
      }}
    >
      {/* ── プレビューエリア（1920×1080 を scale で縮小） ── */}
      <div
        style={{
          position: "absolute",
          left: GAP,
          top: GAP,
          width: SCALED_W,
          height: SCALED_H,
          borderRadius: 12,
          overflow: "hidden",
          border: `${BORDER}px solid #111`,
          boxShadow: "0 8px 0 #000, 0 12px 40px rgba(0,0,0,0.5)",
          background: "#000",
        }}
      >
        {/* 内部は 1920×1080 で描画し、外側コンテナに合わせて scale */}
        <div
          style={{
            width: 1920,
            height: 1080,
            transformOrigin: "top left",
            transform: `scale(${SCALE})`,
          }}
        >
          <Main editorBindings={bindings} showLiveDirectorPanel={false} />
        </div>
      </div>

      {/* ── 右パネル ── */}
      <aside
        style={{
          position: "absolute",
          top: GAP,
          right: GAP,
          bottom: GAP,
          width: PANEL_W,
          borderRadius: 16,
          border: "4px solid #ffd600",
          background: "#fff",
          boxShadow: "0 6px 0 #c9a800, 0 10px 30px rgba(0,0,0,0.15)",
          overflowY: "auto",
          padding: "0 0 16px 0",
        }}
      >
        {/* パネルヘッダー */}
        <div
          style={{
            background: "linear-gradient(135deg, #ffd600 0%, #ffec6e 100%)",
            borderRadius: "12px 12px 0 0",
            padding: "14px 20px 12px",
            borderBottom: "3px solid #c9a800",
            position: "sticky",
            top: 0,
            zIndex: 5,
          }}
        >
          <div style={{ fontWeight: 900, fontSize: 22, color: "#3d2000" }}>
            ✏️ 編集パネル
          </div>
          <div style={{ fontSize: 14, color: "#7a5500", marginTop: 4 }}>
            再生しながらリアルタイム編集
          </div>
        </div>

        <div style={{ padding: "14px 20px 0" }}>
          <MainLivePanel
            fps={fps}
            frame={frame}
            lines={liveLines}
            selectedLineId={selectedLineId}
            onSelectLineId={(id) => {
              setAutoFollow(false);
              setSelectedLineId(id);
            }}
            selectedTiming={selectedTiming}
            updateLine={updateLine}
            updateSelectedTiming={updateSelectedTiming}
            screenEffect={screenEffect}
            onScreenEffectChange={setScreenEffect}
            autoFollow={autoFollow}
            onAutoFollowChange={setAutoFollow}
          />
        </div>
      </aside>
    </AbsoluteFill>
  );
};
