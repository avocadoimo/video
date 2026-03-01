
export type TelopStyle = {
    fontFamily: string;
    color: string;
    background?: string;
    stroke?: string;
    shadow?: string;
    transform?: string;
    filter?: string;
    letterSpacing?: string;
    fontWeight?: string | number;
    /** レイヤー描画モード: true のとき UniversalTelop が背面(フチ)/前面(文字)の2span構造で描画 */
    useLayeredStroke?: boolean;
    /** レイヤー描画時の背面フチ色 */
    strokeBackColor?: string;
    /** レイヤー描画時の背面フチ幅(px) */
    strokeBackWidth?: number;
};

export const TelopStyles: Record<string, TelopStyle> = {
    // --- キャラクター専用 (Character) ---
    character_zundamon: {
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "#FFFFFF", // 白文字
        stroke: "6px #228B22", // ずんだもん色（フォレストグリーン）縁取り
        shadow: "4px 4px 0px rgba(0,0,0,0.5)",
        letterSpacing: "0.02em",
    },
    character_metan: {
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "#FFFFFF", // 白文字
        stroke: "6px #FF1493", // めたん色（ディープピンク）縁取り
        shadow: "4px 4px 0px rgba(0,0,0,0.5)",
        letterSpacing: "0.02em",
    },
    character_woman_summer: {
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "#FFFFFF", // 白文字
        stroke: "6px #DA70D6", // オーキッド（明るい紫）縁取り
        shadow: "4px 4px 0px rgba(0,0,0,0.5)",
        letterSpacing: "0.02em",
    },
    character_businessman_old: {
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "#FFFFFF", // 白文字
        stroke: "6px #FF8C00", // ダークオレンジ縁取り
        shadow: "4px 4px 0px rgba(0,0,0,0.5)",
        letterSpacing: "0.02em",
    },
    character_stand_businessman_ojisan: {
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "#FFFFFF", // 白文字
        stroke: "6px #9370DB", // ミディアムパープル縁取り
        shadow: "4px 4px 0px rgba(0,0,0,0.5)",
        letterSpacing: "0.02em",
    },
    character_himan_pocchari05_man: {
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "#FFFFFF", // 白文字
        stroke: "6px #1E90FF", // ドジャーブルー縁取り
        shadow: "4px 4px 0px rgba(0,0,0,0.5)",
        letterSpacing: "0.02em",
    },

    // --- 王道バラエティ (Standard) ---
    standard_gold: {
        fontFamily: "'RocknRoll One', sans-serif",
        color: "linear-gradient(180deg, #FFD700 0%, #FFA500 100%)",
        stroke: "4px #FFFFFF, 8px #8B4513",
        shadow: "4px 4px 0px rgba(0,0,0,0.5)",
    },
    standard_silver: {
        fontFamily: "'RocknRoll One', sans-serif",
        color: "linear-gradient(180deg, #E0E0E0 0%, #A9A9A9 100%)",
        stroke: "4px #FFFFFF, 8px #2F4F4F",
        shadow: "4px 4px 0px rgba(0,0,0,0.5)",
    },
    standard_rainbow: {
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "linear-gradient(90deg, #FF0000, #FF7F00, #FFFF00, #00FF00, #0000FF, #4B0082, #8B00FF)",
        stroke: "5px #FFFFFF, 10px #000000",
        shadow: "5px 5px 10px rgba(0,0,0,0.3)",
    },
    standard_red_white: { // 紅白でおめでたい感じ
        fontFamily: "'Dela Gothic One', sans-serif",
        color: "#FFFFFF",
        stroke: "6px #FF0000",
        shadow: "4px 4px 0 #8B0000",
    },
    standard_blue_white: { // 清涼感・夏
        fontFamily: "'Dela Gothic One', sans-serif",
        color: "#FFFFFF",
        stroke: "6px #00BFFF",
        shadow: "4px 4px 0 #00008B",
    },

    // --- 感情 (Emotion) ---
    emotion_angry: {
        fontFamily: "'Dela Gothic One', sans-serif",
        fontWeight: 400,         // 極太指定を避けて文字の膨張を防ぐ
        letterSpacing: "0em",    // マイナス詰めを解除
        color: "#FF2200",
        // レイヤー描画: 背面で黒フチ(8px)、前面で白細縁(3px)+赤文字
        useLayeredStroke: true,
        strokeBackColor: "#000000",
        strokeBackWidth: 8,
        stroke: "3px #FFFFFF",   // 前面spanの細い白縁（paint-orderで文字の外側に描画）
        shadow: "4px 5px 0 #330000",
        filter: "drop-shadow(0 0 10px rgba(255,0,0,0.7))",
    },
    emotion_furious: { // 激怒
        fontFamily: "'Reggae One', sans-serif", // 荒々しいフォント
        color: "linear-gradient(180deg, #FF0000 0%, #800000 100%)",
        stroke: "2px #FFFF00, 6px #000000", // 黄色いスパーク
        transform: "scale(1.1) rotate(2deg)",
        shadow: "10px 10px 20px rgba(0,0,0,0.8)",
    },
    emotion_happy: {
        fontFamily: "'Potta One', sans-serif",
        color: "#FF69B4", // ピンク
        stroke: "4px #FFFFFF, 8px #FF1493",
        shadow: "3px 3px 0 rgba(255,20,147,0.3)",
    },
    emotion_joyful: { // 大喜び
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "linear-gradient(180deg, #FF69B4 0%, #FFB6C1 100%)",
        stroke: "5px #FFFFFF, 10px #FF007F",
        background: "radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%)", // 後光
        shadow: "0 0 20px #FF69B4",
        letterSpacing: "0.02em",
    },
    emotion_sad: {
        fontFamily: "'Sawarabi Mincho', serif", // 明朝体でしんみり
        color: "#4682B4", // くすんだ青
        stroke: "2px #FFFFFF",
        shadow: "0 10px 10px rgba(0,0,0,0.3)", // 下に落ちる影
        transform: "translateY(5px)", // ちょっと下がる
    },
    emotion_depressed: { // 絶望
        fontFamily: "'Reggae One', sans-serif",
        color: "#2F4F4F", // ダークスレートグレー
        stroke: "3px #000000",
        filter: "blur(1px)", // ぼやける視界
        shadow: "0 20px 20px rgba(0,0,0,0.8)",
    },
    emotion_shock: {
        fontFamily: "'Dela Gothic One', sans-serif",
        color: "#FFFF00", // 黄色
        stroke: "5px #000000",
        shadow: "10px 10px 0 #FF0000", // 原色の衝撃
        transform: "scale(1.2)",
        // Dela Gothicは太字指定で潰れやすいため、素のウェイトを使用
        fontWeight: 400,
        letterSpacing: "0",
    },
    emotion_shocked: {  // shocked（衝撃）のエイリアス
        fontFamily: "'Dela Gothic One', sans-serif",
        color: "#FFFF00",
        stroke: "5px #000000",
        shadow: "10px 10px 0 #FF0000",
        transform: "scale(1.2)",
        fontWeight: 400,
        letterSpacing: "0",
    },
    emotion_surprised: {  // surprised（驚き）
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "#FF6B6B",
        stroke: "4px #FFFFFF, 7px #FF0000",
        shadow: "4px 4px 8px rgba(255,0,0,0.4)",
    },
    emotion_worried: {  // worried（心配）
        fontFamily: "'Sawarabi Gothic', sans-serif",
        color: "#708090",  // スレートグレー
        stroke: "3px #FFFFFF",
        shadow: "2px 4px 6px rgba(0,0,0,0.4)",
    },
    emotion_confused: {  // confused（困惑）
        fontFamily: "'Zen Maru Gothic', sans-serif",
        color: "#9370DB",  // ミディアムパープル
        stroke: "4px #FFFFFF",
        shadow: "3px 3px 6px rgba(147,112,219,0.3)",
        transform: "rotate(-3deg)",
    },
    emotion_curious: {  // curious（好奇心）
        fontFamily: "'Kosugi Maru', sans-serif",
        color: "#FFA500",  // オレンジ
        stroke: "4px #FFFFFF, 7px #FF8C00",
        shadow: "3px 3px 0 rgba(255,140,0,0.3)",
    },
    emotion_fear: {
        fontFamily: "'Shippori Mincho', serif",
        color: "#800080", // 紫
        stroke: "1px #000000",
        shadow: "0 0 10px #4B0082", // 不気味な光
        filter: "drop-shadow(2px 2px 4px red)", // 血のような赤
    },

    // --- 状況 (Situation) ---
    situation_explain: { // 解説
        fontFamily: "'Noto Sans JP', sans-serif",
        color: "#FFFFFF",
        stroke: "3px #0066CC", // 知的な青
        background: "rgba(0, 51, 102, 0.8)", // 青背景帯
        shadow: "2px 2px 4px rgba(0,0,0,0.5)",
    },
    situation_tsukkomi: { // ツッコミ
        fontFamily: "'Dela Gothic One', sans-serif",
        color: "#FF4500", // オレンジレッド
        stroke: "6px #FFFFFF",
        transform: "rotate(-5deg) scale(1.1)",
        shadow: "5px 5px 0 rgba(0,0,0,0.2)",
    },
    situation_whisper: { // ひそひそ話
        fontFamily: "'Yusei Magic', sans-serif",
        color: "#A9A9A9",
        stroke: "none",
        shadow: "none",
        letterSpacing: "0.1em",
    },
    situation_thinking: { // 考え中
        fontFamily: "'Kaisei Opti', serif",
        color: "#000000",
        stroke: "none",
        background: "rgba(255, 255, 255, 0.9)", // 吹き出し風白背景
        shadow: "2px 2px 5px rgba(0,0,0,0.1)",
    },
    situation_impact: { // 重要事実
        fontFamily: "'RocknRoll One', sans-serif",
        color: "#FFFFFF",
        stroke: "8px #FF0000", // 赤太枠
        shadow: "0 0 30px #FF0000", // 赤い発光
    },

    // --- スタイル (Visual Style) ---
    style_handwritten: { // 手書き
        fontFamily: "'Yusei Magic', sans-serif",
        color: "#000000",
        stroke: "1px #FFFFFF",
        transform: "rotate(-1deg)",
    },
    style_stamp: { // スタンプ風
        fontFamily: "'Potta One', sans-serif",
        color: "#FF0000",
        stroke: "3px #FFFFFF",
        border: "4px solid #FF0000", // 枠線（コンポーネント側で対応必要）
        transform: "rotate(-15deg)",
        opacity: "0.9",
    },
    style_neon: { // ネオン
        fontFamily: "'DotGothic16', sans-serif",
        color: "#00FF00",
        stroke: "2px #FFFFFF",
        shadow: "0 0 5px #00FF00, 0 0 10px #00FF00, 0 0 20px #00FF00", // ネオン光
    },
    style_pixel: { // ドット絵・ゲーム風
        fontFamily: "'DotGothic16', sans-serif",
        color: "#FFFFFF",
        stroke: "4px #000000",
        pageBreakAfter: "always", // (注: CSSプロパティではないがメタデータとして)
    },
    style_metallic: { // メタリック
        fontFamily: "'RocknRoll One', sans-serif",
        color: "linear-gradient(180deg, #C0C0C0 0%, #FFFFFF 50%, #808080 100%)",
        stroke: "2px #000000",
        shadow: "2px 2px 2px rgba(0,0,0,0.5)",
    },
    style_wood: { // 木目・和風
        fontFamily: "'Hina Mincho', serif",
        color: "#8B4513",
        stroke: "1px #DEB887",
        shadow: "1px 1px 0 #3E2723",
    },
    style_chalk: { // 黒板チョーク
        fontFamily: "'Yusei Magic', sans-serif",
        color: "#FFFFFF",
        stroke: "none",
        filter: "blur(0.5px)", // チョークの粉感
    },

    // --- その他 (Misc) ---
    misc_news: { // ニュース速報
        fontFamily: "'Noto Sans JP', sans-serif",
        color: "#FFFFFF",
        background: "#FF0000",
        stroke: "none",
        letterSpacing: "0.05em",
    },
    misc_cinema: { // 映画字幕
        fontFamily: "'Shippori Mincho', serif",
        color: "#FFFFE0", // 薄い黄色
        stroke: "1px #000000",
        shadow: "1px 1px 2px rgba(0,0,0,0.8)",
        transform: "scaleY(0.9)", // 縦長
    },
    misc_variety_logo: { // 番組ロゴ風
        fontFamily: "'RocknRoll One', sans-serif",
        color: "linear-gradient(45deg, #FF00CC, #3333FF)",
        stroke: "5px #FFFFFF, 10px #000000",
        shadow: "10px 10px 0 rgba(0,0,0,0.2)",
        transform: "skewX(-10deg)",
    },

    // --- 追加リクエスト (Requested) ---
    custom_white_black_bold: { // 「全然面白くないわ！」風
        fontFamily: "'RocknRoll One', sans-serif",
        color: "#FFFFFF",
        stroke: "8px #000000",
        shadow: "3px 3px 0 rgba(0,0,0,0.3)",
        transform: "rotate(-2deg)",
    },
    custom_black_white_blur: { // 「僕がこいつを消します」風
        fontFamily: "'Shippori Mincho', serif",
        color: "#000000",
        stroke: "none",
        filter: "drop-shadow(0 0 3px #FFFFFF) drop-shadow(0 0 8px #FFFFFF)", // 白い光彩
        background: "rgba(255,255,255,0.3)", // 視認性補助の薄い白
        shadow: "0 0 10px #FFFFFF",
    },
    custom_purple_white: { // 「お前さうるさいんだよ」風
        fontFamily: "'M PLUS Rounded 1c', sans-serif",
        color: "#800080",
        stroke: "4px #FFFFFF",
        shadow: "4px 4px 0 #000000",
    },
    custom_yellow_black_rough: { // 「ありえねぇだろ」風
        fontFamily: "'Reggae One', sans-serif",
        color: "#FFFF00",
        stroke: "6px #000000",
        shadow: "5px 5px 0 rgba(0,0,0,0.4)",
        transform: "rotate(-5deg) scale(1.1)",
    },
};
