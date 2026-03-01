#!/usr/bin/env npx ts-node

/**
 * プロジェクトフォルダに共有リソースへのリンクを作成
 *
 * Remotionのpublicがプロジェクトフォルダを指すようになったため、
 * 共有リソース（bgm, se, images, 背景画像など）へのシンボリックリンクを作成します。
 *
 * Windows: junction (管理者権限不要)
 * Unix: symlink
 */

import * as fs from "fs";
import * as path from "path";
import { execSync } from "child_process";

const ROOT_DIR = process.cwd();
const PROJECTS_JSON = path.join(ROOT_DIR, "projects/projects.json");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");

// 共有リソース（コピーではなくリンク）
const SHARED_RESOURCES = [
  "bgm",
  "se",
  "images",
  "textures",
  "fonts",
  "effects",
  "backgrounds",
];

function createLink(source: string, target: string): boolean {
  try {
    // 既にリンクまたはファイルが存在する場合はスキップ
    if (fs.existsSync(target)) {
      const stats = fs.lstatSync(target);
      if (stats.isSymbolicLink()) {
        console.log(`  ✓ リンク済み: ${path.basename(target)}`);
        return true;
      }
      // 既存のファイル/フォルダは上書きしない
      console.log(`  ⚠ 既存のファイルあり: ${path.basename(target)}`);
      return false;
    }

    // ソースの存在確認
    if (!fs.existsSync(source)) {
      console.log(`  ⚠ ソースが見つかりません: ${path.basename(source)}`);
      return false;
    }

    const isDirectory = fs.statSync(source).isDirectory();

    if (process.platform === "win32") {
      // Windows: junctionを使用（フォルダ）またはハードリンク/コピー（ファイル）
      if (isDirectory) {
        execSync(`mklink /J "${target}" "${source}"`, { stdio: "pipe", shell: "cmd.exe" });
      } else {
        // ファイルの場合はシンボリックリンク（管理者権限が必要な場合がある）
        // 失敗したらコピーにフォールバック
        try {
          execSync(`mklink "${target}" "${source}"`, { stdio: "pipe", shell: "cmd.exe" });
        } catch {
          fs.copyFileSync(source, target);
          console.log(`  ✓ コピー: ${path.basename(target)}`);
          return true;
        }
      }
    } else {
      // Unix: symlink
      fs.symlinkSync(source, target, isDirectory ? "dir" : "file");
    }

    console.log(`  ✓ リンク作成: ${path.basename(target)}`);
    return true;
  } catch (e: any) {
    console.error(`  ✗ リンク作成失敗: ${path.basename(target)} - ${e.message}`);
    return false;
  }
}

async function setupProjectLinks(projectId?: string) {
  try {
    const projectsData = JSON.parse(fs.readFileSync(PROJECTS_JSON, "utf-8"));
    const targetProjectId = projectId || projectsData.current;

    if (!targetProjectId) {
      console.log("⚠️ プロジェクトが指定されていません。");
      return;
    }

    const projectDir = path.join(ROOT_DIR, "projects", targetProjectId);
    if (!fs.existsSync(projectDir)) {
      console.log(`⚠️ プロジェクトフォルダが見つかりません: ${targetProjectId}`);
      return;
    }

    console.log(`\n🔗 プロジェクト「${targetProjectId}」にリンクを設定中...\n`);

    let successCount = 0;
    let failCount = 0;

    for (const resource of SHARED_RESOURCES) {
      const source = path.join(PUBLIC_DIR, resource);
      const target = path.join(projectDir, resource);

      if (createLink(source, target)) {
        successCount++;
      } else {
        failCount++;
      }
    }

    console.log(`\n✅ 完了: ${successCount}個のリンク作成, ${failCount}個スキップ`);
    console.log(`\n💡 これでプロジェクトフォルダから直接アセットを参照できます。`);
    console.log(`   public/へのコピー操作は不要です。\n`);

  } catch (error) {
    console.error("❌ エラー:", error);
    process.exit(1);
  }
}

// コマンドライン引数からプロジェクトIDを取得
const projectId = process.argv[2];
setupProjectLinks(projectId);
