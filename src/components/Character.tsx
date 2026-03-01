import { staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { DEFAULT_CHARACTERS, CharacterId } from "../config";
import { SETTINGS, AVAILABLE_IMAGES } from "../settings.generated";

export interface CharacterAnimation {
  type:
    | "zoom_in"
    | "zoom_out"
    | "shake"
    | "slide_in_left"
    | "slide_in_right"
    | "jump"
    | "tilt"
    | "spin"
    | "float"
    | "slam_in"
    | "peek_left"
    | "peek_right"
    | "slide_out_left";
  duration?: number;
  intensity?: number;
  delay?: number;
}

interface CharacterProps {
  characterId: CharacterId;
  isSpeaking: boolean;
  emotion?: string;
  isSkitScene?: boolean;
  animation?: CharacterAnimation;
  animationFrame?: number;
  visibleSinceFrame?: number; // このフレームから表示開始（スライドイン起点）
}

const getImageFileName = (
  characterId: string,
  emotion: string,
  mouthOpen: boolean,
  isSpeaking: boolean
): string => {
  const availableFiles = AVAILABLE_IMAGES[characterId] || [];
  if (availableFiles.length === 0) return "";
  if (availableFiles.length === 1) return availableFiles[0];

  if (emotion === "normal" || !emotion) {
    const state = mouthOpen ? "open" : "close";
    const mouthFile = `mouth_${state}.png`;
    if (availableFiles.includes(mouthFile)) return mouthFile;
    return availableFiles[0];
  }

  if (isSpeaking) {
    const state = mouthOpen ? "open" : "close";
    const emotionFile = `${emotion}_${state}.png`;
    if (availableFiles.includes(emotionFile)) return emotionFile;
    const mouthFile = `mouth_${state}.png`;
    if (availableFiles.includes(mouthFile)) return mouthFile;
    return availableFiles[0];
  }

  const emotionCloseFile = `${emotion}_close.png`;
  if (availableFiles.includes(emotionCloseFile)) return emotionCloseFile;
  const emotionOpenFile = `${emotion}_open.png`;
  if (availableFiles.includes(emotionOpenFile)) return emotionOpenFile;
  if (availableFiles.includes("mouth_close.png")) return "mouth_close.png";
  return availableFiles[0];
};

function calcAnimation(
  anim: CharacterAnimation,
  localFrame: number,
): { translateX: number; translateY: number; scaleX: number; scaleY: number; rotate: number; opacity: number } {
  const duration = anim.duration ?? 30;
  const intensity = anim.intensity ?? 1.0;
  const delay = anim.delay ?? 0;
  const f = Math.max(0, localFrame - delay);
  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  const progress = Math.min(f / Math.max(duration, 1), 1);

  let translateX = 0, translateY = 0, scaleX = 1, scaleY = 1, rotate = 0, opacity = 1;

  switch (anim.type) {
    case "zoom_in": {
      const s = interpolate(easeOut(progress), [0, 1], [0.6 * intensity, 1]);
      scaleX = s; scaleY = s;
      opacity = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      break;
    }
    case "zoom_out": {
      const s = interpolate(easeOut(progress), [0, 1], [1.4 * intensity, 1]);
      scaleX = s; scaleY = s;
      break;
    }
    case "shake": {
      translateX = f < duration ? Math.sin(f * 1.8) * 18 * intensity : 0;
      translateY = f < duration ? Math.cos(f * 2.1) * 8 * intensity : 0;
      break;
    }
    case "slide_in_left": {
      translateX = interpolate(easeOut(progress), [0, 1], [-600 * intensity, 0]);
      opacity = interpolate(progress, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
      break;
    }
    case "slide_in_right": {
      translateX = interpolate(easeOut(progress), [0, 1], [600 * intensity, 0]);
      opacity = interpolate(progress, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
      break;
    }
    case "jump": {
      const cycle = f % duration;
      const t = cycle / duration;
      translateY = -Math.sin(t * Math.PI) * 80 * intensity;
      scaleX = 1 + Math.sin(t * Math.PI) * 0.05;
      scaleY = 1 - Math.sin(t * Math.PI) * 0.08;
      break;
    }
    case "tilt": {
      rotate = interpolate(easeInOut(progress), [0, 0.5, 1], [0, 15 * intensity, 0]);
      break;
    }
    case "spin": {
      rotate = interpolate(easeInOut(progress), [0, 1], [0, 360 * intensity]);
      break;
    }
    case "float": {
      translateY = Math.sin(f * 0.12) * 12 * intensity;
      break;
    }
    case "slam_in": {
      if (progress < 0.5) {
        translateY = interpolate(progress, [0, 0.5], [-500 * intensity, 0], { easing: (t) => t * t });
      } else {
        translateY = interpolate(progress, [0.5, 0.7, 0.85, 1.0], [0, -20 * intensity, 0, 0]);
      }
      scaleX = progress < 0.5 ? 1 : interpolate(progress, [0.5, 0.55, 1.0], [1, 1.1, 1]);
      scaleY = progress < 0.5 ? 1 : interpolate(progress, [0.5, 0.55, 1.0], [1, 0.85, 1]);
      opacity = interpolate(progress, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
      break;
    }
    case "peek_left": {
      translateX = interpolate(easeOut(progress), [0, 1], [-300 * intensity, -100 * intensity]);
      break;
    }
    case "peek_right": {
      translateX = interpolate(easeOut(progress), [0, 1], [300 * intensity, 100 * intensity]);
      break;
    }
    case "slide_out_left": {
      // 揺れながら左に退場: 前半で揺れ、後半でスライドアウト＋フェード
      const shakeEnd = 0.5;
      if (progress < shakeEnd) {
        const shakeProgress = progress / shakeEnd;
        translateX = Math.sin(f * 2.0) * 20 * intensity * (1 - shakeProgress * 0.3);
        translateY = Math.cos(f * 2.5) * 8 * intensity;
      } else {
        const slideProgress = (progress - shakeEnd) / (1 - shakeEnd);
        translateX = interpolate(slideProgress, [0, 1], [0, -800 * intensity]);
        translateY = 0;
        opacity = interpolate(slideProgress, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      }
      break;
    }
  }

  return { translateX, translateY, scaleX, scaleY, rotate, opacity };
}

export const Character: React.FC<CharacterProps> = ({
  characterId,
  isSpeaking,
  emotion = "normal",
  isSkitScene = false,
  animation,
  animationFrame,
  visibleSinceFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const characterConfig = DEFAULT_CHARACTERS.find((c) => c.id === characterId);
  if (!characterConfig) return null;

  const isLeft = characterConfig.position === "left";

  // 口パクアニメーション
  // 8フレームごとに切り替え（約3.75回/秒）でより自然な動きに
  // animationFrame（セリフ内相対フレーム）を使いキャラごとに独立したリズムにする
  const mouthCycleFrame = animationFrame ?? frame;
  const mouthOpen = isSpeaking ? Math.floor(mouthCycleFrame / 8) % 2 === 0 : false;

  // 話している時の上下揺れ
  const bounceY = isSpeaking
    ? interpolate(Math.sin(frame * 0.3), [-1, 1], [-3, 3])
    : 0;

  // 定位置（visibleSinceFrame からの相対フレームでスライドイン）
  // 寸劇シーンでは中央寄りオフセット、通常シーンではpositionOffsetを加算
  const skitOffset = isSkitScene ? 250 : (characterConfig.positionOffset ?? 0);
  const relativeFrame = frame - visibleSinceFrame;
  const slideIn = interpolate(relativeFrame, [0, fps * 0.5], [isLeft ? -200 : 200, skitOffset], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // カスタムアニメーション（セリフ開始からの相対フレームで計算）
  const localFrame = animationFrame ?? 0;
  const anim = animation ? calcAnimation(animation, localFrame) : null;

  // アニメーション由来の追加 transform（定位置に重ねて加算）
  const animTranslateX = anim ? anim.translateX : 0;
  const animTranslateY = anim ? anim.translateY : 0;
  const animScaleX = anim ? anim.scaleX : 1;
  const animScaleY = anim ? anim.scaleY : 1;
  const animRotate = anim ? anim.rotate : 0;
  const animOpacity = anim ? anim.opacity : 1;

  const finalTranslateX = animTranslateX;
  const finalTranslateY = animTranslateY + bounceY;
  // flipX は image 側で適用
  const finalScaleX = animScaleX;
  const finalScaleY = animScaleY;

  const basePath = SETTINGS.character.imagesBasePath;
  const imageFileName = getImageFileName(characterId, emotion, mouthOpen, isSpeaking);
  const currentImage = `${basePath}/${characterId}/${imageFileName}`;
  const hasImage = SETTINGS.character.useImages;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        // 元のコードと同じ: left/right の値でスライドイン
        [characterConfig.position]: slideIn,
        transform: `translateX(${finalTranslateX}px) translateY(${finalTranslateY}px) scaleX(${finalScaleX}) scaleY(${finalScaleY}) rotate(${animRotate}deg)`,
        transformOrigin: isLeft ? "bottom left" : "bottom right",
        opacity: animOpacity,
        zIndex: isSpeaking ? 100 : 50,
      }}
    >
      {hasImage ? (
        <img
          src={staticFile(currentImage)}
          style={{
            height: SETTINGS.character.height,
            objectFit: "contain",
            // flipX は image 側で適用
            transform: characterConfig.flipX ? "scaleX(-1)" : "none",
          }}
          onError={(event) => {
            (event.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
      ) : (
        <div
          style={{
            width: 200,
            height: 300,
            background: `${characterConfig.color}20`,
            border: `4px solid ${characterConfig.color}`,
            borderRadius: 16,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ fontSize: 48 }}>
            {characterId === "zundamon" ? "🟢" : "🩷"}
          </div>
          <div style={{ fontSize: 20, fontWeight: "bold", color: characterConfig.color, marginTop: 8 }}>
            {characterConfig.name}
          </div>
        </div>
      )}
    </div>
  );
};
