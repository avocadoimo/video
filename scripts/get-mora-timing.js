#!/usr/bin/env node

/**
 * VOICEVOXから音素（モーラ）のタイミング情報を取得
 *
 * VOICEVOXのaudio_queryには各音素の長さ情報が含まれているため、
 * これを使って正確な字幕タイミングを計算できる
 */

const fs = require('fs');
const path = require('path');

const VOICEVOX_HOST = 'http://localhost:50021';
const SCRIPT_PATH = path.join(process.cwd(), 'src', 'data', 'script.ts');
const OUTPUT_FILE = path.join(process.cwd(), 'public', 'voices', 'mora-timing.json');

/**
 * script.tsからセリフ情報を抽出（簡易パース）
 */
function parseScript() {
  const content = fs.readFileSync(SCRIPT_PATH, 'utf-8');

  // scriptData配列を抽出
  const match = content.match(/export const scriptData: ScriptLine\[\] = (\[[\s\S]*?\]);/);
  if (!match) {
    throw new Error('scriptDataが見つかりません');
  }

  // JSONとして評価（簡易的）
  const scriptJson = match[1]
    .replace(/\/\/.*/g, '') // コメント削除
    .replace(/(\w+):/g, '"$1":') // キーをクォート
    .replace(/'/g, '"'); // シングルクォートをダブルクォートに

  try {
    return JSON.parse(scriptJson);
  } catch (e) {
    console.error('スクリプトのパースに失敗:', e.message);
    return [];
  }
}

/**
 * 母音から口の形状を決定
 */
function vowelToMouthShape(vowel) {
  const vowelLower = (vowel || '').toLowerCase();
  switch (vowelLower) {
    case 'a': return 'a';
    case 'i': return 'i';
    case 'u': return 'u';
    case 'e': return 'e';
    case 'o': return 'o';
    case 'n': return 'closed';
    case 'cl': return 'closed';
    case 'pau': return 'closed';
    default: return 'closed';
  }
}

/**
 * カタカナ→ひらがな変換
 */
function katakanaToHiragana(str) {
  return str.replace(/[\u30a1-\u30f6]/g, (match) => {
    const chr = match.charCodeAt(0) - 0x60;
    return String.fromCharCode(chr);
  });
}

/**
 * VOICEVOXからモーラ情報を取得（文字ごとのタイミング計算付き）
 */
async function getMoraTiming(text, displayText, speakerId, fps = 30) {
  const encodedText = encodeURIComponent(text);
  const url = `${VOICEVOX_HOST}/audio_query?speaker=${speakerId}&text=${encodedText}`;

  const response = await fetch(url, { method: 'POST' });
  if (!response.ok) {
    throw new Error(`audio_query failed: ${response.statusText}`);
  }

  const query = await response.json();
  const speedScale = query.speedScale || 1;

  // リップシンクタイミング（口の形状）
  const lipSyncTimings = [];
  let currentTime = query.prePhonemeLength || 0;

  // 前の無音時間
  if (query.prePhonemeLength > 0) {
    const duration = query.prePhonemeLength / speedScale;
    lipSyncTimings.push({
      shape: 'closed',
      startTime: 0,
      endTime: duration,
      startFrame: 0,
      endFrame: Math.ceil(duration * fps),
    });
  }

  // 字幕の文字タイミング
  const characters = [];
  const targetText = displayText || text;
  const targetChars = targetText.split('');
  let textIndex = 0;

  // 各アクセント句を処理
  for (const phrase of query.accent_phrases) {
    for (const mora of phrase.moras) {
      const consonantLength = mora.consonant_length || 0;
      const vowelLength = mora.vowel_length;
      const moraDuration = (consonantLength + vowelLength) / speedScale;

      const startTime = currentTime / speedScale;
      const endTime = startTime + moraDuration;

      // 口の形状（子音＋母音）
      if (consonantLength > 0) {
        const consonantStart = currentTime / speedScale;
        const consonantEnd = (currentTime + consonantLength) / speedScale;
        lipSyncTimings.push({
          shape: vowelToMouthShape(mora.vowel),
          startTime: consonantStart,
          endTime: consonantEnd,
          startFrame: Math.floor(consonantStart * fps),
          endFrame: Math.ceil(consonantEnd * fps),
        });
        currentTime += consonantLength;
      }

      // 母音部分
      const vowelStart = currentTime / speedScale;
      const vowelEnd = (currentTime + vowelLength) / speedScale;
      lipSyncTimings.push({
        shape: vowelToMouthShape(mora.vowel),
        startTime: vowelStart,
        endTime: vowelEnd,
        startFrame: Math.floor(vowelStart * fps),
        endFrame: Math.ceil(vowelEnd * fps),
      });

      // 字幕文字のマッピング
      const moraText = mora.text;
      const moraCharCount = moraText.length;
      let displayChar = '';

      if (textIndex < targetChars.length) {
        displayChar = targetChars[textIndex];
        textIndex++;

        // 拗音（きゃ、しゅ等）は2文字消費
        if (moraCharCount === 2 && textIndex < targetChars.length) {
          const nextChar = targetChars[textIndex];
          if (/[ゃゅょャュョァィゥェォ]/.test(nextChar)) {
            displayChar += nextChar;
            textIndex++;
          }
        }
      } else {
        displayChar = moraText;
      }

      characters.push({
        char: displayChar,
        moraText: moraText,
        startTime,
        endTime,
        startFrame: Math.floor(startTime * fps),
        endFrame: Math.ceil(endTime * fps),
      });

      currentTime += vowelLength;
    }

    // 句末のポーズ
    if (phrase.pause_mora) {
      const pauseConsonant = phrase.pause_mora.consonant_length || 0;
      const pauseVowel = phrase.pause_mora.vowel_length;
      const pauseDuration = (pauseConsonant + pauseVowel) / speedScale;

      if (pauseDuration > 0) {
        const startTime = currentTime / speedScale;
        const endTime = startTime + pauseDuration;
        lipSyncTimings.push({
          shape: 'closed',
          startTime,
          endTime,
          startFrame: Math.floor(startTime * fps),
          endFrame: Math.ceil(endTime * fps),
        });
        currentTime += pauseConsonant + pauseVowel;
      }
    }
  }

  // 後の無音時間
  if (query.postPhonemeLength > 0) {
    const startTime = currentTime / speedScale;
    const duration = query.postPhonemeLength / speedScale;
    const endTime = startTime + duration;
    lipSyncTimings.push({
      shape: 'closed',
      startTime,
      endTime,
      startFrame: Math.floor(startTime * fps),
      endFrame: Math.ceil(endTime * fps),
    });
    currentTime += query.postPhonemeLength;
  }

  const totalDuration = currentTime / speedScale;

  return {
    totalDuration,
    totalFrames: Math.ceil(totalDuration * fps),
    characters,
    lipSyncTimings,
  };
}

/**
 * メイン処理
 */
async function main() {
  console.log('📊 モーラタイミング情報を取得中...\n');

  // VOICEVOX起動確認
  try {
    const response = await fetch(`${VOICEVOX_HOST}/version`);
    if (!response.ok) throw new Error();
    const version = await response.text();
    console.log(`VOICEVOX version: ${version}`);
  } catch (e) {
    console.error('❌ VOICEVOXが起動していません。VOICEVOXを起動してください。');
    process.exit(1);
  }

  const scriptLines = parseScript();
  if (scriptLines.length === 0) {
    console.error('❌ スクリプトデータが見つかりません');
    process.exit(1);
  }

  console.log(`📝 ${scriptLines.length}件のセリフを処理します\n`);

  // キャラクターIDとspeakerIdのマッピング
  const speakerMap = {
    'metan': 2,
    'zundamon': 3,
    'aoyama_passionate': 81,
    'kurono': 11,
    'mochiko': 20,
  };

  const results = {};

  for (const line of scriptLines) {
    const speakerId = speakerMap[line.character];
    if (!speakerId) {
      console.log(`  ⚠ スキップ: ID ${line.id} (未知のキャラクター: ${line.character})`);
      continue;
    }

    try {
      const timing = await getMoraTiming(line.text, line.displayText, speakerId);
      results[line.voiceFile] = {
        id: line.id,
        text: line.text,
        displayText: line.displayText || line.text,
        ...timing
      };

      console.log(`  ✓ ${line.voiceFile}: ${timing.totalDuration.toFixed(2)}秒 (${timing.characters.length}文字, ${timing.lipSyncTimings.length}音素)`);
    } catch (error) {
      console.error(`  ✗ ${line.voiceFile}: ${error.message}`);
    }
  }

  // 結果を保存
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  console.log(`\n✅ モーラタイミングデータを保存しました: ${OUTPUT_FILE}`);
  console.log(`\n使い方:`);
  console.log(`  1. Subtitle.tsx でこのデータを読み込み`);
  console.log(`  2. 各モーラの開始時間を基準に字幕を表示`);
  console.log(`  3. displayTextとtextの対応を考慮した正確な同期が可能`);
}

if (require.main === module) {
  main().catch(console.error);
}
