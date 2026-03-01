import { Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig, Sequence } from "remotion";
import React from "react";
import { ScriptLine, BGMConfig } from "../data/script";

// 感情に基づく読み上げ速度マッピング
export const getSpeedForEmotion = (emotion: string, isHook: boolean = false): number => {
  // フック（冒頭）は1.4倍速
  if (isHook) return 1.4;

  switch (emotion) {
    case "excited":
    case "angry":
      return 1.3; // 興奮・怒りは早口
    case "happy":
      return 1.2;
    case "normal":
    case "explain":
      return 1.1; // 解説は少し早め
    case "thinking":
      return 1.0;
    case "sad":
    case "worried":
    case "worried2":
      return 0.9; // 落胆・悲しみはゆっくり
    case "shocked":
      return 0.85; // ショックはタメ
    default:
      return 1.0;
  }
};

// 感情に基づくVOICEVOXスタイルID
// ずんだもん: 3=ノーマル, 1=あまあま, 7=ささやき, 5=ツンツン
// めたん: 2=ノーマル, 0=あまあま, 6=ささやき, 4=ツンツン
export const getVoicevoxStyleId = (
  character: string,
  emotion: string
): number => {
  const styleMap: Record<string, Record<string, number>> = {
    zundamon: {
      normal: 3,
      happy: 1, // あまあま
      excited: 3,
      sad: 7, // ささやき
      angry: 5, // ツンツン
      whisper: 7, // ささやき
      default: 3,
    },
    metan: {
      normal: 2,
      happy: 0, // あまあま
      excited: 2,
      sad: 6, // ささやき
      angry: 4, // ツンツン
      whisper: 6, // ささやき
      default: 2,
    },
  };

  const charStyles = styleMap[character] || styleMap.zundamon;
  return charStyles[emotion] || charStyles.default;
};

// BGMトーン（静・動・転）
export type BGMTone = "calm" | "active" | "tension";

export const getBGMToneForEmotion = (emotion: string): BGMTone => {
  switch (emotion) {
    case "excited":
    case "happy":
    case "angry":
      return "active";
    case "shocked":
    case "worried":
    case "sad":
      return "tension";
    default:
      return "calm";
  }
};

// BGMダッキング（声が流れている間は音量を下げる）
interface DuckingBGMProps {
  src: string;
  baseVolume: number;
  isSpeaking: boolean;
  speakingVolume?: number; // 声が流れている間の音量（デフォルト0.02）
  pauseVolume?: number; // 間隔中の音量（デフォルト0.05）
}

export const DuckingBGM: React.FC<DuckingBGMProps> = ({
  src,
  baseVolume,
  isSpeaking,
  speakingVolume = 0.02,
  pauseVolume = 0.05,
}) => {
  const frame = useCurrentFrame();

  // スムーズな音量変化
  const targetVolume = isSpeaking ? speakingVolume : pauseVolume;

  // 実際の音量計算（baseVolumeを基準に）
  const actualVolume = baseVolume * (targetVolume / 0.05);

  return (
    <Audio
      src={staticFile(`bgm/${src}`)}
      volume={actualVolume}
      loop
    />
  );
};

// 再生速度を考慮した音声Sequence
interface VoiceSequenceProps {
  line: ScriptLine;
  startFrame: number;
  isHook?: boolean;
  playbackRate: number;
}

export const VoiceSequence: React.FC<VoiceSequenceProps> = ({
  line,
  startFrame,
  isHook = false,
  playbackRate,
}) => {
  const { fps } = useVideoConfig();

  // 感情に基づく速度調整
  const emotionSpeed = getSpeedForEmotion(line.emotion || "normal", isHook);
  const finalSpeed = playbackRate * emotionSpeed;

  // 速度調整後のフレーム数
  const adjustedDuration = Math.ceil(line.durationInFrames / finalSpeed);

  return (
    <Sequence from={startFrame} durationInFrames={adjustedDuration} premountFor={fps}>
      <Audio
        src={staticFile(`voices/${line.voiceFile}`)}
        playbackRate={finalSpeed}
      />
      {/* 効果音 */}
      {line.se && (
        <Audio
          src={staticFile(`se/${line.se.src}`)}
          volume={line.se.volume ?? 1}
        />
      )}
    </Sequence>
  );
};

// 全体の音響コントローラー
interface AudioControllerProps {
  scriptData: ScriptLine[];
  bgmConfig: BGMConfig | null;
  currentFrame: number;
  isSpeaking: boolean;
  basePlaybackRate?: number;
}

export const useAudioController = ({
  scriptData,
  bgmConfig,
  currentFrame,
  isSpeaking,
  basePlaybackRate = 1.0,
}: AudioControllerProps) => {
  // 現在のセリフを特定
  let accumulatedFrames = 0;
  let currentLine: ScriptLine | null = null;
  let isHook = false;

  for (let i = 0; i < scriptData.length; i++) {
    const line = scriptData[i];
    const lineEnd = accumulatedFrames + line.durationInFrames + line.pauseAfter;

    if (currentFrame >= accumulatedFrames && currentFrame < lineEnd) {
      currentLine = line;
      isHook = i < 3; // 最初の3セリフをフックとみなす
      break;
    }
    accumulatedFrames = lineEnd;
  }

  // BGMトーン
  const bgmTone = currentLine ? getBGMToneForEmotion(currentLine.emotion || "normal") : "calm";

  // BGM音量（ダッキング）
  const bgmVolume = isSpeaking
    ? (bgmConfig?.volume || 0.15) * 0.2 // 声がある時は20%
    : (bgmConfig?.volume || 0.15) * 0.5; // 間隔時は50%

  // 読み上げ速度
  const speechSpeed = currentLine
    ? getSpeedForEmotion(currentLine.emotion || "normal", isHook)
    : 1.0;

  return {
    currentLine,
    bgmTone,
    bgmVolume,
    speechSpeed,
    isHook,
  };
};
