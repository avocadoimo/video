
import React, { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterId } from "../../config";
import {
  LiveEditorProvider,
  TEXT_PRESETS,
  editorFactories,
  textBackgroundLabels,
  useLiveEditorDispatch,
  useLiveEditorState,
} from "./live-editor-store";
import { EditorTool, Layer, LayerCrop, LayerTransform, TextLayer } from "./live-editor-types";

type StagePoint = {
  x: number;
  y: number;
};

type LayerSnapshot = {
  id: string;
  width: number;
  height: number;
  transform: LayerTransform;
  crop: LayerCrop;
};

type InteractionState =
  | {
      kind: "move";
      layerId: string;
      startStage: StagePoint;
      originTransform: LayerTransform;
    }
  | {
      kind: "scale";
      layerId: string;
      center: StagePoint;
      startDistance: number;
      originScale: number;
    }
  | {
      kind: "rotate";
      layerId: string;
      center: StagePoint;
      startAngleRad: number;
      originRotation: number;
    }
  | {
      kind: "crop-move";
      layer: LayerSnapshot;
      startLocal: StagePoint;
      originCrop: LayerCrop;
    }
  | {
      kind: "crop-resize";
      layer: LayerSnapshot;
      startLocal: StagePoint;
      originCrop: LayerCrop;
    };

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

const toDegrees = (radian: number): number => (radian * 180) / Math.PI;

const getLayerCenter = (layer: Layer): StagePoint => ({
  x: layer.transform.x + (layer.width * layer.transform.scale) / 2,
  y: layer.transform.y + (layer.height * layer.transform.scale) / 2,
});

const distance = (a: StagePoint, b: StagePoint): number => {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
};

const getTextBackground = (style: TextLayer["text"]["backgroundStyle"]): CSSProperties => {
  switch (style) {
    case "solid":
      return {
        background: "rgba(2, 6, 23, 0.66)",
        padding: "0.25em 0.45em",
      };
    case "strip":
      return {
        background:
          "linear-gradient(90deg, rgba(127,29,29,0.82) 0%, rgba(153,27,27,0.72) 45%, rgba(127,29,29,0.82) 100%)",
        padding: "0.18em 0.4em",
      };
    case "rounded":
      return {
        background: "rgba(30, 41, 59, 0.72)",
        borderRadius: 18,
        padding: "0.24em 0.5em",
      };
    case "none":
    default:
      return {};
  }
};

const getLayerClipPath = (crop: LayerCrop): string => {
  const top = clamp(crop.y, 0, 1) * 100;
  const left = clamp(crop.x, 0, 1) * 100;
  const right = clamp(1 - (crop.x + crop.w), 0, 1) * 100;
  const bottom = clamp(1 - (crop.y + crop.h), 0, 1) * 100;
  return `inset(${top}% ${right}% ${bottom}% ${left}%)`;
};

const stageToLocalPoint = (point: StagePoint, layer: LayerSnapshot): StagePoint => {
  const tx = point.x - layer.transform.x;
  const ty = point.y - layer.transform.y;

  const rad = (-layer.transform.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const rx = cos * tx - sin * ty;
  const ry = sin * tx + cos * ty;
  const safeScale = Math.abs(layer.transform.scale) < 0.0001 ? 0.0001 : layer.transform.scale;

  return {
    x: rx / safeScale,
    y: ry / safeScale,
  };
};

const toolButtonStyle = (active: boolean): CSSProperties => ({
  height: 34,
  border: "1px solid",
  borderColor: active ? "#0ea5e9" : "#374151",
  borderRadius: 8,
  background: active ? "rgba(14,165,233,0.18)" : "rgba(15,23,42,0.2)",
  color: "#f8fafc",
  fontSize: 13,
  cursor: "pointer",
});

const inputStyle: CSSProperties = {
  width: "100%",
  border: "1px solid #475569",
  borderRadius: 8,
  padding: "6px 8px",
  background: "rgba(15,23,42,0.34)",
  color: "#f8fafc",
  fontSize: 13,
};

const numberInputStyle: CSSProperties = {
  ...inputStyle,
  padding: "6px 6px",
};

const addButtonStyle: CSSProperties = {
  width: "100%",
  border: "1px solid #334155",
  borderRadius: 10,
  color: "#e2e8f0",
  background: "rgba(15,23,42,0.28)",
  textAlign: "left",
  padding: "10px 12px",
  cursor: "pointer",
  fontSize: 13,
};

const TOOL_ITEMS: { id: EditorTool; label: string; hint: string }[] = [
  { id: "select", label: "選択", hint: "レイヤーをクリックして選択します。" },
  { id: "move", label: "移動", hint: "ドラッグで位置を動かします。" },
  { id: "scale", label: "拡大", hint: "右下ハンドルでサイズ変更します。" },
  { id: "rotate", label: "回転", hint: "上ハンドルで回転します。" },
  { id: "crop", label: "クロップ", hint: "枠の移動と右下ハンドルで切り抜きます。" },
];

const LiveEditorWorkspace: React.FC = () => {
  const state = useLiveEditorState();
  const dispatch = useLiveEditorDispatch();
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const totalFrames = durationInFrames ?? 900;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const interactionRef = useRef<InteractionState | null>(null);
  const [interaction, setInteraction] = useState<InteractionState | null>(null);

  useEffect(() => {
    interactionRef.current = interaction;
  }, [interaction]);

  const selectedLayer = useMemo(
    () => state.layers.find((layer) => layer.id === state.selectedLayerId) ?? null,
    [state.layers, state.selectedLayerId]
  );
  const activeTool = useMemo(
    () => TOOL_ITEMS.find((item) => item.id === state.ui.tool) ?? TOOL_ITEMS[0],
    [state.ui.tool]
  );

  const visibleLayers = useMemo(
    () =>
      state.layers.filter(
        (layer) => layer.type !== "audio" && frame >= layer.start && frame < layer.end
      ),
    [state.layers, frame]
  );

  const clientToStagePoint = useCallback(
    (clientX: number, clientY: number): StagePoint | null => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return null;
      const x = ((clientX - rect.left) / rect.width) * width;
      const y = ((clientY - rect.top) / rect.height) * height;
      return { x, y };
    },
    [height, width]
  );

  const beginMove = useCallback(
    (layer: Layer, event: React.PointerEvent) => {
      const startStage = clientToStagePoint(event.clientX, event.clientY);
      if (!startStage) return;
      setInteraction({
        kind: "move",
        layerId: layer.id,
        startStage,
        originTransform: { ...layer.transform },
      });
    },
    [clientToStagePoint]
  );

  const beginScale = useCallback(
    (layer: Layer, event: React.PointerEvent) => {
      const startStage = clientToStagePoint(event.clientX, event.clientY);
      if (!startStage) return;

      const center = getLayerCenter(layer);
      const startDistance = Math.max(0.001, distance(startStage, center));

      setInteraction({
        kind: "scale",
        layerId: layer.id,
        center,
        startDistance,
        originScale: layer.transform.scale,
      });
    },
    [clientToStagePoint]
  );

  const beginRotate = useCallback(
    (layer: Layer, event: React.PointerEvent) => {
      const startStage = clientToStagePoint(event.clientX, event.clientY);
      if (!startStage) return;

      const center = getLayerCenter(layer);
      const startAngleRad = Math.atan2(startStage.y - center.y, startStage.x - center.x);

      setInteraction({
        kind: "rotate",
        layerId: layer.id,
        center,
        startAngleRad,
        originRotation: layer.transform.rotation,
      });
    },
    [clientToStagePoint]
  );

  const beginCropMove = useCallback(
    (layer: Layer, event: React.PointerEvent) => {
      const startStage = clientToStagePoint(event.clientX, event.clientY);
      if (!startStage) return;
      const snapshot: LayerSnapshot = {
        id: layer.id,
        width: layer.width,
        height: layer.height,
        transform: { ...layer.transform },
        crop: { ...layer.crop },
      };
      setInteraction({
        kind: "crop-move",
        layer: snapshot,
        startLocal: stageToLocalPoint(startStage, snapshot),
        originCrop: { ...layer.crop },
      });
    },
    [clientToStagePoint]
  );

  const beginCropResize = useCallback(
    (layer: Layer, event: React.PointerEvent) => {
      const startStage = clientToStagePoint(event.clientX, event.clientY);
      if (!startStage) return;
      const snapshot: LayerSnapshot = {
        id: layer.id,
        width: layer.width,
        height: layer.height,
        transform: { ...layer.transform },
        crop: { ...layer.crop },
      };
      setInteraction({
        kind: "crop-resize",
        layer: snapshot,
        startLocal: stageToLocalPoint(startStage, snapshot),
        originCrop: { ...layer.crop },
      });
    },
    [clientToStagePoint]
  );

  useEffect(() => {
    if (!interaction) return;

    let rafId = 0;
    let latestEvent: PointerEvent | null = null;

    const applyPointerUpdate = () => {
      rafId = 0;
      const activeInteraction = interactionRef.current;
      if (!activeInteraction || !latestEvent) return;

      const stagePoint = clientToStagePoint(latestEvent.clientX, latestEvent.clientY);
      if (!stagePoint) return;

      if (activeInteraction.kind === "move") {
        const dx = stagePoint.x - activeInteraction.startStage.x;
        const dy = stagePoint.y - activeInteraction.startStage.y;
        dispatch({
          type: "update_layer_transform",
          layerId: activeInteraction.layerId,
          transform: {
            x: activeInteraction.originTransform.x + dx,
            y: activeInteraction.originTransform.y + dy,
          },
        });
        return;
      }

      if (activeInteraction.kind === "scale") {
        const currentDistance = Math.max(0.001, distance(stagePoint, activeInteraction.center));
        const scale = activeInteraction.originScale * (currentDistance / activeInteraction.startDistance);
        dispatch({
          type: "update_layer_transform",
          layerId: activeInteraction.layerId,
          transform: { scale },
        });
        return;
      }

      if (activeInteraction.kind === "rotate") {
        const currentAngle = Math.atan2(
          stagePoint.y - activeInteraction.center.y,
          stagePoint.x - activeInteraction.center.x
        );
        const deltaRad = currentAngle - activeInteraction.startAngleRad;
        dispatch({
          type: "update_layer_transform",
          layerId: activeInteraction.layerId,
          transform: {
            rotation: activeInteraction.originRotation + toDegrees(deltaRad),
          },
        });
        return;
      }

      if (activeInteraction.kind === "crop-move") {
        const local = stageToLocalPoint(stagePoint, activeInteraction.layer);
        const dx = (local.x - activeInteraction.startLocal.x) / activeInteraction.layer.width;
        const dy = (local.y - activeInteraction.startLocal.y) / activeInteraction.layer.height;
        const nextX = clamp(activeInteraction.originCrop.x + dx, 0, 1 - activeInteraction.originCrop.w);
        const nextY = clamp(activeInteraction.originCrop.y + dy, 0, 1 - activeInteraction.originCrop.h);
        dispatch({
          type: "update_layer_crop",
          layerId: activeInteraction.layer.id,
          crop: {
            x: nextX,
            y: nextY,
          },
        });
        return;
      }

      if (activeInteraction.kind === "crop-resize") {
        const local = stageToLocalPoint(stagePoint, activeInteraction.layer);
        const dx = (local.x - activeInteraction.startLocal.x) / activeInteraction.layer.width;
        const dy = (local.y - activeInteraction.startLocal.y) / activeInteraction.layer.height;
        const nextW = clamp(activeInteraction.originCrop.w + dx, 0.05, 1 - activeInteraction.originCrop.x);
        const nextH = clamp(activeInteraction.originCrop.h + dy, 0.05, 1 - activeInteraction.originCrop.y);
        dispatch({
          type: "update_layer_crop",
          layerId: activeInteraction.layer.id,
          crop: {
            w: nextW,
            h: nextH,
          },
        });
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      latestEvent = event;
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(applyPointerUpdate);
    };

    const onPointerUp = () => {
      setInteraction(null);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [interaction, clientToStagePoint, dispatch]);

  const addTextLayer = useCallback(() => {
    dispatch({
      type: "add_layer",
      layer: editorFactories.createTextLayer("新しい字幕", undefined, "news_white"),
    });
  }, [dispatch]);

  const addImageLayer = useCallback(
    (name: string, src: string) => {
      const offset = (state.layers.length % 6) * 20;
      dispatch({
        type: "add_layer",
        layer: editorFactories.createImageLayer({
          name,
          src,
          width: 720,
          height: 420,
          transform: {
            x: 520 + offset,
            y: 140 + offset,
            scale: 1,
            rotation: 0,
          },
        }),
      });
    },
    [dispatch, state.layers.length]
  );

  const addCharacterLayer = useCallback(
    (characterId: CharacterId, name: string, src: string) => {
      const baseX = characterId === "zundamon" ? 1320 : 180;
      dispatch({
        type: "add_layer",
        layer: editorFactories.createCharacterLayer(characterId, src, {
          name,
          transform: {
            x: baseX,
            y: 430,
            scale: 1,
            rotation: 0,
          },
        }),
      });
    },
    [dispatch]
  );

  const handleLayerPointerDown = useCallback(
    (layer: Layer, event: React.PointerEvent) => {
      if (layer.type === "audio") return;
      event.preventDefault();
      event.stopPropagation();
      dispatch({ type: "set_selected_layer", layerId: layer.id });

      if (state.ui.tool === "crop") return;
      if (state.ui.tool === "select" || state.ui.tool === "move") {
        beginMove(layer, event);
      }
    },
    [beginMove, dispatch, state.ui.tool]
  );

  const renderLayerBody = (layer: Layer): React.ReactNode => {
    if (layer.type === "image" || layer.type === "character") {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: getLayerClipPath(layer.crop),
            WebkitClipPath: getLayerClipPath(layer.crop),
          }}
        >
          <img
            src={staticFile(layer.src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              userSelect: "none",
              pointerEvents: "none",
            }}
            onError={(event) => {
              (event.currentTarget as HTMLImageElement).style.opacity = "0.25";
            }}
          />
        </div>
      );
    }

    if (layer.type === "text") {
      const textBackground = getTextBackground(layer.text.backgroundStyle);
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "0.1em",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              color: layer.text.color,
              fontFamily: layer.text.fontFamily,
              fontSize: layer.text.fontSize,
              fontWeight: 900,
              lineHeight: 1.2,
              textShadow:
                `${layer.text.strokeWidth}px 0 0 ${layer.text.strokeColor},` +
                `-${layer.text.strokeWidth}px 0 0 ${layer.text.strokeColor},` +
                `0 ${layer.text.strokeWidth}px 0 ${layer.text.strokeColor},` +
                `0 -${layer.text.strokeWidth}px 0 ${layer.text.strokeColor}`,
              ...textBackground,
            }}
          >
            {layer.text.content}
          </span>
        </div>
      );
    }

    return null;
  };

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 15% 12%, rgba(14,165,233,0.16), transparent 36%), radial-gradient(circle at 88% 78%, rgba(56,189,248,0.12), transparent 42%), #020617",
        color: "#f8fafc",
        fontFamily: "'Noto Sans JP', 'Hiragino Sans', sans-serif",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "280px 1fr 340px",
          gridTemplateRows: "1fr 240px",
          height: "100%",
          gap: 0,
        }}
      >
        <aside
          style={{
            borderRight: "1px solid rgba(148,163,184,0.24)",
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            background: "rgba(2,6,23,0.6)",
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: "#7dd3fc", letterSpacing: "0.08em" }}>LIVE EDITOR</div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>かんたん素材パネル</div>
            <div style={{ fontSize: 12, color: "#cbd5e1", marginTop: 4, lineHeight: 1.5 }}>
              1. 素材を追加 2. プレビューでつかんで動かす 3. 右側で数値調整
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {TOOL_ITEMS.map((tool) => (
              <button
                key={tool.id}
                type="button"
                style={toolButtonStyle(state.ui.tool === tool.id)}
                onClick={() => dispatch({ type: "set_tool", tool: tool.id })}
              >
                {tool.label}
              </button>
            ))}
          </div>
          <div
            style={{
              border: "1px solid rgba(56,189,248,0.35)",
              borderRadius: 10,
              padding: "8px 10px",
              fontSize: 12,
              lineHeight: 1.6,
              color: "#bae6fd",
              background: "rgba(2,132,199,0.12)",
            }}
          >
            操作ヒント: {activeTool.hint}
          </div>

          <button type="button" style={addButtonStyle} onClick={addTextLayer}>
            + テキストレイヤーを追加
          </button>
          <button
            type="button"
            style={addButtonStyle}
            onClick={() => addImageLayer("アイキャッチ画像", "backgrounds/eyecatch.jpg")}
          >
            + 画像: backgrounds/eyecatch.jpg
          </button>
          <button
            type="button"
            style={addButtonStyle}
            onClick={() => addImageLayer("部屋背景", "backgrounds/room_background.jpg")}
          >
            + 画像: backgrounds/room_background.jpg
          </button>
          <button
            type="button"
            style={addButtonStyle}
            onClick={() =>
              addCharacterLayer("zundamon", "ずんだもん", "images/zundamon/normal_close.png")
            }
          >
            + 立ち絵: ずんだもん
          </button>
          <button
            type="button"
            style={addButtonStyle}
            onClick={() => addCharacterLayer("metan", "めたん", "images/metan/normal_close.png")}
          >
            + 立ち絵: めたん
          </button>

          <div style={{ borderTop: "1px solid rgba(148,163,184,0.2)", paddingTop: 10 }}>
            <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 6 }}>レイヤー一覧</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 320, overflow: "auto" }}>
              {state.layers.map((layer) => {
                const selected = layer.id === state.selectedLayerId;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => dispatch({ type: "set_selected_layer", layerId: layer.id })}
                    style={{
                      ...addButtonStyle,
                      padding: "8px 10px",
                      borderColor: selected ? "#22d3ee" : "#334155",
                      background: selected ? "rgba(34,211,238,0.14)" : "rgba(15,23,42,0.2)",
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{layer.name}</div>
                    <div style={{ fontSize: 11, opacity: 0.74 }}>
                      {layer.type} | {layer.start} - {layer.end}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <main
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            borderRight: "1px solid rgba(148,163,184,0.24)",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              ref={stageRef}
              onPointerDown={() => dispatch({ type: "set_selected_layer", layerId: null })}
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                aspectRatio: `${width}/${height}`,
                maxHeight: "100%",
                maxWidth: "100%",
                background:
                  "linear-gradient(140deg, rgba(6,78,59,0.9) 0%, rgba(2,132,199,0.56) 45%, rgba(15,23,42,0.95) 100%)",
                borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 28px 80px rgba(0,0,0,0.55)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 40px), repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 40px)",
                }}
              />

              {visibleLayers.map((layer, index) => {
                const selected = layer.id === state.selectedLayerId;
                const clipPath = getLayerClipPath(layer.crop);
                const showTransformHandles = selected && state.ui.tool !== "crop";
                const showCropOverlay =
                  selected &&
                  state.ui.tool === "crop" &&
                  (layer.type === "image" || layer.type === "character");

                return (
                  <div
                    key={layer.id}
                    onPointerDown={(event) => handleLayerPointerDown(layer, event)}
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width: layer.width,
                      height: layer.height,
                      transform: `translate(${layer.transform.x}px, ${layer.transform.y}px) rotate(${layer.transform.rotation}deg) scale(${layer.transform.scale})`,
                      transformOrigin: "top left",
                      zIndex: 10 + index,
                      cursor:
                        state.ui.tool === "crop"
                          ? "crosshair"
                          : state.ui.tool === "move" || state.ui.tool === "select"
                            ? "grab"
                            : "default",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        clipPath,
                        WebkitClipPath: clipPath,
                      }}
                    >
                      {renderLayerBody(layer)}
                    </div>

                    {selected && (
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          outline: "2px solid rgba(34,211,238,0.95)",
                          outlineOffset: 2,
                          borderRadius: layer.type === "text" ? 8 : 0,
                          pointerEvents: "none",
                        }}
                      />
                    )}

                    {showTransformHandles && (
                      <>
                        <button
                          type="button"
                          onPointerDown={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            beginScale(layer, event);
                          }}
                          style={{
                            position: "absolute",
                            right: -10,
                            bottom: -10,
                            width: 18,
                            height: 18,
                            borderRadius: "50%",
                            border: "2px solid #0f172a",
                            background: "#22d3ee",
                            cursor: "nwse-resize",
                          }}
                        />
                        <button
                          type="button"
                          onPointerDown={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            beginRotate(layer, event);
                          }}
                          style={{
                            position: "absolute",
                            left: "50%",
                            top: -26,
                            width: 16,
                            height: 16,
                            marginLeft: -8,
                            borderRadius: "50%",
                            border: "2px solid #0f172a",
                            background: "#f97316",
                            cursor: "grab",
                          }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            left: "50%",
                            top: -10,
                            width: 1,
                            height: 10,
                            background: "rgba(248,250,252,0.85)",
                          }}
                        />
                      </>
                    )}

                    {showCropOverlay && (
                      <div
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          beginCropMove(layer, event);
                        }}
                        style={{
                          position: "absolute",
                          left: `${layer.crop.x * 100}%`,
                          top: `${layer.crop.y * 100}%`,
                          width: `${layer.crop.w * 100}%`,
                          height: `${layer.crop.h * 100}%`,
                          border: "2px dashed #fbbf24",
                          background: "rgba(251,191,36,0.1)",
                          boxSizing: "border-box",
                          cursor: "move",
                        }}
                      >
                        <button
                          type="button"
                          onPointerDown={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            beginCropResize(layer, event);
                          }}
                          style={{
                            position: "absolute",
                            right: -9,
                            bottom: -9,
                            width: 16,
                            height: 16,
                            borderRadius: 4,
                            border: "2px solid #111827",
                            background: "#fbbf24",
                            cursor: "nwse-resize",
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        <aside
          style={{
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            background: "rgba(2,6,23,0.62)",
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: "#a7f3d0", letterSpacing: "0.08em" }}>EDIT</div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>プロパティ</div>
          </div>

          {!selectedLayer && (
            <div
              style={{
                marginTop: 12,
                padding: 12,
                border: "1px solid rgba(148,163,184,0.25)",
                borderRadius: 12,
                background: "rgba(15,23,42,0.26)",
                lineHeight: 1.6,
                fontSize: 13,
                color: "#cbd5e1",
              }}
            >
              レイヤーをクリックすると、位置・回転・字幕スタイル・トリミングを編集できます。
            </div>
          )}

          {selectedLayer && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, overflow: "auto" }}>
              <label style={{ fontSize: 12, opacity: 0.84 }}>レイヤー名</label>
              <input
                style={inputStyle}
                value={selectedLayer.name}
                onChange={(event) =>
                  dispatch({
                    type: "rename_layer",
                    layerId: selectedLayer.id,
                    name: event.target.value,
                  })
                }
              />

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>start</div>
                  <input
                    style={numberInputStyle}
                    type="number"
                    value={selectedLayer.start}
                    onChange={(event) =>
                      dispatch({
                        type: "set_layer_timing",
                        layerId: selectedLayer.id,
                        start: Number(event.target.value),
                        end: selectedLayer.end,
                      })
                    }
                  />
                </div>
                <div>
                  <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>end</div>
                  <input
                    style={numberInputStyle}
                    type="number"
                    value={selectedLayer.end}
                    onChange={(event) =>
                      dispatch({
                        type: "set_layer_timing",
                        layerId: selectedLayer.id,
                        start: selectedLayer.start,
                        end: Number(event.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>x</div>
                  <input
                    style={numberInputStyle}
                    type="number"
                    value={Math.round(selectedLayer.transform.x)}
                    onChange={(event) =>
                      dispatch({
                        type: "update_layer_transform",
                        layerId: selectedLayer.id,
                        transform: { x: Number(event.target.value) },
                      })
                    }
                  />
                </div>
                <div>
                  <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>y</div>
                  <input
                    style={numberInputStyle}
                    type="number"
                    value={Math.round(selectedLayer.transform.y)}
                    onChange={(event) =>
                      dispatch({
                        type: "update_layer_transform",
                        layerId: selectedLayer.id,
                        transform: { y: Number(event.target.value) },
                      })
                    }
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>scale</div>
                  <input
                    style={numberInputStyle}
                    type="number"
                    step={0.01}
                    value={selectedLayer.transform.scale.toFixed(2)}
                    onChange={(event) =>
                      dispatch({
                        type: "update_layer_transform",
                        layerId: selectedLayer.id,
                        transform: { scale: Number(event.target.value) },
                      })
                    }
                  />
                </div>
                <div>
                  <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>rotation</div>
                  <input
                    style={numberInputStyle}
                    type="number"
                    step={0.1}
                    value={selectedLayer.transform.rotation.toFixed(1)}
                    onChange={(event) =>
                      dispatch({
                        type: "update_layer_transform",
                        layerId: selectedLayer.id,
                        transform: { rotation: Number(event.target.value) },
                      })
                    }
                  />
                </div>
              </div>

              {(selectedLayer.type === "image" ||
                selectedLayer.type === "character" ||
                selectedLayer.type === "audio") && (
                <>
                  <div style={{ fontSize: 12, opacity: 0.84 }}>ソースパス</div>
                  <input
                    style={inputStyle}
                    value={selectedLayer.src}
                    onChange={(event) =>
                      dispatch({
                        type: "update_layer_src",
                        layerId: selectedLayer.id,
                        src: event.target.value,
                      })
                    }
                  />
                </>
              )}

              {(selectedLayer.type === "image" || selectedLayer.type === "character") && (
                <>
                  <div style={{ fontSize: 12, opacity: 0.84, marginTop: 8 }}>
                    crop (x,y,w,h)
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <input
                      style={numberInputStyle}
                      type="number"
                      step={0.01}
                      value={selectedLayer.crop.x.toFixed(2)}
                      onChange={(event) =>
                        dispatch({
                          type: "update_layer_crop",
                          layerId: selectedLayer.id,
                          crop: { x: Number(event.target.value) },
                        })
                      }
                    />
                    <input
                      style={numberInputStyle}
                      type="number"
                      step={0.01}
                      value={selectedLayer.crop.y.toFixed(2)}
                      onChange={(event) =>
                        dispatch({
                          type: "update_layer_crop",
                          layerId: selectedLayer.id,
                          crop: { y: Number(event.target.value) },
                        })
                      }
                    />
                    <input
                      style={numberInputStyle}
                      type="number"
                      step={0.01}
                      value={selectedLayer.crop.w.toFixed(2)}
                      onChange={(event) =>
                        dispatch({
                          type: "update_layer_crop",
                          layerId: selectedLayer.id,
                          crop: { w: Number(event.target.value) },
                        })
                      }
                    />
                    <input
                      style={numberInputStyle}
                      type="number"
                      step={0.01}
                      value={selectedLayer.crop.h.toFixed(2)}
                      onChange={(event) =>
                        dispatch({
                          type: "update_layer_crop",
                          layerId: selectedLayer.id,
                          crop: { h: Number(event.target.value) },
                        })
                      }
                    />
                  </div>
                </>
              )}

              {selectedLayer.type === "text" && (
                <>
                  <div style={{ fontSize: 12, opacity: 0.84, marginTop: 6 }}>字幕プリセット</div>
                  <select
                    style={inputStyle}
                    value={selectedLayer.text.presetId}
                    onChange={(event) =>
                      dispatch({
                        type: "apply_text_preset",
                        layerId: selectedLayer.id,
                        presetId: event.target.value,
                      })
                    }
                  >
                    {TEXT_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.name}
                      </option>
                    ))}
                  </select>

                  <div style={{ fontSize: 12, opacity: 0.84 }}>テキスト内容</div>
                  <textarea
                    style={{ ...inputStyle, minHeight: 92, resize: "vertical" }}
                    value={selectedLayer.text.content}
                    onChange={(event) =>
                      dispatch({
                        type: "update_text_settings",
                        layerId: selectedLayer.id,
                        text: { content: event.target.value },
                      })
                    }
                  />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>font</div>
                      <input
                        style={inputStyle}
                        value={selectedLayer.text.fontFamily}
                        onChange={(event) =>
                          dispatch({
                            type: "update_text_settings",
                            layerId: selectedLayer.id,
                            text: { fontFamily: event.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>size</div>
                      <input
                        style={numberInputStyle}
                        type="number"
                        value={selectedLayer.text.fontSize}
                        onChange={(event) =>
                          dispatch({
                            type: "update_text_settings",
                            layerId: selectedLayer.id,
                            text: { fontSize: Number(event.target.value) },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>文字色</div>
                      <input
                        style={inputStyle}
                        type="color"
                        value={selectedLayer.text.color}
                        onChange={(event) =>
                          dispatch({
                            type: "update_text_settings",
                            layerId: selectedLayer.id,
                            text: { color: event.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>縁取り色</div>
                      <input
                        style={inputStyle}
                        type="color"
                        value={selectedLayer.text.strokeColor}
                        onChange={(event) =>
                          dispatch({
                            type: "update_text_settings",
                            layerId: selectedLayer.id,
                            text: { strokeColor: event.target.value },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>縁取り幅</div>
                      <input
                        style={numberInputStyle}
                        type="number"
                        value={selectedLayer.text.strokeWidth}
                        onChange={(event) =>
                          dispatch({
                            type: "update_text_settings",
                            layerId: selectedLayer.id,
                            text: { strokeWidth: Number(event.target.value) },
                          })
                        }
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: 12, marginBottom: 4, opacity: 0.84 }}>背景帯</div>
                      <select
                        style={inputStyle}
                        value={selectedLayer.text.backgroundStyle}
                        onChange={(event) =>
                          dispatch({
                            type: "update_text_settings",
                            layerId: selectedLayer.id,
                            text: {
                              backgroundStyle:
                                event.target.value as TextLayer["text"]["backgroundStyle"],
                            },
                          })
                        }
                      >
                        {Object.entries(textBackgroundLabels).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </aside>

        <div
          style={{
            gridColumn: "1 / 4",
            borderTop: "1px solid rgba(148,163,184,0.24)",
            background: "rgba(2,6,23,0.72)",
            padding: "12px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 800 }}>タイムライン</div>
            <div style={{ fontSize: 12, opacity: 0.8 }}>
              Frame {frame} / {totalFrames}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, overflow: "auto" }}>
            {state.layers.map((layer) => {
              const selected = layer.id === state.selectedLayerId;
              const leftPct = (layer.start / totalFrames) * 100;
              const widthPct = ((layer.end - layer.start) / totalFrames) * 100;
              const currentPct = (frame / totalFrames) * 100;

              return (
                <div
                  key={`timeline-${layer.id}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "240px 90px 90px 1fr",
                    gap: 8,
                    alignItems: "center",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "set_selected_layer", layerId: layer.id })}
                    style={{
                      ...addButtonStyle,
                      padding: "8px 10px",
                      borderColor: selected ? "#22d3ee" : "#334155",
                      background: selected ? "rgba(34,211,238,0.14)" : "rgba(15,23,42,0.18)",
                    }}
                  >
                    {layer.name}
                  </button>

                  <input
                    style={numberInputStyle}
                    type="number"
                    value={layer.start}
                    onChange={(event) =>
                      dispatch({
                        type: "set_layer_timing",
                        layerId: layer.id,
                        start: Number(event.target.value),
                        end: layer.end,
                      })
                    }
                  />

                  <input
                    style={numberInputStyle}
                    type="number"
                    value={layer.end}
                    onChange={(event) =>
                      dispatch({
                        type: "set_layer_timing",
                        layerId: layer.id,
                        start: layer.start,
                        end: Number(event.target.value),
                      })
                    }
                  />

                  <div
                    style={{
                      position: "relative",
                      height: 20,
                      borderRadius: 10,
                      background: "rgba(15,23,42,0.58)",
                      border: "1px solid rgba(148,163,184,0.2)",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: `${currentPct}%`,
                        width: 2,
                        background: "#f87171",
                        transform: "translateX(-1px)",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => dispatch({ type: "set_selected_layer", layerId: layer.id })}
                      style={{
                        position: "absolute",
                        top: 2,
                        bottom: 2,
                        left: `${leftPct}%`,
                        width: `${Math.max(widthPct, 0.8)}%`,
                        border: "none",
                        borderRadius: 8,
                        background: selected ? "rgba(56,189,248,0.85)" : "rgba(148,163,184,0.72)",
                        cursor: "pointer",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const LiveEditorStudio: React.FC = () => {
  return (
    <LiveEditorProvider>
      <LiveEditorWorkspace />
    </LiveEditorProvider>
  );
};
