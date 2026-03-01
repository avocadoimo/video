"""
あんこもん 表情画像生成スクリプト
ずんだもんと同じ30表情×open/close = 60枚を生成する

生成先: public/images/ankomon/
"""

import sys
import os
from pathlib import Path
from psd_tools import PSDImage

PSD_PATH = r"C:\Users\s_tsu\Downloads\あんこもん立ち絵素材\あんこもん立ち絵素材\あんこもん立ち絵素材.psd"
OUTPUT_DIR = Path(__file__).parent.parent / "public" / "images" / "ankomon"

# ============================================================
# 表情定義
# (出力名, 目, 眉, 口, 奥の腕, 手前の腕, 顔色)
#
# 目オプション:
#   "basic"      = *基本目セット: 白目基本 + 黒目正面1
#   "wide"       = *基本目セット: 白目見開き + 黒目正面1
#   "narrow"     = *基本目セット: 白目細め + 黒目正面1
#   "look_away"  = *基本目セット: 白目基本 + 黒目目そらし1
#   "up"         = *上向き1
#   "up2"        = *上向き2
#   "nikkori"    = *にっこり
#   "closed"     = *閉じ
#   "nagomi"     = *なごみ
#   "xx"         = *＞＜
#   "guruguru"   = *ぐるぐる
#
# 眉オプション: "basic", "angry1", "angry2", "up", "troubled", "thick1", "thick2"
# 口オプション: "waah"(open基本), "hohoemi"(close基本), "mu", "o", "nishi",
#              "mufuu", "waahr"(わあー), "niyari", "nmu", "uhh"
# 奥の腕: "koshi"(腰), "basic", "point", "yoko", "mic", "mouth", "up"
# 手前の腕: "koshi"(腰), "basic", "point", "yoko", "kangae", "mouth", "up"
# 顔色: "normal", "shadow", "blush", "blush2", "line"
# ============================================================

EXPRESSIONS = [
    # (name,           eye,       eyebrow,   mouth,     arm_back,  arm_front, face)
    # --- 基本 ---
    ("mouth_open",    "basic",   "basic",   "waah",    "koshi",   "koshi",   "normal"),
    ("mouth_close",   "basic",   "basic",   "hohoemi", "koshi",   "koshi",   "normal"),

    # --- happy ---
    ("happy_open",    "basic",   "up",      "waahr",   "koshi",   "koshi",   "normal"),
    ("happy_close",   "basic",   "up",      "hohoemi", "koshi",   "koshi",   "normal"),

    # --- happy2 (指さし) ---
    ("happy2_open",   "basic",   "up",      "waahr",   "koshi",   "point",   "normal"),
    ("happy2_close",  "basic",   "up",      "hohoemi", "koshi",   "point",   "normal"),

    # --- happy3 (両手挙げ) ---
    ("happy3_open",   "wide",    "up",      "waahr",   "up",      "up",      "normal"),
    ("happy3_close",  "wide",    "up",      "hohoemi", "up",      "up",      "normal"),

    # --- surprised ---
    ("surprised_open",  "wide",  "basic",   "waah",    "koshi",   "koshi",   "normal"),
    ("surprised_close", "wide",  "basic",   "hohoemi", "koshi",   "koshi",   "normal"),

    # --- surprised2 (手を挙げる) ---
    ("surprised2_open",  "wide", "basic",   "uhh",     "up",      "up",      "normal"),
    ("surprised2_close", "wide", "basic",   "hohoemi", "up",      "up",      "normal"),

    # --- thinking ---
    ("thinking_open",  "look_away","basic", "mu",      "koshi",   "kangae",  "normal"),
    ("thinking_close", "look_away","basic", "hohoemi", "koshi",   "kangae",  "normal"),

    # --- thinking2 (上向き) ---
    ("thinking2_open",  "up",   "basic",   "mu",      "koshi",   "mouth",   "normal"),
    ("thinking2_close", "up",   "basic",   "hohoemi", "koshi",   "mouth",   "normal"),

    # --- sad ---
    ("sad_open",    "basic",    "troubled","mu",      "koshi",   "koshi",   "normal"),
    ("sad_close",   "basic",    "troubled","hohoemi", "koshi",   "koshi",   "normal"),

    # --- sad2 (影+涙目) ---
    ("sad2_open",   "basic",    "troubled","o",       "koshi",   "koshi",   "shadow"),
    ("sad2_close",  "basic",    "troubled","hohoemi", "koshi",   "koshi",   "shadow"),

    # --- confused ---
    ("confused_open",  "basic", "troubled","waah",    "koshi",   "koshi",   "normal"),
    ("confused_close", "basic", "troubled","hohoemi", "koshi",   "koshi",   "normal"),

    # --- worried ---
    ("worried_open",  "basic",  "troubled","nmu",     "koshi",   "mouth",   "normal"),
    ("worried_close", "basic",  "troubled","hohoemi", "koshi",   "mouth",   "normal"),

    # --- angry ---
    ("angry_open",  "narrow",   "angry1",  "waah",    "koshi",   "koshi",   "normal"),
    ("angry_close", "narrow",   "angry1",  "nishi",   "koshi",   "koshi",   "normal"),

    # --- angry2 (指さし) ---
    ("angry2_open",  "narrow",  "angry2",  "waah",    "koshi",   "point",   "normal"),
    ("angry2_close", "narrow",  "angry2",  "nishi",   "koshi",   "point",   "normal"),

    # --- excited ---
    ("excited_open",  "wide",   "up",      "uhh",     "up",      "up",      "blush"),
    ("excited_close", "wide",   "up",      "hohoemi", "up",      "up",      "blush"),

    # --- excited2 (マイク) ---
    ("excited2_open",  "wide",  "up",      "waahr",   "mic",     "koshi",   "normal"),
    ("excited2_close", "wide",  "up",      "hohoemi", "mic",     "koshi",   "normal"),

    # --- shy ---
    ("shy_open",    "basic",    "basic",   "mu",      "koshi",   "koshi",   "blush"),
    ("shy_close",   "nikkori",  "basic",   "hohoemi", "koshi",   "koshi",   "blush"),

    # --- shy2 (赤面) ---
    ("shy2_open",   "basic",    "troubled","mu",      "koshi",   "mouth",   "blush2"),
    ("shy2_close",  "nagomi",   "basic",   "hohoemi", "koshi",   "koshi",   "blush2"),

    # --- serious ---
    ("serious_open",  "basic",  "basic",   "nmu",     "koshi",   "koshi",   "normal"),
    ("serious_close", "basic",  "basic",   "hohoemi", "koshi",   "koshi",   "normal"),

    # --- serious2 (指さし) ---
    ("serious2_open",  "basic", "basic",   "nmu",     "koshi",   "point",   "normal"),
    ("serious2_close", "basic", "basic",   "hohoemi", "koshi",   "point",   "normal"),

    # --- explain ---
    ("explain_open",  "basic",  "up",      "waah",    "koshi",   "point",   "normal"),
    ("explain_close", "basic",  "up",      "hohoemi", "koshi",   "point",   "normal"),

    # --- explain2 (にっこり) ---
    ("explain2_open",  "nikkori","up",     "mufuu",   "koshi",   "point",   "normal"),
    ("explain2_close", "nikkori","up",     "hohoemi", "koshi",   "point",   "normal"),

    # --- pleased ---
    ("pleased_open",  "nagomi", "up",      "mufuu",   "koshi",   "koshi",   "normal"),
    ("pleased_close", "nagomi", "up",      "hohoemi", "koshi",   "koshi",   "normal"),

    # --- smug (ドヤ顔) ---
    ("smug_open",   "look_away","up",      "nishi",   "koshi",   "point",   "normal"),
    ("smug_close",  "look_away","up",      "niyari",  "koshi",   "point",   "normal"),

    # --- love ---
    ("love_open",   "basic",    "up",      "waahr",   "koshi",   "koshi",   "blush"),
    ("love_close",  "nagomi",   "up",      "hohoemi", "koshi",   "koshi",   "blush"),

    # --- relaxed ---
    ("relaxed_open",  "closed", "up",      "mufuu",   "koshi",   "koshi",   "normal"),
    ("relaxed_close", "closed", "up",      "hohoemi", "koshi",   "koshi",   "normal"),

    # --- dizzy (ぐるぐる目) ---
    ("dizzy_open",  "guruguru", "troubled","uhh",     "koshi",   "koshi",   "normal"),
    ("dizzy_close", "guruguru", "troubled","hohoemi", "koshi",   "koshi",   "normal"),

    # --- pain ---
    ("pain_open",   "closed",   "troubled","nmu",     "koshi",   "koshi",   "shadow"),
    ("pain_close",  "closed",   "troubled","hohoemi", "koshi",   "koshi",   "shadow"),

    # --- whisper ---
    ("whisper_open",  "look_away","basic", "mu",      "koshi",   "mouth",   "normal"),
    ("whisper_close", "look_away","basic", "hohoemi", "koshi",   "mouth",   "normal"),
]

MOUTH_MAP = {
    "waah":    "*わあ",
    "hohoemi": "*ほほえみ",
    "mu":      "*ん",
    "o":       "*お",
    "nishi":   "*にし",
    "mufuu":   "*むふ",
    "waahr":   "*わあー",
    "niyari":  "*にやり",
    "nmu":     "*んむ",
    "uhh":     "*うへー",
}

def find_layer(layers, name):
    for layer in layers:
        if layer.name == name:
            return layer
        if hasattr(layer, '__iter__'):
            r = find_layer(layer, name)
            if r:
                return r
    return None

def configure_layers(psd, eye, eyebrow, mouth, arm_back, arm_front, face):
    # ---------- 目 ----------
    eye_group = find_layer(psd, '!目')
    if eye_group:
        for l in eye_group:
            l.visible = False

        if eye in ("nikkori", "closed", "nagomi", "xx", "guruguru"):
            name_map = {
                "nikkori":  "*にっこり",
                "closed":   "*閉じ",
                "nagomi":   "*なごみ",
                "xx":       "*＞＜",
                "guruguru": "*ぐるぐる",
            }
            t = find_layer(eye_group, name_map[eye])
            if t: t.visible = True
        elif eye in ("up", "up2"):
            name_map = {"up": "*上向き1", "up2": "*上向き2"}
            t = find_layer(eye_group, name_map[eye])
            if t: t.visible = True
        else:
            basic_set = find_layer(eye_group, '*基本目セット')
            if basic_set:
                basic_set.visible = True
                for l in basic_set:
                    l.visible = False

                # 白目
                white_map = {
                    "wide":      "*白目見開き",
                    "narrow":    "*白目細め",
                    "basic":     "*白目基本",
                    "look_away": "*白目基本",
                }
                wb = find_layer(basic_set, white_map.get(eye, "*白目基本"))
                if wb: wb.visible = True

                # 黒目
                kuro = find_layer(basic_set, '!黒目')
                if kuro:
                    kuro.visible = True
                    for l in kuro:
                        l.visible = False
                    if eye == "look_away":
                        t = find_layer(kuro, '*目そらし1')
                    else:
                        t = find_layer(kuro, '*正面1')
                    if t: t.visible = True

    # ---------- 眉 ----------
    mayu_group = find_layer(psd, '!眉')
    if mayu_group:
        for l in mayu_group:
            l.visible = False
        mayu_map = {
            "basic":    "*基本",
            "angry1":   "*怒り1",
            "angry2":   "*怒り2",
            "up":       "*上がり",
            "troubled": "*困り",
            "thick1":   "*太眉1",
            "thick2":   "*太眉2",
        }
        t = find_layer(mayu_group, mayu_map.get(eyebrow, "*基本"))
        if t: t.visible = True

    # ---------- 口 ----------
    kuchi_group = find_layer(psd, '!口')
    if kuchi_group:
        for l in kuchi_group:
            l.visible = False
        t = find_layer(kuchi_group, MOUTH_MAP.get(mouth, "*わあ"))
        if t: t.visible = True

    # ---------- 奥の腕 ----------
    arm_b_group = find_layer(psd, '!奥の腕')
    if arm_b_group:
        for l in arm_b_group:
            l.visible = False
        arm_back_map = {
            "koshi":  "*腰",
            "basic":  "*基本",
            "point":  "*指さし",
            "yoko":   "*横",
            "mic":    "*マイク",
            "mouth":  "*口元",
            "up":     "*手を挙げる",
        }
        t = find_layer(arm_b_group, arm_back_map.get(arm_back, "*腰"))
        if t: t.visible = True

    # ---------- 手前の腕 ----------
    arm_f_group = find_layer(psd, '!手前の腕')
    if arm_f_group:
        for l in arm_f_group:
            l.visible = False
        arm_front_map = {
            "koshi":   "*腰",
            "basic":   "*基本",
            "point":   "*指さし",
            "yoko":    "*横",
            "kangae":  "*考える",
            "mouth":   "*口元に指",
            "up":      "*手を挙げる",
        }
        t = find_layer(arm_f_group, arm_front_map.get(arm_front, "*腰"))
        if t: t.visible = True

    # ---------- 顔色・頬 ----------
    face_group = find_layer(psd, '!頬・顔色')
    if face_group:
        for l in face_group:
            l.visible = False
        # 頬は常にON
        hokke = find_layer(face_group, '*頬')
        if hokke: hokke.visible = True

        if face == "shadow":
            t = find_layer(face_group, 'かげり')
            if t: t.visible = True
        elif face == "blush":
            t = find_layer(face_group, '*頬2')
            if t: t.visible = True
        elif face == "blush2":
            t = find_layer(face_group, '*赤面')
            if t: t.visible = True
        elif face == "line":
            t = find_layer(face_group, '縦線')
            if t: t.visible = True

def make_transparent(img):
    if img.mode == 'RGB':
        img = img.convert('RGBA')
    if img.mode == 'RGBA':
        data = img.getdata()
        new_data = [
            (255, 255, 255, 0) if r > 250 and g > 250 and b > 250 else (r, g, b, a)
            for r, g, b, a in data
        ]
        img.putdata(new_data)
    return img

def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"PSD読み込み中: {PSD_PATH}")
    psd = PSDImage.open(PSD_PATH)
    print(f"サイズ: {psd.width}x{psd.height}")
    print(f"出力先: {OUTPUT_DIR}")
    print(f"生成枚数: {len(EXPRESSIONS)}")
    print()

    for i, (name, eye, eyebrow, mouth, arm_back, arm_front, face) in enumerate(EXPRESSIONS):
        out_path = OUTPUT_DIR / f"{name}.png"
        if out_path.exists():
            print(f"  [{i+1}/{len(EXPRESSIONS)}] スキップ（既存）: {name}.png")
            continue
        print(f"  [{i+1}/{len(EXPRESSIONS)}] 生成中: {name}.png", flush=True)
        configure_layers(psd, eye, eyebrow, mouth, arm_back, arm_front, face)
        img = psd.composite()
        img.save(str(out_path), "PNG")

    print()
    print(f"完了! {len(EXPRESSIONS)}枚を {OUTPUT_DIR} に保存しました")

if __name__ == "__main__":
    main()
