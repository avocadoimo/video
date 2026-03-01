# ずんだもん動画制作システム - 技術仕様書

## 1. システム概要

このシステムは、ずんだもんと四国めたんの掛け合い動画を自動生成するためのツールです。

### 技術スタック
- **動画生成**: Remotion（React製動画フレームワーク）
- **音声合成**: VOICEVOX（無料の音声合成エンジン）
- **立ち絵**: PSDファイルからパーツ別に抽出
- **設定管理**: YAML形式の設定ファイル
- **画像取得**: Google Custom Search API / Playwright（スクリーンショット）

### 基本フロー
```
1. script.yaml にセリフと演出を記述
2. VOICEVOX で音声ファイルを生成
3. Remotion で動画をレンダリング
4. MP4ファイルとして出力
```

---

## 2. キャラクター設定

### ずんだもん
- **役割**: 説明役、ボケ担当
- **語尾**: 「〜なのだ」「〜のだ」
- **性格**: 元気、ちょっと抜けてる、専門知識は豊富
- **VOICEVOX話者ID**: 3（ずんだもん・ノーマル）

### 四国めたん
- **役割**: 聞き役、ツッコミ担当
- **語尾**: 「〜わ」「〜ね」「〜かしら？」
- **性格**: 落ち着いている、常識人、質問上手
- **VOICEVOX話者ID**: 2（四国めたん・ノーマル）

---

## 3. 立ち絵システム

### 表情バリエーション（ずんだもん: 18種類）

| 表情名 | 用途 | 目 | 口（閉じ） | 腕 |
|--------|------|-----|-----------|-----|
| mouth/normal | 通常会話 | 目セット | むふ | 基本 |
| happy | 嬉しい時 | にっこり | むふ | 基本 |
| excited | 大喜び | にっこり2 | むふ | 手を挙げる |
| surprised | 驚き | >< | むふ | 手を挙げる |
| shocked | 大驚き | 〇〇 | むふ | 手を挙げる |
| thinking | 考え中 | ジト目 | むふ | 考える |
| worried | 悩み | なごみ目 | むふ | 口元 |
| sad | 悲しい | UU | むふ | 基本 |
| pain | 苦しむ | >< | むふ | 苦しむ |
| angry | 怒り | ジト目 | むふ | 腰 |
| pleased | 嬉しそう | 細め目 | むふ | 基本 |
| love | 恋する | 細め目ハート | むふ | 胸元 |
| lookup | 上を見る | 上向き | むふ | 指差し |
| confused | 混乱 | ぐるぐる | むふ | 口元 |
| explain | 説明 | 目セット | むふ | 指差し+マイク |
| whisper | 内緒話 | 細め目 | むふ | ひそひそ |

### 表情バリエーション（めたん: 19種類）

| 表情名 | 用途 | 目 | 口（閉じ） | 腕 |
|--------|------|-----|-----------|-----|
| mouth/normal | 通常会話 | 目セット | む | 指差す+マイク |
| happy | 嬉しい時 | 目セット | む | 指差す+マイク |
| excited | 大喜び | 目セット | ほほえみ | 指差す+マイク |
| surprised | 驚き | >< | む | 手をかざす |
| shocked | 大驚き | ○○ | む | 手をかざす |
| thinking | 考え中 | 目セット | む | 口元に指 |
| worried | 悩み | 目閉じ | む | 口元に指 |
| worried2 | 深く悩む | 目閉じ2 | む | 口元に指 |
| sad | 悲しい | >< | む | 普通 |
| angry | 怒り | 目セット | む | 普通 |
| slightly_angry | ちょっと怒り | 目セット | む | 指差す |
| confused | 混乱 | ぐるぐる | む | 口元に指 |
| lookup | 見上げる | 見上げ | む | 指差す+マイク |
| whisper | 内緒話 | 目セット | む | ひそひそ |
| teasing | ぺろり | 目セット | ぺろり | 指差す+マイク |

### 口パクシステム
- 各表情に `_open.png`（口開き）と `_close.png`（口閉じ）がある
- 音声再生中は口パクアニメーションが自動適用
- 話していない時は `_close.png` を表示

---

## 4. スクリプト構造（script.yaml）

### 基本構造
```yaml
- id: 1                          # セリフID（連番）
  character: zundamon            # キャラクター（zundamon/metan）
  text: こんにちはなのだ！        # 音声生成用テキスト
  displayText: こんにちは！       # 字幕用（省略可、textと異なる場合）
  scene: 1                       # シーン番号
  pauseAfter: 10                 # セリフ後の間（フレーム数、30fps）
  emotion: happy                 # 表情（省略時はmouth/normal）
```

### ビジュアル要素（画像表示）
```yaml
- id: 5
  character: zundamon
  text: これがラーメンなのだ！
  visual:
    type: image                  # image または text
    src: "ramen.jpg"             # public/content/ 内のファイル
    animation: fadeIn            # fadeIn/slideUp/zoomIn/bounce
```

### ビジュアル要素（テキスト表示）
```yaml
- id: 10
  character: zundamon
  text: 第1位は…！
  visual:
    type: text
    text: 第1位
    fontSize: 120
    color: '#FFD700'
    animation: bounce
```

### 効果音（未実装だが構造は対応）
```yaml
- id: 15
  character: zundamon
  text: ドーン！
  se:
    src: "don.mp3"               # public/se/ 内のファイル
    volume: 0.8
```

### BGM設定（script.ts内）
```typescript
export const bgmConfig: BGMConfig = {
  src: "background.mp3",         // public/bgm/ 内のファイル
  volume: 0.3,
  loop: true,
};
```

---

## 5. 動画仕様

### 基本設定
- **解像度**: 1920×1080（フルHD）
- **フレームレート**: 30fps
- **出力形式**: MP4（H.264）

### レイアウト
```
┌─────────────────────────────────────────┐
│                                         │
│           ビジュアル領域                │
│        （画像・テキスト表示）           │
│                                         │
├─────────────────────────────────────────┤
│              字幕エリア                 │
├───────────────────┬─────────────────────┤
│                   │                     │
│    めたん立ち絵   │   ずんだもん立ち絵  │
│                   │                     │
└───────────────────┴─────────────────────┘
```

### キャラクター配置
- **めたん**: 画面左側
- **ずんだもん**: 画面右側
- 話しているキャラクターが前面に表示

---

## 6. 画像自動取得システム

### Google画像検索
```python
from scripts.fetch_images import fetch_image_for_topic

# キーワードで画像を検索してダウンロード
results = fetch_image_for_topic(
    topic="池袋 ラーメン 花田",
    method="search",
    num_images=1
)
# -> public/content/ に保存
# -> credits.json に引用元を記録
```

### スクリーンショット取得
```python
results = fetch_image_for_topic(
    topic="Twitterトップページ",
    method="screenshot",
    url="https://twitter.com"
)
```

### 引用元管理（credits.json）
```json
{
  "images": [
    {
      "filename": "20260207_132514_62f66b71.jpg",
      "topic": "麺処 花田 池袋 外観",
      "source_url": "https://tabelog.com/...",
      "source_domain": "tabelog.com",
      "method": "google_search"
    }
  ]
}
```

---

## 7. 制作ワークフロー

### 手順
1. **テーマ決定**: 動画のテーマを決める
2. **リサーチ**: WebSearchで情報収集
3. **画像取得**: fetch-images.pyで画像をダウンロード
4. **スクリプト作成**: script.yamlにセリフと演出を記述
5. **音声生成**: `npm run voices` でVOICEVOX音声を生成
6. **プレビュー**: `npm start` で確認
7. **動画出力**: `npm run build` でMP4出力

### コマンド一覧
```bash
npm run voices      # 音声生成
npm run sync-script # スクリプト同期
npm start           # プレビュー（http://localhost:3000）
npm run build       # 動画出力（out/video.mp4）
```

---

## 8. 現在の制限・改善ポイント

### 実装済み
- ✅ 基本の口パクアニメーション
- ✅ 18種類の表情切り替え
- ✅ 画像・テキストのビジュアル表示
- ✅ 画像の自動取得（Google検索/スクリーンショット）
- ✅ 引用元の自動記録

### 未実装・改善余地
- ❌ 効果音の挿入
- ❌ BGMの適用
- ❌ テロップのバリエーション（吹き出し、強調枠など）
- ❌ 字幕のスタイルバリエーション
- ❌ 画像表示時のズーム・パン効果
- ❌ 場面転換エフェクト
- ❌ キャラクターの動き（揺れ、ジャンプなど）

---

## 9. ファイル構成

```
remotion-voicevox-template/
├── config/
│   ├── script.yaml           # メインのセリフ・演出ファイル
│   ├── character-parts.yaml  # キャラクター表情設定
│   └── README.md             # 設定ガイド
├── public/
│   ├── images/
│   │   ├── zundamon/         # ずんだもん立ち絵（36枚）
│   │   └── metan/            # めたん立ち絵（38枚）
│   ├── content/              # コンテンツ画像
│   │   └── credits.json      # 引用元情報
│   ├── voices/               # 音声ファイル（自動生成）
│   ├── bgm/                  # BGMファイル（手動配置）
│   └── se/                   # 効果音ファイル（手動配置）
├── scripts/
│   ├── fetch-images.py       # 画像自動取得
│   ├── extract-psd-from-config.py  # PSD抽出
│   └── update-durations.py   # 音声長さ計測
├── src/
│   ├── data/script.ts        # スクリプトデータ（自動生成）
│   ├── components/           # Reactコンポーネント
│   └── config.ts             # 基本設定
└── out/
    └── video.mp4             # 出力動画
```

---

## 10. 改善のためのヒント

### 視聴者を引きつける要素
1. **冒頭のフック**: 最初の5秒で興味を引く
2. **テンポ**: 間延びしない、適切なpauseAfter設定
3. **ビジュアル変化**: 画像・テキストで視覚的に飽きさせない
4. **ボケとツッコミ**: 適度なギャグを挟む
5. **情報密度**: 1動画で3-5個の要点に絞る

### 表情の効果的な使い方
- **通常会話**: mouth（デフォルト）
- **ここぞという時**: happy, excited
- **ボケ時**: confused, shocked
- **ツッコミ時**: slightly_angry, angry
- **しんみり**: sad, worried

### 画像表示のタイミング
- 新しい話題の導入時
- 具体例を示す時
- 視聴者の理解を助ける時
- 長い説明の途中で視覚的変化を入れる

---

## 付録: スクリプト実例（池袋ラーメンランキング）

以下は実際に作成したスクリプトの全文です。構造や演出の参考にしてください。

```yaml
# 池袋ラーメンランキング - 博識ずんだもんのラーメン講座
- id: 1
  character: metan
  text: 今日は池袋のおいしいラーメン屋さんを紹介してもらうわ。
  scene: 1
  pauseAfter: 15
  visual:
    type: text
    text: 池袋ラーメンランキング
    fontSize: 80
    color: '#ffffff'
    animation: zoomIn

- id: 2
  character: zundamon
  text: 任せるのだ！僕は1日3食ラーメンを食べる、ラーメンの申し子なのだ！
  scene: 1
  pauseAfter: 10
  emotion: excited

- id: 3
  character: metan
  text: 3食…？健康面が心配なんだけど…
  scene: 1
  pauseAfter: 10
  emotion: worried

- id: 4
  character: zundamon
  text: ラーメンには野菜も入ってるから、むしろ健康的なのだ！
  scene: 1
  pauseAfter: 10
  emotion: explain

- id: 5
  character: metan
  text: その理論はおかしいわ…
  scene: 1
  pauseAfter: 15
  emotion: slightly_angry

# シーン2: 第3位
- id: 6
  character: zundamon
  text: では、第3位から発表するのだ！
  scene: 2
  pauseAfter: 10
  emotion: excited
  visual:
    type: text
    text: 第3位
    fontSize: 120
    color: '#FFD700'
    animation: bounce

- id: 7
  character: zundamon
  text: 麺屋フルル！ハワイアンな雰囲気の塩ラーメンの名店なのだ！
  scene: 2
  pauseAfter: 10
  emotion: happy
  visual:
    type: image
    src: "20260207_132541_58b9fc6a.jpg"
    animation: fadeIn

# ... （中略）

# シーン5: まとめ・エンディング
- id: 41
  character: zundamon
  text: というわけで、池袋ラーメンランキングだったのだ！
  scene: 5
  pauseAfter: 10
  emotion: happy
  visual:
    type: text
    text: まとめ
    fontSize: 80
    color: '#ffffff'
    animation: fadeIn

- id: 55
  character: zundamon
  text: バイバイなのだ！今日の夜ご飯もラーメンなのだ！
  scene: 5
  pauseAfter: 30
  emotion: excited
  visual:
    type: text
    text: ご視聴ありがとうございました
    fontSize: 60
    color: '#ffffff'
    animation: fadeIn
```

### スクリプトのポイント解説

1. **冒頭のフック**: 「1日3食ラーメン」という極端なボケで興味を引く
2. **ランキング形式**: 視聴者が最後まで見たくなる構成
3. **表情の使い分け**: 説明時はexplain、ボケ時はsad/love、ツッコミ時はworried/slightly_angry
4. **ビジュアル切り替え**: 各店舗で外観→ラーメン画像の流れ
5. **pauseAfterの調整**: シーン切り替え前は15フレーム、通常は10フレーム
6. **オチ**: ずんだ餅の妖精であることを忘れていたというボケで締め