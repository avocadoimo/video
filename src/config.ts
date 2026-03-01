// 動画設定
export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
  playbackRate: 1.2, // 再生速度（音声生成時に考慮）
};

// カラーパレット（黒板風デザイン）
export const COLORS = {
  background: "#ffffff",      // 外側の白背景
  blackboard: "#2d5a3d",      // 黒板の緑
  blackboardBorder: "#8B4513", // 黒板の茶色フチ
  text: "#ffffff",            // 白文字
  textMuted: "#e0e0e0",
  primary: "#3b82f6",
  success: "#22c55e",
  warning: "#f59e0b",
  error: "#ef4444",
  pink: "#ec4899",
  zundamon: "#228B22",        // フォレストグリーン（暗め）
  metan: "#FF1493",           // ディープピンク
};

// キャラクター定義
export type CharacterId = "zundamon" | "metan" | "tsumugi" | "ankomon" | "woman_summer" | "businessman_old" | "stand_businessman_ojisan" | "himan_pocchari05_man";

export interface CharacterConfig {
  id: CharacterId;
  name: string;
  voicevoxSpeakerId: number;
  position: "left" | "right";
  color: string;
  // 画像設定（口パクアニメーション用）
  images: {
    mouthOpen: string; // 口開き画像パス
    mouthClose: string; // 口閉じ画像パス
  };
  flipX?: boolean; // 画像を左右反転するか
  positionOffset?: number; // position方向からの追加オフセット（px）。内側キャラの重なり回避用
}

// デフォルトキャラクター設定
// めたん: 左下、ずんだもん: 右下
export const DEFAULT_CHARACTERS: CharacterConfig[] = [
  {
    id: "metan",
    name: "四国めたん",
    voicevoxSpeakerId: 2,
    position: "right",
    color: COLORS.metan,
    images: {
      mouthOpen: "images/metan/mouth_open.png",
      mouthClose: "images/metan/mouth_close.png",
    },
    flipX: false, // 右側配置なので反転なし
    positionOffset: 380, // あんこもんの左隣
  },
  {
    id: "zundamon",
    name: "ずんだもん",
    voicevoxSpeakerId: 3,
    position: "left",
    color: COLORS.zundamon,
    images: {
      mouthOpen: "images/zundamon/mouth_open.png",
      mouthClose: "images/zundamon/mouth_close.png",
    },
    flipX: true, // 左端・右向きに反転
  },
  {
    id: "tsumugi",
    name: "春日部つむぎ",
    voicevoxSpeakerId: 8,
    position: "left",
    color: "#DAA520",
    images: {
      mouthOpen: "images/tsumugi/mouth_open.png",
      mouthClose: "images/tsumugi/mouth_close.png",
    },
    flipX: false,
    positionOffset: 380, // ずんだもんの右隣
  },
  {
    id: "ankomon",
    name: "あんこもん",
    voicevoxSpeakerId: 113,
    position: "right",
    color: "#8B0000",
    images: {
      mouthOpen: "images/ankomon/mouth_open.png",
      mouthClose: "images/ankomon/mouth_close.png",
    },
    flipX: false,
  },
  {
    id: "woman_summer",
    name: "夏服の女性",
    voicevoxSpeakerId: 2, // めたんの声
    position: "left",
    color: "#DA70D6", // オーキッド（寸劇専用色）
    images: {
      mouthOpen: "images/woman_summer/mouth_open.png", // 静止画なので同じ画像
      mouthClose: "images/woman_summer/mouth_close.png",
    },
    flipX: false,
  },
  {
    id: "businessman_old",
    name: "ビジネスマン",
    voicevoxSpeakerId: 13,
    position: "left",
    color: "#FF8C00", // ダークオレンジ（寸劇専用色）
    images: {
      mouthOpen: "images/businessman_old/mouth_open.png", // 静止画なので同じ画像
      mouthClose: "images/businessman_old/mouth_close.png",
    },
    flipX: false,
  },
  {
    id: "stand_businessman_ojisan",
    name: "ビジネスマンおじさん",
    voicevoxSpeakerId: 20, // もち子さん（優しい女性声）
    position: "left",
    color: "#9370DB", // ミディアムパープル（寸劇専用色）
    images: {
      mouthOpen: "images/stand_businessman_ojisan/stand_businessman_ojisan.png", // 静止画
      mouthClose: "images/stand_businessman_ojisan/stand_businessman_ojisan.png", // 静止画
    },
    flipX: false,
  },
  {
    id: "himan_pocchari05_man",
    name: "ぽっちゃり男性",
    voicevoxSpeakerId: 81, // 青山龍星（熱血・元気な男性声）
    position: "right",
    color: "#1E90FF", // ドジャーブルー（寸劇専用色）
    images: {
      mouthOpen: "images/himan_pocchari05_man/himan_pocchari05_man.png", // 静止画
      mouthClose: "images/himan_pocchari05_man/himan_pocchari05_man.png", // 静止画
    },
    flipX: false,
  },
];

// キャラクターIDからspeakerIdを取得するマップ
export const characterSpeakerMap: Record<CharacterId, number> = {
  zundamon: 3,
  metan: 2,
  tsumugi: 8,
  ankomon: 113,
  woman_summer: 2,      // めたんの声を使用
  businessman_old: 13,  // 玄野武宏
  stand_businessman_ojisan: 20,  // もち子さん（優しい女性声）
  himan_pocchari05_man: 81,  // 青山龍星（熱血・元気な男性声）
};

// シーン背景タイプ
export type BackgroundType = "gradient" | "solid" | "image";

export interface SceneConfig {
  id: number;
  title: string;
  background: BackgroundType;
  backgroundColor?: string;
  backgroundImage?: string;
}

// VOICEVOX設定
export const VOICEVOX_CONFIG = {
  host: "http://127.0.0.1:50021",
  defaultSpeedScale: 1.0,
  defaultPitchScale: 0.0,
  defaultIntonationScale: 1.0,
  defaultVolumeScale: 1.0,
};
