import {loadFont as loadDelaGothicOne} from "@remotion/google-fonts/DelaGothicOne";
import {continueRender, delayRender, staticFile} from "remotion";

const {fontFamily} = loadDelaGothicOne();
export const DELA_GOTHIC_ONE_FONT_FAMILY = fontFamily;

// ローカルフォントを Remotion の delayRender/continueRender で登録
// ブラウザ環境（Remotion Studio / puppeteer）でのみ実行
if (typeof document !== "undefined") {
  const loadLocalFonts = async () => {
    const handle = delayRender("Loading local fonts");
    const defs: { family: string; src: string; weight?: string; style?: string }[] = [
      { family: "KozukaMincho",         src: staticFile("fonts/KozukaMinchoPr6N-M.otf") },
      { family: "KeiFont",              src: staticFile("fonts/keifont.ttf") },
      { family: "ChikaraDzuyoku",       src: staticFile("fonts/851CHIKARA-DZUYOKU_kanaA_004.ttf") },
      { family: "SourceHanSansJPHeavy", src: staticFile("fonts/SourceHanSansJP-Heavy.otf"),                  weight: "900" },
      { family: "LINESeedJPHeavy",      src: staticFile("fonts/LINESeedJP/LINESeedJP_OTF_Eb.otf"),          weight: "900" },
      { family: "LINESeedJPBold",       src: staticFile("fonts/LINESeedJP/LINESeedJP_OTF_Bd.otf"),          weight: "700" },
      { family: "KillGothicKanaNB",     src: staticFile("fonts/GN-KillGothic_U/GN-KillGothic-U-KanaNB.ttf") },
      { family: "KillGothicKanaNA",     src: staticFile("fonts/GN-KillGothic_U/GN-KillGothic-U-KanaNA.ttf") },
      { family: "KillGothicKanaO",     src: staticFile("fonts/GN-KillGothic_U/GN-KillGothic-U-KanaO.ttf") },
      { family: "CorporateLogoBold",    src: staticFile("fonts/Corporate-Logo-Bold-ver3.otf"),               weight: "bold" },
      { family: "CorporateLogoMedium",  src: staticFile("fonts/Corporate-Logo-Medium-ver3.otf"),             weight: "normal" },
      // 源暎ゴシックP
      { family: "GenEiGothicP", src: staticFile("fonts/GenEiGothicP/GenEiGothicP-ExtraLight.otf"), weight: "200" },
      { family: "GenEiGothicP", src: staticFile("fonts/GenEiGothicP/GenEiGothicP-Light.otf"),      weight: "300" },
      { family: "GenEiGothicP", src: staticFile("fonts/GenEiGothicP/GenEiGothicP-SemiLight.otf"),  weight: "350" },
      { family: "GenEiGothicP", src: staticFile("fonts/GenEiGothicP/GenEiGothicP-Regular.otf"),    weight: "400" },
      { family: "GenEiGothicP", src: staticFile("fonts/GenEiGothicP/GenEiGothicP-SemiBold.otf"),   weight: "600" },
      { family: "GenEiGothicP", src: staticFile("fonts/GenEiGothicP/GenEiGothicP-Bold.otf"),       weight: "700" },
      { family: "GenEiGothicP", src: staticFile("fonts/GenEiGothicP/GenEiGothicP-Heavy.otf"),      weight: "900" },
      // 源ノ明朝JP
      { family: "SourceHanSerifJP", src: staticFile("fonts/SourceHanSerifJP/SourceHanSerif-Regular.otf"), weight: "400" },
      { family: "SourceHanSerifJP", src: staticFile("fonts/SourceHanSerifJP/SourceHanSerif-Bold.otf"),    weight: "700" },
      { family: "SourceHanSerifJP", src: staticFile("fonts/SourceHanSerifJP/SourceHanSerif-Heavy.otf"),   weight: "900" },
      // 源暎ゴシックKL
      { family: "GenEiGothicNKL", src: staticFile("fonts/GenEiGothicKL/GenEiGothicN-H-KL.otf"),  weight: "800" },
      { family: "GenEiGothicNKL", src: staticFile("fonts/GenEiGothicKL/GenEiGothicN-U-KL.otf"),  weight: "900" },
      { family: "GenEiGothicPKL", src: staticFile("fonts/GenEiGothicKL/GenEiGothicP-H-KL.otf"),  weight: "800" },
    ];

    // 各フォントを個別にロード（1つ失敗しても他は続行、continueRender は必ず呼ぶ）
    await Promise.allSettled(
      defs.map(async ({ family, src, weight = "normal", style = "normal" }) => {
        try {
          const font = new FontFace(family, `url(${src})`, { weight, style });
          await font.load();
          (document.fonts as any).add(font);
        } catch (e) {
          console.warn(`[fonts.ts] Failed to load font: ${family} from ${src}`, e);
        }
      })
    );

    continueRender(handle);
  };

  loadLocalFonts();
}
