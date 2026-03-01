#!/usr/bin/env npx ts-node

/**
 * プロジェクトフォルダに動画を出力するレンダースクリプト
 *
 * 出力先: projects/{current}/out/video.mp4
 */

import * as fs from "fs";
import * as path from "path";
import { execSync } from "child_process";

const ROOT_DIR = process.cwd();
const PROJECTS_JSON = path.join(ROOT_DIR, "projects/projects.json");

function getCurrentProjectDir(): string {
  const projectsData = JSON.parse(fs.readFileSync(PROJECTS_JSON, "utf-8"));
  if (!projectsData.current) {
    throw new Error("現在のプロジェクトが設定されていません。");
  }
  const projectDir = path.join(ROOT_DIR, "projects", projectsData.current);
  if (!fs.existsSync(projectDir)) {
    throw new Error(`プロジェクトフォルダが見つかりません: ${projectDir}`);
  }
  return projectDir;
}

const projectId = (JSON.parse(fs.readFileSync(PROJECTS_JSON, "utf-8")).current as string);
const projectDir = getCurrentProjectDir();
const outDir = path.join(projectDir, "out");
fs.mkdirSync(outDir, { recursive: true });

const outFile = path.join(outDir, `${projectId}.mp4`);

console.log(`\n🎬 レンダリング開始`);
console.log(`   出力先: ${outFile}\n`);

execSync(
  `remotion render src/index.ts Main "${outFile}" --config=remotion.config.ts`,
  { stdio: "inherit", cwd: ROOT_DIR }
);

console.log(`\n✅ 完了: ${outFile}\n`);
