import { LiveScriptLine, LineSegment, TimingOverride } from "./main-live-types";

export const EYECATCH_DURATION = 75; // 2.5秒 (30fps)
export const EYECATCH_AFTER_LINE_IDS = new Set<number>([5, 56]);
export const EYECATCH_PRE_GAP_MULTIPLIER = 2;

export const getAdjustedFrames = (frames: number): number => frames;

export const cloneLiveLine = (line: LiveScriptLine): LiveScriptLine => ({
  ...line,
  visual: line.visual ? JSON.parse(JSON.stringify(line.visual)) : line.visual,
  se: line.se ? { ...line.se } : line.se,
  camera: line.camera ? { ...line.camera } : line.camera,
  animation: line.animation ? { ...line.animation } : line.animation,
  telop: line.telop ? { ...line.telop } : line.telop,
});

export const isEyecatchAfterLine = (lines: readonly { id: number }[], index: number): boolean => {
  if (index < 0 || index >= lines.length - 1) return false;
  const line = lines[index];
  return EYECATCH_AFTER_LINE_IDS.has(line.id);
};

export const getEyecatchPreExtraGap = (
  lines: readonly { id: number }[],
  index: number,
  pauseFrames: number
): number => {
  if (!isEyecatchAfterLine(lines, index)) return 0;
  return Math.max(0, Math.round(pauseFrames * (EYECATCH_PRE_GAP_MULTIPLIER - 1)));
};

export const buildLineSegments = (
  lines: LiveScriptLine[],
  overrides: Record<number, TimingOverride>
): LineSegment[] => {
  const segments: LineSegment[] = [];
  let cursor = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const adjustedDuration = Math.max(1, getAdjustedFrames(line.durationInFrames));
    const adjustedPause = Math.max(0, getAdjustedFrames(line.pauseAfter));
    const preEyecatchExtraGap = getEyecatchPreExtraGap(lines, i, adjustedPause);

    const defaultStart = cursor;
    const defaultEnd = defaultStart + adjustedDuration + adjustedPause + preEyecatchExtraGap;
    const override = overrides[line.id];

    const start = override ? Math.max(0, Math.round(override.start)) : defaultStart;
    const end = override
      ? Math.max(start + 1, Math.round(override.end))
      : Math.max(start + 1, defaultEnd);
    const speakingEnd = Math.min(start + adjustedDuration, end);

    segments.push({
      id: line.id,
      start,
      end,
      speakingEnd,
    });

    const nextLine = lines[i + 1];
    const nextOverride = nextLine ? overrides[nextLine.id] : undefined;
    if (nextOverride) {
      cursor = Math.max(end, Math.round(nextOverride.start));
    } else {
      cursor = end;
      if (isEyecatchAfterLine(lines, i)) {
        cursor += EYECATCH_DURATION;
      }
    }
  }

  return segments;
};
