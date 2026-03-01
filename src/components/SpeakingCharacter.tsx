/**
 * 話しているキャラクターの口パクを管理するラッパーコンポーネント
 * Sequence内で使用することで、音声と完全に同期したrelativeFrameを取得
 */

import React from "react";
import { useCurrentFrame } from "remotion";
import { Character } from "./Character";
import { CharacterId } from "../config";

interface SpeakingCharacterProps {
  characterId: CharacterId;
  emotion?: string;
  voiceFile: string;
  durationInFrames: number; // 音声の実際の長さ（pauseAfterを含まない）
}

export const SpeakingCharacter: React.FC<SpeakingCharacterProps> = ({
  characterId,
  emotion,
  voiceFile,
  durationInFrames,
}) => {
  // Sequence内のフレーム = 音声の再生フレームと完全一致
  const relativeFrame = useCurrentFrame();

  // 音声の長さを超えたら口を閉じる
  const isSpeaking = relativeFrame < durationInFrames;

  return (
    <Character
      characterId={characterId}
      isSpeaking={isSpeaking}
      emotion={emotion}
      voiceFile={voiceFile}
      relativeFrame={relativeFrame}
    />
  );
};
