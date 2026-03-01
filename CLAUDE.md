# Remotion + VOICEVOX 動画テンプレート 詳細ガイド

> [!IMPORTANT]
> **AI アシスタント（Claude Code 等）への指示:**
> このプロジェクトを操作する前に、以下のファイルを必ず読み込み、現在のカスタマイズ状態と実装ルールを把握してください。
> 1. **`IMPLEMENTATION_GUIDE.md`**: 現在適用されている高度なカスタマイズ（字幕ページ送り、画像自動解決等）の実装詳細
> 2. **`CHANGES.md`**: 開発の履歴と直近のアップデート内容
>
> 読み込みコマンド例: `cat IMPLEMENTATION_GUIDE.md CHANGES.md`

ずんだもん＆めたんの掛け合い紹介動画を作成するための完全ガイドです。

---

## 最新更新（2026-02-18）

本日の運用で重要な反映済み事項です。

- **CSV感情反映**: `projects/<project>/out/script_edit_sheet.csv` の `new_emotion`（優先）/`emotion` を `sync-script` でID単位反映。
- **ID指定の字幕スタイル運用**:
  - `ID1-4`: `gorgeous_gold_shadow`
  - `ID5`: `white_black_impact_subtitle`
- **めたん登場演出**: 初回発話タイミングまで非表示、初回発話時にスライドイン＋フェードイン。
- **アイキャッチ前の間を2倍化**: アイキャッチ挿入ポイント（現在 `ID16`, `ID92`）直前の待ちを増加。
- **総尺計算の整合**: `Root.tsx` 側でアイキャッチ本体・追加間も含めて `durationInFrames` を算出（後半で途中終了しないよう修正）。
- **画像/引用連携**: CSVの `image_folder_id` と `引用元` で画像表示・引用表示を自動反映。
- **SE運用**: `script.yaml` の各行で `se.src` / `se.volume` を指定可能（主要IDに実装済み）。
- **音声再生成**: 出力先は `projects/<project>/voices`。単体IDのみ再生成する場合は対応行のWAVと `durations.json` を更新後に `npm run sync-script`。

---

## 目次

1. [クイックスタート](#クイックスタート)
2. [GUIエディター](#guiエディター)
3. [Claude Codeでの使い方](#claude-codeでの使い方)
4. [セリフの書き方](#セリフの書き方)
5. [英語の発音問題](#英語の発音問題)
6. [キャラクター画像](#キャラクター画像)
7. [スタイル設定（video-settings.yaml）](#スタイル設定video-settingsyaml)
8. [バラエティテロップ](#バラエティテロップ)
9. [感情連動テロップ](#感情連動テロップ)
10. [手動での使い方](#手動での使い方)
11. [ファイル構成](#ファイル構成)
12. [新アーキテクチャ（プロジェクト直接参照）](#新アーキテクチャプロジェクト直接参照)
13. [トラブルシューティング](#トラブルシューティング)
14. [Tips](#tips)

---

## ⚠️ 重要: script.yaml の構造

**`config/script.yaml` を編集する際は、セリフのキー名に注意してください。**

```yaml
# ✅ 正しい書き方
bgm:
  src: "background.mp3"
  volume: 0.15
  loop: true

lines:   # ← 「lines」が正しいキー名！
  - id: 1
    character: metan
    text: "こんにちは！"
    scene: 1
    pauseAfter: 5
```

```yaml
# ❌ 間違い（sync-scriptが認識しない）
script:   # ← これは認識されない！
  - id: 1
    ...
```

**よくあるミス:**
- `script:` と書いてしまう → `lines:` が正しい
- セリフが空になる、前のプロジェクトの内容が残る

---

## クイックスタート

```bash
# 1. テンプレートをコピー
git clone https://github.com/nyanko3141592/remotion-voicevox-template.git my-video
cd my-video
npm install

# 2. VOICEVOXを起動

# 3. プレビューサーバーを起動
npm start
# → http://localhost:3000 でプレビュー確認

# 4. Claude Codeで開く（別ターミナル）
claude
```

---

## GUIエディター

スクリプトや設定をブラウザから編集できるGUIエディターを搭載しています。

### 起動方法

```bash
# 初回のみ: 依存関係のインストール
npm run editor:install

# エディターを起動
npm run editor
```

- **エディター画面**: http://localhost:3001
- **API**: http://localhost:3002
- **Remotion Studio**: http://localhost:3000（別途 `npm start` で起動）

### 機能

| タブ | 説明 |
|------|------|
| Script | セリフの一覧表示・編集・追加・削除 |
| Settings | video-settings.yaml の編集 |

### Script画面

- テーブル形式でセリフを一覧表示
- 行クリックで編集モーダルが開く
- キャラクター・表情はドロップダウンで選択
- Visual（画像/テキスト）、SE（効果音）も設定可能
- 「+ Add Line」で新規セリフ追加

### Settings画面

- フォント、字幕、キャラクター、動画、カラーの設定をフォームで編集
- 保存時に `npm run sync-settings` が自動実行される

### Claude Code連携API

Claude CodeがGUIを経由せずにスクリプトを操作するためのAPIも提供しています：

```bash
# 全メタデータ取得（token節約）
curl http://localhost:3002/api/metadata/all

# スクリプト取得
curl http://localhost:3002/api/script

# スクリプト更新
curl -X PUT http://localhost:3002/api/script/1 \
  -H "Content-Type: application/json" \
  -d '{"text": "新しいセリフなのだ！"}'
```

---

## Claude Codeでの使い方

### ⚠️ 重要なルール

**Claude Code使用時の注意点:**

1. **台本作成後は必ずユーザー確認**
   - Claude が台本を作成したら、すぐに音声生成せず内容確認を求める
   - ユーザーが承認してから音声生成に進む

3. **画像の指定方法**
   - `visual.src: "フォルダ名"` → `projects/{current}/content/{フォルダ名}/` 内の画像を自動特定（プロジェクト固有）
   - `visual.src: "images/フォルダ名"` → `public/images/{フォルダ名}/` 内の画像を自動特定（**複数プロジェクトで共有できる汎用画像**）
   - どちらもフォルダに画像を1枚置くだけで運用でき、ファイル名管理が不要。

4. **新アーキテクチャ（プロジェクト直接参照）**
   - Remotionは `projects/{current}/` を直接参照するため、`public/` へのコピーは不要
   - 音声・画像はプロジェクトフォルダ内に直接保存される
   - `npm run switch-project` で共有リソースへのリンクが自動設定される

### 基本の流れ

```
┌──────────────────────────────────────┐
│ 1. 「〇〇の紹介動画を作りたい」        │
│         ↓                           │
│ 2. Claudeがセリフを作成               │
│         ↓                           │
│ 3. ★ユーザーが台本を確認・承認        │
│         ↓                           │
│ 4. 「音声生成して」                   │
│         ↓                           │
│ 5. ★npm run save-assets 実行         │
│         ↓                           │
│ 6. 「プレビュー見せて」で確認          │
│         ↓                           │
│ 7. 修正があれば指示 → 再度save-assets │
│         ↓                           │
│ 8. 「動画出力して」で完成！            │
└──────────────────────────────────────┘
```

### よく使う指示

#### 動画を作る
```
「Homebrewの紹介動画を作りたい」
「Pythonの基礎を説明する動画を作って。初心者向けに」
「このアプリの使い方動画を作りたい」
```

#### セリフを修正する
```
「ID 5のセリフを『〇〇〇』に変更して」
「シーン2のセリフをもっと短くして」
「めたんのセリフをもっと増やして」
「専門用語を減らして」
```

#### 発音を修正する
```
「GitHubをギットハブって発音して」
「英語の発音がおかしいところを全部カタカナにして」
```

#### 生成・出力する
```
「音声を生成して」
「プレビュー見せて」
「動画を出力して」
```

---

## セリフの書き方

### ファイル: `src/data/script.ts`

```typescript
export const scriptData: ScriptLine[] = [
  {
    id: 1,                              // ユニークID（連番）
    character: "zundamon",              // "zundamon" または "metan"
    text: "こんにちは！",                // 音声生成用
    displayText: "Hello!",              // 字幕用（省略可）
    scene: 1,                           // シーン番号
    voiceFile: "01_zundamon.wav",       // 音声ファイル名
    durationInFrames: 100,              // 音声生成後に自動更新
    pauseAfter: 10,                     // セリフ後の間（フレーム数）
    emotion: "happy",                   // 表情（省略可）
    telop: {                            // テロップ（省略可）
      text: "ポイント！",                // テロップ文字
      // styleId, animation, fontSize等は自動選択（emotionから）
    },
  },
];

// シーン定義（背景とタイトルを設定）
export const scenes: SceneInfo[] = [
  {
    id: 1,
    title: "導入",
    background: "room"  // 背景タイプ
  },
  {
    id: 2,
    title: "メイン解説",
    background: "blackboard"  // デフォルトの黒板モード
  },
];
```

### 背景タイプの種類

| background | 説明 | 用途 |
|-----------|------|------|
| `"room"` | 部屋の背景 | 会話シーン、導入・締め |
| `"shopping_street"` | 商店街の背景 | 街中の話題、買い物関連 |
| `"office"` | オフィスの背景 | 仕事・ビジネス関連 |
| `"blackboard"` | 黒板モード（デフォルト） | 解説・説明シーン |

**背景画像の配置:**
- `public/backgrounds/room_background.jpg` - 部屋
- `public/backgrounds/商店街.jpg` - 商店街
- `public/backgrounds/オフィス.jpg` - オフィス
- `public/backgrounds/background_video_2.mp4` - 黒板モード用動画

### 使用例: 寸劇シーン

```typescript
export const scenes: SceneInfo[] = [
  {
    id: 1,
    title: "商店街での会話",
    background: "shopping_street"
  },
];

export const scriptData: ScriptLine[] = [
  {
    id: 1,
    character: "woman_summer",  // 夏服の女性
    text: "暑いですね〜",
    scene: 1,
    pauseAfter: 10,
  },
  {
    id: 2,
    character: "businessman_old",  // ビジネスマン
    text: "そうですなぁ",
    scene: 1,
    pauseAfter: 10,
  },
];
```

```

### キャラクターの口調

| キャラクター | ID | 役割 | 語尾 | 性格 |
|-------------|-----|------|------|------|
| ずんだもん | `zundamon` | 説明役 | 「〜なのだ！」「〜のだ」 | 元気、明るい |
| めたん | `metan` | 聞き役 | 「〜わ」「〜ね」「〜かしら？」 | 落ち着いた、質問上手 |
| 夏服の女性 | `woman_summer` | 寸劇・街中シーン | （自由） | 一般市民 |
| ビジネスマン | `businessman_old` | 寸劇・オフィスシーン | （自由） | 会社員 |

**寸劇用キャラクター:**
- `woman_summer` と `businessman_old` は静止画のため、口パクアニメーションはありません
- 声はVOICEVOXの別キャラクター（woman_summer: speakerId 2, businessman_old: speakerId 13）を使用
- 商店街やオフィス背景での寸劇に使用できます
- **寸劇シーン（`office` または `shopping_street` 背景）では自動的に:**
  - ずんだもん・めたんは画面から退場
  - 寸劇キャラクターのみが中央寄りに表示

### ⚠️ 重要: 字幕の2行制限

**セリフは2行以内に収まるように作成してください。**

- **推奨**: 1行あたり20〜25文字、合計40〜50文字以内
- **長いセリフ**: 自動的にページ送りされますが、意図的に区切りたい場合は複数のセリフに分割
- **改行**: BudouXが自動で適切な位置に改行を入れます

**良い例:**
```typescript
// ✅ 適切な長さ（1セリフ）
{ text: "今日はいい天気なのだ！公園に行くのが楽しみなのだ！" }  // 27文字

// ✅ 長い内容は分割（2セリフ）
{ text: "Homebrewはパッケージ管理ツールなのだ。" },
{ text: "これを使えば簡単にソフトをインストールできるのだ！" }
```

**悪い例:**
```typescript
// ❌ 長すぎ（3行以上になる）
{ text: "Homebrewはパッケージ管理ツールなのだ。これを使えば簡単にソフトをインストールできて、アップデートも自動でやってくれるのだ！" }
```

---

## 英語の発音問題

VOICEVOXは英語を正しく発音できません。`text`にカタカナ、`displayText`に英語を設定します。

```typescript
{
  text: "ホームブルーでインストールするのだ！",      // 音声用
  displayText: "Homebrewでインストールするのだ！", // 字幕用
}
```

### よく使う変換表

| 英語 | カタカナ |
|------|---------|
| macOS | マックオーエス |
| iPhone | アイフォン |
| GitHub | ギットハブ |
| API | エーピーアイ |
| AI | エーアイ |
| Homebrew | ホームブルー |
| Ctrl+S | コントロールプラスエス |
| IME | アイエムイー |

---

## キャラクター画像

### フォルダ構造

```
public/images/
├── zundamon/
│   ├── mouth_open.png      # 通常・口開き（必須）
│   ├── mouth_close.png     # 通常・口閉じ（必須）
│   ├── happy_open.png      # happy表情（任意）
│   ├── happy_close.png     # （任意）
│   └── ...
└── metan/
    └── （同様）
```

**注意:** 表情差分は任意です。`npm run sync-settings`で画像フォルダをスキャンし、存在しない表情は自動的に`mouth_open/mouth_close`にフォールバックします。

### 表情の使い方

**基本ルール:**
- 基本は`normal`（口パク）で話す
- 表情差分は**多用しない**、ここぞというところで使用
- リアクションは最低0.5秒（15フレーム）継続させる

**使いどころ:**
| 表情 | 使うタイミング | 字幕・テロップの見た目 |
|------|----------------|----------------------|
| `normal` | 通常の説明、会話（デフォルト） | 白文字 + キャラ色縁取り |
| `happy` | 嬉しいとき、褒めるとき、ポイント強調 | 白文字 + キャラ色縁取り |
| `surprised` | 驚いたとき、意外な事実 | オレンジ文字 + 濃い縁取り |
| `shocked` | 衝撃的な内容、びっくり | 黄色文字 + 赤い縁取り + 強い影 |
| `excited` | 大興奮、最高の瞬間 | ピンクグラデーション + 後光 + 大きめ |
| `sad` | 残念なとき、問題点を指摘 | 青い文字 + 柔らかい影 + 小さめ |
| `worried` | 心配、不安 | 紫色 + 控えめな縁取り + 小さめ |
| `thinking` | 考え込むとき、説明を聞くとき | 白文字 + キャラ色縁取り |

```typescript
// NG: 表情を多用しすぎ
{ text: "すごいのだ！", emotion: "happy" },
{ text: "便利なのだ！", emotion: "happy" },

// OK: ここぞというところで使う
{ text: "すごいのだ！" },  // normal（省略可）
{ text: "これが一番のポイントなのだ！", emotion: "happy" },  // ← ここぞ
```

### 画像パスの変更

`video-settings.yaml`で設定：

```yaml
character:
  useImages: true               # 画像を使用する
  imagesBasePath: "images"      # public/images/{characterId}/
  # または共有フォルダ
  # imagesBasePath: "/Users/shared/characters"
```

### 画像の入手先

| キャラクター | 入手先 |
|-------------|--------|
| ずんだもん | [公式](https://zunko.jp/con_illust.html)、ニコニ・コモンズ |
| 四国めたん | [公式](https://zunko.jp/con_illust.html)、ニコニ・コモンズ |

※ 各素材の利用規約を必ず確認してください

---

## スタイル設定（video-settings.yaml）

### デフォルト（黒板風デザイン）

```yaml
# フォント設定
font:
  family: "M PLUS Rounded 1c"   # ポップ体
  size: 70
  weight: "900"                 # エクストラボールド
  color: "#ffffff"              # 白文字
  outlineColor: "character"     # キャラクターごとの色

# キャラクター設定
character:
  height: 275
  useImages: true
  imagesBasePath: "images"

# カラー設定（黒板風）
colors:
  background: "#ffffff"
  zundamon: "#228B22"           # フォレストグリーン
  metan: "#FF1493"              # ディープピンク
```

### おすすめフォント

| フォント | 特徴 |
|----------|------|
| M PLUS Rounded 1c | 丸ゴシック、ポップ（デフォルト） |
| Noto Sans JP | 標準的、読みやすい |
| Kosugi Maru | 丸ゴシック、親しみやすい |

---

## バラエティテロップ

画面中央上部に表示される**キーワード強調テロップ**システムです。字幕（画面下部）とは別に、重要な単語やフレーズを目立たせることができます。

### 基本的な使い方

```typescript
{
  id: 5,
  character: "zundamon",
  text: "これがポイントなのだ！",
  emotion: "excited",  // 感情を指定
  telop: {
    text: "重要ポイント！",  // テロップ文字
    // styleId, animation, fontSize は省略可（emotionから自動選択）
  },
}
```

### 手動でスタイルを指定

```typescript
telop: {
  text: "注目！",
  styleId: "standard_gold",  // 手動でスタイル指定
  animation: "pop",           // アニメーション
  fontSize: 100,              // サイズ
  x: "50%",                   // X位置
  y: "30%",                   // Y位置
  delay: 10,                  // 遅延（フレーム）
}
```

### 利用可能なスタイル

| styleId | 説明 |
|---------|------|
| `character_zundamon` | 白文字 + 緑縁取り（ずんだもん用） |
| `character_metan` | 白文字 + ピンク縁取り（めたん用） |
| `standard_gold` | 金色の定番テロップ |
| `standard_red` | 赤い強調テロップ |
| `emotion_shocked` | 衝撃（黄色 + 赤縁） |
| `emotion_surprised` | 驚き（オレンジ系） |
| `emotion_joyful` | 大喜び（ピンクグラデーション + 後光） |
| `emotion_sad` | 悲しみ（青系） |
| `emotion_worried` | 心配（紫系） |

### アニメーション

| animation | 効果 |
|-----------|------|
| `pop` | 弾けるように表示 |
| `slide` | スライドイン |
| `shake` | 震える |
| `float` | ふわふわ浮く |
| `fade` | フェードイン |

---

## 感情連動テロップ

**NEW!** セリフの`emotion`フィールドに応じて、**字幕とテロップが自動的にスタイル変更**されます。

### 仕組み

1. **感情を指定** → `emotion: "excited"`
2. **自動でスタイル適用**
   - 字幕（画面下部）: ピンクグラデーション + 大きめ
   - テロップ（画面中央）: 同じスタイル + ポップアニメーション

### 感情とスタイルの対応

| emotion | 字幕・テロップのスタイル | 用途 |
|---------|------------------------|------|
| `normal` | 白文字 + キャラ色縁取り | 通常の会話 |
| `happy` | 白文字 + キャラ色縁取り | 嬉しい、ポジティブ |
| `surprised` | オレンジ文字 + 濃い縁取り | 驚き |
| `shocked` | **黄色文字 + 赤い縁取り + 震え** | 衝撃的な内容 |
| `excited` | **ピンクグラデーション + 後光 + 大きめ** | 大興奮、最高の瞬間 |
| `sad` | 青い文字 + 柔らかい影 + 小さめ | 残念、悲しい |
| `worried` | 紫色 + 控えめな縁取り + 小さめ | 心配、不安 |
| `thinking` | 白文字 + キャラ色縁取り | 考え中 |

### 使用例

```typescript
// 通常の会話 → シンプルなスタイル
{
  id: 1,
  character: "zundamon",
  text: "今日はいい天気なのだ",
  emotion: "normal",  // または省略
}

// 衝撃の内容 → 派手な演出
{
  id: 5,
  character: "zundamon",
  text: "なんと！巨大なずんだ餅なのだ！",
  emotion: "shocked",  // 黄色＋赤縁＋震え
  telop: {
    text: "巨大ずんだ餅！"
  },
}

// 最高の瞬間 → 最も派手
{
  id: 7,
  character: "zundamon",
  text: "これは最高なのだ！",
  emotion: "excited",  // ピンクグラデーション＋後光
  telop: {
    text: "最高！"
  },
}
```

### ポイント

- **基本は `normal` または省略** - 通常の会話はシンプルに
- **特別な瞬間だけ強調** - `shocked`, `excited` は使いすぎない
- **字幕とテロップが連動** - 同じ感情で統一感のある演出

---

## 手動での使い方

### コマンド一覧

| コマンド | 説明 |
|---------|------|
| `npm start` | プレビュー（http://localhost:3000） |
| `npm run voices` | 音声生成（VOICEVOX起動必須） |
| `npm run build` | 動画出力（out/video.mp4） |
| `npm run render` | 動画出力（buildのエイリアス） |
| `npm run sync-script` | config/script.yaml → src/data/script.ts 変換 |
| `npm run sync-settings` | YAML設定を反映＋画像スキャン |

### プロジェクト管理コマンド

| コマンド | 説明 |
|---------|------|
| `npm run create-project "名前"` | 新規プロジェクト作成 |
| `npm run list-projects` | プロジェクト一覧表示 |
| `npm run switch-project ID` | プロジェクト切り替え＆sync自動実行 |
| `npm run save-assets` | 現在のアセットをプロジェクトに保存 |
| `npm run build-project` | 一括ビルド（音声→同期→レンダー） |
| `node scripts/get-durations.js` | 音声の長さを測定 |

### 推奨ワークフロー

```bash
# 1. プロジェクト作成
npm run create-project "動画タイトル"

# 2. プロジェクト切り替え
npm run switch-project "動画タイトル-20260208"

# 3. スクリプト編集
# config/script.yaml を編集

# 4. 画像自動取得（オプション）
python scripts/fetch-images-for-project.py  # 画像取得（フォルダ管理+引用元保存）

# 5. 音声生成 + duration反映
npm run voices
node scripts/get-durations.js
npm run sync-script

# 6. プレビュー
npm start

# 7. 動画出力
npm run render

# 8. アセット保存
npm run save-assets
```


### 重要なポイント

1. **画像の保存場所**
   - プロジェクト固有の画像 → `projects/<name>/content/` に保存（`fetch-images-for-project.py` が自動保存）
   - 複数プロジェクトで使い回す汎用画像（立ち絵・素材等） → `public/images/{名前}/` に保存し `visual.src: "images/{名前}"` で参照

2. **Google Custom Search APIの設定（画像検索用）**
   - 環境変数を設定: `GOOGLE_API_KEY` と `GOOGLE_CSE_ID`
   - APIキーの取得: [Google Cloud Console](https://console.cloud.google.com/)
   - カスタム検索エンジンの作成: [Programmable Search Engine](https://programmablesearchengine.google.com/)
   - 画像検索を有効化: 「画像検索」をONに設定

   ```bash
   # Windows (PowerShell)
   $env:GOOGLE_API_KEY="your_api_key"
   $env:GOOGLE_CSE_ID="your_cse_id"

   # macOS/Linux
   export GOOGLE_API_KEY="your_api_key"
   export GOOGLE_CSE_ID="your_cse_id"
   ```

3. **音声生成後は必ずduration反映**
   ```bash
   node scripts/get-durations.js
   npm run sync-script
   ```

3. **新アーキテクチャ（プロジェクト直接参照）**
   - Remotionは `projects/{current}/` を直接参照（publicDirとして設定）
   - `public/` へのコピーは不要
   - 共有リソース（bgm, se, images, backgrounds）は自動でシンボリックリンク作成
   - `switch-project` でリンク設定・sync-settings・sync-script が自動実行される

---

## ファイル構成

```
├── config/
│   └── script.yaml          # ★ スクリプト（YAMLで編集）
├── video-settings.yaml      # ★ スタイル設定
├── src/
│   ├── data/
│   │   └── script.ts        # 自動生成（直接編集しない）
│   ├── components/
│   │   ├── Character.tsx    # キャラクター表示
│   │   ├── Subtitle.tsx     # 字幕
│   │   └── SceneVisuals.tsx # シーン別ビジュアル
│   ├── config.ts            # 基本設定
│   └── Main.tsx             # メインコンポーネント
├── projects/                # ★ プロジェクト管理
│   ├── projects.json        # プロジェクトDB
│   └── プロジェクト名-日付/
│       ├── script.yaml      # プロジェクト固有スクリプト
│       ├── content/         # ★ 画像（ここに保存）
│       ├── voices/          # 音声
│       └── out/             # 出力動画
├── public/                  # 共有リソース（直接編集しない）
│   ├── bgm/                 # BGM（共通）
│   ├── se/                  # 効果音（共通）
│   ├── images/              # キャラクター立ち絵 + 汎用画像（共通・複数PJで共有）
│   └── backgrounds/         # 背景画像（共通）
├── scripts/
│   ├── fetch-images-for-project.py  # 画像自動取得（推奨）
│   ├── get-durations.js             # 音声長さ測定
│   ├── sync-script.ts               # YAML→TS変換
│   └── project-manager.ts          # プロジェクト管理
└── editor/                  # GUIエディター
    ├── src/                 # フロントエンド（React + Vite）
    └── server/              # バックエンド（Express）
```

---

## 新アーキテクチャ（プロジェクト直接参照）

### 概要

従来は `projects/` から `public/` にファイルをコピーしていましたが、新アーキテクチャでは **Remotionがプロジェクトフォルダを直接参照** します。

```
旧: projects/{current}/ → コピー → public/
新: projects/{current}/ を直接 publicDir として使用
```

### 仕組み

1. **remotion.config.ts**: `projects.json` を読み、現在のプロジェクトを `publicDir` に設定
2. **共有リソース**: bgm, se, images, backgrounds はシンボリックリンクで参照
3. **プロジェクト固有**: voices, content, out はプロジェクトフォルダに直接保存

### フォルダ構造

```
projects/{current}/
├── script.yaml          # スクリプト
├── content/             # 画像（プロジェクト固有）
│   └── {フォルダ名}/
│       ├── image.jpg
│       └── source.json  # 引用元情報
├── voices/              # 音声（プロジェクト固有）
│   ├── 01_zundamon.wav
│   └── durations.json
├── out/                 # 出力動画
├── bgm -> public/bgm    # シンボリックリンク（共有）
├── se -> public/se      # シンボリックリンク（共有）
├── images -> public/images      # シンボリックリンク（共有）
└── backgrounds -> public/backgrounds  # シンボリックリンク（共有）
```

### メリット

- **コピー操作が不要**: 音声・画像が即座に反映
- **データ消失リスク軽減**: プロジェクトフォルダが常に最新
- **高速な切り替え**: シンボリックリンク設定のみで完了

### 関連ファイル

| ファイル | 役割 |
|---------|------|
| `remotion.config.ts` | publicDirを動的設定 |
| `scripts/setup-project-links.ts` | 共有リソースへのリンク作成 |
| `scripts/get-durations.js` | プロジェクトフォルダからduration取得 |
| `scripts/sync-script.ts` | プロジェクトフォルダのcontent参照 |

---

## トラブルシューティング

### VOICEVOXに接続できない
```
Error: ECONNREFUSED
```
→ VOICEVOXアプリが起動しているか確認

### 音声と字幕がずれる
→ `npm run voices` を再実行（durationInFramesが自動修正される）

### 英語の発音がおかしい
→ `text`をカタカナに、`displayText`に英語を設定

### キャラクター画像が表示されない
→ `video-settings.yaml`の`useImages: true`を確認
→ 画像パスを確認
→ シンボリックリンクが正しく作成されているか確認: `ls -la projects/{current}/images`

### 共有リソースが見つからない（bgm, se, images）
→ `npm run switch-project` を再実行してリンクを再作成
→ Windowsの場合、管理者権限が必要な場合あり

### プレビューが古いプロジェクトのまま
→ Remotionサーバーを再起動: `npm start`
→ `projects/projects.json` の `current` を確認

### 音声ファイルが見つからない
```
Error: Could not find file: voices/XX_zundamon.wav
```
→ `npm run voices` で音声を生成

### 新しいキャラクターの音声が生成されない
```
Unknown character: himan_pocchari05_man
```
**原因**: `scripts/generate-voices.ts`にキャラクターが登録されていない

**対処法**:
1. `scripts/generate-voices.ts`を開く
2. `characters` Mapに新しいキャラクターを追加:
```typescript
const characters: Map<string, number> = new Map([
  ["zundamon", 3],
  ["metan", 2],
  // 新しいキャラクターを追加
  ["himan_pocchari05_man", 81],
]);
```
3. `npm run voices` で再生成

### 寸劇キャラクターの字幕色がメインキャラと同じ
**原因**: `src/utils/emotionToTelop.ts`と`src/components/variety/TelopStyles.ts`にキャラクター固有のスタイルが未定義

**対処法**:
1. `src/utils/emotionToTelop.ts`の`getTelopStyleForEmotion`関数にキャラクターを追加:
```typescript
switch (character) {
  case "zundamon":
    return "character_zundamon";
  case "metan":
    return "character_metan";
  case "new_character":
    return "character_new_character";  // 新規追加
  default:
    return "character_metan";
}
```

2. `src/components/variety/TelopStyles.ts`にスタイル定義を追加:
```typescript
character_new_character: {
  fontFamily: "'M PLUS Rounded 1c', sans-serif",
  color: "#FFFFFF",
  stroke: "6px #1E90FF",  // 独自の色
  shadow: "4px 4px 0px rgba(0,0,0,0.5)",
  letterSpacing: "0.02em",
},
```

3. ブラウザをリロード（Ctrl+R）

### 画像ファイルが見つからない（静止画キャラクター）
```
Error loading image: images/stand_businessman_ojisan/mouth_close.png
```
**原因**: 1枚の静止画なのに`mouth_open.png`/`mouth_close.png`を探している

**対処法**:
1. `src/config.ts`の`DEFAULT_CHARACTERS`で両方に同じファイルを指定:
```typescript
{
  id: "stand_businessman_ojisan",
  images: {
    mouthOpen: "images/stand_businessman_ojisan/stand_businessman_ojisan.png",
    mouthClose: "images/stand_businessman_ojisan/stand_businessman_ojisan.png", // 同じ
  },
}
```

2. `npm run sync-settings`で画像をスキャン
3. `src/components/Character.tsx`の`getImageFileName`が1枚画像に対応済みか確認

### キャラクターの型エラー
```
Type 'string' is not assignable to type 'CharacterId'
```
**対処法**: `src/config.ts`の`CharacterId`型に新しいキャラクターを追加:
```typescript
export type CharacterId =
  | "zundamon"
  | "metan"
  | "new_character";  // 追加
```

### Remotionプレビューに変更が反映されない
**対処法**:
1. ブラウザでハードリロード: `Ctrl+Shift+R`（Chrome）または`Ctrl+F5`
2. それでもダメなら別ポートで起動:
```bash
npm start -- --port=3020
```
3. Webpackキャッシュをクリア:
```bash
rm -rf node_modules/.cache/webpack
npm start
```

### キャラクターが正しい位置に表示されない
**原因**: `src/Main.tsx`のシーン別表示ロジックで除外されている

**対処法**: `src/Main.tsx`のキャラクター表示ロジックを確認:
```typescript
// オフィスシーン: 商店街キャラは非表示
if (isOfficeScene) {
  if (charId === "woman_summer" || charId === "himan_pocchari05_man") {
    return null;
  }
}

// 商店街シーン: オフィスキャラは非表示
if (isShoppingScene) {
  if (charId === "businessman_old" || charId === "stand_businessman_ojisan") {
    return null;
  }
}
```

---

## コンテンツ表示（画像・テキスト）

### 画像を表示

セリフごとに`visual`フィールドで画像を指定：

```typescript
{
  id: 3,
  character: "zundamon",
  text: "これがインストール画面なのだ！",
  visual: {
    type: "image",
    src: "yasuko",  // フォルダ名指定。中の画像が自動解決される。
    animation: "fadeIn",
  },
}
```

### 画像のレイアウト設定
すべての画像は「高さ固定・横幅比率維持」で表示されます。
- 高さは黒板エリアの高さに合わせて 100% 固定されます。
- 横幅は画像のアスペクト比に合わせて自動調整されます。

### 引用元の自動表示

画像フォルダ内に `source.json` があれば、動画内で自動的に「引用: ドメイン名」が表示されます。

```
projects/{current}/content/
└── yasuko/
    ├── image.jpg       # 画像ファイル
    └── source.json     # 引用元情報
```

**source.json の例:**
```json
{
  "image_url": "https://example.com/image.jpg",
  "source_url": "https://example.com/article",
  "source_domain": "example.com",
  "query": "検索ワード",
  "fetched_at": "2025-02-12 10:30:00"
}
```

### 画像の自動取得（フォルダ管理 + 引用元保存）

`python scripts/fetch-images-for-project.py` を使うと：

1. **script.yaml から画像を抽出**: `visual.src` に指定された名前を検索ワードとして使用
2. **プレビュー表示**: 取得予定の画像と検索ワードを一覧表示
3. **ユーザー確認**: y（実行）/ n（キャンセル）/ edit（検索ワード編集）
4. **フォルダ管理で保存**: 各画像を `content/{フォルダ名}/image.jpg` に保存
5. **引用元情報を自動保存**: `source.json` に画像のソースURLを記録
6. **script.yaml を自動更新**: `src` をフォルダ名に書き換え

**使用例:**
```bash
python scripts/fetch-images-for-project.py

# 出力例:
# 📋 取得予定の画像リスト
# No.  フォルダ名                                検索ワード
# ------------------------------------------------------------
# 1    ドリームワークス_ロゴ                      ドリームワークス ロゴ
# 2    シュレック                                シュレック
#
# 🔍 この内容で画像を検索しますか？ (y/n/edit): edit
# ドリームワークス_ロゴ: [ドリームワークス ロゴ] → DreamWorks Animation logo
```

---

## 字幕の表示ルール

### 自動ページネーション
長いセリフは以下のルールで自動的に切り替わります：
- **句読点での分割**: `。` `、` `！` `？` などのタイミングでページをめくる。
- **2行表示**: 一度に表示されるのは最大2行までに制限。
- **音声同期**: 音声の長さに合わせて、適切なタイミングで字幕が送られる。

### テキストを表示

```typescript
{
  visual: {
    type: "text",
    text: "ポイント1",
    fontSize: 72,
    color: "#ffffff",
    animation: "bounce",
  },
}
```

### アニメーション

| animation | 効果 |
|-----------|------|
| `none` | アニメーションなし |
| `fadeIn` | フェードイン（デフォルト） |
| `slideUp` | 下から上へスライド |
| `slideLeft` | 右から左へスライド |
| `zoomIn` | 拡大しながら表示 |
| `bounce` | 弾むように表示 |

---

## BGM・効果音

### BGM設定

`src/data/script.ts`でBGMを設定：

```typescript
export const bgmConfig: BGMConfig = {
  src: "background.mp3",  // public/bgm/内のファイル
  volume: 0.3,
  loop: true,
};
```

### 効果音

セリフごとに`se`フィールドで効果音を指定：

```typescript
{
  id: 5,
  character: "zundamon",
  text: "ポイントはここなのだ！",
  se: {
    src: "chime.mp3",  // public/se/内のファイル
    volume: 0.8,
  },
}
```

### フォルダ構造

```
public/
├── bgm/           # 背景音楽
├── se/            # 効果音
├── images/        # キャラクター画像
└── backgrounds/   # 背景画像・動画
```

---

## Tips

### 二人で「バイバイ」を合わせる

```typescript
{
  id: 44,
  character: "metan",
  text: "バイバイ〜！",
  pauseAfter: 0,  // ← 間を0に
},
{
  id: 45,
  character: "zundamon",
  text: "バイバイなのだ〜！",
  pauseAfter: 60,
},
```

### 解説に必要な素材を指示する

スクリプトにコメントで記載：

```typescript
{
  id: 5,
  text: "こんな感じでインストールするのだ！",
  // <<ターミナルでbrew installを実行しているスクリーンショット>>
},
```

### コンテンツ表示のルール

- コンテンツは**画面全体を使って最大限大きく**表示
- 無駄な余白は作らない
- 字幕とキャラクターはコンテンツの上に重ねて表示

---

## Claude Code Skillの導入

Claude Codeをより効率的に使うために、専用Skillを導入できます：

```bash
mkdir -p ~/.claude/skills/remotion-video
curl -o ~/.claude/skills/remotion-video/SKILL.md \
  https://raw.githubusercontent.com/nyanko3141592/remotion-voicevox-template/master/SKILL.md
```

Skillを入れると：
- 「紹介動画を作りたい」と言うだけで適切なワークフローを案内
- 英語→カタカナ変換、音声生成の手順を熟知した状態で開始

---

## テロップ採用メモ（ProTelopCatalog）

- No.17 採用スタイル：`dekiru_otoko_gold_kozuka`
- フォント：`小塚明朝 Pr6N M`（`FONT_KOZUKA`）
- 構造：黒オーラ（ぼかし）→黒枠→金グラデ塗り→薄いハイライト
- 実装参照：`src/components/variety/ProTelopCatalog.tsx` の `DekiRuOtokoGoldKozukaTelop`
