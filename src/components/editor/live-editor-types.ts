import { CharacterId } from "../../config";

export type LayerType = "image" | "character" | "text" | "audio";
export type EditorTool = "select" | "crop" | "move" | "rotate" | "scale";
export type TextBackgroundStyle = "none" | "solid" | "strip" | "rounded";

export interface LayerTransform {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface LayerCrop {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LayerTextSettings {
  content: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  backgroundStyle: TextBackgroundStyle;
  presetId: string;
}

export interface LayerBase {
  id: string;
  name: string;
  type: LayerType;
  start: number;
  end: number;
  width: number;
  height: number;
  transform: LayerTransform;
  crop: LayerCrop;
}

export interface ImageLayer extends LayerBase {
  type: "image";
  src: string;
}

export interface CharacterLayer extends LayerBase {
  type: "character";
  characterId: CharacterId;
  src: string;
}

export interface TextLayer extends LayerBase {
  type: "text";
  text: LayerTextSettings;
}

export interface AudioLayer extends LayerBase {
  type: "audio";
  src: string;
}

export type Layer = ImageLayer | CharacterLayer | TextLayer | AudioLayer;

export interface ProjectState {
  layers: Layer[];
  selectedLayerId: string | null;
  ui: {
    tool: EditorTool;
  };
}

export interface TextPreset {
  id: string;
  name: string;
  style: Omit<LayerTextSettings, "content" | "presetId">;
}

