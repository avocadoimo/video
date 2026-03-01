const fs = require('fs');
const path = require('path');

// プロジェクトフォルダのvoicesを参照
function getVoicesDir() {
  const projectsJsonPath = path.join(__dirname, '../projects/projects.json');

  try {
    if (fs.existsSync(projectsJsonPath)) {
      const projectsData = JSON.parse(fs.readFileSync(projectsJsonPath, 'utf-8'));
      if (projectsData.current) {
        const projectVoicesDir = path.join(__dirname, '../projects', projectsData.current, 'voices');
        if (fs.existsSync(projectVoicesDir)) {
          console.log('📂 プロジェクト: ' + projectsData.current);
          return projectVoicesDir;
        }
      }
    }
  } catch (e) {
    // フォールバック
  }

  return path.join(__dirname, '../public/voices');
}

const VOICES_DIR = getVoicesDir();

function getWavDuration(filePath) {
  try {
    const buffer = fs.readFileSync(filePath);

    // WAVヘッダー解析
    const sampleRate = buffer.readUInt32LE(24);
    const byteRate = buffer.readUInt32LE(28);
    const dataSize = buffer.readUInt32LE(40);

    const durationSeconds = dataSize / byteRate;
    return durationSeconds;
  } catch (e) {
    console.error('Failed to read ' + filePath + ': ' + e.message);
    return 0;
  }
}

// すべての音声ファイルの長さを取得
const durations = {};
const files = fs.readdirSync(VOICES_DIR).filter(f => f.endsWith('.wav'));

console.log('\n📊 音声ファイルの長さを測定中...');
console.log('📁 ' + VOICES_DIR);
console.log('');

files.forEach(file => {
  const filePath = path.join(VOICES_DIR, file);
  const duration = getWavDuration(filePath);
  const frames = Math.ceil(duration * 30); // 30fps
  durations[file] = {
    seconds: parseFloat(duration.toFixed(2)),
    frames: frames
  };
  const sec = duration.toFixed(2);
  console.log('  ' + file + ': ' + sec + '秒 (' + frames + ' frames)');
});

// 結果をJSON出力
fs.writeFileSync(
  path.join(VOICES_DIR, 'durations.json'),
  JSON.stringify(durations, null, 2)
);

console.log('\n✅ durations.json に保存しました');
console.log('次: npm run sync-script を実行してください');
