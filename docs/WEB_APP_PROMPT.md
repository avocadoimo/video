# ずんだもん動画制作 Web アプリケーション 要件定義

## プロジェクト概要

ずんだもんと四国めたんの掛け合い動画用の台本を、直感的なUIで作成できるWebアプリケーション。
作成した台本は Claude Code でそのまま実装可能な形式で出力される。

---

## 技術スタック

### フロントエンド
- **React** + **TypeScript**
- **Tailwind CSS** (スタイリング)
- **Zustand** (状態管理)
- **React Hook Form** (フォーム管理)

### バックエンド
- **Node.js** + **Express**
- **Claude API** (Anthropic API) - トーク生成・提案機能
- **CORS** 対応

### データ保存
- **LocalStorage** (ブラウザ内保存)
- **JSON Export/Import** (ファイル入出力)

---

## 主要機能

### 1. トークテーマ入力と提案 (AI活用)

**画面**: テーマ入力フォーム

#### UI構成
```
┌─────────────────────────────────────────┐
│ 🎬 トークテーマを入力                    │
├─────────────────────────────────────────┤
│                                         │
│  テーマ: [___________________________]  │
│                                         │
│  ジャンル: [ ランキング ▼ ]             │
│            - ランキング                  │
│            - 解説                        │
│            - 比較                        │
│            - ストーリー                  │
│                                         │
│  ターゲット: [____________________]      │
│  例: 新社会人、学生、主婦 など           │
│                                         │
│  尺の目安: [ 3分 ▼ ]                    │
│            - 1分、2分、3分、5分          │
│                                         │
│  [🤖 AIに提案してもらう]                │
│                                         │
└─────────────────────────────────────────┘
```

#### AIによる提案内容
Claude API を使って以下を生成：
1. **トークポイント案** (3-5個)
2. **盛り上がる展開案**
3. **使える画像キーワード**
4. **適切な効果音**

**APIリクエスト例**:
```javascript
const prompt = `
あなたはずんだもんとめたんの掛け合い動画の脚本家です。

# トークテーマ
${theme}

# ジャンル
${genre}

# ターゲット
${target}

# 尺の目安
${duration}分

以下の形式で提案してください：

1. トークポイント案（3-5個）
2. 盛り上がる展開案
3. 使える画像キーワード（5-10個）
4. 適切な効果音のタイミング

JSONで出力してください。
`;

const response = await fetch('/api/suggest-theme', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt })
});
```

#### 提案結果の表示
```
┌─────────────────────────────────────────┐
│ 💡 AIからの提案                          │
├─────────────────────────────────────────┤
│                                         │
│ 📌 トークポイント                        │
│  1. アクセスの良さ                       │
│  2. 家賃相場                            │
│  3. 周辺施設の充実度                     │
│  4. 街の雰囲気                          │
│  5. 注意点                              │
│                                         │
│ 🎭 展開案                               │
│  - ランキング形式で発表                  │
│  - 各町の特徴をずんだもんが説明          │
│  - めたんが質問やツッコミ                │
│                                         │
│ 🖼️ 画像キーワード                       │
│  中野駅、赤羽 居酒屋、吉祥寺駅...       │
│                                         │
│ 🔊 効果音                               │
│  - オープニング: ジャジャーン            │
│  - ランキング発表: ドラムロール          │
│  - 登場時: きらーん                     │
│                                         │
│  [この提案を採用]  [再生成]             │
│                                         │
└─────────────────────────────────────────┘
```

---

### 2. ステップ式台本作成ウィザード

**ステップ1 → ステップ2 → ステップ3** の流れで台本を作成

#### ステップ1: 会話の流れを決める

```
┌─────────────────────────────────────────┐
│ ステップ 1/3: 会話の流れを決める          │
├─────────────────────────────────────────┤
│                                         │
│ シーン構成（ドラッグで並び替え可能）      │
│                                         │
│  ┌─ シーン 1: オープニング            │
│  │  目的: テーマ紹介                   │
│  │  話者: めたん → ずんだもん          │
│  │  [編集] [削除]                     │
│  └─────────────────────────────       │
│                                         │
│  ┌─ シーン 2: 第5位発表               │
│  │  目的: 中野を紹介                   │
│  │  話者: ずんだもん中心               │
│  │  [編集] [削除]                     │
│  └─────────────────────────────       │
│                                         │
│  [+ シーンを追加]                       │
│                                         │
│  [🤖 AIに会話の流れを提案してもらう]     │
│                                         │
│  [← 戻る]  [次へ →]                    │
│                                         │
└─────────────────────────────────────────┘
```

**AI提案機能**:
Claude API でシーン構成を生成し、ユーザーが編集可能

#### ステップ2: セリフを作成する

```
┌─────────────────────────────────────────┐
│ ステップ 2/3: セリフを作成              │
├─────────────────────────────────────────┤
│                                         │
│ シーン 1: オープニング                   │
│                                         │
│ ┌─ セリフ 1 ─────────────────────────┐ │
│ │ キャラ: [めたん ▼]                  │ │
│ │ セリフ: [今日は東京勤務の新社会人に...│ │
│ │ 表情:   [happy ▼]                  │ │
│ │ 画像:   [なし ▼]                   │ │
│ │ SE:     [ジャジャーン.mp3 ▼]       │ │
│ │ [🤖 セリフ提案] [削除]             │ │
│ └────────────────────────────────────┘ │
│                                         │
│ ┌─ セリフ 2 ─────────────────────────┐ │
│ │ キャラ: [ずんだもん ▼]              │ │
│ │ セリフ: [___________________________│ │
│ │ [🤖 AIに続きを書いてもらう]         │ │
│ └────────────────────────────────────┘ │
│                                         │
│ [+ セリフを追加]                        │
│                                         │
│ [← 戻る]  [次へ →]                     │
│                                         │
└─────────────────────────────────────────┘
```

**AI機能**:
- **セリフ提案**: 前後の文脈から自然なセリフを生成
- **続きを書く**: 会話の流れを汲んで次のセリフを提案

#### ステップ3: ビジュアル・演出を追加

```
┌─────────────────────────────────────────┐
│ ステップ 3/3: ビジュアル・演出を追加     │
├─────────────────────────────────────────┤
│                                         │
│ 🖼️ 画像の割り当て                       │
│                                         │
│ ┌─ セリフ 6: 中野を紹介 ───────────────┐│
│ │ 画像: [nakano.jpg を選択 ▼]         ││
│ │       [🔍 自動検索]                 ││
│ │                                     ││
│ │ アニメーション: [fadeIn ▼]          ││
│ │                                     ││
│ │ プレビュー: [画像プレビュー表示]     ││
│ └────────────────────────────────────┘│
│                                         │
│ 🔊 効果音の割り当て                      │
│                                         │
│ ┌─ セリフ 1: オープニング ─────────────┐│
│ │ SE: [ジャジャーン.mp3 ▼]            ││
│ │ 音量: [━━━●━━━━━━] 70%            ││
│ └────────────────────────────────────┘│
│                                         │
│ [🤖 画像・SEを自動提案]                 │
│                                         │
│ [← 戻る]  [完成！エクスポート →]        │
│                                         │
└─────────────────────────────────────────┘
```

**AI機能**:
- **画像自動提案**: セリフ内容から適切な画像キーワードを提案
- **SE自動提案**: シーンの雰囲気に合った効果音を提案

---

### 3. 必要な画像の提案機能

```
┌─────────────────────────────────────────┐
│ 📸 必要な画像リスト                      │
├─────────────────────────────────────────┤
│                                         │
│ 台本から自動抽出された画像:              │
│                                         │
│ ☐ nakano (中野駅)                       │
│   検索ワード: 中野駅 北口                │
│   [プレビュー] [ダウンロード]           │
│                                         │
│ ☐ nakano_broadway (中野ブロードウェイ)   │
│   検索ワード: 中野ブロードウェイ 外観     │
│   [プレビュー] [ダウンロード]           │
│                                         │
│ ☐ akabane (赤羽駅)                      │
│   検索ワード: 赤羽駅 東口                │
│   [プレビュー] [ダウンロード]           │
│                                         │
│ [📥 一括ダウンロードスクリプト生成]      │
│ [📋 画像リストをコピー]                  │
│                                         │
└─────────────────────────────────────────┘
```

**生成される画像取得スクリプト**:
```python
# このスクリプトをコピーして実行
searches = [
    ("nakano", "中野駅 北口"),
    ("nakano_broadway", "中野ブロードウェイ 外観"),
    ("akabane", "赤羽駅 東口"),
    # ...
]
```

---

### 4. Remotion 拡張機能の提案

```
┌─────────────────────────────────────────┐
│ 💡 Remotion 機能提案                     │
├─────────────────────────────────────────┤
│                                         │
│ 🎨 デザイン提案                          │
│                                         │
│ ☐ ランキング用カウントダウン演出         │
│   第5位 → 第4位 → ... のアニメーション   │
│                                         │
│ ☐ 画面分割（ピクチャーインピクチャー）   │
│   キャラクターと画像を同時表示           │
│                                         │
│ ☐ グラフ・チャート表示                   │
│   家賃相場の比較グラフなど               │
│                                         │
│ ☐ テキストアニメーション強化             │
│   タイトルが飛び出すような演出           │
│                                         │
│ 🎬 エフェクト提案                        │
│                                         │
│ ☐ トランジション効果                     │
│   シーン切り替えをスムーズに             │
│                                         │
│ ☐ パーティクルエフェクト                 │
│   1位発表時に紙吹雪                     │
│                                         │
│ ☐ ズーム・パン効果                       │
│   画像に動きをつける                     │
│                                         │
│ [選択した機能の実装コードを生成]         │
│                                         │
└─────────────────────────────────────────┘
```

---

### 5. Claude Code 連携機能（最重要）

#### エクスポート形式

##### 形式1: YAML形式（標準）

```yaml
# このファイルを config/script.yaml に保存して
# npm run sync-script を実行

bgm:
  src: "かえるのピアノ.mp3"
  volume: 0.15
  loop: true

lines:
- id: 1
  character: metan
  text: 今日は東京勤務の新社会人におすすめの、住みやすい町ランキングを紹介してもらうわ。
  scene: 1
  pauseAfter: 5
  emotion: happy
  visual:
    type: text
    text: 新社会人向け住みやすい町TOP5
    fontSize: 70
    color: '#ffffff'
    animation: zoomIn
  se:
    src: "ジャジャーン.mp3"
    volume: 0.7
# ... 以下続く
```

##### 形式2: Claude Code プロンプト形式

```markdown
# ずんだもん動画制作指示

以下の台本でずんだもん動画を作成してください。

## プロジェクト情報
- タイトル: 新社会人向け住みやすい町ランキング TOP5
- ジャンル: ランキング
- 尺: 約3分

## 必要な画像
以下の画像を取得してください（scripts/download-images.py を編集）:

```python
searches = [
    ("nakano", "中野駅 北口"),
    ("nakano_broadway", "中野ブロードウェイ 外観"),
    ("akabane", "赤羽駅 東口"),
    # ... 全10個
]
```

## 台本（YAML形式）

```yaml
# 上記のYAML形式の台本
```

## 実行手順

1. プロジェクト作成
```bash
npm run create-project "新社会人向け住みやすい町ランキング"
```

2. 画像取得
```bash
python scripts/download-images.py
```

3. 台本を config/script.yaml に保存

4. ビルド
```bash
npm run voices
node scripts/get-durations.js
npm run sync-script
npm run render
```

## その他の指示
- pauseAfter は 5 フレームに統一
- 画像サイズは標準設定を使用
- BGM: かえるのピアノ.mp3 (volume: 0.15)
```

#### エクスポートUI

```
┌─────────────────────────────────────────┐
│ 📤 エクスポート                          │
├─────────────────────────────────────────┤
│                                         │
│ 出力形式:                                │
│                                         │
│ ○ YAML形式（config/script.yaml）        │
│   標準的なYAML形式でエクスポート          │
│                                         │
│ ○ Claude Code プロンプト形式             │
│   Claude Code に直接貼り付けられる        │
│   完全な実行手順付き                     │
│                                         │
│ ○ JSON形式（開発者向け）                 │
│   構造化データとして保存                 │
│                                         │
│ 含めるデータ:                            │
│ ☑ 台本（セリフ）                        │
│ ☑ 画像リスト・検索ワード                │
│ ☑ 効果音設定                            │
│ ☑ 実行手順                              │
│ ☑ download-images.py スクリプト         │
│                                         │
│ [📋 クリップボードにコピー]              │
│ [💾 ファイルとしてダウンロード]          │
│                                         │
└─────────────────────────────────────────┘
```

---

## データ構造

### プロジェクトデータ型定義

```typescript
interface Project {
  id: string;
  title: string;
  theme: string;
  genre: 'ranking' | 'explanation' | 'comparison' | 'story';
  target: string;
  duration: number; // 分
  createdAt: string;
  updatedAt: string;

  // ステップ1: 会話の流れ
  scenes: Scene[];

  // ステップ2: セリフ
  lines: ScriptLine[];

  // ステップ3: ビジュアル
  images: ImageAsset[];
  soundEffects: SoundEffectAsset[];

  // BGM設定
  bgm: BGMConfig;

  // AI提案履歴
  aiSuggestions: AISuggestion[];
}

interface Scene {
  id: number;
  title: string;
  purpose: string; // 目的・役割
  mainSpeaker: 'zundamon' | 'metan' | 'both';
  background: 'solid' | 'gradient';
}

interface ScriptLine {
  id: number;
  sceneId: number;
  character: 'metan' | 'zundamon';
  text: string;
  displayText?: string; // 英語表示用
  emotion: string;
  pauseAfter: number;

  // ビジュアル
  visual?: {
    type: 'image' | 'text' | 'none';
    src?: string;
    text?: string;
    fontSize?: number;
    color?: string;
    animation?: 'fadeIn' | 'slideUp' | 'slideLeft' | 'zoomIn' | 'bounce';
  };

  // 効果音
  se?: {
    src: string;
    volume: number;
  };
}

interface ImageAsset {
  key: string; // ファイル名のキー（nakano, akabane など）
  searchQuery: string; // 検索キーワード
  fileName?: string; // 実際のファイル名
  usedInLines: number[]; // 使用されているセリフID
}

interface SoundEffectAsset {
  fileName: string;
  displayName: string;
  category: 'opening' | 'transition' | 'emphasis' | 'ending';
}

interface BGMConfig {
  src: string;
  volume: number;
  loop: boolean;
}

interface AISuggestion {
  type: 'theme' | 'flow' | 'dialogue' | 'visual';
  prompt: string;
  response: any;
  timestamp: string;
  accepted: boolean;
}
```

---

## API エンドポイント設計

### バックエンドAPI

```typescript
// プロジェクト管理
POST   /api/projects              // プロジェクト作成
GET    /api/projects              // プロジェクト一覧取得
GET    /api/projects/:id          // プロジェクト取得
PUT    /api/projects/:id          // プロジェクト更新
DELETE /api/projects/:id          // プロジェクト削除

// AI機能（Claude API連携）
POST   /api/ai/suggest-theme      // テーマから提案生成
POST   /api/ai/suggest-flow       // 会話の流れ生成
POST   /api/ai/suggest-dialogue   // セリフ提案
POST   /api/ai/suggest-visual     // ビジュアル提案
POST   /api/ai/continue-dialogue  // セリフの続きを生成

// エクスポート
POST   /api/export/yaml           // YAML形式でエクスポート
POST   /api/export/claude-prompt  // Claude Code プロンプト生成
POST   /api/export/download-script // download-images.py 生成

// アセット管理
GET    /api/assets/sound-effects  // 利用可能な効果音一覧
GET    /api/assets/bgm            // 利用可能なBGM一覧
GET    /api/assets/emotions       // 利用可能な表情一覧
```

### Claude API 統合例

```typescript
// server/services/claudeService.ts

import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function suggestTheme(input: {
  theme: string;
  genre: string;
  target: string;
  duration: number;
}) {
  const prompt = `
あなたはずんだもんとめたんの掛け合い動画の脚本家です。

# トークテーマ
${input.theme}

# ジャンル
${input.genre}

# ターゲット
${input.target}

# 尺の目安
${input.duration}分

以下をJSON形式で提案してください：

{
  "talkPoints": ["ポイント1", "ポイント2", ...],
  "developmentIdeas": ["展開案1", "展開案2", ...],
  "imageKeywords": ["キーワード1", "キーワード2", ...],
  "soundEffects": [
    { "timing": "オープニング", "effect": "ジャジャーン.mp3" },
    ...
  ]
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: prompt
    }]
  });

  const content = message.content[0];
  if (content.type === 'text') {
    return JSON.parse(content.text);
  }

  throw new Error('Unexpected response format');
}

export async function suggestDialogue(context: {
  previousLines: ScriptLine[];
  currentCharacter: 'metan' | 'zundamon';
  sceneContext: string;
}) {
  const prompt = `
これまでの会話:
${context.previousLines.map(l => `${l.character}: ${l.text}`).join('\n')}

次は${context.currentCharacter}のセリフです。
シーンの状況: ${context.sceneContext}

自然で面白いセリフを3つ提案してください。
${context.currentCharacter === 'zundamon' ? '語尾は「〜なのだ」' : '語尾は「〜わ」「〜ね」'}

JSON形式:
{
  "suggestions": [
    { "text": "セリフ1", "emotion": "happy" },
    { "text": "セリフ2", "emotion": "excited" },
    { "text": "セリフ3", "emotion": "thinking" }
  ]
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 1000,
    messages: [{
      role: 'user',
      content: prompt
    }]
  });

  const content = message.content[0];
  if (content.type === 'text') {
    return JSON.parse(content.text);
  }

  throw new Error('Unexpected response format');
}
```

---

## UI/UXの詳細仕様

### レスポンシブデザイン
- デスクトップ: 1200px以上
- タブレット: 768px - 1199px
- モバイル: 767px以下

### カラースキーム
```css
:root {
  /* プライマリー */
  --primary: #10b981;      /* エメラルドグリーン */
  --primary-dark: #059669;

  /* セカンダリー */
  --secondary: #8b5cf6;    /* バイオレット */

  /* キャラクターカラー */
  --zundamon: #8bc34a;     /* ずんだもんグリーン */
  --metan: #ec407a;        /* めたんピンク */

  /* ニュートラル */
  --bg: #f9fafb;
  --surface: #ffffff;
  --border: #e5e7eb;
  --text: #111827;
  --text-secondary: #6b7280;
}
```

### アニメーション
- ページ遷移: 300ms ease-in-out
- ホバーエフェクト: 150ms ease
- モーダル表示: 200ms ease-out

---

## エクスポート仕様詳細

### Claude Code プロンプト形式の完全版

```markdown
# ずんだもん動画制作依頼

プロジェクト管理システムを使って、以下の内容で動画を作成してください。

## プロジェクト情報

- **タイトル**: ${project.title}
- **テーマ**: ${project.theme}
- **ジャンル**: ${project.genre}
- **ターゲット**: ${project.target}
- **尺**: 約${project.duration}分

## 作業手順

### 1. プロジェクト作成

\`\`\`bash
cd C:\\Users\\s_tsu\\remotion-voicevox-template
npm run create-project "${project.title}"
\`\`\`

### 2. 画像取得スクリプトを編集

\`scripts/download-images.py\` の \`searches\` リストを以下に置き換えてください：

\`\`\`python
searches = [
${project.images.map(img => `    ("${img.key}", "${img.searchQuery}"),`).join('\n')}
]
\`\`\`

### 3. 画像を取得

\`\`\`bash
python scripts/download-images.py
\`\`\`

### 4. プロジェクトを切り替え

\`\`\`bash
npm run switch-project "${project.title}-$(date +%Y%m%d)"
\`\`\`

### 5. 台本を保存

以下の内容を \`config/script.yaml\` に保存してください：

\`\`\`yaml
${generateYAML(project)}
\`\`\`

### 6. 音声生成とビルド

\`\`\`bash
# 音声生成
npm run voices

# duration反映
node scripts/get-durations.js
npm run sync-script

# プレビュー確認
npm start

# 動画出力
npm run render

# アセット保存
npm run save-assets
\`\`\`

## 完成

動画は以下に保存されます：
\`projects/${project.title}-日付/out/${project.title}.mp4\`

## 補足

- pauseAfter は基本 5 フレームで統一しています
- 画像サイズは SceneVisuals.tsx の標準設定を使用
- BGM: ${project.bgm.src} (volume: ${project.bgm.volume})

何か問題があれば、トラブルシューティングセクションを参照してください：
\`~/.claude/skills/zundamon-video/SKILL.md\`
```

---

## 実装の優先順位

### Phase 1: 基本機能（MVP）
1. プロジェクト作成・保存・読み込み
2. ステップ1: シーン構成
3. ステップ2: セリフ作成（手動入力）
4. YAML形式エクスポート
5. LocalStorage 保存

### Phase 2: AI統合
1. Claude API 接続
2. テーマ提案機能
3. セリフ提案機能
4. 会話の流れ生成

### Phase 3: 高度な機能
1. 画像・SE自動提案
2. Claude Code プロンプト生成
3. Remotion 拡張機能提案
4. プレビュー機能

### Phase 4: UX改善
1. ドラッグ&ドロップ
2. キーボードショートカット
3. アンドゥ・リドゥ
4. バージョン管理

---

## 開発環境セットアップ

### 必要な環境変数

```env
# .env
ANTHROPIC_API_KEY=your_api_key_here
PORT=3000
NODE_ENV=development
```

### 起動コマンド

```bash
# フロントエンド（開発サーバー）
npm run dev

# バックエンド
npm run server

# 両方同時起動
npm run start:all
```

---

## セキュリティ考慮事項

1. **API キーの保護**
   - フロントエンドに API キーを含めない
   - バックエンド経由で Claude API を呼び出す

2. **CORS設定**
   - 適切なオリジン制限

3. **入力のサニタイゼーション**
   - XSS対策
   - SQL インジェクション対策（将来的にDB使用時）

4. **レート制限**
   - Claude API の呼び出し回数制限

---

## テスト戦略

### ユニットテスト
- AI プロンプト生成ロジック
- データ変換処理
- バリデーション

### 統合テスト
- Claude API 連携
- エクスポート機能
- LocalStorage 保存・読み込み

### E2Eテスト
- 完全なワークフロー（作成→エクスポート→Claude Code実行）

---

## パフォーマンス最適化

1. **レンダリング最適化**
   - React.memo の活用
   - 仮想スクロール（セリフ一覧）

2. **API呼び出し最適化**
   - デバウンス処理
   - キャッシング

3. **バンドルサイズ削減**
   - コード分割
   - 遅延読み込み

---

## 今後の拡張可能性

1. **マルチユーザー対応**
   - アカウント機能
   - クラウド保存

2. **テンプレート機能**
   - ランキング動画テンプレート
   - 解説動画テンプレート

3. **コラボレーション機能**
   - リアルタイム共同編集
   - コメント機能

4. **分析機能**
   - セリフ数分析
   - 尺の自動計算
   - キャラクターバランス分析

---

## まとめ

このWebアプリケーションは、ずんだもん動画制作のワークフローを劇的に改善します：

✅ **直感的なUI** でプログラミング不要
✅ **AI支援** で創作をサポート
✅ **Claude Code 完全連携** でシームレスな実装
✅ **拡張可能な設計** で将来の機能追加に対応

このプロンプトを使って、開発を開始してください。
