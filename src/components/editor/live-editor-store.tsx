import React, { Dispatch, createContext, useContext, useMemo, useReducer } from "react";
import { CharacterId } from "../../config";
import {
  AudioLayer,
  CharacterLayer,
  ImageLayer,
  Layer,
  LayerCrop,
  LayerTextSettings,
  LayerTransform,
  ProjectState,
  TextLayer,
  TextPreset,
  TextBackgroundStyle,
  EditorTool,
} from "./live-editor-types";

const DEFAULT_CROP: LayerCrop = { x: 0, y: 0, w: 1, h: 1 };
const DEFAULT_TRANSFORM: LayerTransform = { x: 0, y: 0, scale: 1, rotation: 0 };
const MIN_CROP_SIZE = 0.05;

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

const clampCrop = (crop: LayerCrop): LayerCrop => {
  const x = clamp(crop.x, 0, 1);
  const y = clamp(crop.y, 0, 1);
  const w = clamp(crop.w, MIN_CROP_SIZE, 1);
  const h = clamp(crop.h, MIN_CROP_SIZE, 1);
  return {
    x: clamp(x, 0, 1 - w),
    y: clamp(y, 0, 1 - h),
    w,
    h,
  };
};

const makeLayerId = (prefix: string): string =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const makeTextSettings = (
  content: string,
  preset: TextPreset
): LayerTextSettings => ({
  content,
  presetId: preset.id,
  ...preset.style,
});

export const TEXT_PRESETS: TextPreset[] = [
  {
    id: "headline_yellow",
    name: "見出し（黄）",
    style: {
      fontFamily: "'M PLUS Rounded 1c', sans-serif",
      fontSize: 78,
      color: "#fff9c4",
      strokeColor: "#101010",
      strokeWidth: 8,
      backgroundStyle: "none",
    },
  },
  {
    id: "alert_red",
    name: "警告（赤）",
    style: {
      fontFamily: "'Dela Gothic One', sans-serif",
      fontSize: 82,
      color: "#ffe3e3",
      strokeColor: "#4a0404",
      strokeWidth: 10,
      backgroundStyle: "strip",
    },
  },
  {
    id: "news_white",
    name: "ニュース（白）",
    style: {
      fontFamily: "'Noto Sans JP', sans-serif",
      fontSize: 64,
      color: "#ffffff",
      strokeColor: "#0f172a",
      strokeWidth: 6,
      backgroundStyle: "solid",
    },
  },
  {
    id: "soft_note",
    name: "メモ（丸帯）",
    style: {
      fontFamily: "'Kaisei Opti', serif",
      fontSize: 58,
      color: "#fefce8",
      strokeColor: "#1f2937",
      strokeWidth: 4,
      backgroundStyle: "rounded",
    },
  },
];

const getPresetById = (presetId: string): TextPreset =>
  TEXT_PRESETS.find((preset) => preset.id === presetId) ?? TEXT_PRESETS[0];

const createImageLayer = (
  params: Partial<ImageLayer> & Pick<ImageLayer, "name" | "src">
): ImageLayer => ({
  id: params.id ?? makeLayerId("image"),
  type: "image",
  name: params.name,
  src: params.src,
  start: params.start ?? 0,
  end: params.end ?? 900,
  width: params.width ?? 880,
  height: params.height ?? 500,
  transform: params.transform ?? { ...DEFAULT_TRANSFORM, x: 520, y: 120 },
  crop: params.crop ?? DEFAULT_CROP,
});

const createCharacterLayer = (
  characterId: CharacterId,
  src: string,
  params: Partial<CharacterLayer> & Pick<CharacterLayer, "name">
): CharacterLayer => ({
  id: params.id ?? makeLayerId("chara"),
  type: "character",
  name: params.name,
  characterId,
  src,
  start: params.start ?? 0,
  end: params.end ?? 900,
  width: params.width ?? 420,
  height: params.height ?? 620,
  transform: params.transform ?? DEFAULT_TRANSFORM,
  crop: params.crop ?? DEFAULT_CROP,
});

const createTextLayer = (
  content: string,
  params?: Partial<TextLayer>,
  presetId = "news_white"
): TextLayer => {
  const preset = getPresetById(presetId);
  return {
    id: params?.id ?? makeLayerId("text"),
    type: "text",
    name: params?.name ?? "字幕テキスト",
    start: params?.start ?? 0,
    end: params?.end ?? 900,
    width: params?.width ?? 1200,
    height: params?.height ?? 220,
    transform: params?.transform ?? { ...DEFAULT_TRANSFORM, x: 360, y: 760 },
    crop: params?.crop ?? DEFAULT_CROP,
    text: params?.text ?? makeTextSettings(content, preset),
  };
};

const createAudioLayer = (params: Partial<AudioLayer> & Pick<AudioLayer, "name" | "src">): AudioLayer => ({
  id: params.id ?? makeLayerId("audio"),
  type: "audio",
  name: params.name,
  src: params.src,
  start: params.start ?? 0,
  end: params.end ?? 900,
  width: params.width ?? 320,
  height: params.height ?? 60,
  transform: params.transform ?? DEFAULT_TRANSFORM,
  crop: params.crop ?? DEFAULT_CROP,
});

export const createInitialProjectState = (): ProjectState => {
  const image = createImageLayer({
    name: "メイン画像",
    src: "backgrounds/eyecatch.jpg",
  });

  const zundamon = createCharacterLayer("zundamon", "images/zundamon/normal_close.png", {
    name: "ずんだもん",
    transform: { x: 1330, y: 430, scale: 1, rotation: 0 },
  });

  const metan = createCharacterLayer("metan", "images/metan/normal_close.png", {
    name: "めたん",
    transform: { x: 170, y: 430, scale: 1, rotation: 0 },
  });

  const caption = createTextLayer("ここをクリックして字幕を編集", {
    name: "タイトル字幕",
    transform: { x: 330, y: 760, scale: 1, rotation: 0 },
  });

  const audio = createAudioLayer({
    name: "BGM（タイムライン表示のみ）",
    src: "bgm/かえるのピアノ.mp3",
    start: 0,
    end: 900,
  });

  return {
    layers: [image, zundamon, metan, caption, audio],
    selectedLayerId: caption.id,
    ui: {
      tool: "select",
    },
  };
};

export type LiveEditorAction =
  | { type: "set_tool"; tool: EditorTool }
  | { type: "set_selected_layer"; layerId: string | null }
  | { type: "add_layer"; layer: Layer }
  | { type: "rename_layer"; layerId: string; name: string }
  | { type: "set_layer_timing"; layerId: string; start: number; end: number }
  | { type: "update_layer_transform"; layerId: string; transform: Partial<LayerTransform> }
  | { type: "update_layer_crop"; layerId: string; crop: Partial<LayerCrop> }
  | { type: "update_layer_src"; layerId: string; src: string }
  | { type: "update_text_settings"; layerId: string; text: Partial<LayerTextSettings> }
  | { type: "apply_text_preset"; layerId: string; presetId: string };

const mapLayers = (
  layers: Layer[],
  layerId: string,
  updater: (layer: Layer) => Layer
): Layer[] => layers.map((layer) => (layer.id === layerId ? updater(layer) : layer));

const liveEditorReducer = (state: ProjectState, action: LiveEditorAction): ProjectState => {
  switch (action.type) {
    case "set_tool":
      return {
        ...state,
        ui: {
          ...state.ui,
          tool: action.tool,
        },
      };

    case "set_selected_layer":
      return {
        ...state,
        selectedLayerId: action.layerId,
      };

    case "add_layer":
      return {
        ...state,
        layers: [...state.layers, action.layer],
        selectedLayerId: action.layer.id,
      };

    case "rename_layer":
      return {
        ...state,
        layers: mapLayers(state.layers, action.layerId, (layer) => ({
          ...layer,
          name: action.name,
        })),
      };

    case "set_layer_timing":
      return {
        ...state,
        layers: mapLayers(state.layers, action.layerId, (layer) => {
          const start = Math.max(0, Math.round(action.start));
          const end = Math.max(start + 1, Math.round(action.end));
          return {
            ...layer,
            start,
            end,
          };
        }),
      };

    case "update_layer_transform":
      return {
        ...state,
        layers: mapLayers(state.layers, action.layerId, (layer) => ({
          ...layer,
          transform: {
            ...layer.transform,
            ...action.transform,
            scale:
              action.transform.scale !== undefined
                ? clamp(action.transform.scale, 0.1, 6)
                : layer.transform.scale,
          },
        })),
      };

    case "update_layer_crop":
      return {
        ...state,
        layers: mapLayers(state.layers, action.layerId, (layer) => ({
          ...layer,
          crop: clampCrop({
            ...layer.crop,
            ...action.crop,
          }),
        })),
      };

    case "update_layer_src":
      return {
        ...state,
        layers: mapLayers(state.layers, action.layerId, (layer) => {
          if (layer.type === "image" || layer.type === "character" || layer.type === "audio") {
            return {
              ...layer,
              src: action.src,
            };
          }
          return layer;
        }),
      };

    case "update_text_settings":
      return {
        ...state,
        layers: mapLayers(state.layers, action.layerId, (layer) => {
          if (layer.type !== "text") return layer;
          return {
            ...layer,
            text: {
              ...layer.text,
              ...action.text,
            },
          };
        }),
      };

    case "apply_text_preset":
      return {
        ...state,
        layers: mapLayers(state.layers, action.layerId, (layer) => {
          if (layer.type !== "text") return layer;
          const preset = getPresetById(action.presetId);
          return {
            ...layer,
            text: {
              ...layer.text,
              ...preset.style,
              presetId: preset.id,
            },
          };
        }),
      };

    default:
      return state;
  }
};

const LiveEditorStateContext = createContext<ProjectState | null>(null);
const LiveEditorDispatchContext = createContext<Dispatch<LiveEditorAction> | null>(null);

export const LiveEditorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(liveEditorReducer, undefined, createInitialProjectState);

  const memoizedState = useMemo(() => state, [state]);
  return (
    <LiveEditorStateContext.Provider value={memoizedState}>
      <LiveEditorDispatchContext.Provider value={dispatch}>
        {children}
      </LiveEditorDispatchContext.Provider>
    </LiveEditorStateContext.Provider>
  );
};

export const useLiveEditorState = (): ProjectState => {
  const context = useContext(LiveEditorStateContext);
  if (!context) {
    throw new Error("useLiveEditorState must be used within LiveEditorProvider");
  }
  return context;
};

export const useLiveEditorDispatch = (): Dispatch<LiveEditorAction> => {
  const context = useContext(LiveEditorDispatchContext);
  if (!context) {
    throw new Error("useLiveEditorDispatch must be used within LiveEditorProvider");
  }
  return context;
};

export const editorFactories = {
  createImageLayer,
  createCharacterLayer,
  createTextLayer,
  createAudioLayer,
};

export const textBackgroundLabels: Record<TextBackgroundStyle, string> = {
  none: "なし",
  solid: "ベタ背景",
  strip: "帯",
  rounded: "角丸帯",
};

