#!/usr/bin/env node

/**
 * 音声ファイルの波形を解析して口パクデータを生成
 *
 * 出力形式: public/voices/mouth-timing.json
 * {
 *   "01_metan.wav": {
 *     "duration": 6.35,
 *     "frames": [true, true, false, false, true, ...],  // 各フレームで口が開いているか
 *     "volume": [0.8, 0.9, 0.1, 0.0, 0.7, ...]         // 各フレームの音量（0-1）
 *   }
 * }
 */

const fs = require('fs');
const path = require('path');

const VOICES_DIR = path.join(process.cwd(), 'public', 'voices');
const OUTPUT_FILE = path.join(VOICES_DIR, 'mouth-timing.json');
const FPS = 30;
const VOLUME_THRESHOLD = 0.02; // この音量以上で口を開く（VOICEVOXは音量が小さいため低めに設定）

/**
 * WAVファイルからPCMデータを読み取る
 */
function readWavFile(filePath) {
  const buffer = fs.readFileSync(filePath);

  // WAVヘッダー解析
  const riff = buffer.toString('ascii', 0, 4);
  if (riff !== 'RIFF') {
    throw new Error('Not a valid WAV file');
  }

  const channels = buffer.readUInt16LE(22);
  const sampleRate = buffer.readUInt32LE(24);
  const bitsPerSample = buffer.readUInt16LE(34);

  // データチャンク位置を探す
  let dataOffset = 36;
  while (dataOffset < buffer.length) {
    const chunkId = buffer.toString('ascii', dataOffset, dataOffset + 4);
    const chunkSize = buffer.readUInt32LE(dataOffset + 4);

    if (chunkId === 'data') {
      dataOffset += 8;
      break;
    }
    dataOffset += 8 + chunkSize;
  }

  const dataSize = buffer.readUInt32LE(dataOffset - 4);
  const bytesPerSample = bitsPerSample / 8;
  const numSamples = dataSize / (bytesPerSample * channels);

  // PCMデータを正規化（-1.0 ~ 1.0）
  const samples = [];
  for (let i = 0; i < numSamples; i++) {
    const offset = dataOffset + i * bytesPerSample * channels;
    let sample = 0;

    if (bitsPerSample === 16) {
      sample = buffer.readInt16LE(offset) / 32768.0;
    } else if (bitsPerSample === 8) {
      sample = (buffer.readUInt8(offset) - 128) / 128.0;
    }

    samples.push(Math.abs(sample)); // 絶対値で音量を取得
  }

  return {
    sampleRate,
    channels,
    samples,
    duration: numSamples / sampleRate
  };
}

/**
 * サンプルをフレーム単位で集約
 */
function aggregateByFrame(samples, sampleRate, fps, duration) {
  const totalFrames = Math.ceil(duration * fps);
  const samplesPerFrame = sampleRate / fps;
  const frameVolumes = [];

  for (let frame = 0; frame < totalFrames; frame++) {
    const startSample = Math.floor(frame * samplesPerFrame);
    const endSample = Math.floor((frame + 1) * samplesPerFrame);

    // このフレーム内の平均音量を計算
    let sum = 0;
    let count = 0;
    for (let i = startSample; i < endSample && i < samples.length; i++) {
      sum += samples[i];
      count++;
    }

    const avgVolume = count > 0 ? sum / count : 0;
    frameVolumes.push(avgVolume);
  }

  return frameVolumes;
}

/**
 * 全音声ファイルを解析
 */
function analyzeAllVoices() {
  console.log('🎤 音声ファイルの波形を解析中...\n');

  const files = fs.readdirSync(VOICES_DIR).filter(f => f.endsWith('.wav'));
  const results = {};

  for (const file of files) {
    const filePath = path.join(VOICES_DIR, file);

    try {
      const { sampleRate, samples, duration } = readWavFile(filePath);
      const frameVolumes = aggregateByFrame(samples, sampleRate, FPS, duration);

      // 音量に基づいて口の開閉を決定
      const mouthFrames = frameVolumes.map(vol => vol > VOLUME_THRESHOLD);

      // スムージング: 急激な変化を防ぐ
      const smoothedFrames = mouthFrames.map((open, i) => {
        if (i === 0 || i === mouthFrames.length - 1) return open;

        // 前後のフレームも考慮
        const prev = mouthFrames[i - 1];
        const next = mouthFrames[i + 1];

        // 前後が同じ状態なら、それに合わせる（ノイズ除去）
        if (prev === next) return prev;
        return open;
      });

      results[file] = {
        duration: parseFloat(duration.toFixed(2)),
        frames: smoothedFrames,
        volume: frameVolumes.map(v => parseFloat(v.toFixed(3)))
      };

      const totalFrames = smoothedFrames.length;
      const openFrames = smoothedFrames.filter(f => f).length;
      console.log(`  ✓ ${file}: ${duration.toFixed(2)}秒 (${totalFrames}フレーム, 口開き ${openFrames}/${totalFrames})`);

    } catch (error) {
      console.error(`  ✗ ${file}: ${error.message}`);
    }
  }

  // 結果を保存
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  console.log(`\n✅ 口パクデータを保存しました: ${OUTPUT_FILE}`);
  console.log(`\n使い方:`);
  console.log(`  1. Character.tsx で mouth-timing.json を読み込み`);
  console.log(`  2. 各フレームで frames[currentFrame] を参照して口の開閉を決定`);
}

if (require.main === module) {
  analyzeAllVoices();
}

module.exports = { analyzeAllVoices };
