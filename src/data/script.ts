import { CharacterId } from "../config";

// アニメーションの型定義
export type AnimationType = "none" | "fadeIn" | "slideUp" | "slideLeft" | "zoomIn" | "bounce" | "pop" | "float";

// チャートの型定義
export type ChartType = "bar" | "line" | "barLine" | "pie";

export interface ChartData {
  title?: string;
  labels: string[];
  bars?: {
    label: string;
    values: number[];
    color?: string;
  };
  line?: {
    label: string;
    values: number[];
    color?: string;
  };
}

// ビジュアルの型定義
export interface VisualContent {
  type: "image" | "text" | "chart" | "none";
  src?: string;
  text?: string;
  fontSize?: number;
  color?: string;
  animation?: AnimationType;
  sourceCitation?: string; // 引用元URL
  // チャート用
  chartType?: ChartType;
  chartData?: ChartData;
}

// 効果音の型定義
export interface SoundEffect {
  src: string;
  volume?: number;
}

// BGM設定
export interface BGMConfig {
  src: string;
  volume?: number;
  loop?: boolean;
}

// BGM設定（動画全体で使用）
// プロジェクトの音声ディレクトリの絶対パス（音声ファイルの参照に使用）
export const PROJECT_VOICES_DIR: string = "C:/Users/s_tsu/Downloads/remotion-voicevox-template/projects/超かぐや姫討論-20260226-20260226/voices";

export const bgmConfig: BGMConfig | null = "Trick_style.mp3";

// セリフデータの型定義
export interface ScriptLine {
  id: number;
  character: CharacterId;
  text: string;
  displayText?: string;
  scene: number;
  voiceFile: string;
  durationInFrames: number;
  pauseAfter: number;
  emotion?: string;
  visual?: VisualContent;
  se?: SoundEffect;
  subtitleStyle?: string;
  talkTheme?: string;
  animation?: {
    type: "zoom_in" | "zoom_out" | "shake" | "slide_in_left" | "slide_in_right" | "jump" | "tilt" | "spin" | "float" | "slam_in" | "peek_left" | "peek_right" | "slide_out_left";
    duration?: number;
    intensity?: number;
    delay?: number;
  };
  camera?: {
    type: "zoom_in" | "zoom_out" | "pan_left" | "pan_right" | "shake";
    target?: string;
    intensity?: number;
    duration?: number;
  };
}

// シーン定義
export interface SceneInfo {
  id: number;
  title: string;
  background: string;
}

export const scenes: SceneInfo[] = [
  {
    "id": "scene1",
    "title": "シーン scene1",
    "background": "news_vtr"
  },
  {
    "id": "scene2",
    "title": "シーン scene2",
    "background": "room"
  },
  {
    "id": "scene3",
    "title": "シーン scene3",
    "background": "discussion"
  },
  {
    "id": "scene4",
    "title": "シーン scene4",
    "background": "discussion"
  },
  {
    "id": "scene5",
    "title": "シーン scene5",
    "background": "discussion"
  },
  {
    "id": "scene6",
    "title": "シーン scene6",
    "background": "discussion"
  },
  {
    "id": "scene7",
    "title": "シーン scene7",
    "background": "discussion"
  },
  {
    "id": "scene8",
    "title": "シーン scene8",
    "background": "discussion"
  },
  {
    "id": "scene9",
    "title": "シーン scene9",
    "background": "room"
  }
];

// このファイルは config/script.yaml から自動生成されます
// 編集する場合は config/script.yaml を編集して npm run sync-script を実行してください
export const scriptData: ScriptLine[] = [
  {
    "id": 1,
    "scene": "scene1",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "2026年2月。日本の映画界に、前代未聞の事態が起きています。",
    "visual": {
      "src": "content/31/スクリーンショット 2026-02-19 013053.png",
      "type": "image"
    },
    "se": "ニュースタイトル表示3.mp3",
    "animation": {
      "type": "zoom_in",
      "duration": 30,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "01_tsumugi.wav",
    "durationInFrames": 154
  },
  {
    "id": 2,
    "scene": "scene1",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "通常200館規模で行われる全国ロードショー。しかし、その映画はたった19館で封切られました。しかも……",
    "visual": {
      "src": "content/13/HAZH8NjbgAAu1cm.jpg",
      "type": "image"
    },
    "telop": {
      "text": "全国公開わずか【19館】",
      "styleId": "gorgeous_gold_shadow",
      "position": "bottom"
    },
    "animation": {
      "type": "tilt",
      "duration": 30,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "02_tsumugi.wav",
    "durationInFrames": 201
  },
  {
    "id": 3,
    "scene": "scene1",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "すでに1ヶ月前から、Netflixで誰でも見られる状態だったのです。それにも関わらず……！",
    "visual": {
      "src": "content/5/HBcxLNgbwAAYLAV.jpg",
      "type": "image"
    },
    "telop": {
      "text": "Netflixで【世界独占配信済み】",
      "styleId": "gorgeous_gold_shadow",
      "position": "bottom"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 25,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "03_tsumugi.wav",
    "durationInFrames": 165
  },
  {
    "id": 4,
    "scene": "scene1",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "週末動員ランキング全国5位！初動4日間で興行収入2億9122万円！そして満席続出、着席率驚異の96.4パーセント！",
    "visual": {
      "src": "content/5/HBcxLNgbwAAYLAV.jpg",
      "type": "image"
    },
    "telop": {
      "text": "満席続出！着席率驚異の【96.4%】！",
      "styleId": "gorgeous_gold_shadow",
      "position": "bottom"
    },
    "animation": {
      "type": "shake",
      "duration": 20,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "04_tsumugi.wav",
    "durationInFrames": 295
  },
  {
    "id": 5,
    "scene": "scene1",
    "character": "tsumugi",
    "emotion": "excited",
    "text": "家で無料で見られるはずの映画に、人々が殺到！常識を根底から覆す大ヒットを記録している、その作品の名は……！",
    "visual": {
      "src": "content/34/hq720.jpg",
      "type": "image"
    },
    "telop": {
      "text": "前代未聞の大ヒット",
      "styleId": "variety_split_burst_31",
      "position": "center"
    },
    "se": "ドンドンパフパフ.mp3",
    "animation": {
      "type": "jump",
      "duration": 20,
      "intensity": 1.2
    },
    "pauseAfter": 5,
    "voiceFile": "05_tsumugi.wav",
    "durationInFrames": 223
  },
  {
    "id": 6,
    "scene": "scene1",
    "character": "tsumugi",
    "emotion": "excited",
    "text": "映画『超かぐや姫！』！",
    "visual": {
      "src": "content/39/Key-visual_1200x628.jpg",
      "type": "image"
    },
    "telop": {
      "text": "映画『超かぐや姫！』",
      "styleId": "variety_split_burst_31",
      "position": "center"
    },
    "se": "ラッパのファンファーレ.mp3",
    "animation": {
      "type": "slam_in",
      "duration": 18,
      "intensity": 1.3
    },
    "pauseAfter": 10,
    "voiceFile": "06_tsumugi.wav",
    "durationInFrames": 52
  },
  {
    "id": 7,
    "scene": "scene2",
    "character": "tsumugi",
    "emotion": "excited",
    "text": "みなさん、こんばんは！春日部つむぎです！今夜の『ENTAME JUDGE』は、いま日本中で最も熱狂と議論を呼んでいる映画『超かぐや姫！』を大解剖します！",
    "se": "歓声と拍手.mp3",
    "animation": {
      "type": "slide_in_right",
      "duration": 20
    },
    "pauseAfter": 5,
    "voiceFile": "07_tsumugi.wav",
    "durationInFrames": 364
  },
  {
    "id": 8,
    "scene": "scene2",
    "character": "tsumugi",
    "emotion": "happy",
    "text": "山下清悟監督の初長編作であり、ボカロ黎明期のクリエイター陣が集結した本作。数字だけ見れば歴史的な大ヒットですが……実はレビューサイトでは評価が真っ二つに割れているんです！",
    "animation": {
      "type": "float",
      "duration": 40,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "08_tsumugi.wav",
    "durationInFrames": 335
  },
  {
    "id": 9,
    "scene": "scene2",
    "character": "tsumugi",
    "emotion": "surprised",
    "text": "『平成オタクへの賛歌だ』『アニメ映画の頂点！』と人生のベストに挙げる人がいる一方で、『中身がスッッッカスカ』『ノリだけで置いてけぼりにされた』という厳しい意見も多数上がっています。",
    "se": "ショック1.mp3",
    "animation": {
      "type": "shake",
      "duration": 25,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "09_tsumugi.wav",
    "durationInFrames": 328
  },
  {
    "id": 10,
    "scene": "scene2",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "そこで今夜はずばり！この作品は歴史に残る『傑作』なのか、それとも勢いだけの『駄作』なのか！お二人の論客に徹底討論していただきます！",
    "animation": {
      "type": "zoom_in",
      "duration": 25,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "10_tsumugi.wav",
    "durationInFrames": 309
  },
  {
    "id": 11,
    "scene": "scene2",
    "character": "tsumugi",
    "emotion": "happy",
    "text": "傑作派・ずんだもん！",
    "se": "ジャン！.mp3",
    "animation": {
      "type": "jump",
      "duration": 15,
      "intensity": 1
    },
    "pauseAfter": 5,
    "voiceFile": "11_tsumugi.wav",
    "durationInFrames": 53
  },
  {
    "id": 12,
    "scene": "scene2",
    "character": "zundamon",
    "emotion": "excited",
    "text": "ずんだもんだのだ！この映画は、2000年代のボカロ文化、VTuber、配信、VR……平成から令和のオタクカルチャーを全部乗せした『アニメ映画の到達点』なのだ！間違いなく傑作なのだ！",
    "animation": {
      "type": "slam_in",
      "duration": 18,
      "intensity": 1.1
    },
    "pauseAfter": 5,
    "voiceFile": "12_zundamon.wav",
    "durationInFrames": 438
  },
  {
    "id": 13,
    "scene": "scene2",
    "character": "tsumugi",
    "emotion": "happy",
    "text": "駄作派・あんこもん！",
    "se": "ジャン！.mp3",
    "animation": {
      "type": "jump",
      "duration": 15,
      "intensity": 1
    },
    "pauseAfter": 5,
    "voiceFile": "13_tsumugi.wav",
    "durationInFrames": 48,
    "visual": {
      "type": "image",
      "src": "content/13/HAZH8NjbgAAu1cm.jpg"
    }
  },
  {
    "id": 14,
    "scene": "scene2",
    "character": "ankomon",
    "emotion": "serious",
    "text": "あんこもんだもん。映像は派手だけど、人間ドラマが薄すぎて全然感情移入できないもん。都合の良い展開とダイジェストばかり見せられて、キャラクターの痛みが全然伝わってこない『駄作』だと主張するもん！",
    "animation": {
      "type": "slide_in_left",
      "duration": 20
    },
    "pauseAfter": 5,
    "voiceFile": "14_ankomon.wav",
    "durationInFrames": 439
  },
  {
    "id": 15,
    "scene": "scene2",
    "character": "tsumugi",
    "emotion": "excited",
    "text": "そして今宵も、高みから全てを見渡し、最後に鮮やかな裁きを下す……マスター、四国めたん様！",
    "se": "荘厳な雰囲気.mp3",
    "animation": {
      "type": "float",
      "duration": 50,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "15_tsumugi.wav",
    "durationInFrames": 197
  },
  {
    "id": 16,
    "scene": "scene2",
    "character": "metan",
    "emotion": "serious",
    "text": "ふふ。興行収入という『結果』が出ている作品をどう評価するか。今夜の議論、楽しみにしているわ。",
    "animation": {
      "type": "slide_in_right",
      "duration": 25
    },
    "pauseAfter": 5,
    "voiceFile": "16_metan.wav",
    "durationInFrames": 215
  },
  {
    "id": 17,
    "scene": "scene2",
    "character": "tsumugi",
    "emotion": "excited",
    "text": "それでは早速、議論スタートです！まずは両陣営の『主張の根拠』を聞いてみましょう！ファイッ！",
    "se": "試合開始のゴング.mp3",
    "animation": {
      "type": "jump",
      "duration": 15,
      "intensity": 1.2
    },
    "pauseAfter": 10,
    "voiceFile": "17_tsumugi.wav",
    "durationInFrames": 204
  },
  {
    "id": 18,
    "scene": "scene3",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "まずは傑作派のずんだもん！この作品が絶賛されている理由を教えてください！",
    "visual": {
      "src": "content/25/260128_netflix00.webp",
      "type": "image"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 25,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "18_tsumugi.wav",
    "durationInFrames": 136
  },
  {
    "id": 19,
    "scene": "scene3",
    "character": "zundamon",
    "emotion": "excited",
    "text": "理由は大きく4つあるのだ！1つ目は『圧倒的な神作画と映像美』！2時間半という長尺なのに、終始クオリティが落ちないのだ。特にVR空間でのバトルシーンとライブシーンの掛け合わせは、ワンカットごとの情報量がどうかしていて鳥肌ものなのだ！",
    "se": "ジャジャーン.mp3",
    "animation": {
      "type": "slam_in",
      "duration": 18,
      "intensity": 1.2
    },
    "pauseAfter": 5,
    "voiceFile": "19_zundamon.wav",
    "durationInFrames": 514
  },
  {
    "id": 20,
    "scene": "scene3",
    "character": "zundamon",
    "emotion": "happy",
    "text": "2つ目は『平成・令和カルチャーの完璧な融合』！配信者やゲーム実況といった現代の文化に、ボカロ全盛期の楽曲が見事にハマっているのだ！『平成オタクへの賛歌』としてターゲット層の心を撃ち抜いているのだ！",
    "animation": {
      "type": "float",
      "duration": 45,
      "intensity": 0.9
    },
    "pauseAfter": 5,
    "voiceFile": "20_zundamon.wav",
    "durationInFrames": 458
  },
  {
    "id": 21,
    "scene": "scene3",
    "character": "zundamon",
    "emotion": "excited",
    "text": "3つ目は『竹取物語の新解釈』！誰もが知るバッドエンドの古典をベースにしながら、自分たちの力でハッピーエンドを掴み取る！終盤の8000年のタイムループというSF的な伏線回収は、えげつないカタルシスを生んでいるのだ！",
    "visual": {
      "src": "content/62/10_cosmic-princess-kaguya.webp",
      "type": "image"
    },
    "animation": {
      "type": "jump",
      "duration": 18,
      "intensity": 1
    },
    "pauseAfter": 5,
    "voiceFile": "21_zundamon.wav",
    "durationInFrames": 479
  },
  {
    "id": 22,
    "scene": "scene3",
    "character": "zundamon",
    "emotion": "happy",
    "text": "そして4つ目！エンディングのBUMP OF CHICKENの曲が、作品のテーマや二人の関係性と奇跡的なレベルでシンクロしているのだ！これで泣かないオタクはいないのだ！",
    "visual": {
      "src": "content/70/スクリーンショット 2026-02-19 020737.png",
      "type": "image"
    },
    "telop": {
      "text": "絶賛の理由：映像美・カルチャー融合・新解釈・楽曲シンクロ"
    },
    "animation": {
      "type": "float",
      "duration": 40,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "22_zundamon.wav",
    "durationInFrames": 312
  },
  {
    "id": 23,
    "scene": "scene3",
    "character": "tsumugi",
    "emotion": "happy",
    "text": "なるほど、視覚・聴覚・ストーリーの全方位でターゲット層に刺さっているわけですね。では対する駄作派のあんこもん！批判されている理由を教えてください！",
    "visual": {
      "src": "content/3/1_cosmic-princess-kaguya.webp",
      "type": "image"
    },
    "animation": {
      "type": "tilt",
      "duration": 30,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "23_tsumugi.wav",
    "durationInFrames": 286
  },
  {
    "id": 24,
    "scene": "scene3",
    "character": "ankomon",
    "emotion": "serious",
    "text": "批判の理由も明確だもん。1つ目は『キャラクターへの感情移入の難しさ』もん。主人公の彩葉は『苦学生』をアピールしてるのに、東大志望の秀才で、音楽もゲームもプロ並み。家賃も学費も自分で払ってかぐやまで養ってる……そんなハイスペック設定、非現実的すぎて共感できないもん。",
    "animation": {
      "type": "zoom_in",
      "duration": 25,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "24_ankomon.wav",
    "durationInFrames": 679
  },
  {
    "id": 25,
    "scene": "scene3",
    "character": "ankomon",
    "emotion": "worried",
    "text": "それに、序盤のかぐやの自分勝手でワガママな振る舞いにストレスを感じて、見るのをやめそうになったって声も多いもん。",
    "animation": {
      "type": "zoom_out",
      "duration": 30,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "25_ankomon.wav",
    "durationInFrames": 223,
    "visual": {
      "type": "image",
      "src": "content/25/260128_netflix00.webp"
    }
  },
  {
    "id": 26,
    "scene": "scene3",
    "character": "ankomon",
    "emotion": "serious",
    "text": "2つ目は『ダイジェスト進行とご都合主義』もん。トラブルが起きても、悪意そのものにちゃんと向き合う場面が少なくて、結局は善意や偶然で都合よく解決しちゃうもん。上手くいってるところがほぼダイジェストで、映画って過程を見せるものでしょってツッコミを入れたくなるもん。",
    "animation": {
      "type": "tilt",
      "duration": 35,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "26_ankomon.wav",
    "durationInFrames": 543
  },
  {
    "id": 27,
    "scene": "scene3",
    "character": "ankomon",
    "emotion": "angry",
    "text": "3つ目は『オタク向け属性の詰め込みすぎ』もん。VTuber、ボカロ、百合……オタクが喜びそうなものをただ詰め込んだだけで、馴染みのない層からすれば内輪ノリがキツい、あざといと感じるもん。",
    "se": "ビシッとツッコミ1.mp3",
    "animation": {
      "type": "shake",
      "duration": 30,
      "intensity": 0.9
    },
    "pauseAfter": 5,
    "voiceFile": "27_ankomon.wav",
    "durationInFrames": 445
  },
  {
    "id": 28,
    "scene": "scene3",
    "character": "ankomon",
    "emotion": "worried",
    "text": "最後は『映像と設定の暴力』もん。カメラワークが激しすぎて目が疲れるし、中盤のゲーム対戦シーンはルールの説明不足。終盤のSF展開もなんとなくそんな感じっていう勢いで押し通されて、完全に置いてけぼりにされたもん。",
    "telop": {
      "text": "批判の理由：共感難・ダイジェスト・内輪ノリ・説明不足"
    },
    "animation": {
      "type": "zoom_out",
      "duration": 35,
      "intensity": 0.8
    },
    "pauseAfter": 10,
    "voiceFile": "28_ankomon.wav",
    "durationInFrames": 497
  },
  {
    "id": 29,
    "scene": "scene4",
    "character": "tsumugi",
    "emotion": "happy",
    "text": "両者の主張、しっかりと受け取りました！情報量がとても多いので、視聴者の皆さんのためにも、ここで一度お二人の意見をボードに整理してみましょう！",
    "visual": {
      "src": "content/79/ogp.jpg",
      "type": "image"
    },
    "se": "決定ボタンを押す26.mp3",
    "animation": {
      "type": "float",
      "duration": 40,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "29_tsumugi.wav",
    "durationInFrames": 263
  },
  {
    "id": 30,
    "scene": "scene4",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "ずんだもんの絶賛理由は『映像美』『カルチャー融合』『SF展開のカタルシス』『楽曲シンクロ』。対するあんこもんの批判理由は『キャラクターへの共感難』『ダイジェスト進行』『内輪ノリ』『説明不足による置いてけぼり感』。",
    "animation": {
      "type": "zoom_in",
      "duration": 30,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "30_tsumugi.wav",
    "durationInFrames": 446
  },
  {
    "id": 31,
    "scene": "scene4",
    "character": "tsumugi",
    "emotion": "explain",
    "text": "一見するとバラバラに見える意見ですが、実は表裏一体になっています。過剰な映像美は説明不足を生み、テンポの良さはダイジェスト展開を生んでいる。そこで、この対立構造から、今夜深掘りすべき3つの討論テーマを抽出しました！",
    "telop": {
      "text": "【テーマ①】映像の暴力か、体験か"
    },
    "se": "和太鼓でドン.mp3",
    "animation": {
      "type": "tilt",
      "duration": 35,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "31_tsumugi.wav",
    "durationInFrames": 429,
    "visual": {
      "type": "image",
      "src": "content/31/スクリーンショット 2026-02-19 013053.png"
    }
  },
  {
    "id": 32,
    "scene": "scene4",
    "character": "tsumugi",
    "emotion": "excited",
    "text": "ここからは、この3つのテーマに沿って激論を交わしていただきます！まずはテーマ①へ！",
    "animation": {
      "type": "jump",
      "duration": 15,
      "intensity": 1.1
    },
    "pauseAfter": 10,
    "voiceFile": "32_tsumugi.wav",
    "durationInFrames": 146
  },
  {
    "id": 33,
    "scene": "scene5",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "テーマ①『映像の暴力か、体験か』。傑作派は『神作画による圧倒的なカタルシス』を絶賛し、駄作派は『派手なだけの長いMVだ』と批判しています。ずんだもん、どう反論しますか？",
    "visual": {
      "src": "content/25/260128_netflix00.webp",
      "type": "image"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 25,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "33_tsumugi.wav",
    "durationInFrames": 420
  },
  {
    "id": 34,
    "scene": "scene5",
    "character": "zundamon",
    "emotion": "excited",
    "text": "この映画は2時間22分という長尺なのに、退屈する瞬間が1秒たりともないのだ！羅小黒戦記のようなケレン味抜群の立体的なアクションに、フルCGのダンス……まさにtiktok時代のエンタメ感覚！観てる間、終始ドーパミンが出っ放しになる刺激的な作品なのだ！",
    "animation": {
      "type": "slam_in",
      "duration": 18,
      "intensity": 1.2
    },
    "pauseAfter": 5,
    "voiceFile": "34_zundamon.wav",
    "durationInFrames": 569,
    "visual": {
      "type": "image",
      "src": "content/34/hq720.jpg"
    }
  },
  {
    "id": 35,
    "scene": "scene5",
    "character": "ankomon",
    "emotion": "angry",
    "text": "映像が凄くてお金がかかってるのは認めるもん。でも、みんなそれに騙されてるだけだもん。結論から言うと、ゴリゴリ動く綺麗なMVを繋ぎ合わせて見ていただけで、映画としての中身は空っぽだもん！",
    "se": "ビシッとツッコミ1.mp3",
    "visual": {
      "src": "content/93/001_size10.webp",
      "type": "image"
    },
    "animation": {
      "type": "shake",
      "duration": 25,
      "intensity": 1
    },
    "pauseAfter": 5,
    "voiceFile": "35_ankomon.wav",
    "durationInFrames": 411
  },
  {
    "id": 36,
    "scene": "scene5",
    "character": "zundamon",
    "emotion": "happy",
    "text": "中身がないんじゃないのだ！バトルシーンとライブシーンの掛け合わせによる畳みかける連続コンボが、理屈をすり抜けて『感情』に直接到達するのだ！あの怒涛の展開がもたらす凄まじいカタルシスは、鳥肌ものなのだ！",
    "visual": {
      "src": "content/25/260128_netflix00.webp",
      "type": "image"
    },
    "animation": {
      "type": "jump",
      "duration": 18,
      "intensity": 1
    },
    "pauseAfter": 5,
    "voiceFile": "36_zundamon.wav",
    "durationInFrames": 437
  },
  {
    "id": 37,
    "scene": "scene5",
    "character": "ankomon",
    "emotion": "sad",
    "text": "派手な戦闘！かわいいダンス！をただ足し算しただけだもん。人物たちが何を目的に戦ってるのかすらよく分からないから、ジェットコースター的な映像でストーリーの薄さを誤魔化している気分になるもん。",
    "animation": {
      "type": "zoom_out",
      "duration": 35,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "37_ankomon.wav",
    "durationInFrames": 384
  },
  {
    "id": 38,
    "scene": "scene5",
    "character": "ankomon",
    "emotion": "worried",
    "text": "それに、常にピークを更新し続ける感覚が、ドラマの起伏と全く噛み合ってないもん。後半になるほど映像の派手さに感情の方が追いつかなくなって、観終わった後にどっと疲れが残るもん……。",
    "animation": {
      "type": "tilt",
      "duration": 40,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "38_ankomon.wav",
    "durationInFrames": 379
  },
  {
    "id": 39,
    "scene": "scene5",
    "character": "zundamon",
    "emotion": "explain",
    "text": "その『刺激』こそが計算され尽くされているのだ！ドーパミン中毒の令和の人間たちが飽きずに観られるように、監督は日常からアイドル、バトル、お別れと意図的にジャンルを次々と転換させているのだ！この作品はアニメーションの歴史の転換点なのだ！",
    "animation": {
      "type": "zoom_in",
      "duration": 30,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "39_zundamon.wav",
    "durationInFrames": 520,
    "visual": {
      "type": "image",
      "src": "content/39/Key-visual_1200x628.jpg"
    }
  },
  {
    "id": 40,
    "scene": "scene5",
    "character": "ankomon",
    "emotion": "serious",
    "text": "正直、ここまでド派手なことしないと評価も注目もされない日本のアニメ界隈がグロいもん。今の時代、作画が良いのは当たり前もん。美麗なビジュアルが、かえって中身の空虚さを際立たせちゃってるもん！",
    "animation": {
      "type": "tilt",
      "duration": 35,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "40_ankomon.wav",
    "durationInFrames": 424
  },
  {
    "id": 41,
    "scene": "scene5",
    "character": "tsumugi",
    "emotion": "worried",
    "text": "『令和のドーパミン的エンタメ』と『中身を隠すための長編MV』……。見事に真っ二つですね！映像の捉え方がここまで違うと、次のテーマの受け取り方にも大きく関わってきそうです。",
    "animation": {
      "type": "zoom_out",
      "duration": 30,
      "intensity": 0.7
    },
    "pauseAfter": 10,
    "voiceFile": "41_tsumugi.wav",
    "durationInFrames": 344
  },
  {
    "id": 42,
    "scene": "scene6",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "それではテーマ②『過程の省略とリアリティ』。あんこもんは『ダイジェストが多すぎる』と指摘しましたね。",
    "se": "シーン切り替え1.mp3",
    "visual": {
      "src": "content/3/1_cosmic-princess-kaguya.webp",
      "type": "image"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 25,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "42_tsumugi.wav",
    "durationInFrames": 187
  },
  {
    "id": 43,
    "scene": "scene6",
    "character": "ankomon",
    "emotion": "serious",
    "text": "そうだもん。貧乏や将来への不安っていうモチーフは並べられてるけど、それがキャラクターの『痛み』として深く刺さってこないもん。人間ドラマの手触りが軽すぎるもん。",
    "animation": {
      "type": "tilt",
      "duration": 35,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "43_ankomon.wav",
    "durationInFrames": 360
  },
  {
    "id": 44,
    "scene": "scene6",
    "character": "zundamon",
    "emotion": "explain",
    "text": "でも、彩葉の根本にあるのは『自分のやりたいことを、他人の顔色をうかがって押し込めてしまう』という現代の息苦しさなのだ！ハイスペックかどうかは本質じゃないのだ。その繊細な葛藤に共感する人は確実にいるのだ！",
    "animation": {
      "type": "zoom_in",
      "duration": 30,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "44_zundamon.wav",
    "durationInFrames": 454
  },
  {
    "id": 45,
    "scene": "scene6",
    "character": "ankomon",
    "emotion": "worried",
    "text": "葛藤を描くにしても、二人が惹かれ合う過程をもっと丁寧に見せてほしかったもん。天真爛漫なかぐやと冷静な彩葉の化学反応は悪くなかったけど、関係性の変化がイベントの消化みたいになってたもん。",
    "visual": {
      "src": "content/2/uUzvQ3lML_bkIqyakc1vFhNrRI0RUQxg5aFkrX0xDg1_T0wXrbEJjtNGtrf1o9y3veXf8aiURwQqqEgOkqyeVRezjtS7KP4V2D9QX-Y8y8XzTaERy80nT367Ov9jL9x5pnjEdOommf0wRL37_DrHNWvL.jpg",
      "type": "image"
    },
    "animation": {
      "type": "zoom_out",
      "duration": 35,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "45_ankomon.wav",
    "durationInFrames": 394
  },
  {
    "id": 46,
    "scene": "scene6",
    "character": "zundamon",
    "emotion": "happy",
    "text": "過程を省略してテンポを上げているからこそ、終盤のヤチヨの存在感が際立つのだ！8000年待ち続けられても、いろはの前では1秒も待てない……この一言のために、全てのテンポが計算されているのだ！早見沙織さんの神演技で、あの感情は完全に本物になっていたのだ！",
    "visual": {
      "src": "content/62/10_cosmic-princess-kaguya.webp",
      "type": "image"
    },
    "animation": {
      "type": "float",
      "duration": 50,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "46_zundamon.wav",
    "durationInFrames": 571
  },
  {
    "id": 47,
    "scene": "scene6",
    "character": "ankomon",
    "emotion": "angry",
    "text": "終盤の感動は認めるにしても、そこに至るまでのSF設定……タイムパラドックスとか月人の説明が雑すぎるもん！勢いで押し通された感が否めないもん！",
    "animation": {
      "type": "shake",
      "duration": 25,
      "intensity": 0.9
    },
    "pauseAfter": 5,
    "voiceFile": "47_ankomon.wav",
    "durationInFrames": 320
  },
  {
    "id": 48,
    "scene": "scene6",
    "character": "zundamon",
    "emotion": "excited",
    "text": "誰もが知る『竹取物語』のフォーマットを借りているから、細かい説明を省けるのだ！1周目は勢いで楽しんで、2周目で見落としていた伏線に気づく。噛めば噛むほど味が出る『スルメ映画』としての面白さがあるのだ！",
    "visual": {
      "src": "content/70/スクリーンショット 2026-02-19 020737.png",
      "type": "image"
    },
    "animation": {
      "type": "jump",
      "duration": 18,
      "intensity": 1
    },
    "pauseAfter": 5,
    "voiceFile": "48_zundamon.wav",
    "durationInFrames": 477
  },
  {
    "id": 49,
    "scene": "scene6",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "過程を省いたことで失われた『ドラマの深み』と、引き換えに得られた『怒涛のテンポ感』。これも評価が割れるポイントですね。それでは最後のテーマへ！",
    "animation": {
      "type": "tilt",
      "duration": 30,
      "intensity": 0.6
    },
    "pauseAfter": 10,
    "voiceFile": "49_tsumugi.wav",
    "durationInFrames": 285
  },
  {
    "id": 50,
    "scene": "scene7",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "テーマ③『オタク向けの内輪ノリか』。VTuberやボカロ要素の詰め込みについてです。ずんだもんはこれを『平成オタクへの賛歌』と評価しましたが、あんこもんはどう見ていますか？",
    "se": "シーン切り替え2.mp3",
    "visual": {
      "src": "content/31/スクリーンショット 2026-02-19 013053.png",
      "type": "image"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 25,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "50_tsumugi.wav",
    "durationInFrames": 335
  },
  {
    "id": 51,
    "scene": "scene7",
    "character": "ankomon",
    "emotion": "serious",
    "text": "監督自身がインタビューで、はっちゃけた売りやすい形でやろうと方向転換したって語ってるもん。つまり、VTuberや百合やボカロはこういうの入れとけばオタクは喜ぶでしょっていうマーケティングの産物に見えちゃうもん。それが作品の誠実さを損なってるもん。",
    "animation": {
      "type": "tilt",
      "duration": 35,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "51_ankomon.wav",
    "durationInFrames": 484
  },
  {
    "id": 52,
    "scene": "scene7",
    "character": "zundamon",
    "emotion": "explain",
    "text": "それは違うのだ！インターネットの世界を『現実からの逃避先』ではなく、『互いに手を取り合って前に進む場所』として肯定的に描いているあの姿勢は、本当に真摯なのだ！ネットカルチャーを上澄みだけすくって馬鹿にするような映画とは全く違うのだ！",
    "visual": {
      "src": "content/18/mv91585_2084798cb2c4143e9113cf65b322e98f415f70.jpg",
      "type": "image"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 30,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "52_zundamon.wav",
    "durationInFrames": 517
  },
  {
    "id": 53,
    "scene": "scene7",
    "character": "ankomon",
    "emotion": "worried",
    "text": "……でも、やっぱり映画として観た時に、物語の骨格があまりにも弱すぎるもん。映像の派手さというパッケージが150点でも、中身の映画としては30点もん。",
    "animation": {
      "type": "zoom_out",
      "duration": 35,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "53_ankomon.wav",
    "durationInFrames": 339
  },
  {
    "id": 54,
    "scene": "scene7",
    "character": "zundamon",
    "emotion": "excited",
    "text": "バッドエンドでお話を終わらせず、ハッピーエンドになるまで物語を続ける！その前向きなパワーと熱量が、多少の粗を全部吹き飛ばしているのだ！これこそがエンタメなのだ！",
    "animation": {
      "type": "slam_in",
      "duration": 18,
      "intensity": 1.2
    },
    "pauseAfter": 5,
    "voiceFile": "54_zundamon.wav",
    "durationInFrames": 341
  },
  {
    "id": 55,
    "scene": "scene7",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "『映画としての骨格の弱さ』か、『それを補って余りある熱量と体験』か……。3つのテーマでの討論が出尽くしましたね。両者の意見が完全にぶつかり合っています。",
    "animation": {
      "type": "tilt",
      "duration": 30,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "55_tsumugi.wav",
    "durationInFrames": 316
  },
  {
    "id": 56,
    "scene": "scene7",
    "character": "tsumugi",
    "emotion": "excited",
    "text": "ここで、いよいよマスターに伺ってみましょう。",
    "animation": {
      "type": "float",
      "duration": 30,
      "intensity": 0.7
    },
    "pauseAfter": 10,
    "voiceFile": "56_tsumugi.wav",
    "durationInFrames": 80
  },
  {
    "id": 57,
    "scene": "scene8",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "マスター、いかがでしょう？レビューが真っ二つに割れるこの現状を、どうジャッジしますか？",
    "visual": {
      "src": "content/79/ogp.jpg",
      "type": "image"
    },
    "se": "ドラムロール.mp3",
    "animation": {
      "type": "zoom_in",
      "duration": 25,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "57_tsumugi.wav",
    "durationInFrames": 163
  },
  {
    "id": 58,
    "scene": "scene8",
    "character": "metan",
    "emotion": "serious",
    "text": "……ふふ。二人とも、よく戦ったわ。でも、まだ根本的な前提を疑っていないわね。",
    "animation": {
      "type": "tilt",
      "duration": 40,
      "intensity": 0.5
    },
    "pauseAfter": 5,
    "voiceFile": "58_metan.wav",
    "durationInFrames": 167
  },
  {
    "id": 59,
    "scene": "scene8",
    "character": "metan",
    "emotion": "serious",
    "text": "一つ聞かせて。もし……この映画が、最初から物語を語る映画として作られたのではなく、巨大メタバース『ツクヨミ』の長編プロモーションビデオ……つまり『導入アトラクション』として設計されていたとしたら？",
    "se": "荘厳な雰囲気.mp3",
    "telop": {
      "text": "「映画」ではなく「アトラクション」だったら？"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 35,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "59_metan.wav",
    "durationInFrames": 389
  },
  {
    "id": 60,
    "scene": "scene8",
    "character": "zundamon",
    "emotion": "surprised",
    "text": "え……？アトラクション……？",
    "animation": {
      "type": "shake",
      "duration": 20,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "60_zundamon.wav",
    "durationInFrames": 58
  },
  {
    "id": 61,
    "scene": "scene8",
    "character": "ankomon",
    "emotion": "surprised",
    "text": "……あ。",
    "animation": {
      "type": "shake",
      "duration": 15,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "61_ankomon.wav",
    "durationInFrames": 8
  },
  {
    "id": 62,
    "scene": "scene8",
    "character": "metan",
    "emotion": "explain",
    "text": "人間ドラマが薄いのも、過程がダイジェストなのも、細かい設定の説明を省いて常にハイテンションなのも……アトラクションとしては全て『大正解』よ。遊園地のジェットコースターに、乗客がじっくり感情移入できるようなキャラクターの過去編なんて必要ないでしょう？",
    "se": "ひらめく1.mp3",
    "animation": {
      "type": "zoom_in",
      "duration": 35,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "62_metan.wav",
    "durationInFrames": 476,
    "visual": {
      "type": "image",
      "src": "content/62/10_cosmic-princess-kaguya.webp"
    }
  },
  {
    "id": 63,
    "scene": "scene8",
    "character": "zundamon",
    "emotion": "excited",
    "text": "……！確かに！だからNetflixで無料で見られるのに、みんなわざわざお金を払って映画館に行ったのだ！ただデカいスクリーンと最高の音響で『体験を浴びる』ためだけに！",
    "animation": {
      "type": "slam_in",
      "duration": 18,
      "intensity": 1.1
    },
    "pauseAfter": 5,
    "voiceFile": "63_zundamon.wav",
    "durationInFrames": 348
  },
  {
    "id": 64,
    "scene": "scene8",
    "character": "ankomon",
    "emotion": "worried",
    "text": "……それなら『映画として中身がスカスカ』という批判は……そもそも『アトラクションに映画の重厚な脚本を求めるのが間違っている』という話になるもん……。",
    "animation": {
      "type": "zoom_out",
      "duration": 35,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "64_ankomon.wav",
    "durationInFrames": 320
  },
  {
    "id": 65,
    "scene": "scene8",
    "character": "ankomon",
    "emotion": "serious",
    "text": "……あんこも正直に言うと……ライブシーンの圧倒的な映像美と熱量は、本物だったもん。映画として観るという眼鏡を外して、浴びる体験として観れば……凄まじい価値があったもん。",
    "visual": {
      "src": "content/25/260128_netflix00.webp",
      "type": "image"
    },
    "animation": {
      "type": "float",
      "duration": 45,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "65_ankomon.wav",
    "durationInFrames": 371
  },
  {
    "id": 66,
    "scene": "scene8",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "両者、マスターの問いで作品の『見方』そのものがひっくり返ったようですね……！マスター、いよいよ最終ジャッジをお願いします！",
    "se": "ドラムロール.mp3",
    "animation": {
      "type": "zoom_in",
      "duration": 25,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "66_tsumugi.wav",
    "durationInFrames": 243
  },
  {
    "id": 67,
    "scene": "scene8",
    "character": "metan",
    "emotion": "serious",
    "text": "では、今夜のジャッジを下すわ。",
    "se": "荘厳な雰囲気.mp3",
    "animation": {
      "type": "tilt",
      "duration": 30,
      "intensity": 0.5
    },
    "pauseAfter": 5,
    "voiceFile": "67_metan.wav",
    "durationInFrames": 58
  },
  {
    "id": 68,
    "scene": "scene8",
    "character": "metan",
    "emotion": "serious",
    "text": "今夜の勝者は……傑作派、ずんだもんよ。",
    "se": "ラッパのファンファーレ.mp3",
    "telop": {
      "text": "勝者：傑作派ずんだもん！"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 20,
      "intensity": 0.8
    },
    "pauseAfter": 5,
    "voiceFile": "68_metan.wav",
    "durationInFrames": 84
  },
  {
    "id": 69,
    "scene": "scene8",
    "character": "ankomon",
    "emotion": "sad",
    "text": "ぐっ……！やっぱりあの圧倒的な熱量には、脚本論だけじゃ勝てなかったもん……。",
    "animation": {
      "type": "zoom_out",
      "duration": 35,
      "intensity": 0.9
    },
    "pauseAfter": 5,
    "voiceFile": "69_ankomon.wav",
    "durationInFrames": 151
  },
  {
    "id": 70,
    "scene": "scene8",
    "character": "zundamon",
    "emotion": "surprised",
    "text": "……え、勝ったのだ！？ボクの愛と熱意が通じたのだ！",
    "se": "ジャン！.mp3",
    "animation": {
      "type": "jump",
      "duration": 18,
      "intensity": 1.1
    },
    "pauseAfter": 5,
    "voiceFile": "70_zundamon.wav",
    "durationInFrames": 119,
    "visual": {
      "type": "image",
      "src": "content/70/スクリーンショット 2026-02-19 020737.png"
    }
  },
  {
    "id": 71,
    "scene": "scene8",
    "character": "metan",
    "emotion": "serious",
    "text": "ダイジェスト展開への違和感や、強引なご都合主義……あんこもんが指摘した映画としての『構造的弱点』は、全くその通りよ。論理的な批判としては完璧だったわ。",
    "animation": {
      "type": "tilt",
      "duration": 35,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "71_metan.wav",
    "durationInFrames": 322
  },
  {
    "id": 72,
    "scene": "scene8",
    "character": "metan",
    "emotion": "explain",
    "text": "でもね。そのすべての粗を、暴力的なまでの映像美と音楽、そして体験の熱量で完全にねじ伏せてしまった。エンターテインメントにおいて、理屈を吹き飛ばすほどの熱狂を生み出したという事実は、何よりも重いのよ。",
    "visual": {
      "src": "content/93/001_size10.webp",
      "type": "image"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 35,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "72_metan.wav",
    "durationInFrames": 387
  },
  {
    "id": 73,
    "scene": "scene8",
    "character": "metan",
    "emotion": "explain",
    "text": "この作品をめぐる激しい賛否の根本にあるのは……ストーリーを『観る』という旧来の映画ファンと、情報と熱量を『浴びる』という新時代の体感コンテンツを求める層の、強烈な摩擦なのよ。",
    "telop": {
      "text": "「観る映画」vs「浴びる体験」"
    },
    "se": "荘厳な雰囲気.mp3",
    "animation": {
      "type": "tilt",
      "duration": 40,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "73_metan.wav",
    "durationInFrames": 368
  },
  {
    "id": 74,
    "scene": "scene8",
    "character": "metan",
    "emotion": "serious",
    "text": "緻密な人間ドラマを紡ぐ映画としては30点かもしれない。でも、音と映像の暴力を浴びるアトラクション体験としては150点。映画という枠組みを破壊し、観客を巻き込む巨大な熱狂の渦として完全に成立させた突破力を今回は評価するわ。",
    "telop": {
      "text": "映画を「浴びる体験」へアップデートした野心作"
    },
    "animation": {
      "type": "zoom_in",
      "duration": 35,
      "intensity": 0.7
    },
    "pauseAfter": 5,
    "voiceFile": "74_metan.wav",
    "durationInFrames": 460
  },
  {
    "id": 75,
    "scene": "scene8",
    "character": "metan",
    "emotion": "explain",
    "text": "映画として失格の駄作だと切り捨てるのも正しいし、映画という器を超えた人生の傑作だと絶賛するのも正しい。その賛否両論の嵐こそが、この作品が時代に突きつけた大ヒットの本質。今回は、その新時代のパワーに軍配を上げるわ！",
    "visual": {
      "src": "content/77/HBR4Wn6a0AA3Hvy.jpg",
      "type": "image"
    },
    "animation": {
      "type": "float",
      "duration": 45,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "75_metan.wav",
    "durationInFrames": 438
  },
  {
    "id": 76,
    "scene": "scene8",
    "character": "metan",
    "emotion": "serious",
    "text": "これがわたしの……マスターズ・アンサーよ。",
    "se": "和太鼓でドドン.mp3",
    "animation": {
      "type": "zoom_in",
      "duration": 20,
      "intensity": 0.8
    },
    "pauseAfter": 10,
    "voiceFile": "76_metan.wav",
    "durationInFrames": 76
  },
  {
    "id": 77,
    "scene": "scene9",
    "character": "ankomon",
    "emotion": "serious",
    "text": "……参ったもん。確かに、あの映画館の一体感と熱狂を前にしたら、小難しい映画の脚本論を語るのは野暮だったかもしれないもん。",
    "animation": {
      "type": "float",
      "duration": 45,
      "intensity": 0.5
    },
    "pauseAfter": 5,
    "voiceFile": "77_ankomon.wav",
    "durationInFrames": 273,
    "visual": {
      "type": "image",
      "src": "content/77/HBR4Wn6a0AA3Hvy.jpg"
    }
  },
  {
    "id": 78,
    "scene": "scene9",
    "character": "zundamon",
    "emotion": "serious",
    "text": "あんこもんの言うダイジェストの粗さも、確かに一理あるのだ。でも、それを補って余りある圧倒的なカタルシスが、ボクたちの心を動かしたのだ！",
    "animation": {
      "type": "tilt",
      "duration": 35,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "78_zundamon.wav",
    "durationInFrames": 288
  },
  {
    "id": 79,
    "scene": "scene9",
    "character": "zundamon",
    "emotion": "happy",
    "text": "どうだのだ！だったら、一緒にもう一回浴びに行くのだ！今度はあんこもんも、小難しい映画評論家の眼鏡を完全に叩き割って！",
    "se": "歓声と拍手.mp3",
    "animation": {
      "type": "jump",
      "duration": 18,
      "intensity": 1.2
    },
    "pauseAfter": 5,
    "voiceFile": "79_zundamon.wav",
    "durationInFrames": 274,
    "visual": {
      "type": "image",
      "src": "content/79/ogp.jpg"
    }
  },
  {
    "id": 80,
    "scene": "scene9",
    "character": "ankomon",
    "emotion": "serious",
    "text": "……仕方ないから付き合ってやるもん。でも、やっぱり設定のガバガバ具合には、心の中でしっかりツッコミを入れながら見るもん！",
    "animation": {
      "type": "tilt",
      "duration": 35,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "80_ankomon.wav",
    "durationInFrames": 245
  },
  {
    "id": 81,
    "scene": "scene9",
    "character": "metan",
    "emotion": "happy",
    "text": "ふふ……それでいいわ。多面的な見方ができるのが、エンタメの素晴らしいところよ。",
    "animation": {
      "type": "float",
      "duration": 40,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "81_metan.wav",
    "durationInFrames": 144
  },
  {
    "id": 82,
    "scene": "scene9",
    "character": "tsumugi",
    "emotion": "excited",
    "text": "素敵なノーサイドでした！今夜の「ENTAME JUDGE」、いかがでしたか？",
    "animation": {
      "type": "jump",
      "duration": 15,
      "intensity": 1
    },
    "pauseAfter": 5,
    "voiceFile": "82_tsumugi.wav",
    "durationInFrames": 169
  },
  {
    "id": 83,
    "scene": "scene9",
    "character": "tsumugi",
    "emotion": "serious",
    "text": "映画『超かぐや姫！』……物語を重んじる『観る映画』として観るか、熱狂を味わう『浴びる体験』として観るか。あなたはどちらの眼鏡で、この作品をジャッジしますか？",
    "animation": {
      "type": "zoom_in",
      "duration": 30,
      "intensity": 0.6
    },
    "pauseAfter": 5,
    "voiceFile": "83_tsumugi.wav",
    "durationInFrames": 357
  },
  {
    "id": 84,
    "scene": "scene9",
    "character": "tsumugi",
    "emotion": "excited",
    "text": "ぜひコメント欄で、皆さんの熱い意見を書き込んでください！それではまた次の「ENTAME JUDGE」でお会いしましょう！さようならー！",
    "se": "歓声と拍手 (1).mp3",
    "animation": {
      "type": "slam_in",
      "duration": 18,
      "intensity": 1.1
    },
    "pauseAfter": 10,
    "voiceFile": "84_tsumugi.wav",
    "durationInFrames": 274
  }
];

// VOICEVOXスクリプト生成用
export const generateVoicevoxScript = (
  data: ScriptLine[],
  characterSpeakerMap: Record<CharacterId, number>
) => {
  return data.map((line) => ({
    id: line.id,
    character: line.character,
    speakerId: characterSpeakerMap[line.character],
    text: line.text,
    outputFile: line.voiceFile,
  }));
};
