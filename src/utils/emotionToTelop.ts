/**
 * 感情に応じたテロップスタイルを自動選択
 *
 * 基本: キャラクターカラー縁取りの白文字
 * 特殊な感情の場合のみ派手なテロップスタイルを使用
 */

import { CharacterId } from "../config";

export type EmotionType =
  | "normal"
  | "happy"
  | "surprised"
  | "shocked"  // 衝撃
  | "angry"    // 怒り
  | "sad"
  | "thinking"
  | "excited"  // 興奮
  | "worried"  // 心配
  | "confused" // 困惑
  | string;

/**
 * 感情に基づいてテロップスタイルIDを取得
 *
 * @param emotion 感情
 * @param character キャラクターID
 * @returns テロップスタイルID
 */
export function getTelopStyleForEmotion(
  emotion: EmotionType | undefined,
  character: CharacterId
): string {
  // 特殊な感情 → 専用の派手なテロップ
  switch (emotion) {
    case "shocked":
      return "emotion_shocked";     // 衝撃の赤系＋震え

    case "angry":
      return "emotion_angry";        // 怒りの赤＋荒々しい

    case "excited":
      return "gorgeous_gold";        // No.1 金グロースタイル

    case "surprised":
      return "emotion_surprised";    // 驚きの演出

    case "sad":
      return "emotion_sad";          // しんみり青系

    case "worried":
      return "emotion_worried";      // 心配げな演出

    case "confused":
      return "emotion_confused";     // 困惑の演出

    // 通常の感情 → キャラクター色ベースのシンプルなテロップ
    case "happy":
    case "normal":
    case "thinking":
    default:
      // キャラクターごとの基本スタイル（白文字＋キャラ色縁取り）
      switch (character) {
        case "zundamon":
          return "character_zundamon";      // ずんだもん: 緑縁取り
        case "metan":
          return "character_metan";         // めたん: ピンク縁取り
        case "woman_summer":
          return "character_woman_summer";  // 夏服の女性: オーキッド縁取り
        case "businessman_old":
          return "character_businessman_old"; // ビジネスマン: オレンジ縁取り
        case "stand_businessman_ojisan":
          return "character_stand_businessman_ojisan"; // おじさん: パープル縁取り
        case "himan_pocchari05_man":
          return "character_himan_pocchari05_man"; // ぽっちゃり: ブルー縁取り
        default:
          return "character_metan";
      }
  }
}

/**
 * 感情に基づいてアニメーションタイプを取得
 *
 * @param emotion 感情
 * @returns アニメーションタイプ
 */
export function getAnimationForEmotion(
  emotion: EmotionType | undefined
): "pop" | "slide" | "shake" | "float" | "fade" {
  switch (emotion) {
    case "shocked":
    case "angry":
      return "shake";      // 衝撃・怒り → 震える

    case "excited":
      return "pop";        // 興奮 → 弾ける

    case "sad":
    case "worried":
      return "fade";       // 悲しい・心配 → フェード

    case "confused":
      return "float";      // 困惑 → ふわふわ

    case "surprised":
      return "pop";        // 驚き → 弾ける

    case "happy":
    case "normal":
    case "thinking":
    default:
      return "slide";      // 通常 → スライド
  }
}

/**
 * 感情に基づいてフォントサイズを取得
 *
 * @param emotion 感情
 * @param defaultSize デフォルトサイズ
 * @returns フォントサイズ
 */
export function getFontSizeForEmotion(
  emotion: EmotionType | undefined,
  defaultSize: number = 80
): number {
  switch (emotion) {
    case "shocked":
    case "excited":
      return defaultSize * 1.3;  // 130%（衝撃・興奮は大きく）

    case "angry":
      return defaultSize * 1.2;  // 120%（怒りも大きめ）

    case "sad":
    case "worried":
      return defaultSize * 0.9;  // 90%（悲しい・心配は小さめ）

    default:
      return defaultSize;        // 標準サイズ
  }
}
