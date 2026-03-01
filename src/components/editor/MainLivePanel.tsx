import React, { useMemo } from "react";
import {
  getAnimationForEmotion,
  getFontSizeForEmotion,
  getTelopStyleForEmotion,
} from "../../utils/emotionToTelop";
import { LineSegment, LiveScriptLine, ScreenEffect, TimingOverride } from "./main-live-types";

// ── デザイントークン ──────────────────────────────────────────────
const C = {
  red: "#e8380d",
  redDark: "#b02800",
  yellow: "#ffd600",
  yellowDark: "#c9a800",
  blue: "#0070cc",
  blueDark: "#00509a",
  green: "#00a846",
  greenDark: "#007a32",
  purple: "#9b30d0",
  white: "#ffffff",
  gray100: "#f7f8fc",
  gray200: "#edf0f7",
  gray300: "#d4d9e8",
  gray500: "#8a93ad",
  gray700: "#3d4460",
  text: "#1a1f36",
};

const sectionStyle: React.CSSProperties = {
  background: C.gray100,
  borderRadius: 16,
  border: `3px solid ${C.gray300}`,
  padding: "16px 18px",
  marginBottom: 14,
};

const labelStyle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 800,
  letterSpacing: "0.06em",
  textTransform: "uppercase" as const,
  marginBottom: 10,
  display: "flex",
  alignItems: "center",
  gap: 7,
};

const selectStyle: React.CSSProperties = {
  width: "100%",
  borderRadius: 10,
  border: `3px solid ${C.gray300}`,
  background: C.white,
  color: C.text,
  padding: "11px 14px",
  fontSize: 16,
  fontWeight: 600,
  outline: "none",
  cursor: "pointer",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  borderRadius: 10,
  border: `3px solid ${C.gray300}`,
  background: C.white,
  color: C.text,
  padding: "11px 14px",
  fontSize: 16,
  fontWeight: 600,
  outline: "none",
  boxSizing: "border-box" as const,
};

const textareaStyle: React.CSSProperties = {
  width: "100%",
  minHeight: 100,
  borderRadius: 10,
  border: `3px solid ${C.gray300}`,
  background: C.white,
  color: C.text,
  padding: "11px 14px",
  fontSize: 16,
  fontWeight: 600,
  lineHeight: 1.6,
  resize: "vertical" as const,
  outline: "none",
  boxSizing: "border-box" as const,
};

const SectionHeader: React.FC<{ emoji: string; label: string; color: string }> = ({
  emoji,
  label,
  color,
}) => (
  <div style={{ ...labelStyle, color }}>
    <span style={{ fontSize: 20 }}>{emoji}</span>
    <span>{label}</span>
  </div>
);

const Divider: React.FC = () => (
  <div
    style={{
      height: 4,
      borderRadius: 2,
      background: `linear-gradient(90deg, ${C.red}, ${C.yellow}, ${C.green}, ${C.blue})`,
      margin: "16px 0",
    }}
  />
);

// ── Props ─────────────────────────────────────────────────────────
type MainLivePanelProps = {
  fps: number;
  frame: number;
  lines: LiveScriptLine[];
  selectedLineId: number | null;
  onSelectLineId: (lineId: number) => void;
  selectedTiming?: LineSegment;
  updateLine: (lineId: number, updater: (line: LiveScriptLine) => LiveScriptLine) => void;
  updateSelectedTiming: (patch: Partial<TimingOverride>) => void;
  screenEffect: ScreenEffect;
  onScreenEffectChange: (effect: ScreenEffect) => void;
  autoFollow: boolean;
  onAutoFollowChange: (v: boolean) => void;
};

export const MainLivePanel: React.FC<MainLivePanelProps> = ({
  fps,
  frame,
  lines,
  selectedLineId,
  onSelectLineId,
  selectedTiming,
  updateLine,
  updateSelectedTiming,
  screenEffect,
  onScreenEffectChange,
  autoFollow,
  onAutoFollowChange,
}) => {
  const selectedLine = useMemo(
    () => lines.find((line) => line.id === selectedLineId) ?? null,
    [lines, selectedLineId]
  );

  const durationSec =
    selectedTiming
      ? (Math.max(1, selectedTiming.end - selectedTiming.start) / fps).toFixed(2)
      : "—";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>

      {/* ── 自動追従トグル ── */}
      <div
        style={{
          ...sectionStyle,
          background: autoFollow
            ? "linear-gradient(135deg, #e8faf0, #d0f5e0)"
            : C.gray100,
          border: `2px solid ${autoFollow ? C.green : C.gray300}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "pointer",
          userSelect: "none",
        }}
        onClick={() => onAutoFollowChange(!autoFollow)}
      >
        <div>
          <div style={{ fontWeight: 800, fontSize: 17, color: autoFollow ? C.greenDark : C.gray700 }}>
            {autoFollow ? "🟢 自動追従 ON" : "⚪ 自動追従 OFF"}
          </div>
          <div style={{ fontSize: 13, color: C.gray500, marginTop: 4 }}>
            {autoFollow ? "再生フレームに合わせて行を自動選択" : "手動で行を選択中"}
          </div>
        </div>
        <div
          style={{
            width: 60,
            height: 32,
            borderRadius: 16,
            background: autoFollow ? C.green : C.gray300,
            position: "relative",
            transition: "background 0.2s",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 4,
              left: autoFollow ? 32 : 4,
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: C.white,
              boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
              transition: "left 0.2s",
            }}
          />
        </div>
      </div>

      {/* ── 行選択 ── */}
      <div style={sectionStyle}>
        <SectionHeader emoji="📋" label="編集する行" color={C.blue} />
        <select
          value={selectedLineId ?? ""}
          onChange={(e) => onSelectLineId(Number(e.target.value))}
          style={{ ...selectStyle, borderColor: C.blue }}
        >
          {lines.map((line) => (
            <option key={line.id} value={line.id}>
              ID {line.id} | {line.character} | {(line.displayText ?? line.text).slice(0, 20)}
            </option>
          ))}
        </select>
        {selectedTiming && (
          <div
            style={{
              marginTop: 12,
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 8,
              fontSize: 13,
              color: C.gray500,
            }}
          >
            <div style={{ background: C.gray200, borderRadius: 10, padding: "8px 10px", textAlign: "center" }}>
              <div style={{ fontWeight: 800, color: C.text, fontSize: 17 }}>{selectedTiming.start}</div>
              <div style={{ marginTop: 2 }}>START</div>
            </div>
            <div style={{ background: C.gray200, borderRadius: 10, padding: "8px 10px", textAlign: "center" }}>
              <div style={{ fontWeight: 800, color: C.text, fontSize: 17 }}>{selectedTiming.end}</div>
              <div style={{ marginTop: 2 }}>END</div>
            </div>
            <div style={{ background: C.gray200, borderRadius: 10, padding: "8px 10px", textAlign: "center" }}>
              <div style={{ fontWeight: 800, color: C.blue, fontSize: 17 }}>{durationSec}s</div>
              <div style={{ marginTop: 2 }}>DUR</div>
            </div>
          </div>
        )}
      </div>

      {selectedLine && (
        <>
          <Divider />

          {/* ── テキスト ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="💬" label="表示テキスト（字幕）" color={C.red} />
            <textarea
              value={selectedLine.displayText ?? selectedLine.text}
              onChange={(e) =>
                updateLine(selectedLine.id, (line) => ({
                  ...line,
                  text: e.target.value,
                  displayText: e.target.value,
                }))
              }
              style={{ ...textareaStyle, borderColor: C.red }}
            />
          </div>

          {/* ── タイミング ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="⏱️" label="タイミング調整（フレーム）" color={C.blue} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div>
                <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                  START
                </div>
                <input
                  type="number"
                  value={selectedTiming?.start ?? 0}
                  onChange={(e) => updateSelectedTiming({ start: Number(e.target.value) })}
                  style={{ ...inputStyle, borderColor: C.blue }}
                />
              </div>
              <div>
                <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                  END
                </div>
                <input
                  type="number"
                  value={selectedTiming?.end ?? 1}
                  onChange={(e) => updateSelectedTiming({ end: Number(e.target.value) })}
                  style={{ ...inputStyle, borderColor: C.blue }}
                />
              </div>
            </div>
          </div>

          <Divider />

          {/* ── 表情 ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="😊" label="表情" color={C.purple} />
            <select
              value={selectedLine.emotion ?? "normal"}
              onChange={(e) =>
                updateLine(selectedLine.id, (line) => ({
                  ...line,
                  emotion: e.target.value as any,
                }))
              }
              style={{ ...selectStyle, borderColor: C.purple }}
            >
              {[
                ["normal", "😐 Normal"],
                ["happy", "😊 Happy"],
                ["excited", "🤩 Excited"],
                ["sad", "😢 Sad"],
                ["worried", "😟 Worried"],
                ["surprised", "😲 Surprised"],
                ["shocked", "😱 Shocked"],
                ["thinking", "🤔 Thinking"],
                ["angry", "😠 Angry"],
                ["shy", "😳 Shy"],
              ].map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>

          {/* ── テロップ ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="✨" label="テロップ" color="#a07800" />

            {/* テロップ ON/OFF トグル */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: selectedLine.telop ? "linear-gradient(135deg, #fffbeb, #fef3c7)" : C.gray200,
                border: `2px solid ${selectedLine.telop ? "#c9a800" : C.gray300}`,
                borderRadius: 10,
                padding: "10px 14px",
                cursor: "pointer",
                marginBottom: selectedLine.telop ? 12 : 0,
                userSelect: "none",
              }}
              onClick={() =>
                updateLine(selectedLine.id, (line) => ({
                  ...line,
                  telop: line.telop
                    ? undefined
                    : { text: line.displayText ?? line.text, fontSize: getFontSizeForEmotion(line.emotion, 80) },
                }))
              }
            >
              <span style={{ fontWeight: 700, fontSize: 15, color: selectedLine.telop ? "#7a5500" : C.gray500 }}>
                {selectedLine.telop ? "✅ テロップあり" : "☐ テロップなし（クリックで追加）"}
              </span>
              {selectedLine.telop && (
                <span style={{ fontSize: 13, color: "#b02800", fontWeight: 700 }}>✕ 削除</span>
              )}
            </div>

            {selectedLine.telop && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {/* テロップテキスト */}
              <div>
                <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>テキスト</div>
                <input
                  type="text"
                  value={selectedLine.telop?.text ?? ""}
                  placeholder="（空欄 = 字幕と同じ）"
                  onChange={(e) =>
                    updateLine(selectedLine.id, (line) => ({
                      ...line,
                      telop: line.telop ? {
                        ...line.telop,
                        text: e.target.value.length > 0 ? e.target.value : (line.displayText ?? line.text),
                      } : undefined,
                    }))
                  }
                  style={{ ...inputStyle, borderColor: "#c9a800" }}
                />
              </div>
              {/* テロップスタイル */}
              <div>
                <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>スタイル</div>
                <select
                  value={selectedLine.telop?.styleId ?? "auto"}
                  onChange={(e) => {
                    const styleId = e.target.value === "auto" ? undefined : e.target.value;
                    updateLine(selectedLine.id, (line) => ({
                      ...line,
                      telop: line.telop ? { ...line.telop, styleId } : undefined,
                    }));
                  }}
                  style={{ ...selectStyle, borderColor: "#c9a800" }}
                >
                  <option value="auto">🤖 Auto（感情連動）</option>
                  <optgroup label="── ⭐ Pro テロップ ──">
                    <option value="gorgeous_gold">No.1 Gorgeous Gold</option>
                    <option value="gorgeous_gold_shadow">No.2 Gorgeous Gold Shadow</option>
                    <option value="angry_warning_red_glow">No.3 Angry Warning Red</option>
                    <option value="mask_judgement">No.4 Mask Judgement</option>
                    <option value="purple_brush_bar">No.5 Purple Brush Bar</option>
                    <option value="downtown_banner">No.6 Downtown Banner</option>
                    <option value="hanshin_fan_panel">No.7 Hanshin Fan Panel</option>
                    <option value="downtown_gold_subtitle">No.8 Downtown Gold</option>
                    <option value="ametalk_colorful_banner">No.9 Ametalk Colorful</option>
                    <option value="ametalk_nyokan_banner">No.10 Ametalk Nyokan</option>
                    <option value="white_black_impact_subtitle">No.11 White Black Impact</option>
                    <option value="red_white_statement_subtitle">No.12 Red White Statement</option>
                    <option value="ikura_price_red_mincho">No.13 Ikura Price Red</option>
                    <option value="font_quick_look">No.14 Font Quick Look</option>
                    <option value="dangerous_pick_compare">No.15 Dangerous Pick</option>
                    <option value="talk_not_entering_compare">No.16 Talk Not Entering</option>
                    <option value="dekiru_otoko_gold_kozuka">No.17 Dekiru Otoko Gold ⭐</option>
                    <option value="premium_ramen_gold_glow">No.18 Premium Ramen Gold</option>
                    <option value="horror_blur_purple">No.19 Horror Blur Purple</option>
                    <option value="horror_telop_viewer">No.20 Horror Telop Viewer</option>
                    <option value="emotional_tears_white_glow">No.21 Emotional Tears</option>
                    <option value="despair_dripping_shadow">No.22 Despair Dripping</option>
                    <option value="noodle_sizzle_orange_glow">No.23 Noodle Sizzle</option>
                    <option value="spring_emo_pink">No.24 Spring Emo Pink</option>
                    <option value="retro_cafe_cream_brown">No.25 Retro Cafe</option>
                    <option value="transparent_light_blue">No.26 Transparent Blue</option>
                    <option value="dq_window_style">No.27 DQ Window</option>
                    <option value="tsukkomi_chikara_dzuyoku">No.28 Tsukkomi Chikara</option>
                    <option value="retro_game_bonus">No.29 Retro Game Bonus</option>
                    <option value="variety_full_overlay_30">No.30 Variety Full Overlay</option>
                    <option value="variety_split_burst_31">No.31 Variety Split Burst</option>
                    <option value="variety_game_ticker_32">No.32 Variety Game Ticker</option>
                    <option value="variety_midnight_pop_33">No.33 Variety Midnight Pop</option>
                  </optgroup>
                  <optgroup label="── キャラクター ──">
                    <option value="character_zundamon">ずんだもん（緑）</option>
                    <option value="character_metan">めたん（ピンク）</option>
                  </optgroup>
                  <optgroup label="── スタンダード ──">
                    <option value="standard_gold">🥇 Gold</option>
                    <option value="standard_silver">🥈 Silver</option>
                    <option value="standard_rainbow">🌈 Rainbow</option>
                    <option value="standard_red_white">🎌 Red White</option>
                    <option value="standard_blue_white">💙 Blue White</option>
                  </optgroup>
                  <optgroup label="── 感情 ──">
                    <option value="emotion_angry">😠 Angry</option>
                    <option value="emotion_furious">🤬 Furious</option>
                    <option value="emotion_happy">😊 Happy</option>
                    <option value="emotion_joyful">🤩 Joyful</option>
                    <option value="emotion_sad">😢 Sad</option>
                    <option value="emotion_depressed">😞 Depressed</option>
                    <option value="emotion_shocked">😱 Shocked</option>
                    <option value="emotion_surprised">😲 Surprised</option>
                    <option value="emotion_worried">😟 Worried</option>
                    <option value="emotion_confused">😕 Confused</option>
                    <option value="emotion_curious">🤔 Curious</option>
                    <option value="emotion_fear">😨 Fear</option>
                  </optgroup>
                  <optgroup label="── シチュエーション ──">
                    <option value="situation_explain">📖 Explain</option>
                    <option value="situation_tsukkomi">💢 Tsukkomi</option>
                    <option value="situation_whisper">🤫 Whisper</option>
                    <option value="situation_thinking">💭 Thinking</option>
                    <option value="situation_impact">💥 Impact</option>
                  </optgroup>
                  <optgroup label="── スタイル ──">
                    <option value="style_handwritten">✍️ Handwritten</option>
                    <option value="style_stamp">📮 Stamp</option>
                    <option value="style_neon">💡 Neon</option>
                    <option value="style_pixel">🎮 Pixel</option>
                    <option value="style_metallic">⚙️ Metallic</option>
                    <option value="style_wood">🪵 Wood</option>
                    <option value="style_chalk">🖊️ Chalk</option>
                  </optgroup>
                  <optgroup label="── その他 ──">
                    <option value="misc_news">📰 News</option>
                    <option value="misc_cinema">🎬 Cinema</option>
                    <option value="misc_variety_logo">📺 Variety Logo</option>
                    <option value="custom_white_black_bold">🔲 White Black Bold</option>
                    <option value="custom_black_white_blur">🌫️ Black White Blur</option>
                    <option value="custom_purple_white">💜 Purple White</option>
                    <option value="custom_yellow_black_rough">💛 Yellow Black</option>
                  </optgroup>
                </select>
              </div>
              {/* テロップアニメーション */}
              <div>
                <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>アニメーション</div>
                <select
                  value={selectedLine.telop?.animation ?? "auto"}
                  onChange={(e) => {
                    const value = e.target.value;
                    updateLine(selectedLine.id, (line) => ({
                      ...line,
                      telop: line.telop
                        ? { ...line.telop, animation: value === "auto" ? undefined : value }
                        : undefined,
                    }));
                  }}
                  style={{ ...selectStyle, borderColor: "#c9a800" }}
                >
                  {[
                    ["auto", "🤖 Auto"],
                    ["pop", "💥 Pop"],
                    ["slide", "➡️ Slide"],
                    ["zoom", "🔍 Zoom"],
                    ["fadeIn", "🌅 Fade"],
                    ["shake", "📳 Shake"],
                    ["float", "🎈 Float"],
                  ].map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
              {/* テロップ文字サイズ */}
              <div>
                <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                  文字サイズ（現在: {selectedLine.telop?.fontSize ?? getFontSizeForEmotion(selectedLine.emotion, 80)}px）
                </div>
                <input
                  type="range"
                  min={30}
                  max={160}
                  step={5}
                  value={selectedLine.telop?.fontSize ?? getFontSizeForEmotion(selectedLine.emotion, 80)}
                  onChange={(e) =>
                    updateLine(selectedLine.id, (line) => ({
                      ...line,
                      telop: line.telop
                        ? { ...line.telop, fontSize: Number(e.target.value) }
                        : undefined,
                    }))
                  }
                  style={{ width: "100%", accentColor: "#c9a800" }}
                />
              </div>
            </div>
            )}
          </div>

          {/* ── 字幕スタイル ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="🖋️" label="字幕スタイル" color={C.purple} />
            <select
              value={selectedLine.subtitleStyle ?? "auto"}
              onChange={(e) =>
                updateLine(selectedLine.id, (line) => ({
                  ...line,
                  subtitleStyle: e.target.value === "auto" ? undefined : e.target.value,
                }))
              }
              style={{ ...selectStyle, borderColor: C.purple }}
            >
              <option value="auto">🤖 Auto（感情連動）</option>
              <optgroup label="── ⭐ Pro テロップ ──">
                <option value="gorgeous_gold">No.1 Gorgeous Gold</option>
                <option value="gorgeous_gold_shadow">No.2 Gorgeous Gold Shadow</option>
                <option value="angry_warning_red_glow">No.3 Angry Warning Red</option>
                <option value="mask_judgement">No.4 Mask Judgement</option>
                <option value="purple_brush_bar">No.5 Purple Brush Bar</option>
                <option value="downtown_banner">No.6 Downtown Banner</option>
                <option value="hanshin_fan_panel">No.7 Hanshin Fan Panel</option>
                <option value="downtown_gold_subtitle">No.8 Downtown Gold</option>
                <option value="ametalk_colorful_banner">No.9 Ametalk Colorful</option>
                <option value="ametalk_nyokan_banner">No.10 Ametalk Nyokan</option>
                <option value="white_black_impact_subtitle">No.11 White Black Impact</option>
                <option value="red_white_statement_subtitle">No.12 Red White Statement</option>
                <option value="ikura_price_red_mincho">No.13 Ikura Price Red</option>
                <option value="font_quick_look">No.14 Font Quick Look</option>
                <option value="dangerous_pick_compare">No.15 Dangerous Pick</option>
                <option value="talk_not_entering_compare">No.16 Talk Not Entering</option>
                <option value="dekiru_otoko_gold_kozuka">No.17 Dekiru Otoko Gold ⭐</option>
                <option value="premium_ramen_gold_glow">No.18 Premium Ramen Gold</option>
                <option value="horror_blur_purple">No.19 Horror Blur Purple</option>
                <option value="horror_telop_viewer">No.20 Horror Telop Viewer</option>
                <option value="emotional_tears_white_glow">No.21 Emotional Tears</option>
                <option value="despair_dripping_shadow">No.22 Despair Dripping</option>
                <option value="noodle_sizzle_orange_glow">No.23 Noodle Sizzle</option>
                <option value="spring_emo_pink">No.24 Spring Emo Pink</option>
                <option value="retro_cafe_cream_brown">No.25 Retro Cafe</option>
                <option value="transparent_light_blue">No.26 Transparent Blue</option>
                <option value="dq_window_style">No.27 DQ Window</option>
                <option value="tsukkomi_chikara_dzuyoku">No.28 Tsukkomi Chikara</option>
                <option value="retro_game_bonus">No.29 Retro Game Bonus</option>
                <option value="variety_full_overlay_30">No.30 Variety Full Overlay</option>
                <option value="variety_split_burst_31">No.31 Variety Split Burst</option>
                <option value="variety_game_ticker_32">No.32 Variety Game Ticker</option>
                <option value="variety_midnight_pop_33">No.33 Variety Midnight Pop</option>
              </optgroup>
            </select>
          </div>

          {/* ── SE（効果音） ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="🔊" label="効果音 (SE)" color={C.green} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>ファイル名</div>
                <input
                  type="text"
                  value={selectedLine.se?.src ?? ""}
                  placeholder="例: chime.mp3"
                  onChange={(e) => {
                    const src = e.target.value;
                    updateLine(selectedLine.id, (line) => ({
                      ...line,
                      se: src.length > 0 ? { src, volume: line.se?.volume ?? 1.0 } : undefined,
                    }));
                  }}
                  style={{ ...inputStyle, borderColor: C.green }}
                />
              </div>
              {selectedLine.se?.src && (
                <div>
                  <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                    音量（現在: {((selectedLine.se?.volume ?? 1.0) * 100).toFixed(0)}%）
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={selectedLine.se?.volume ?? 1.0}
                    onChange={(e) =>
                      updateLine(selectedLine.id, (line) => ({
                        ...line,
                        se: { src: line.se?.src ?? "", volume: Number(e.target.value) },
                      }))
                    }
                    style={{ width: "100%", accentColor: C.green }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* ── pauseAfter ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="⏸️" label="セリフ後の間（pauseAfter）" color={C.blue} />
            <div>
              <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                {selectedLine.pauseAfter} フレーム（{(selectedLine.pauseAfter / fps).toFixed(2)}秒）
              </div>
              <input
                type="range"
                min={0}
                max={90}
                step={1}
                value={selectedLine.pauseAfter}
                onChange={(e) =>
                  updateLine(selectedLine.id, (line) => ({
                    ...line,
                    pauseAfter: Number(e.target.value),
                  }))
                }
                style={{ width: "100%", accentColor: C.blue }}
              />
            </div>
          </div>

          {/* ── キャラアニメーション ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="🎭" label="キャラアニメーション" color={C.green} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <select
                value={selectedLine.animation?.type ?? "none"}
                onChange={(e) => {
                  const type = e.target.value;
                  updateLine(selectedLine.id, (line) => ({
                    ...line,
                    animation:
                      type === "none"
                        ? undefined
                        : {
                            type,
                            duration: line.animation?.duration ?? 30,
                            intensity: line.animation?.intensity ?? 1.0,
                          },
                  }));
                }}
                style={{ ...selectStyle, borderColor: C.green }}
              >
                {[
                  ["none", "— なし"],
                  ["zoom_in", "🔍 Zoom In"],
                  ["zoom_out", "🔎 Zoom Out"],
                  ["shake", "📳 Shake"],
                  ["slide_in_left", "⬅️ Slide In Left"],
                  ["slide_in_right", "➡️ Slide In Right"],
                  ["jump", "⬆️ Jump"],
                  ["tilt", "↗️ Tilt"],
                  ["spin", "🔄 Spin"],
                  ["float", "🎈 Float"],
                  ["slam_in", "💥 Slam In"],
                  ["peek_left", "👀 Peek Left"],
                  ["peek_right", "👀 Peek Right"],
                ].map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>

              {selectedLine.animation?.type && selectedLine.animation.type !== "none" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                      Duration (frames)
                    </div>
                    <input
                      type="number"
                      min={5}
                      max={120}
                      value={selectedLine.animation?.duration ?? 30}
                      onChange={(e) =>
                        updateLine(selectedLine.id, (line) => ({
                          ...line,
                          animation: {
                            ...line.animation,
                            type: line.animation?.type ?? "zoom_in",
                            duration: Number(e.target.value),
                          },
                        }))
                      }
                      style={{ ...inputStyle, borderColor: C.green }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                      Intensity
                    </div>
                    <input
                      type="number"
                      min={0.1}
                      max={3.0}
                      step={0.1}
                      value={selectedLine.animation?.intensity ?? 1.0}
                      onChange={(e) =>
                        updateLine(selectedLine.id, (line) => ({
                          ...line,
                          animation: {
                            ...line.animation,
                            type: line.animation?.type ?? "zoom_in",
                            intensity: Number(e.target.value),
                          },
                        }))
                      }
                      style={{ ...inputStyle, borderColor: C.green }}
                    />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                      Delay（遅延フレーム）: {selectedLine.animation?.delay ?? 0}f
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={60}
                      step={1}
                      value={selectedLine.animation?.delay ?? 0}
                      onChange={(e) =>
                        updateLine(selectedLine.id, (line) => ({
                          ...line,
                          animation: {
                            ...line.animation,
                            type: line.animation?.type ?? "zoom_in",
                            delay: Number(e.target.value),
                          },
                        }))
                      }
                      style={{ width: "100%", accentColor: C.green }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── カメラ演出 ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="🎥" label="カメラ演出" color={C.red} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <select
                value={selectedLine.camera?.type ?? "none"}
                onChange={(e) => {
                  const type = e.target.value;
                  updateLine(selectedLine.id, (line) => ({
                    ...line,
                    camera:
                      type === "none"
                        ? undefined
                        : {
                            type,
                            intensity: line.camera?.intensity ?? 1.0,
                            duration: line.camera?.duration ?? 30,
                          },
                  }));
                }}
                style={{ ...selectStyle, borderColor: C.red }}
              >
                {[
                  ["none", "— なし"],
                  ["zoom_in", "🔍 Zoom In"],
                  ["zoom_out", "🔎 Zoom Out"],
                  ["pan_left", "⬅️ Pan Left"],
                  ["pan_right", "➡️ Pan Right"],
                  ["shake", "📳 Shake"],
                ].map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>

              {selectedLine.camera?.type && selectedLine.camera.type !== "none" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                      Duration (frames)
                    </div>
                    <input
                      type="number"
                      min={5}
                      max={120}
                      value={selectedLine.camera?.duration ?? 30}
                      onChange={(e) =>
                        updateLine(selectedLine.id, (line) => ({
                          ...line,
                          camera: {
                            ...line.camera,
                            type: line.camera?.type ?? "zoom_in",
                            duration: Number(e.target.value),
                          },
                        }))
                      }
                      style={{ ...inputStyle, borderColor: C.red }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, color: C.gray500, marginBottom: 6, fontWeight: 700 }}>
                      Intensity
                    </div>
                    <input
                      type="number"
                      min={0.1}
                      max={3.0}
                      step={0.1}
                      value={selectedLine.camera?.intensity ?? 1.0}
                      onChange={(e) =>
                        updateLine(selectedLine.id, (line) => ({
                          ...line,
                          camera: {
                            ...line.camera,
                            type: line.camera?.type ?? "zoom_in",
                            intensity: Number(e.target.value),
                          },
                        }))
                      }
                      style={{ ...inputStyle, borderColor: C.red }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── ビジュアルアニメーション ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="🖼️" label="ビジュアルアニメーション" color={C.blue} />
            <select
              value={selectedLine.visual?.animation ?? "none"}
              onChange={(e) => {
                const animation = e.target.value as any;
                updateLine(selectedLine.id, (line) => ({
                  ...line,
                  visual: line.visual
                    ? { ...line.visual, animation }
                    : { type: "text", text: line.displayText ?? line.text, fontSize: 64, color: "#ffffff", animation },
                }));
              }}
              style={{ ...selectStyle, borderColor: C.blue }}
            >
              {[
                ["none", "— None"],
                ["fadeIn", "🌅 Fade In"],
                ["slideUp", "⬆️ Slide Up"],
                ["pop", "💥 Pop"],
                ["zoomIn", "🔍 Zoom In"],
                ["bounce", "🏀 Bounce"],
              ].map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>

          <Divider />

          {/* ── 画面エフェクト ── */}
          <div style={sectionStyle}>
            <SectionHeader emoji="🌟" label="画面エフェクト" color={C.purple} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {(["none", "flash", "bloom", "shake"] as ScreenEffect[]).map((ef) => (
                <button
                  key={ef}
                  onClick={() => onScreenEffectChange(ef)}
                  style={{
                    borderRadius: 12,
                    border: `3px solid ${screenEffect === ef ? C.purple : C.gray300}`,
                    background: screenEffect === ef
                      ? "linear-gradient(135deg, #9b30d0, #c770f0)"
                      : C.white,
                    color: screenEffect === ef ? C.white : C.gray700,
                    padding: "14px 8px",
                    fontWeight: 800,
                    fontSize: 15,
                    cursor: "pointer",
                    textTransform: "capitalize" as const,
                  }}
                >
                  {ef === "none" ? "— None" : ef === "flash" ? "⚡ Flash" : ef === "bloom" ? "✨ Bloom" : "📳 Shake"}
                </button>
              ))}
            </div>
          </div>

        </>
      )}
    </div>
  );
};
