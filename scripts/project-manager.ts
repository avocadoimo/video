import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const PROJECTS_DIR = path.join(process.cwd(), "projects");
const CONFIG_FILE = path.join(PROJECTS_DIR, "projects.json");

interface ProjectConfig {
  id: string;
  title: string;
  createdAt: string;
  lastModified: string;
  status: "draft" | "completed";
}

interface ProjectsDatabase {
  current: string | null;
  projects: ProjectConfig[];
}

// プロジェクトDB初期化
function initDB(): ProjectsDatabase {
  if (!fs.existsSync(PROJECTS_DIR)) {
    fs.mkdirSync(PROJECTS_DIR, { recursive: true });
  }

  if (!fs.existsSync(CONFIG_FILE)) {
    const db: ProjectsDatabase = { current: null, projects: [] };
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(db, null, 2));
    return db;
  }

  return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf-8"));
}

function saveDB(db: ProjectsDatabase) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(db, null, 2));
}

// プロジェクト作成
export function createProject(projectName: string) {
  const db = initDB();

  // プロジェクトID生成（日付付き）
  const timestamp = new Date().toISOString().split("T")[0].replace(/-/g, "");
  const projectId = `${projectName}-${timestamp}`;

  // 既存チェック
  if (db.projects.find((p) => p.id === projectId)) {
    console.error(`❌ プロジェクト "${projectId}" は既に存在します`);
    process.exit(1);
  }

  // プロジェクトフォルダ作成
  const projectDir = path.join(PROJECTS_DIR, projectId);
  fs.mkdirSync(projectDir, { recursive: true });
  fs.mkdirSync(path.join(projectDir, "content"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "out"), { recursive: true });

  // voicesフォルダは必ず空で作成（他プロジェクトの音声が混入しないように）
  const voicesDir = path.join(projectDir, "voices");
  if (fs.existsSync(voicesDir)) {
    fs.rmSync(voicesDir, { recursive: true });
  }
  fs.mkdirSync(voicesDir);

  // デフォルトのscript.yamlをコピー
  const defaultScript = `# ${projectName}

# BGM設定
bgm:
  src: "かえるのピアノ.mp3"
  volume: 0.15
  loop: true

# セリフ
lines:
- id: 1
  character: metan
  text: こんにちは、今日は${projectName}について紹介するわ。
  scene: 1
  pauseAfter: 15
  emotion: happy
  visual:
    type: text
    text: ${projectName}
    fontSize: 80
    color: '#ffffff'
    animation: zoomIn

- id: 2
  character: zundamon
  text: よろしくなのだ！
  scene: 1
  pauseAfter: 10
  emotion: excited
`;

  fs.writeFileSync(path.join(projectDir, "script.yaml"), defaultScript);

  // DBに追加
  const newProject: ProjectConfig = {
    id: projectId,
    title: projectName,
    createdAt: new Date().toISOString(),
    lastModified: new Date().toISOString(),
    status: "draft",
  };

  db.projects.push(newProject);
  db.current = projectId;
  saveDB(db);

  console.log(`✅ プロジェクト作成: ${projectId}`);
  console.log(`📁 パス: ${projectDir}`);
  console.log(`📝 script.yaml を編集してください`);

  // シンボリックリンクを作成（現在のプロジェクトを指す）
  updateSymlinks(projectId);

  // sync-settings と sync-script を自動実行
  try {
    console.log("\n🔄 設定を同期中...");
    execSync("npx ts-node --skip-project scripts/sync-settings.ts", { stdio: "inherit" });
    execSync("npx ts-node --skip-project scripts/sync-script.ts", { stdio: "inherit" });
    console.log("✅ 同期完了");
  } catch (e: any) {
    console.warn("⚠ 同期に失敗しました（プレビュー前に手動で npm run sync-script を実行してください）");
  }
}

// プロジェクト切り替え
export function switchProject(projectId: string) {
  const db = initDB();

  const project = db.projects.find((p) => p.id === projectId);
  if (!project) {
    console.error(`❌ プロジェクト "${projectId}" が見つかりません`);
    console.log("\n利用可能なプロジェクト:");
    listProjects();
    process.exit(1);
  }

  db.current = projectId;
  saveDB(db);

  updateSymlinks(projectId);

  console.log(`✅ プロジェクト切り替え: ${projectId}`);
  console.log(`📝 ${project.title}`);

  // sync-settings と sync-script を自動実行
  try {
    console.log("\n🔄 設定を同期中...");
    execSync("npx ts-node --skip-project scripts/sync-settings.ts", { stdio: "inherit" });
    execSync("npx ts-node --skip-project scripts/sync-script.ts", { stdio: "inherit" });
    console.log("✅ 同期完了");
  } catch (e: any) {
    console.warn("⚠ 同期に失敗しました（プレビュー前に手動で npm run sync-script を実行してください）");
  }
}

// 共有リソース（プロジェクトからpublicへリンク）
const SHARED_RESOURCES = [
  "bgm",
  "se",
  "images",
  "textures",
  "fonts",
  "effects",
  "backgrounds",
];

// リンク作成（Windows: junction / Unix: symlink）
function createLink(source: string, target: string): boolean {
  try {
    // 既にリンクまたはファイルが存在する場合はスキップ
    if (fs.existsSync(target)) {
      const stats = fs.lstatSync(target);
      if (stats.isSymbolicLink()) {
        return true; // 既にリンク済み
      }
      // 既存のファイル/フォルダがある場合はスキップ（プロジェクト固有のものかもしれない）
      return false;
    }

    // ソースの存在確認
    if (!fs.existsSync(source)) {
      return false;
    }

    const isDirectory = fs.statSync(source).isDirectory();

    if (process.platform === "win32") {
      // Windows: junctionを使用（フォルダ）またはコピー（ファイル）
      if (isDirectory) {
        execSync(`mklink /J "${target}" "${source}"`, { stdio: "pipe", shell: "cmd.exe" });
      } else {
        // ファイルの場合はコピー（symlink は管理者権限が必要なことが多い）
        fs.copyFileSync(source, target);
      }
    } else {
      // Unix: symlink
      fs.symlinkSync(source, target, isDirectory ? "dir" : "file");
    }

    return true;
  } catch (e: any) {
    console.error(`  ⚠ リンク作成失敗: ${path.basename(target)}`);
    return false;
  }
}

// プロジェクトフォルダに共有リソースへのリンクを設定
// 新アーキテクチャ: Remotion の publicDir がプロジェクトフォルダを指すため、
// 共有リソース（bgm, se, images等）へのリンクをプロジェクト内に作成
function setupProjectLinks(projectId: string) {
  const projectDir = path.join(PROJECTS_DIR, projectId);
  const publicDir = path.join(process.cwd(), "public");

  console.log("🔗 共有リソースへのリンクを設定中...");

  let linkCount = 0;
  for (const resource of SHARED_RESOURCES) {
    const source = path.join(publicDir, resource);
    const target = path.join(projectDir, resource);

    if (createLink(source, target)) {
      linkCount++;
    }
  }

  console.log(`  ✓ ${linkCount}個のリンクを設定`);
}

// プロジェクト切り替え時の設定（新アーキテクチャ）
function updateSymlinks(projectId: string) {
  const projectDir = path.join(PROJECTS_DIR, projectId);
  const configDir = path.join(process.cwd(), "config");

  // 1. config/script.yaml をプロジェクトからコピー（バックアップ用 / 旧ツール互換用）
  // ※ sync-script.ts は projects/{current}/script.yaml を直接読むため、
  //    config/ との同期は参考用。編集は projects/{current}/script.yaml を正とする。
  const scriptLink = path.join(configDir, "script.yaml");
  const projectScript = path.join(projectDir, "script.yaml");

  if (fs.existsSync(scriptLink)) {
    fs.unlinkSync(scriptLink);
  }

  if (fs.existsSync(projectScript)) {
    fs.copyFileSync(projectScript, scriptLink);
    console.log("📝 script.yaml を同期 (projects/ → config/)");
  }

  // 2. プロジェクトフォルダに共有リソースへのリンクを設定
  setupProjectLinks(projectId);

  // 3. Remotionはプロジェクトフォルダを直接参照するため、public/へのコピーは不要
  console.log("✅ Remotion は projects/" + projectId + " を直接参照します");
}

// プロジェクト一覧
export function listProjects() {
  const db = initDB();

  if (db.projects.length === 0) {
    console.log("📂 プロジェクトがありません");
    console.log("💡 npm run create-project <名前> で作成してください");
    return;
  }

  console.log("\n📂 プロジェクト一覧:\n");

  db.projects.forEach((project) => {
    const isCurrent = project.id === db.current;
    const icon = isCurrent ? "👉" : "  ";
    const status = project.status === "completed" ? "✅" : "📝";

    console.log(`${icon} ${status} ${project.id}`);
    console.log(`     ${project.title}`);
    console.log(`     作成: ${project.createdAt.split("T")[0]}`);
    console.log("");
  });

  if (db.current) {
    console.log(`現在: ${db.current}\n`);
  }
}

// プロジェクトビルド
export function buildProject(projectId?: string) {
  const db = initDB();

  const targetId = projectId || db.current;
  if (!targetId) {
    console.error("❌ プロジェクトが指定されていません");
    process.exit(1);
  }

  const project = db.projects.find((p) => p.id === targetId);
  if (!project) {
    console.error(`❌ プロジェクト "${targetId}" が見つかりません`);
    process.exit(1);
  }

  // プロジェクト切り替え
  if (db.current !== targetId) {
    switchProject(targetId);
  }

  console.log(`🎬 ビルド開始: ${project.title}`);

  // 音声生成
  console.log("\n🎤 音声生成中...");
  execSync("npm run voices", { stdio: "inherit" });

  // スクリプト同期
  console.log("\n📝 スクリプト同期中...");
  execSync("npm run sync-script", { stdio: "inherit" });

  // 動画生成
  console.log("\n🎥 動画生成中...");
  execSync("npm run render", { stdio: "inherit" });

  // 出力ファイルをプロジェクトフォルダにコピー
  const projectDir = path.join(PROJECTS_DIR, targetId);
  const outputFile = path.join(process.cwd(), "out", "video.mp4");
  const projectOutput = path.join(projectDir, "out", `${project.title}.mp4`);

  if (fs.existsSync(outputFile)) {
    fs.copyFileSync(outputFile, projectOutput);
    console.log(`\n✅ 動画保存: ${projectOutput}`);
  }

  // ステータス更新
  project.status = "completed";
  project.lastModified = new Date().toISOString();
  saveDB(db);

  console.log("\n🎉 ビルド完了！");
  console.log(`📁 プロジェクトフォルダ: ${projectDir}`);
}

// 現在のプロジェクトを保存
export function saveCurrentProject(projectName: string) {
  // 既存のファイルを新規プロジェクトとして保存
  createProject(projectName);

  const db = initDB();
  const projectId = db.current!;
  const projectDir = path.join(PROJECTS_DIR, projectId);

  // 動画
  const outputFile = path.join(process.cwd(), "out", "video.mp4");
  if (fs.existsSync(outputFile)) {
    fs.copyFileSync(
      outputFile,
      path.join(projectDir, "out", `${projectName}.mp4`)
    );
  }

  console.log(`✅ 現在の作業を "${projectName}" として保存しました`);
}

// CLI
const command = process.argv[2];
const arg = process.argv[3];

switch (command) {
  case "create":
    if (!arg) {
      console.error("❌ プロジェクト名を指定してください");
      console.log("使い方: npm run create-project <名前>");
      process.exit(1);
    }
    createProject(arg);
    break;

  case "switch":
    if (!arg) {
      console.error("❌ プロジェクトIDを指定してください");
      listProjects();
      process.exit(1);
    }
    switchProject(arg);
    break;

  case "list":
    listProjects();
    break;

  case "build":
    buildProject(arg);
    break;

  case "save":
    if (!arg) {
      console.error("❌ プロジェクト名を指定してください");
      console.log("使い方: npm run save-project <名前>");
      process.exit(1);
    }
    saveCurrentProject(arg);
    break;

  default:
    console.log("使い方:");
    console.log("  npm run create-project <名前>    - 新規プロジェクト作成");
    console.log("  npm run switch-project <ID>      - プロジェクト切り替え");
    console.log("  npm run list-projects            - プロジェクト一覧");
    console.log("  npm run build-project [ID]       - プロジェクトをビルド");
    console.log("  npm run save-project <名前>      - 現在の作業を保存");
    break;
}
