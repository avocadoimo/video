import { Composition } from "remotion";
import { Main } from "./Main";
import { scriptData } from "./data/script";
import { VIDEO_CONFIG } from "./config";
import { VFXShowcase } from "./components/vfx/VFXShowcase";
import { VarietyShowcase } from "./components/variety/VarietyShowcase";
import { TelopCatalog } from "./components/variety/TelopCatalog";
import { TelopStyles } from "./components/variety/TelopStyles"; // Import TelopStyles
import { CharacterCatalog } from "./components/character/CharacterCatalog";
import { WorldTour } from "./components/world-tour/WorldTour";
import { WorldTourThreeJS } from "./components/world-tour/WorldTourThreeJS";
import { WorldTourPro } from "./components/world-tour/WorldTourPro";
import { YukkuriTelopCatalog } from "./components/variety/YukkuriTelopCatalog";
import { ProTelopCatalog, PRO_TELOP_CATALOG_ITEM_COUNT } from "./components/variety/ProTelopCatalog";
import { LiveEditorStudio } from "./components/editor/LiveEditorStudio";
import { MainPropEditor, MainPropEditorSchema } from "./components/editor/MainPropEditor";
import { MainDirector } from "./components/editor/MainDirector";
import { KimetsuTelopRecreation } from "./components/recreation/KimetsuTelopRecreation";
import "./fonts";

// 動画の総フレーム数を計算
const calculateTotalFrames = () => {
  const EYECATCH_DURATION = 75;
  const EYECATCH_AFTER_LINE_IDS = new Set<number>([16, 92]);
  const EYECATCH_PRE_GAP_MULTIPLIER = 2;

  let total = 60; // オープニング用の余白
  for (let i = 0; i < scriptData.length; i++) {
    const line = scriptData[i];
    const preEyecatchExtraGap = EYECATCH_AFTER_LINE_IDS.has(line.id)
      ? Math.max(0, Math.round(line.pauseAfter * (EYECATCH_PRE_GAP_MULTIPLIER - 1)))
      : 0;

    total += line.durationInFrames + line.pauseAfter + preEyecatchExtraGap;

    if (i < scriptData.length - 1 && EYECATCH_AFTER_LINE_IDS.has(line.id)) {
      total += EYECATCH_DURATION;
    }
  }
  total += 60; // エンディング用の余白
  return total;
};

export const RemotionRoot: React.FC = () => {
  const totalFrames = calculateTotalFrames();
  const telopCatalogDuration = Object.keys(TelopStyles).length * 60; // 2 seconds (60 frames) per item

  return (
    <>
      <Composition
        id="MainEditor"
        component={MainPropEditor}
        schema={MainPropEditorSchema}
        defaultProps={{
          overrideText: false,
          displayText: "",
          overrideTelop: false,
          telopText: "",
          telopStyleId: "keep",
          telopAnimation: "keep",
          telopFontSize: 80,
          visualAnimation: "keep",
          overrideEmotion: false,
          emotion: "normal",
          characterAnimation: "none",
          animationDuration: 30,
          animationIntensity: 1.0,
          cameraEffect: "none",
          cameraIntensity: 1.0,
          cameraDuration: 30,
          screenEffect: "none",
        }}
        durationInFrames={totalFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
      <Composition
        id="Main"
        component={Main}
        durationInFrames={totalFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
      <Composition
        id="CharacterCatalog"
        component={CharacterCatalog}
        durationInFrames={34 * 90} // 34 items * 3 sec (90 frames)
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="VFXShowcase"
        component={VFXShowcase}
        durationInFrames={1500}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="VarietyShowcase"
        component={VarietyShowcase}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="TelopCatalog"
        component={TelopCatalog}
        durationInFrames={telopCatalogDuration}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="YukkuriTelopCatalog"
        component={YukkuriTelopCatalog}
        durationInFrames={30 * 90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ProTelopCatalog"
        component={ProTelopCatalog}
        durationInFrames={PRO_TELOP_CATALOG_ITEM_COUNT * 90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="WorldTour"
        component={WorldTour}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="WorldTourThreeJS"
        component={WorldTourThreeJS}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="WorldTourPro"
        component={WorldTourPro}
        durationInFrames={720}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LiveEditorStudio"
        component={LiveEditorStudio}
        durationInFrames={1200}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
      <Composition
        id="MainDirector"
        component={MainDirector}
        durationInFrames={totalFrames}
        fps={VIDEO_CONFIG.fps}
        width={2560}
        height={1080}
      />
      <Composition
        id="KimetsuTelopRecreation"
        component={KimetsuTelopRecreation}
        durationInFrames={3430}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
