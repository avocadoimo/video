import { Config } from "@remotion/cli/config";
import * as fs from "fs";
import * as path from "path";

/**
 * 動的publicDir設定
 *
 * projects.jsonからcurrentプロジェクトを読み取り、
 * そのプロジェクトフォルダをpublicDirとして設定します。
 *
 * これにより、各プロジェクトは独立したアセットフォルダを持ち、
 * public/へのコピー操作が不要になります。
 */

const ROOT_DIR = process.cwd();
const PROJECTS_JSON = path.join(ROOT_DIR, "projects/projects.json");
const DEFAULT_PUBLIC_DIR = path.join(ROOT_DIR, "public");

function getCurrentProjectDir(): string {
  try {
    const projectsData = JSON.parse(fs.readFileSync(PROJECTS_JSON, "utf-8"));
    if (projectsData.current) {
      const projectDir = path.join(ROOT_DIR, "projects", projectsData.current);
      if (fs.existsSync(projectDir)) {
        console.log(`📂 Remotion publicDir: projects/${projectsData.current}`);
        return projectDir;
      }
    }
  } catch (e) {
    console.log("⚠️ プロジェクト情報が見つかりません。public/を使用します。");
  }
  return DEFAULT_PUBLIC_DIR;
}

Config.setPublicDir(getCurrentProjectDir());
