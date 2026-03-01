import fs from "fs";
import path from "path";

const PROJECTS_DIR = path.join(process.cwd(), "projects");
const CONFIG_FILE = path.join(PROJECTS_DIR, "projects.json");

function getCurrentProject() {
  if (!fs.existsSync(CONFIG_FILE)) {
    console.error("❌ プロジェクトDBが見つかりません");
    process.exit(1);
  }

  const db = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf-8"));
  return db.current;
}

function saveAssets() {
  const currentProject = getCurrentProject();

  if (!currentProject) {
    console.error("❌ 現在のプロジェクトが設定されていません");
    process.exit(1);
  }

  const projectDir = path.join(PROJECTS_DIR, currentProject);

  console.log(`💾 アセットを保存: ${currentProject}`);

  // voices は projects/<name>/voices/ に直接生成されるためコピー不要
  const projectVoices = path.join(projectDir, "voices");
  if (fs.existsSync(projectVoices)) {
    const files = fs.readdirSync(projectVoices).filter(f => f.endsWith(".wav"));
    console.log(`✅ 音声: ${files.length}個（プロジェクトフォルダに保存済み）`);
  }

  // script.yaml の同期
  // projects/{current}/script.yaml が正なので、config/ へバックアップコピー
  const configScript = path.join(process.cwd(), "config", "script.yaml");
  const projectScript = path.join(projectDir, "script.yaml");

  if (fs.existsSync(projectScript)) {
    fs.copyFileSync(projectScript, configScript);
    console.log(`✅ スクリプト保存（projects/ → config/に同期）`);
  } else if (fs.existsSync(configScript)) {
    // プロジェクト側にない場合のみ config/ → projects/ にコピー
    fs.copyFileSync(configScript, projectScript);
    console.log(`✅ スクリプト保存（config/ → projects/に同期）`);
  }

  console.log(`\n✅ 保存完了: ${projectDir}`);
}

saveAssets();
