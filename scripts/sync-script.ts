/**
 * config/script.yaml を読み込んで src/data/script.ts に変換するスクリプト
 * config/characters.yaml からキャラクター情報も読み込む
 *
 * 使用方法: npm run sync-script
 */

import * as fs from "fs";
import * as path from "path";
import * as yaml from "yaml";

const ROOT_DIR = process.cwd();
const CHARACTERS_YAML_PATH = path.join(ROOT_DIR, "config", "characters.yaml");
const DEFAULTS_YAML_PATH = path.join(ROOT_DIR, "config", "defaults.yaml");
const OUTPUT_PATH = path.join(ROOT_DIR, "src", "data", "script.ts");
const PUBLIC_IMAGES_DIR = path.join(ROOT_DIR, "public", "images");

// script.yamlのパスを解決: projects/{current}/script.yaml を優先、なければ config/ を使用
function getScriptYamlPath(): string {
  try {
    const projectsJson = path.join(ROOT_DIR, "projects", "projects.json");
    if (fs.existsSync(projectsJson)) {
      const projectsData = JSON.parse(fs.readFileSync(projectsJson, "utf-8"));
      if (projectsData.current) {
        const projectScriptPath = path.join(ROOT_DIR, "projects", projectsData.current, "script.yaml");
        if (fs.existsSync(projectScriptPath)) {
          return projectScriptPath;
        }
      }
    }
  } catch (e) {
    // フォールバック
  }
  return path.join(ROOT_DIR, "config", "script.yaml");
}

const SCRIPT_YAML_PATH = getScriptYamlPath();
// durations.jsonのパス（プロジェクトフォルダまたはpublic）
function getDurationsPath(): string {
  try {
    const projectsJson = path.join(ROOT_DIR, "projects", "projects.json");
    if (fs.existsSync(projectsJson)) {
      const projectsData = JSON.parse(fs.readFileSync(projectsJson, "utf-8"));
      if (projectsData.current) {
        const projectDurationsPath = path.join(ROOT_DIR, "projects", projectsData.current, "voices", "durations.json");
        if (fs.existsSync(projectDurationsPath)) {
          return projectDurationsPath;
        }
      }
    }
  } catch (e) {
    // フォールバック
  }
  return path.join(ROOT_DIR, "public", "voices", "durations.json");
}

const DURATIONS_PATH = getDurationsPath();

interface ChartData {
  title?: string;
  labels: string[];
  bars?: {
    label: string;
    values: number[];
    color?: string;
  };
  line?: {
    label: string;
    values: number[];
    color?: string;
  };
}

interface ScriptLine {
  id: number;
  character: string;
  topic?: string;
  text: string;
  displayText?: string;
  scene: number;
  pauseAfter: number;
  emotion?: string;
  visual?: {
    type: string;
    src?: string;
    text?: string;
    fontSize?: number;
    color?: string;
    animation?: string;
    sourceCitation?: string; // 引用元URL
    // チャート用
    chartType?: string;
    chartData?: ChartData;
  };
  se?: {
    src: string;
    volume?: number;
  };
  subtitleStyle?: string;
  talkTheme?: string;
  animation?: {
    type: string;
    duration?: number;
    intensity?: number;
    delay?: number;
  };
  camera?: {
    type: string;
    target?: string;
    intensity?: number;
    duration?: number;
  };
}

interface BGMConfig {
  src: string;
  volume?: number;
  loop?: boolean;
}

interface ScriptYaml {
  bgm?: BGMConfig;
  lines?: ScriptLine[];
}

interface CharacterConfig {
  name: string;
  speakerId: number | null;
  position: string;
  color: string;
  defaultPauseAfter: number;
}

interface Defaults {
  newLine: {
    character: string;
    pauseAfter: number;
    durationInFrames: number;
    scene: number;
    emotion: string | null;
  };
  automation: {
    voiceOnSave: boolean;
    autoVoiceFileName: boolean;
  };
}

function loadDurations(): Record<string, { seconds: number; frames: number }> {
  if (fs.existsSync(DURATIONS_PATH)) {
    const content = fs.readFileSync(DURATIONS_PATH, "utf-8");
    return JSON.parse(content);
  }
  return {};
}

function getCurrentProjectId(): string | null {
  try {
    const projectsJson = path.join(ROOT_DIR, "projects", "projects.json");
    if (!fs.existsSync(projectsJson)) return null;
    const projectsData = JSON.parse(fs.readFileSync(projectsJson, "utf-8"));
    return projectsData.current || null;
  } catch {
    return null;
  }
}

function getContentDir(currentProjectId: string | null): string {
  if (currentProjectId) {
    const projectContentDir = path.join(ROOT_DIR, "projects", currentProjectId, "content");
    if (fs.existsSync(projectContentDir)) return projectContentDir;
  }
  return path.join(ROOT_DIR, "public", "content");
}

function parseCsvRows(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let i = 0;
  let inQuotes = false;

  while (i < content.length) {
    const ch = content[i];

    if (inQuotes) {
      if (ch === "\"") {
        if (content[i + 1] === "\"") {
          field += "\"";
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }

    if (ch === "\"") {
      inQuotes = true;
      i += 1;
      continue;
    }

    if (ch === ",") {
      row.push(field);
      field = "";
      i += 1;
      continue;
    }

    if (ch === "\r") {
      i += 1;
      continue;
    }

    if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i += 1;
      continue;
    }

    field += ch;
    i += 1;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

interface CsvVisualMeta {
  imageFolderId?: string;
  citationSource?: string;
  emotion?: string;
}

function loadCsvVisualMetaMap(currentProjectId: string | null): Map<number, CsvVisualMeta> {
  const map = new Map<number, CsvVisualMeta>();
  if (!currentProjectId) return map;

  const csvPath = path.join(ROOT_DIR, "projects", currentProjectId, "out", "script_edit_sheet.csv");
  if (!fs.existsSync(csvPath)) return map;

  try {
    let content = fs.readFileSync(csvPath, "utf-8");
    if (content.charCodeAt(0) === 0xfeff) {
      content = content.slice(1);
    }

    const rows = parseCsvRows(content);
    if (rows.length === 0) return map;

    const header = rows[0];
    const idIndex = header.indexOf("id");
    const folderIndex = header.indexOf("image_folder_id");
    const emotionIndex = header.indexOf("emotion");
    const newEmotionIndex = header.indexOf("new_emotion");
    const citationIndexCandidates = [
      header.indexOf("引用元"),
      header.indexOf("source_citation"),
      header.indexOf("sourceCitation"),
      header.indexOf("citation"),
    ].filter((i) => i >= 0);
    const citationIndex = citationIndexCandidates.length > 0 ? citationIndexCandidates[0] : -1;
    if (idIndex < 0) return map;

    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      const idRaw = row[idIndex];
      const folderRaw = folderIndex >= 0 ? (row[folderIndex] || "").trim() : "";
      const citationRaw = citationIndex >= 0 ? (row[citationIndex] || "").trim() : "";
      const newEmotionRaw = newEmotionIndex >= 0 ? (row[newEmotionIndex] || "").trim() : "";
      const baseEmotionRaw = emotionIndex >= 0 ? (row[emotionIndex] || "").trim() : "";
      const emotionRaw = newEmotionRaw || baseEmotionRaw;
      const id = Number(idRaw);
      if (!Number.isFinite(id) || !Number.isInteger(id)) continue;
      if (!folderRaw && !citationRaw && !emotionRaw) continue;
      map.set(id, {
        imageFolderId: folderRaw || undefined,
        citationSource: citationRaw || undefined,
        emotion: emotionRaw || undefined,
      });
    }
  } catch (e) {
    console.warn(`⚠️ 画像フォルダCSVの読み込みに失敗: ${csvPath}`);
  }

  return map;
}

// public/images/ から汎用画像を解決（フォルダ名または直接ファイル名）
function resolveSharedImage(src: string): string | null {
  // "images/" プレフィックスを除去して検索
  const normalized = src.replace(/^images\//, "");
  const extensions = [".jpg", ".png", ".webp", ".avif", ".jpeg"];

  // 拡張子がある場合: 直接ファイルを確認
  if (path.extname(normalized)) {
    const filePath = path.join(PUBLIC_IMAGES_DIR, normalized);
    if (fs.existsSync(filePath)) return `images/${normalized}`;
    return null;
  }

  // 拡張子なし: 直接ファイルを拡張子付きで検索
  for (const ext of extensions) {
    const filePath = path.join(PUBLIC_IMAGES_DIR, normalized + ext);
    if (fs.existsSync(filePath)) return `images/${normalized}${ext}`;
  }

  // フォルダとして検索（立ち絵フォルダと同じ方式）
  const folderPath = path.join(PUBLIC_IMAGES_DIR, normalized);
  if (fs.existsSync(folderPath) && fs.statSync(folderPath).isDirectory()) {
    const files = fs.readdirSync(folderPath);
    const imageFile = files.find(f => /\.(png|jpe?g|webp|avif)$/i.test(f) && !f.startsWith("."));
    if (imageFile) return `images/${normalized}/${imageFile}`;
  }

  return null;
}

function hasImageAsset(contentDir: string, src: string): boolean {
  if (!src) return false;
  const normalized = src.replace(/^content\//, "");
  const directPath = path.join(contentDir, normalized);

  if (fs.existsSync(directPath) && fs.statSync(directPath).isFile()) {
    return /\.(png|jpe?g|webp|avif)$/i.test(path.extname(directPath));
  }

  if (!path.extname(normalized)) {
    const extensions = [".jpg", ".png", ".webp", ".avif", ".jpeg"];
    for (const ext of extensions) {
      const filePath = path.join(contentDir, normalized + ext);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) return true;
    }

    const folderPath = path.join(contentDir, normalized);
    if (fs.existsSync(folderPath) && fs.statSync(folderPath).isDirectory()) {
      const files = fs.readdirSync(folderPath);
      return files.some((f) => /\.(png|jpe?g|webp|avif)$/i.test(f) && !f.startsWith("."));
    }
  }

  return false;
}

function main() {
  const isProjectScript = SCRIPT_YAML_PATH.includes(path.join("projects", path.sep === "/" ? "" : ""));
  console.log(`📖 script.yaml を読み込み中... (${SCRIPT_YAML_PATH})`);

  // Load YAML files
  const scriptYamlContent = fs.readFileSync(SCRIPT_YAML_PATH, "utf-8");
  const charactersYaml = fs.readFileSync(CHARACTERS_YAML_PATH, "utf-8");
  const defaultsYaml = fs.readFileSync(DEFAULTS_YAML_PATH, "utf-8");

  const parsedYaml = yaml.parse(scriptYamlContent);

  // 新形式（bgm + lines）と旧形式（配列のみ）の両方に対応
  let scriptData: ScriptLine[];
  let bgmConfig: BGMConfig | null = null;

  if (Array.isArray(parsedYaml)) {
    // 旧形式: 配列のみ
    scriptData = parsedYaml || [];
  } else {
    // 新形式: { bgm, lines }
    scriptData = parsedYaml?.lines || [];
    bgmConfig = parsedYaml?.bgm || null;
  }

  const characters: Record<string, CharacterConfig> = yaml.parse(charactersYaml);
  const defaults: Defaults = yaml.parse(defaultsYaml);

  // Load existing durations
  const durations = loadDurations();
  const currentProjectId = getCurrentProjectId();
  const CONTENT_DIR = getContentDir(currentProjectId);
  const csvVisualMetaMap = loadCsvVisualMetaMap(currentProjectId);
  if (csvVisualMetaMap.size > 0) {
    const emotionOverrideCount = Array.from(csvVisualMetaMap.values()).filter((v) => !!v.emotion).length;
    console.log(`🖼️ 画像フォルダ/引用元/感情対応: CSVマッピング ${csvVisualMetaMap.size} 件（感情 ${emotionOverrideCount} 件）`);
  }

  // Generate CharacterId type
  const characterIds = Object.keys(characters);
  const characterIdType = characterIds.map(id => `"${id}"`).join(" | ");

  // Generate characterSpeakerMap
  const speakerMapEntries = characterIds
    .filter(id => characters[id].speakerId !== null)
    .map(id => `  ${id}: ${characters[id].speakerId},`);

  // Process script lines
  const processedLines = scriptData.map((line, index) => {
    const voiceFile = defaults.automation.autoVoiceFileName
      ? `${String(line.id).padStart(2, "0")}_${line.character}.wav`
      : `${String(line.id).padStart(2, "0")}_${line.character}.wav`;

    // Get duration from durations.json or use default
    const durationData = durations[voiceFile];
    const durationInFrames = (typeof durationData === "number" ? durationData : durationData?.frames) || defaults.newLine.durationInFrames;

    // 画像パスの正規化と自動解決ロジック
    let visual = line.visual ? { ...line.visual } : undefined;
    // visual.type が省略された場合は "image" をデフォルトとして補完
    if (visual && !visual.type && visual.src) {
      visual.type = "image";
    }

    // telop が文字列の場合はオブジェクトに変換
    const telopRaw = (line as any).telop;
    const telop = telopRaw
      ? typeof telopRaw === "string"
        ? { text: telopRaw }
        : telopRaw
      : undefined;
    const csvMeta = csvVisualMetaMap.get(line.id);
    const csvEmotion = csvMeta?.emotion?.trim();
    const resolvedEmotion = csvEmotion || line.emotion;

    // visual未指定の場合、CSVのimage_folder_id → IDフォルダ の順で自動適用
    if (!visual) {
      const candidates: string[] = [];
      const fromCsv = csvMeta?.imageFolderId?.trim();
      if (fromCsv) candidates.push(fromCsv);
      const fallbackById = String(line.id);
      if (!candidates.includes(fallbackById)) candidates.push(fallbackById);

      for (const candidate of candidates) {
        // content/ を先に検索、なければ public/images/ も検索
        if (hasImageAsset(CONTENT_DIR, candidate)) {
          visual = {
            type: "image",
            src: candidate,
            ...(csvMeta?.citationSource ? { sourceCitation: csvMeta.citationSource } : {}),
          };
          break;
        }
        const sharedResolved = resolveSharedImage(candidate);
        if (sharedResolved) {
          visual = {
            type: "image",
            src: sharedResolved,
            ...(csvMeta?.citationSource ? { sourceCitation: csvMeta.citationSource } : {}),
          };
          break;
        }
      }
    }

    // 画像ビジュアルに対して、CSV引用元があれば優先適用
    if (visual && visual.type === "image" && csvMeta?.citationSource) {
      visual.sourceCitation = csvMeta.citationSource;
    }

    if (visual && visual.type === "image" && visual.src) {
      const src = visual.src;

      // 0. "images/" プレフィックス: public/images/ から解決
      if (src.startsWith("images/")) {
        const resolved = resolveSharedImage(src);
        if (resolved) {
          visual.src = resolved;
        } else {
          console.warn(`⚠️ 警告: 共有画像 "${src}" が public/images/ に見つかりません`);
        }
        return {
          ...line,
          ...(resolvedEmotion ? { emotion: resolvedEmotion } : {}),
          voiceFile,
          durationInFrames,
          pauseAfter: line.pauseAfter ?? defaults.newLine.durationInFrames,
          visual,
        };
      }

      // 1. 拡張子がない場合、public/content 内から候補を探す
      if (!path.extname(src)) {
        const extensions = [".jpg", ".png", ".webp", ".avif", ".jpeg"];
        let found = false;
        for (const ext of extensions) {
          const targetPath = path.join(CONTENT_DIR, src + ext);
          if (fs.existsSync(targetPath)) {
            visual.src = `content/${src}${ext}`;
            found = true;
            break;
          }
        }

        // 2. フォルダとして存在する場合（既存ロジック）
        if (!found) {
          const folderPath = path.join(CONTENT_DIR, src);
          if (fs.existsSync(folderPath) && fs.statSync(folderPath).isDirectory()) {
            const files = fs.readdirSync(folderPath);
            const imageFile = files.find(f => /\.(png|jpe?g|webp|avif)$/i.test(f) && !f.startsWith("."));
            if (imageFile) {
              visual.src = `content/${src}/${imageFile}`;
              found = true;

              // 引用元情報を読み込む（source.jsonがあれば）
              const sourceJsonPath = path.join(folderPath, "source.json");
              if (fs.existsSync(sourceJsonPath)) {
                try {
                  const sourceData = JSON.parse(fs.readFileSync(sourceJsonPath, "utf-8"));
                  if (sourceData.source_url && !visual.sourceCitation) {
                    visual.sourceCitation = sourceData.source_url;
                  }
                } catch (e) {
                  // 読み込み失敗時は無視
                }
              }
            }
          }
        }

        // 3. それでも見つからない場合でも、強制的に .jpg を付与して試行させる（ブラウザ側で解決できる可能性があるため）
        if (!found) {
          console.warn(`⚠️ 警告: 画像 ID "${src}" が見つかりません。デフォルトで .jpg を付与します。`);
          visual.src = `content/${src}.jpg`;
        }
      } else {
        // 拡張子がある場合、"content/" プレフィックスを調整
        if (!visual.src.startsWith("content/") && !visual.src.startsWith("http")) {
          visual.src = `content/${visual.src}`;
        }
      }
    }

    return {
      ...line,
      ...(resolvedEmotion ? { emotion: resolvedEmotion } : {}),
      voiceFile,
      durationInFrames,
      pauseAfter: line.pauseAfter ?? defaults.newLine.durationInFrames, // defaults.newLine.pauseAfter が正解だが現状に合わせて修正
      visual,
      ...(telop ? { telop } : {}),
      ...(line.subtitleStyle ? { subtitleStyle: line.subtitleStyle } : {}),
      ...(line.talkTheme ? { talkTheme: line.talkTheme } : {}),
      ...(line.animation ? { animation: line.animation } : {}),
      ...(line.camera ? { camera: line.camera } : {}),
    };
  });

  // シーン情報を自動生成（スクリプトから抽出）しつつ、YAMLの手動設定があれば優先する
  const scenesConfig: any[] | null = parsedYaml?.scenes || null;
  const sceneMap = new Map<number, string>();
  for (const line of scriptData) {
    if (!sceneMap.has(line.scene)) {
      // 台本の topic フィールドを最優先、次にビジュアルテキスト、最後に「シーン n」を使用
      let title = `シーン ${line.scene}`;
      if (line.topic) {
        title = line.topic;
      } else if (line.visual?.type === "text" && line.visual.text) {
        title = line.visual.text;
      }
      sceneMap.set(line.scene, title);
    }
  }

  // シーン情報を配列に変換
  const scenesArray = Array.from(sceneMap.entries()).map(([id, title]) => {
    // 手動設定があるか確認
    const manualConfig = scenesConfig?.find(s => s.id === id);
    return {
      id,
      title: manualConfig?.title || title,
      background: manualConfig?.background || (id === 1 || id === sceneMap.size ? "gradient" : "solid"),
    };
  });

  // Generate TypeScript content
  const tsContent = `import { CharacterId } from "../config";

// アニメーションの型定義
export type AnimationType = "none" | "fadeIn" | "slideUp" | "slideLeft" | "zoomIn" | "bounce" | "pop" | "float";

// チャートの型定義
export type ChartType = "bar" | "line" | "barLine" | "pie";

export interface ChartData {
  title?: string;
  labels: string[];
  bars?: {
    label: string;
    values: number[];
    color?: string;
  };
  line?: {
    label: string;
    values: number[];
    color?: string;
  };
}

// ビジュアルの型定義
export interface VisualContent {
  type: "image" | "text" | "chart" | "none";
  src?: string;
  text?: string;
  fontSize?: number;
  color?: string;
  animation?: AnimationType;
  sourceCitation?: string; // 引用元URL
  // チャート用
  chartType?: ChartType;
  chartData?: ChartData;
}

// 効果音の型定義
export interface SoundEffect {
  src: string;
  volume?: number;
}

// BGM設定
export interface BGMConfig {
  src: string;
  volume?: number;
  loop?: boolean;
}

// BGM設定（動画全体で使用）
// プロジェクトの音声ディレクトリの絶対パス（音声ファイルの参照に使用）
export const PROJECT_VOICES_DIR: string = ${JSON.stringify(
  currentProjectId
    ? path.join(ROOT_DIR, "projects", currentProjectId, "voices").replace(/\\/g, "/")
    : path.join(ROOT_DIR, "public", "voices").replace(/\\/g, "/")
)};

export const bgmConfig: BGMConfig | null = ${bgmConfig ? JSON.stringify(bgmConfig) : "null"};

// セリフデータの型定義
export interface ScriptLine {
  id: number;
  character: CharacterId;
  text: string;
  displayText?: string;
  scene: number;
  voiceFile: string;
  durationInFrames: number;
  pauseAfter: number;
  emotion?: string;
  visual?: VisualContent;
  se?: SoundEffect;
  subtitleStyle?: string;
  talkTheme?: string;
  animation?: {
    type: "zoom_in" | "zoom_out" | "shake" | "slide_in_left" | "slide_in_right" | "jump" | "tilt" | "spin" | "float" | "slam_in" | "peek_left" | "peek_right" | "slide_out_left";
    duration?: number;
    intensity?: number;
    delay?: number;
  };
  camera?: {
    type: "zoom_in" | "zoom_out" | "pan_left" | "pan_right" | "shake";
    target?: string;
    intensity?: number;
    duration?: number;
  };
}

// シーン定義
export interface SceneInfo {
  id: number;
  title: string;
  background: string;
}

export const scenes: SceneInfo[] = ${JSON.stringify(scenesArray, null, 2)};

// このファイルは config/script.yaml から自動生成されます
// 編集する場合は config/script.yaml を編集して npm run sync-script を実行してください
export const scriptData: ScriptLine[] = ${JSON.stringify(processedLines, null, 2)};

// VOICEVOXスクリプト生成用
export const generateVoicevoxScript = (
  data: ScriptLine[],
  characterSpeakerMap: Record<CharacterId, number>
) => {
  return data.map((line) => ({
    id: line.id,
    character: line.character,
    speakerId: characterSpeakerMap[line.character],
    text: line.text,
    outputFile: line.voiceFile,
  }));
};
`;

  fs.writeFileSync(OUTPUT_PATH, tsContent);
  console.log("✅ src/data/script.ts を生成しました");
  console.log(`   ${processedLines.length} 件のセリフ`);
}

main();
