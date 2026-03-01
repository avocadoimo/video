import { ScriptLine } from "../../data/script";

export type LiveScriptLine = ScriptLine & {
  camera?: any;
  animation?: any;
  telop?: {
    text: string;
    styleId?: string;
    x?: string;
    y?: string;
    fontSize?: number;
    animation?: string;
    delay?: number;
  };
};

export type TimingOverride = {
  start: number;
  end: number;
};

export type ScreenEffect = "none" | "flash" | "bloom" | "shake";

export type LineSegment = {
  id: number;
  start: number;
  end: number;
  speakingEnd: number;
};
