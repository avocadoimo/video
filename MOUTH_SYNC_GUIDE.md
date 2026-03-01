# 🎤 口パク・音声同期ガイド

音声波形に基づいた正確な口パクと字幕同期を実装しました。

## 📋 実装内容

### 1. 音声波形解析による口パク

**ファイル**: `public/voices/mouth-timing.json`

各音声ファイルの波形を解析し、フレームごとに口が開いているかを記録。

```json
{
  "01_metan.wav": {
    "duration": 6.35,
    "frames": [false, false, true, true, ...],
    "volume": [0.001, 0.002, 0.158, 0.234, ...]
  }
}
```

- `frames`: 各フレームで口が開いているか（boolean配列）
- `volume`: 各フレームの音量（0-1、将来的に口の開き具合に使用可能）

### 2. VOICEVOXモーラタイミング

**ファイル**: `public/voices/mora-timing.json`

VOICEVOXから取得した音素（モーラ）の正確なタイミング情報。

```json
{
  "01_metan.wav": {
    "text": "2024年3月。日本の外食産業史に...",
    "displayText": "2024年3月。日本の外食産業史に...",
    "totalDuration": 4.31,
    "moras": [
      { "text": "ニ", "vowel": "i", "start": 0, "duration": 0.08 },
      { "text": "セ", "vowel": "e", "start": 0.08, "duration": 0.12 },
      ...
    ]
  }
}
```

将来的に、このデータを使って：
- 字幕を音素単位で正確に表示
- displayText（漢字）とtext（ふりがな）の対応を正確に同期

### 3. Character.tsx の実装

```typescript
// 音声波形データを使用した口パク
if (voiceFile && mouthTimingData[voiceFile]) {
  const timing = mouthTimingData[voiceFile];
  const frameIndex = Math.floor(relativeFrame);
  mouthOpen = timing.frames[frameIndex] || false;
}
```

- `voiceFile`: 現在再生中の音声ファイル名
- `relativeFrame`: 音声開始からの相対フレーム
- `mouthOpen`: 現在のフレームで口が開いているか

### 4. Main.tsx での連携

```typescript
<Character
  characterId="metan"
  isSpeaking={isSpeaking && currentLine?.character === "metan"}
  voiceFile={currentLine?.voiceFile}
  relativeFrame={frame - currentLineStartFrame}
/>
```

各キャラクターに音声ファイル名と相対フレームを渡すことで、正確な口パクを実現。

## 🔧 生成コマンド

### 音声生成から同期データ生成まで

```bash
# 1. 音声生成
npm run voices

# 2. 音声の長さを測定
node scripts/get-durations.js

# 3. 音声波形を解析して口パクデータ生成
node scripts/analyze-audio.js

# 4. VOICEVOXからモーラタイミング取得（オプション）
node scripts/get-mora-timing.js

# 5. スクリプトに反映
npm run sync-script

# 6. アセット保存
npm run save-assets
```

### 一括実行

```bash
# すべてまとめて実行
npm run voices && \
node scripts/get-durations.js && \
node scripts/analyze-audio.js && \
node scripts/get-mora-timing.js && \
npm run sync-script && \
npm run save-assets
```

## 🐛 トラブルシューティング

### 口パクが動かない

**チェックポイント**:
1. `mouth-timing.json`が存在するか確認
   ```bash
   ls public/voices/mouth-timing.json
   ```

2. 音声ファイルが生成されているか確認
   ```bash
   ls public/voices/*.wav | wc -l
   ```

3. Character.tsxでvoiceFileが正しく渡されているか
   - ブラウザのコンソールでデバッグ情報を確認

### 音量が小さすぎて口が開かない

`scripts/analyze-audio.js`の閾値を調整：

```javascript
const VOLUME_THRESHOLD = 0.02; // より小さい値にする（例: 0.01）
```

再生成：
```bash
node scripts/analyze-audio.js
npm run save-assets
```

### 字幕と音声がずれる

**原因**: displayText（漢字）とtext（ふりがな）の文字数差

**解決策**: 現在は均等分割を使用しているが、将来的に`mora-timing.json`を使用して正確に同期可能。

## 📊 テストページ

同期データが正しく生成されているか確認：

```bash
# プレビューサーバーを起動
npm start

# ブラウザで開く
open http://localhost:3000/test-mouth-sync.html
```

## 🎯 今後の改善案

1. **mora-timing.jsonを使った高度な字幕同期**
   - displayTextとtextの文字対応マップを作成
   - 各モーラのタイミングで字幕を正確に表示

2. **口の開き具合（音量）の反映**
   - `mouth-timing.json`のvolumeデータを使用
   - 口の開き具合を段階的に表現（少し開く、大きく開く）

3. **リップシンクの精度向上**
   - 母音（あいうえお）ごとの口の形を表現
   - VOICEVOXの音素情報を活用

## 📝 メモリ

- `MEMORY.md`に記録済み
- 台本作成後は必ずユーザー確認
- 作業後は必ず`npm run save-assets`
- 画像ファイル名は実在するものを使う
