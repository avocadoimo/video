import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  Audio,
  Sequence,
  staticFile,
  interpolate,
  OffthreadVideo,
  Loop,
  prefetch,
  useRemotionEnvironment,
} from "remotion";
import { scriptData, scenes, bgmConfig, PROJECT_VOICES_DIR } from "./data/script";
import { COLORS, VIDEO_CONFIG } from "./config";
import { Subtitle } from "./components/Subtitle";
import { Character } from "./components/Character";
import { SceneVisuals } from "./components/SceneVisuals";
import { UniversalTelop } from "./components/variety/UniversalTelop";
import { ProTelopRenderer, isProTelopId, proTelopFontFaces } from "./components/variety/ProTelopCatalog";
import { getTelopStyleForEmotion, getAnimationForEmotion, getFontSizeForEmotion } from "./utils/emotionToTelop";
import { VarietyTone32Header, TopicSidebar } from "./components/TVTelop";
import { EyeCatch } from "./components/EyeCatch";
import { KaguyaVtrTelop } from "./components/recreation/KaguyaVtrTelop";
import { MainLivePanel } from "./components/editor/MainLivePanel";
import { LineSegment, LiveScriptLine, ScreenEffect, TimingOverride } from "./components/editor/main-live-types";
import {
  EYECATCH_DURATION,
  buildLineSegments,
  cloneLiveLine,
  getAdjustedFrames,
  getEyecatchPreExtraGap,
  isEyecatchAfterLine,
} from "./components/editor/main-live-helpers";
import React, { useEffect, useMemo, useState } from "react";

const getVisualIdentity = (visual?: LiveScriptLine["visual"]): string => {
  if (!visual || visual.type === "none") return "none";
  if (visual.type === "image") return `image:${visual.src ?? ""}`;
  if (visual.type === "text") {
    return `text:${visual.text ?? ""}:${visual.fontSize ?? ""}:${visual.color ?? ""}`;
  }
  if (visual.type === "chart") {
    return `chart:${visual.chartType ?? ""}:${JSON.stringify(visual.chartData ?? {})}`;
  }
  return JSON.stringify(visual);
};

export type MainEditorBindings = {
  liveLines: LiveScriptLine[];
  setLiveLines: React.Dispatch<React.SetStateAction<LiveScriptLine[]>>;
  selectedLineId: number | null;
  setSelectedLineId: React.Dispatch<React.SetStateAction<number | null>>;
  timingOverrides: Record<number, TimingOverride>;
  setTimingOverrides: React.Dispatch<React.SetStateAction<Record<number, TimingOverride>>>;
  screenEffect: ScreenEffect;
  setScreenEffect: React.Dispatch<React.SetStateAction<ScreenEffect>>;
  isPanelCollapsed: boolean;
  setIsPanelCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
};

export type MainRenderOverrides = {
  lines?: LiveScriptLine[];
  selectedLineId?: number | null;
  timingOverrides?: Record<number, TimingOverride>;
  screenEffect?: ScreenEffect;
};

type MainProps = {
  editorBindings?: MainEditorBindings;
  showLiveDirectorPanel?: boolean;
  renderOverrides?: MainRenderOverrides;
};

export const Main: React.FC<MainProps> = ({
  editorBindings,
  showLiveDirectorPanel = true,
  renderOverrides,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const env = useRemotionEnvironment();
  const isLiveDirectorVisible = env.isStudio && !env.isRendering;
  const shouldShowLiveDirectorPanel = showLiveDirectorPanel && isLiveDirectorVisible;

  const [internalLiveLines, setInternalLiveLines] = useState<LiveScriptLine[]>(
    () => (scriptData as LiveScriptLine[]).map(cloneLiveLine)
  );
  const [internalSelectedLineId, setInternalSelectedLineId] = useState<number | null>(
    () => (scriptData[0]?.id ?? null)
  );
  const [internalTimingOverrides, setInternalTimingOverrides] = useState<Record<number, TimingOverride>>({});
  const [internalScreenEffect, setInternalScreenEffect] = useState<ScreenEffect>("none");
  const [internalIsPanelCollapsed, setInternalIsPanelCollapsed] = useState(false);

  const baseLines = editorBindings?.liveLines ?? internalLiveLines;
  const setLiveLines = editorBindings?.setLiveLines ?? setInternalLiveLines;
  const baseSelectedLineId = editorBindings?.selectedLineId ?? internalSelectedLineId;
  const setSelectedLineId = editorBindings?.setSelectedLineId ?? setInternalSelectedLineId;
  const baseTimingOverrides = editorBindings?.timingOverrides ?? internalTimingOverrides;
  const setTimingOverrides = editorBindings?.setTimingOverrides ?? setInternalTimingOverrides;
  const baseScreenEffect = editorBindings?.screenEffect ?? internalScreenEffect;
  const setScreenEffect = editorBindings?.setScreenEffect ?? setInternalScreenEffect;
  const isPanelCollapsed = editorBindings?.isPanelCollapsed ?? internalIsPanelCollapsed;
  const setIsPanelCollapsed = editorBindings?.setIsPanelCollapsed ?? setInternalIsPanelCollapsed;
  const lines = renderOverrides?.lines ?? baseLines;
  const selectedLineId = renderOverrides?.selectedLineId ?? baseSelectedLineId;
  const timingOverrides = renderOverrides?.timingOverrides ?? baseTimingOverrides;
  const screenEffect = renderOverrides?.screenEffect ?? baseScreenEffect;

  const lineSegments = useMemo(
    () => buildLineSegments(lines, timingOverrides),
    [lines, timingOverrides]
  );
  const lineSegmentMap = useMemo(
    () => new Map<number, LineSegment>(lineSegments.map((segment) => [segment.id, segment])),
    [lineSegments]
  );

  // BGMセグメントをラインセグメントから計算
  const timeline = useMemo(() => {
    const bgmSegments: { start: number; duration: number }[] = [];
    if (lines.length === 0 || lineSegments.length === 0) {
      return { bgmSegments };
    }

    let currentBgmStart = lineSegments[0].start;

    for (let i = 0; i < lines.length; i++) {
      const segment = lineSegments[i];
      if (!segment) continue;

      if (isEyecatchAfterLine(lines, i)) {
        const duration = Math.max(0, segment.end - currentBgmStart);
        if (duration > 0) {
          bgmSegments.push({ start: currentBgmStart, duration });
        }
        currentBgmStart = lineSegments[i + 1]?.start ?? segment.end;
      }
    }

    const finalEnd = lineSegments[lineSegments.length - 1]?.end ?? 0;
    const lastDuration = Math.max(0, finalEnd - currentBgmStart);
    if (lastDuration > 0) {
      bgmSegments.push({ start: currentBgmStart, duration: lastDuration });
    }

    return { bgmSegments };
  }, [lineSegments, lines]);

  // 現在のフレームにおける状態計算（描画用）
  let currentLine: LiveScriptLine | null = null;
  let currentLineStartFrame = 0;
  let currentScene = 1;
  let previousScene = 1;
  let isSpeaking = false;
  let activeEyeCatch: "start" | "end" | null = null;
  let eyeCatchStartFrame = 0;

  // 直前のビジュアルを保持
  let lastVisual: LiveScriptLine["visual"] | undefined = undefined;
  let lastVisualStartFrame = 0;
  let lastVisualScene = 0;
  let lastVisualIdentity = "none";

  // 直前のtalkThemeを保持（セリフをまたいで継続表示）
  let lastTalkTheme: string | undefined = undefined;
  let lastTalkThemeScene = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const segment = lineSegments[i];
    if (!segment) continue;
    const lineStartFrame = segment.start;
    const lineEndFrame = segment.end;

    // シーンが変わったらビジュアル・talkThemeをリセット
    if (line.scene !== lastVisualScene) {
      lastVisual = undefined;
      lastVisualStartFrame = lineStartFrame;
      lastVisualScene = line.scene;
      lastVisualIdentity = "none";
    }
    if (line.scene !== lastTalkThemeScene) {
      lastTalkTheme = undefined;
      lastTalkThemeScene = line.scene;
    }
    if ((line as any).talkTheme) {
      lastTalkTheme = (line as any).talkTheme;
      lastTalkThemeScene = line.scene;
    }

    if (line.visual === null) {
      // visual: null で明示的にクリア
      lastVisual = undefined;
      lastVisualStartFrame = lineStartFrame;
      lastVisualIdentity = "none";
    } else if (line.visual && line.visual.type !== "none") {
      const currentIdentity = getVisualIdentity(line.visual);
      // 同じ画像/同じビジュアルなら開始時刻を維持して切り替えなしで持続表示
      if (currentIdentity !== lastVisualIdentity) {
        lastVisual = line.visual;
        lastVisualStartFrame = lineStartFrame;
        lastVisualIdentity = currentIdentity;
      }
      lastVisualScene = line.scene;
    }

    if (frame >= lineStartFrame && frame < lineEndFrame) {
      currentLine = line;
      currentLineStartFrame = lineStartFrame;
      previousScene = currentScene;
      currentScene = line.scene;
      isSpeaking = frame < segment.speakingEnd;
      break;
    }

    // アイキャッチ判定（行IDベース）
    if (isEyecatchAfterLine(lines, i)) {
      const eyeStart = lineEndFrame;
      const eyeEnd = eyeStart + EYECATCH_DURATION;
      if (frame >= eyeStart && frame < eyeEnd) {
        activeEyeCatch = line.id === 5 ? "start" : "end";
        eyeCatchStartFrame = eyeStart;

        // ★ここが重要：アイキャッチ中は「次のシーン」として扱う（背景スタンバイ）
        currentScene = lines[i + 1].scene;

        break;
      }
    }

    // ループ継続時のシーン更新
    currentScene = line.scene;
  }

  // 現在のセリフがvisual:nullならクリア、それ以外は「最後に有効だったビジュアル」を継続使用
  // 同一ビジュアル連続時は lastVisualStartFrame が維持されるため、切り替えが発生しない
  const activeVisual = currentLine?.visual === null ? undefined : lastVisual;
  const activeVisualStartFrame = currentLine?.visual === null ? currentLineStartFrame : lastVisualStartFrame;

  const sceneInfo = scenes.find((s) => s.id === currentScene) || scenes[0];
  const isTransition = currentScene !== previousScene; // ※アイキャッチ変更によりこの変数はあまり使われなくなるかも

  // 各セリフの開始フレーム取得関数
  const getLineStartFrame = (index: number): number => lineSegments[index]?.start ?? 0;
  const getLineDuration = (line: LiveScriptLine): number => {
    const segment = lineSegmentMap.get(line.id);
    if (segment) return Math.max(1, segment.end - segment.start);
    return Math.max(1, getAdjustedFrames(line.durationInFrames));
  };
  const firstMetanLineIndex = lines.findIndex((line) => line.character === "metan");
  const firstMetanStartFrame = firstMetanLineIndex >= 0 ? getLineStartFrame(firstMetanLineIndex) : 0;
  const firstZundamonLineIndex = lines.findIndex((line) => line.character === "zundamon");
  const firstZundamonStartFrame = firstZundamonLineIndex >= 0 ? getLineStartFrame(firstZundamonLineIndex) : 0;
  const firstAnkomonLineIndex = lines.findIndex((line) => line.character === "ankomon");
  const firstAnkomonStartFrame = firstAnkomonLineIndex >= 0 ? getLineStartFrame(firstAnkomonLineIndex) : 0;

  // ID5の集中線: セリフ開始〜pauseAfter終了まで（セリフ中ずっと表示）
  const id5Index = lines.findIndex((line) => line.id === 5);
  const id5Line = id5Index >= 0 ? lines[id5Index] : null;
  const id5StartFrame = id5Index >= 0 ? getLineStartFrame(id5Index) : 0;
  const id5Segment = id5Line ? lineSegmentMap.get(id5Line.id) : undefined;
  const id5TotalFrames = id5Segment ? id5Segment.end - id5Segment.start : 0;

  // ID4のバール投擲: セリフ発話中に投げる
  const id4Index = lines.findIndex((line) => line.id === 4);
  const id4Line = id4Index >= 0 ? lines[id4Index] : null;
  const id4StartFrame = id4Index >= 0 ? getLineStartFrame(id4Index) : 0;
  const id4Segment = id4Line ? lineSegmentMap.get(id4Line.id) : undefined;
  // セリフ終了（speakingEnd）まで＋ID5のend（退場完了）まで表示
  const id4SpeakEnd = id4Segment ? id4Segment.speakingEnd : 0;
  const baruDisplayEnd = id5Segment ? id5Segment.end : id4SpeakEnd;

  // BGM音量
  const bgmVolume = bgmConfig
    ? activeEyeCatch
      ? 0 // アイキャッチ中は完全ミュート
      : isSpeaking
        ? (bgmConfig.volume || 0.15) * 0.85
        : (bgmConfig.volume || 0.15) * 1.0
    : 0;

  // カメラ演出の計算
  const cameraTransform = (() => {
    const cam = currentLine?.camera;
    if (!cam) return { scale: 1, translateX: 0, translateY: 0 };
    const localF = frame - currentLineStartFrame;
    const duration = cam.duration ?? 30;
    const intensity = cam.intensity ?? 1.0;
    const progress = Math.min(localF / Math.max(duration, 1), 1);
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    switch (cam.type) {
      case "zoom_in":
        return { scale: interpolate(easeOut(progress), [0, 1], [1, 1.08 * intensity]), translateX: 0, translateY: 0 };
      case "zoom_out":
        return { scale: interpolate(easeOut(progress), [0, 1], [1.08 * intensity, 1]), translateX: 0, translateY: 0 };
      case "pan_left":
        return { scale: 1.05, translateX: interpolate(easeOut(progress), [0, 1], [0, -40 * intensity]), translateY: 0 };
      case "pan_right":
        return { scale: 1.05, translateX: interpolate(easeOut(progress), [0, 1], [0, 40 * intensity]), translateY: 0 };
      case "shake": {
        const shakeX = localF < duration ? Math.sin(localF * 1.8) * 10 * intensity : 0;
        const shakeY = localF < duration ? Math.cos(localF * 2.1) * 6 * intensity : 0;
        return { scale: 1, translateX: shakeX, translateY: shakeY };
      }
      default:
        return { scale: 1, translateX: 0, translateY: 0 };
    }
  })();
  const hasCameraEffect = !!currentLine?.camera;

  const currentTopic = sceneInfo?.title || "最新の都市伝説";
  const currentTalkTheme = lastTalkTheme;
  const backgroundType = sceneInfo?.background || "blackboard";
  const isBlackboardMode = backgroundType === "blackboard" || !["room", "shopping_street", "office", "convenience_store", "discussion", "news_vtr"].includes(backgroundType);
  const isDiscussionMode = backgroundType === "discussion";
  const isNewsVtrMode = backgroundType === "news_vtr";
  const showVarietyToneHeader =
    !activeEyeCatch && isBlackboardMode && currentScene !== 1;
  const backgroundLoopVideo = staticFile("backgrounds/background_video_2_remotion.mp4");
  const concentrationLineVideo = staticFile("effects/concentration-line01-w_alpha.webm");

  useEffect(() => {
    const bgPrefetch = prefetch(backgroundLoopVideo);
    const concentrationPrefetch = prefetch(concentrationLineVideo);
    return () => {
      bgPrefetch.free();
      concentrationPrefetch.free();
    };
  }, [backgroundLoopVideo, concentrationLineVideo]);

  const selectedLine = useMemo(
    () => lines.find((line) => line.id === selectedLineId) ?? null,
    [lines, selectedLineId]
  );
  const selectedTiming = selectedLine ? lineSegmentMap.get(selectedLine.id) : undefined;

  const updateLine = (lineId: number, updater: (line: LiveScriptLine) => LiveScriptLine) => {
    setLiveLines((prev) =>
      prev.map((line) => (line.id === lineId ? updater(cloneLiveLine(line)) : line))
    );
  };

  const updateSelectedTiming = (patch: Partial<TimingOverride>) => {
    if (!selectedLine || !selectedTiming) return;
    const nextStart = patch.start ?? selectedTiming.start;
    const nextEnd = patch.end ?? selectedTiming.end;
    const normalizedStart = Math.max(0, Math.round(nextStart));
    const normalizedEnd = Math.max(normalizedStart + 1, Math.round(nextEnd));
    setTimingOverrides((prev) => ({
      ...prev,
      [selectedLine.id]: {
        start: normalizedStart,
        end: normalizedEnd,
      },
    }));
  };

  const screenFxTransform = (() => {
    if (screenEffect !== "shake") return "";
    const local = frame - currentLineStartFrame;
    const sx = Math.sin(local * 1.7) * 8;
    const sy = Math.cos(local * 2.1) * 5;
    return `translate(${sx}px, ${sy}px)`;
  })();
  const screenFxFilter =
    screenEffect === "bloom" ? "brightness(1.08) saturate(1.12) drop-shadow(0 0 10px rgba(56,189,248,0.45))" : undefined;
  const screenFlashOpacity =
    screenEffect === "flash"
      ? Math.max(0, Math.sin((frame - currentLineStartFrame) * 0.22)) * 0.25
      : 0;

  return (
    <AbsoluteFill style={{ fontFamily: "'Noto Sans JP', 'Hiragino Sans', sans-serif" }}>
      <style>{proTelopFontFaces}</style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: screenFxTransform || undefined,
          filter: screenFxFilter,
        }}
      >
      {/* 🔹 背景レイヤー (アイキャッチ中は次のシーンの背景が描画される) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          transform: hasCameraEffect
            ? `scale(${cameraTransform.scale}) translateX(${cameraTransform.translateX}px) translateY(${cameraTransform.translateY}px)`
            : undefined,
          transformOrigin: "center center",
          willChange: hasCameraEffect ? "transform" : undefined,
        }}
      >
        {/* 部屋背景 */}
        {backgroundType === "room" && (
          <AbsoluteFill>
            <img
              src={staticFile("backgrounds/room_background.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
        )}

        {/* 商店街背景 */}
        {backgroundType === "shopping_street" && (
          <AbsoluteFill>
            <img
              src={staticFile("backgrounds/商店街.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
        )}

        {/* オフィス背景 */}
        {backgroundType === "office" && (
          <AbsoluteFill>
            <img
              src={staticFile("backgrounds/オフィス.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
        )}

        {/* コンビニ背景 */}
        {backgroundType === "convenience_store" && (
          <AbsoluteFill>
            <img
              src={staticFile("backgrounds/コンビニ.png")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
        )}

        {/* 討論背景 */}
        {isDiscussionMode && (
          <AbsoluteFill>
            <img
              src={staticFile("backgrounds/討論.png")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
        )}

        {/* ニュースVTR背景 */}
        {isNewsVtrMode && (
          <AbsoluteFill
            style={{
              background: "radial-gradient(circle at 20% 0%, #1a1e2e 0%, #0d1018 50%, #060810 100%)",
            }}
          />
        )}

        {/* 黒板モード背景（デフォルト） */}
        {isBlackboardMode && (
          <Loop durationInFrames={300}>
            <OffthreadVideo
              src={backgroundLoopVideo}
              style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover" }}
              muted
              onError={(e) => {
                console.warn("background_video_2.mp4 playback error", e);
              }}
            />
          </Loop>
        )}

        {/* 黒板 (解説モード用) */}
        {isBlackboardMode && (
          <>
            <div style={{
              position: "absolute", top: 40, left: 60, right: 60, bottom: 160,
              background: COLORS.blackboard, borderRadius: 8,
              boxShadow: "0 20px 60px rgba(0,0,0,0.5)", border: `4px solid ${COLORS.blackboardBorder}`,
            }} />
            <div style={{
              position: "absolute", left: 60, right: 60, bottom: 160, height: 24,
              background: COLORS.blackboardBorder, borderRadius: "0 0 8px 8px",
            }} />
          </>
        )}
      </div>

      {/* 🔹 BGMレイヤー (セグメントに分割してリセット再生) */}
      {bgmConfig
        ? timeline.bgmSegments.map((seg, idx) => (
            <Sequence key={`bgm-seg-${idx}`} from={seg.start} durationInFrames={seg.duration}>
              <Audio
                src={staticFile(`bgm/${bgmConfig.src}`)}
                volume={bgmVolume}
                loop={bgmConfig.loop ?? true}
              />
            </Sequence>
          ))
        : null}

      {/* 🔹 音声・SEレンダリング */}
      {lines.map((line, index) => {
        const startFrame = getLineStartFrame(index);
        const lineDuration = getLineDuration(line); // pauseAfterを含まない音声の長さ
        return (
          <Sequence key={`audio-${line.id}`} from={startFrame} durationInFrames={lineDuration}>
            <Audio src={staticFile(`voices/${line.voiceFile}`)} playbackRate={VIDEO_CONFIG.playbackRate} />
            {line.se && <Audio src={staticFile(`se/${line.se.src}`)} volume={line.se.volume ?? 1} />}
          </Sequence>
        );
      })}

      {/* 🔹 UIコンポーネント */}
      {showVarietyToneHeader && (
        <VarietyTone32Header
          key={`header-${currentScene}-${currentTalkTheme ?? ""}`}
          topic={currentTopic}
          sceneNumber={currentScene}
          headline="夜勤事件 映画レビュー"
          posterImage={staticFile("content/夜勤事件ポスター.jpg")}
          talkTheme={currentTalkTheme}
        />
      )}
      {showVarietyToneHeader && (
        <TopicSidebar
          key={`sidebar-${currentScene}-${currentTalkTheme ?? ""}`}
          topic={currentTopic}
        />
      )}

      <SceneVisuals
        scene={currentScene}
        lineId={currentLine?.id ?? null}
        frame={frame - activeVisualStartFrame}
        fps={fps}
        visual={activeVisual}
        emotion={currentLine?.emotion as any}
        expandedMode={isDiscussionMode || isNewsVtrMode}
      />

      {/* VTRニューステロップ（news_vtrモード専用） */}
      {isNewsVtrMode && (() => {
        const telopRaw = currentLine?.telop as any;
        const telopText = telopRaw
          ? typeof telopRaw === "string" ? telopRaw : (telopRaw.text ?? null)
          : null;
        const telopStyleId = telopRaw && typeof telopRaw !== "string" ? telopRaw.styleId ?? null : null;
        const telopPosition = telopRaw && typeof telopRaw !== "string" ? telopRaw.position ?? null : null;
        return (
          <KaguyaVtrTelop
            telopText={telopText}
            telopStyleId={telopStyleId}
            telopPosition={telopPosition}
            lineLocalFrame={frame - currentLineStartFrame}
            lineTotalFrames={currentLine ? getLineDuration(currentLine) : 60}
          />
        );
      })()}

      {/* キャラクター表示 */}
      {/* 寸劇シーン（office, shopping_street）ではずんだもん・めたんは退場 */}
      {/* 寸劇キャラは各シーンに応じて表示 */}
      {(() => {
        const isOfficeScene = backgroundType === "office";
        const isShoppingScene = backgroundType === "shopping_street";
        const isRoomScene = backgroundType === "room";
        const isSkitScene = isOfficeScene || isShoppingScene;
        const mainCharacters = ["zundamon", "metan", "tsumugi", "ankomon"];
        const skitCharacters = ["woman_summer", "businessman_old", "himan_pocchari05_man", "stand_businessman_ojisan"];

        return Array.from(new Set(lines.map(line => line.character))).map(charId => {
          const isMainCharacter = mainCharacters.includes(charId);
          const isSkitCharacter = skitCharacters.includes(charId);
          const isCurrentlySpeaking = isSpeaking && currentLine?.character === charId;

          // オフィスシーン: メインキャラと商店街キャラは非表示
          if (isOfficeScene) {
            if (isMainCharacter || charId === "woman_summer" || charId === "himan_pocchari05_man") {
              return null;
            }
          }

          // 商店街シーン: メインキャラとオフィスキャラは非表示
          if (isShoppingScene) {
            if (isMainCharacter || charId === "businessman_old" || charId === "stand_businessman_ojisan") {
              return null;
            }
          }

          // slide_out_left アニメーションを持つセリフが終了したら退場済み（非表示）
          {
            const lastExitLine = lines
              .filter(l => l.character === charId && (l.animation as any)?.type === "slide_out_left")
              .pop();
            if (lastExitLine) {
              const exitSegment = lineSegmentMap.get(lastExitLine.id);
              if (exitSegment && frame >= exitSegment.end) {
                return null;
              }
            }
          }

          // 通常シーン（blackboard等）: 寸劇キャラは非表示
          if (!isSkitScene) {
            if (isSkitCharacter) {
              return null;
            }
          }
          // VTRモードではキャラは一切表示しない
          if (isNewsVtrMode) {
            return null;
          }
          // めたんは初回発話タイミングまで非表示
          if (charId === "metan" && frame < firstMetanStartFrame) {
            return null;
          }
          // ずんだもんは初回発話タイミングまで非表示
          if (charId === "zundamon" && frame < firstZundamonStartFrame) {
            return null;
          }
          // あんこもんは初回発話タイミングまで非表示
          if (charId === "ankomon" && frame < firstAnkomonStartFrame) {
            return null;
          }
          // つむぎは討論中（discussionMode）の非発話時は非表示
          if (charId === "tsumugi" && isDiscussionMode && !isCurrentlySpeaking) {
            return null;
          }

          // slide_out_left はisSpeakingに関わらず（セリフ開始から終了まで）適用
          const charAnimation = currentLine?.character === charId
            ? (isSpeaking || (currentLine.animation as any)?.type === "slide_out_left"
                ? currentLine.animation
                : undefined)
            : undefined;
          const charAnimationFrame = currentLine?.character === charId
            ? frame - currentLineStartFrame
            : 0;

          const visibleSinceFrame =
            charId === "metan" ? firstMetanStartFrame :
            charId === "zundamon" ? firstZundamonStartFrame :
            charId === "ankomon" ? firstAnkomonStartFrame : 0;

          return (
            <React.Fragment key={charId}>
              <Character
                characterId={charId}
                isSpeaking={isCurrentlySpeaking}
                emotion={currentLine?.character === charId ? currentLine.emotion : "normal"}
                isSkitScene={isSkitScene}
                animation={charAnimation}
                animationFrame={charAnimationFrame}
                visibleSinceFrame={visibleSinceFrame}
              />
            </React.Fragment>
          );
        });
      })()}

      {/* stand_businessman_ojisan: カッツェンバーグ解雇シーン専用 */}
      {(() => {
        const currentLineId = currentLine?.id ?? 0;
        const isOfficeScene = backgroundType === "office";

        // Scene 3 (office), ID 22-24 の間のみ表示
        if (!isOfficeScene || currentLineId < 22 || currentLineId > 24) {
          return null;
        }

        // ID 24 のセリフ開始フレームを取得
        const line24Index = lines.findIndex(l => l.id === 24);
        const line24StartFrame = line24Index >= 0 ? getLineStartFrame(line24Index) : 0;
        const line24Duration = line24Index >= 0 ? getLineDuration(lines[line24Index]) : 60;

        // バウンスアニメーション（常に上下に優しく揺れる）
        const bounceAmount = 8; // ピクセル
        const bounceSpeed = 0.08; // 速度
        const bounceY = Math.sin(frame * bounceSpeed) * bounceAmount;

        // ID 24 でフェードアウト＋左にスライド
        let opacity = 1;
        let slideX = 0;

        if (currentLineId === 24 && line24Duration > 0) {
          const exitProgress = Math.min((frame - line24StartFrame) / line24Duration, 1);
          opacity = 1 - exitProgress;
          slideX = -200 * exitProgress;
        }

        return (
          <div
            style={{
              position: "absolute",
              left: "15%",
              bottom: 0,
              transform: `translateY(${bounceY}px) translateX(${slideX}px)`,
              opacity: opacity,
              zIndex: 5,
            }}
          >
            <Character
              characterId="stand_businessman_ojisan"
              isSpeaking={false}
              emotion="normal"
              isSkitScene={true}
            />
          </div>
        );
      })()}

      {/* 字幕 & テロップ (アイキャッチ中は非表示) */}
      {currentLine && !activeEyeCatch && (
        <Sequence key={`subtitle-${currentLine.id}`} from={currentLineStartFrame} durationInFrames={getLineDuration(currentLine)}>

          {/* 通常の字幕（VTRモードでは非表示） */}
          {!isNewsVtrMode && (
            <Subtitle
              text={currentLine.displayText ?? currentLine.text}
              character={currentLine.character}
              durationInFrames={getLineDuration(currentLine)}
              voiceFile={currentLine.voiceFile}
              emotion={currentLine.emotion}
              subtitleStyle={currentLine.subtitleStyle}
            />
          )}

          {/* テロップ（ある場合は画面中央上寄りに表示。news_vtrモードではKaguyaVtrTelopが担当するのでスキップ） */}
          {currentLine.telop && !isNewsVtrMode && (() => {
            const autoStyleId = getTelopStyleForEmotion(currentLine.emotion, currentLine.character);
            const autoAnimation = getAnimationForEmotion(currentLine.emotion);
            const autoFontSize = getFontSizeForEmotion(currentLine.emotion, 80);
            const resolvedStyleId = currentLine.telop.styleId || autoStyleId;

            // Pro テロップIDの場合は ProTelopRenderer を使用
            if (isProTelopId(resolvedStyleId)) {
              return (
                <ProTelopRenderer
                  styleId={resolvedStyleId}
                  text={currentLine.telop.text}
                  fontSize={currentLine.telop.fontSize || autoFontSize}
                  x={currentLine.telop.x || "50%"}
                  y={currentLine.telop.y || "35%"}
                />
              );
            }

            return (
              <UniversalTelop
                text={currentLine.telop.text}
                styleId={resolvedStyleId as any}
                x={currentLine.telop.x || "50%"}
                y={currentLine.telop.y || "35%"}
                fontSize={currentLine.telop.fontSize || autoFontSize}
                animation={(currentLine.telop.animation || autoAnimation) as any}
                delay={currentLine.telop.delay || 0}
              />
            );
          })()}
        </Sequence>
      )}

      {/* バール投擲アニメーション（ID4発話中に投げる → ID5退場完了まで飛ぶ） */}
      {id4Segment && baruDisplayEnd > 0 && (() => {
        const localF = frame - id4StartFrame;
        const totalFly = baruDisplayEnd - id4StartFrame;
        if (localF < 0 || frame >= baruDisplayEnd) return null;
        // ID4セリフの後半1/3から投げ始める（「この不審者野郎！」の後半で振りかぶる感じ）
        const throwStart = (id4SpeakEnd - id4StartFrame) * 0.55;
        const flyDuration = totalFly - throwStart;
        const isBefore = localF < throwStart;
        const flyProgress = isBefore ? 0 : Math.min((localF - throwStart) / Math.max(flyDuration, 1), 1);
        const ease = (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const p = ease(flyProgress);
        const translateX = -1400 * p;
        const translateY = -200 * Math.sin(Math.PI * p);
        const rotate = -720 * p;
        const opacity = p > 0.65 ? 1 - (p - 0.65) / 0.35 : 1;
        return (
          <img
            key="baru"
            src={staticFile("content/バール.png")}
            style={{
              position: "absolute",
              bottom: 200,
              right: 260,
              width: 160,
              pointerEvents: "none",
              zIndex: 90,
              transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotate}deg)`,
              opacity,
              transformOrigin: "50% 50%",
            }}
          />
        );
      })()}

      {/* ID5 集中線 */}
      {id5Segment && id5Segment.speakingEnd > id5StartFrame && (
        <Sequence from={id5StartFrame} durationInFrames={id5Segment.speakingEnd - id5StartFrame}>
          <Loop durationInFrames={90}>
            <OffthreadVideo
              src={concentrationLineVideo}
              muted
              onError={(e) => {
                console.warn("concentration-line01-w_alpha.webm playback error", e);
              }}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: 120,
                pointerEvents: "none",
              }}
            />
          </Loop>
        </Sequence>
      )}

      {/* 🔹 アイキャッチ演出 (最前面) */}
      {activeEyeCatch && (
        <Sequence from={eyeCatchStartFrame} durationInFrames={EYECATCH_DURATION}>
          <EyeCatch />
        </Sequence>
      )}

      {screenFlashOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(circle at center, rgba(255,255,255,0.55) 0%, rgba(255,245,157,0.35) 35%, rgba(255,255,255,0) 72%)",
            opacity: screenFlashOpacity,
            mixBlendMode: "screen",
            zIndex: 250,
          }}
        />
      )}
      </div>

      {shouldShowLiveDirectorPanel && (
        <>
          <button
            onClick={() => setIsPanelCollapsed((prev) => !prev)}
            style={{
              position: "absolute",
              top: 18,
              left: 18,
              zIndex: 500,
              border: "none",
              borderRadius: 9999,
              padding: "10px 16px",
              fontSize: 13,
              fontWeight: 700,
              color: "#0f172a",
              background:
                "linear-gradient(135deg, rgba(251,191,36,0.96) 0%, rgba(236,72,153,0.94) 52%, rgba(56,189,248,0.92) 100%)",
              boxShadow: "0 8px 24px rgba(2,6,23,0.42)",
              cursor: "pointer",
            }}
          >
            {isPanelCollapsed ? "Live Director を開く" : "Live Director を閉じる"}
          </button>

          {!isPanelCollapsed && (
            <div
              style={{
                position: "absolute",
                top: 68,
                right: 20,
                width: 380,
                maxHeight: "82%",
                overflowY: "auto",
                zIndex: 500,
                borderRadius: 20,
                border: "1px solid rgba(125,211,252,0.35)",
                background:
                  "linear-gradient(165deg, rgba(15,23,42,0.92) 0%, rgba(30,41,59,0.9) 38%, rgba(9,9,11,0.92) 100%)",
                boxShadow: "0 26px 60px rgba(2,6,23,0.55)",
                padding: 16,
                color: "#f8fafc",
              }}
            >
              <div style={{ fontSize: 11, color: "#7dd3fc", letterSpacing: "0.1em" }}>
                LIVE-DIRECTOR v1.1
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>リアルタイム編集パネル</div>
              <div style={{ marginTop: 4, fontSize: 13, color: "#cbd5e1", lineHeight: 1.5 }}>
                入力した瞬間にプレビューへ同期されます。機械が苦手でも「選ぶ・打つ」だけで編集できます。
              </div>
              <MainLivePanel
                fps={fps}
                lines={lines}
                selectedLineId={selectedLineId}
                onSelectLineId={(lineId) => setSelectedLineId(lineId)}
                selectedTiming={selectedTiming}
                updateLine={updateLine}
                updateSelectedTiming={updateSelectedTiming}
                screenEffect={screenEffect}
                onScreenEffectChange={(effect) => setScreenEffect(effect)}
              />
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
