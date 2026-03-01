#!/usr/bin/env npx ts-node

/**
 * VOICEVOX音声一括生成スクリプト
 *
 * 使用方法:
 *   npx ts-node scripts/generate-voices.ts
 *
 * 前提条件:
 *   - VOICEVOXがlocalhost:50021で起動していること
 */

import * as fs from "fs";
import * as path from "path";
import { execSync } from "child_process";

const ROOT_DIR = process.cwd();

// プロジェクト情報を読み込み
const PROJECTS_JSON = path.join(ROOT_DIR, "projects/projects.json");
let OUTPUT_DIR = path.join(ROOT_DIR, "public/voices");

try {
  const projectsData = JSON.parse(fs.readFileSync(PROJECTS_JSON, "utf-8"));
  if (projectsData.current) {
    const currentProjectDir = path.join(ROOT_DIR, "projects", projectsData.current);
    OUTPUT_DIR = path.join(currentProjectDir, "voices");
    console.log(`📂 出力先: projects/${projectsData.current}/voices`);
  }
} catch (e) {
  console.log("⚠️ プロジェクト情報が見つかりません。public/voicesに出力します。");
}

// 音声生成前にvoicesフォルダを空にする（他プロジェクトの音声が混入しないように）
if (fs.existsSync(OUTPUT_DIR)) {
  const existingFiles = fs.readdirSync(OUTPUT_DIR).filter(f => f.endsWith(".wav"));
  if (existingFiles.length > 0) {
    existingFiles.forEach(f => fs.rmSync(path.join(OUTPUT_DIR, f)));
    console.log(`🗑️ 既存の音声ファイルを削除: ${existingFiles.length}個`);
  }
} else {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// 設定読み込み
const CONFIG_PATH = path.join(ROOT_DIR, "src/config.ts");
const SCRIPT_PATH = path.join(ROOT_DIR, "src/data/script.ts");

interface VoiceGenerationConfig {
  host: string;
  playbackRate: number;
  fps: number;
}

interface ScriptLine {
  id: number;
  character: string;
  text: string;
  voiceFile: string;
}

interface CharacterConfig {
  id: string;
  voicevoxSpeakerId: number;
}

// VOICEVOXが起動しているか確認
async function checkVoicevox(host: string): Promise<boolean> {
  try {
    const response = await fetch(`${host}/version`);
    if (response.ok) {
      const version = await response.text();
      console.log(`VOICEVOX version: ${version}`);
      return true;
    }
  } catch (e) {
    console.error("VOICEVOXに接続できません。VOICEVOXを起動してください。");
  }
  return false;
}

// 音声クエリを取得
async function getAudioQuery(
  host: string,
  text: string,
  speakerId: number
): Promise<any> {
  const encodedText = encodeURIComponent(text);
  const response = await fetch(
    `${host}/audio_query?speaker=${speakerId}&text=${encodedText}`,
    { method: "POST" }
  );
  if (!response.ok) {
    throw new Error(`audio_query failed: ${response.statusText}`);
  }
  return response.json();
}

// 音声を合成
async function synthesize(
  host: string,
  query: any,
  speakerId: number
): Promise<ArrayBuffer> {
  const response = await fetch(`${host}/synthesis?speaker=${speakerId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(query),
  });
  if (!response.ok) {
    throw new Error(`synthesis failed: ${response.statusText}`);
  }
  return response.arrayBuffer();
}

// WAVファイルの長さを取得（秒） - Node.jsで直接解析
function getWavDuration(filePath: string): number {
  try {
    const buffer = fs.readFileSync(filePath);
    if (buffer.toString("ascii", 0, 4) !== "RIFF") return 0;

    // WAVヘッダー解析 (Little Endian)
    // 24-27: Sample Rate, 28-31: Byte Rate, 40-43: Data Size
    const byteRate = buffer.readUInt32LE(28);
    const dataSize = buffer.readUInt32LE(40);

    if (byteRate === 0) return 0;
    return dataSize / byteRate;
  } catch (e) {
    console.error(`Failed to get duration for ${filePath}: ${e}`);
    return 0;
  }
}

// メイン処理
async function main() {
  const host = "http://127.0.0.1:50021";
  const fps = 30;
  const playbackRate = 1.2;

  // VOICEVOX確認
  if (!(await checkVoicevox(host))) {
    process.exit(1);
  }

  // 出力ディレクトリ作成
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // スクリプトデータを動的に読み込み
  // Note: 実際の実装ではesbuildなどでビルドしてから読み込む
  console.log("スクリプトデータを読み込んでいます...");

  // ここでは例としてハードコードされたデータを使用
  // 実際にはscript.tsをパースして使用
  const scriptData: ScriptLine[] = [];
  const characters: Map<string, number> = new Map([
    ["zundamon", 3],
    ["metan", 2],
    ["tsumugi", 8], // 春日部つむぎ
    ["aoyama_passionate", 81], // 青山龍星・熱血（小川賢太郎役）
    ["kurono", 11], // 玄野武宏（ビジネスマン役）
    ["mochiko", 20], // もち子さん（女性客役）
    ["woman_summer", 2], // 女性（めたんの声）
    ["businessman_old", 13], // ビジネスマン（青山龍星・標準）
    ["stand_businessman_ojisan", 20], // もち子さん（優しい女性声）
    ["himan_pocchari05_man", 81], // 青山龍星・熱血（元気な男性声）
    ["ankomon", 113], // あんこもん（ノーマル）
  ]);

  // script.tsを読み込んでパース
  const scriptContent = fs.readFileSync(SCRIPT_PATH, "utf-8");
  const scriptDataMatch = scriptContent.match(
    /export const scriptData[^=]*=\s*\[([\s\S]*?)\];/
  );

  if (scriptDataMatch) {
    // 簡易パース（本番ではAST解析を使用）
    const dataStr = scriptDataMatch[1];

    // オブジェクト単位で分割（各セリフエントリ）
    const objectMatches = dataStr.split(/\n\s*\},?\s*\n\s*\{/).map((s, i) => {
      if (i === 0) return s; // 最初の要素
      return '{' + s; // それ以降は { を補完
    });

    for (const objStr of objectMatches) {
      // 各オブジェクトからフィールドを抽出（visual内のtextを避けるため、先頭近くのtextのみ）
      const idMatch = objStr.match(/"id":\s*(\d+)/);
      const characterMatch = objStr.match(/"character":\s*"([^"]+)"/);
      const voiceFileMatch = objStr.match(/"voiceFile":\s*"([^"]+)"/);

      // textはvisualの前に来るので、visual:より前の部分からのみ抽出
      const visualIndex = objStr.indexOf('"visual"');
      const textSearchArea = visualIndex > 0 ? objStr.substring(0, visualIndex) : objStr;
      const textMatch = textSearchArea.match(/"text":\s*"([^"]+)"/);

      if (idMatch && characterMatch && textMatch && voiceFileMatch) {
        scriptData.push({
          id: parseInt(idMatch[1]),
          character: characterMatch[1],
          text: textMatch[1],
          voiceFile: voiceFileMatch[1],
        });
      }
    }
  }

  console.log(`${scriptData.length}件のセリフを処理します...`);

  const durationsArray: { id: number; file: string; duration: number; frames: number }[] = [];
  const durationsMap: Record<string, number> = {};

  for (const line of scriptData) {
    const speakerId = characters.get(line.character);
    if (speakerId === undefined) {
      console.error(`Unknown character: ${line.character}`);
      continue;
    }

    const outputPath = path.join(OUTPUT_DIR, line.voiceFile);

    // 既存ファイルがあればスキップ（オプション）
    // if (fs.existsSync(outputPath)) {
    //   console.log(`Skip: ${line.voiceFile} (already exists)`);
    //   continue;
    // }

    try {
      console.log(`Generating: ${line.voiceFile} - "${line.text.substring(0, 30)}..."`);

      // 音声クエリ取得
      const query = await getAudioQuery(host, line.text, speakerId);

      // 音声合成
      const audio = await synthesize(host, query, speakerId);

      // ファイル保存
      fs.writeFileSync(outputPath, Buffer.from(audio));

      // 長さを取得してフレーム数を計算
      const duration = getWavDuration(outputPath);
      const frames = Math.ceil((duration * fps) / playbackRate);

      durationsArray.push({
        id: line.id,
        file: line.voiceFile,
        duration,
        frames,
      });
      durationsMap[line.voiceFile] = frames;

      console.log(`  -> ${duration.toFixed(2)}s, ${frames} frames`);

    } catch (e) {
      console.error(`Error generating ${line.voiceFile}:`, e);
    }
  }

  // 結果をJSONで保存（sync-script.tsが期待するオブジェクト形式）
  const resultPath = path.join(OUTPUT_DIR, "durations.json");
  fs.writeFileSync(resultPath, JSON.stringify(durationsMap, null, 2));
  console.log(`\nDuration data saved to: ${resultPath}`);

  // script.ts更新用のコードを出力
  console.log("\n=== script.ts更新用 ===");
  for (const d of durationsArray) {
    console.log(`ID ${d.id}: durationInFrames: ${d.frames}, // ${d.duration.toFixed(2)}s`);
  }

}

main().catch(console.error);
