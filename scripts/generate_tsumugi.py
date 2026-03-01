"""
春日部つむぎ 表情画像生成スクリプト
ずんだもんの30表情と対応した表情セットを生成する

生成先: public/images/tsumugi/
"""

import sys
import os
from pathlib import Path
from psd_tools import PSDImage
from PIL import Image
import numpy as np
from scipy import ndimage

PSD_PATH = r"C:\Users\s_tsu\Downloads\春日部つむぎ立ち絵素材3.0\春日部つむぎ立ち絵素材3.0\春日部つむぎ立ち絵素材3.0.psd"
OUTPUT_DIR = Path(__file__).parent.parent / "public" / "images" / "tsumugi"

# ============================================================
# 表情定義
# 各エントリ: (出力ファイル名, 目, 眉, 口, 右腕, 顔色)
#
# 目オプション:
#   "basic"     = *基本目セット (白目基本+黒目基本) ← デフォルト
#   "wide"      = *白目見開き+黒目基本
#   "heart"     = *基本目セット+黒目ハート
#   "look_away" = *基本目セット+黒目目逸らし
#   "camera"    = *基本目セット+黒目カメラ目線
#   "nikkori"   = *にっこり (目セット不使用)
#   "closed"    = *閉じ
#   "up"        = *上向き
#   "xx"        = *><
#
# 眉オプション: "normal", "troubled", "angry", "happy"
# 口オプション: "waah"(open), "hohoemi"(close), "mu", "o", "nishi", "mufuu", "waai", など
# 右腕オプション: "basic", "point", "peace", "mouth"
# 顔色オプション: "normal", "shadow", "blush_deep"
# ============================================================

EXPRESSIONS = [
    # (name,          eye,        eyebrow,    mouth,      right_arm, face)
    # --- 基本 ---
    ("mouth_open",   "basic",    "normal",   "waah",     "basic",   "normal"),
    ("mouth_close",  "basic",    "normal",   "hohoemi",  "basic",   "normal"),

    # --- happy ---
    ("happy_open",   "basic",    "happy",    "waai",     "basic",   "normal"),
    ("happy_close",  "basic",    "happy",    "hohoemi",  "basic",   "normal"),

    # --- happy2 (指差し) ---
    ("happy2_open",  "basic",    "happy",    "waai",     "point",   "normal"),
    ("happy2_close", "basic",    "happy",    "hohoemi",  "point",   "normal"),

    # --- happy3 (にっこり目) ---
    ("happy3_open",  "nikkori",  "happy",    "waai",     "basic",   "normal"),
    ("happy3_close", "nikkori",  "happy",    "hohoemi",  "basic",   "normal"),

    # --- surprised ---
    ("surprised_open",   "wide",  "normal",  "waah",     "basic",   "normal"),
    ("surprised_close",  "wide",  "normal",  "hohoemi",  "basic",   "normal"),

    # --- surprised2 (両手上げ風=ピース) ---
    ("surprised2_open",  "wide",  "normal",  "hoah",     "peace",   "normal"),
    ("surprised2_close", "wide",  "normal",  "hohoemi",  "peace",   "normal"),

    # --- thinking ---
    ("thinking_open",  "look_away", "normal",  "mu",     "mouth",   "normal"),
    ("thinking_close", "look_away", "normal",  "hohoemi","mouth",   "normal"),

    # --- thinking2 (上向き) ---
    ("thinking2_open",  "up",    "normal",   "mu",       "mouth",   "normal"),
    ("thinking2_close", "up",    "normal",   "hohoemi",  "mouth",   "normal"),

    # --- sad ---
    ("sad_open",    "basic",    "troubled", "mu",       "basic",   "normal"),
    ("sad_close",   "basic",    "troubled", "hohoemi",  "basic",   "normal"),

    # --- sad2 (涙目) ---
    ("sad2_open",   "basic",    "troubled", "o",        "basic",   "shadow"),
    ("sad2_close",  "basic",    "troubled", "hohoemi",  "basic",   "shadow"),

    # --- confused ---
    ("confused_open",  "basic", "troubled", "waah",     "basic",   "normal"),
    ("confused_close", "basic", "troubled", "hohoemi",  "basic",   "normal"),

    # --- worried ---
    ("worried_open",  "basic",  "troubled", "mun",      "mouth",   "normal"),
    ("worried_close", "basic",  "troubled", "hohoemi",  "mouth",   "normal"),

    # --- angry ---
    ("angry_open",  "basic",    "angry",    "waah",     "basic",   "normal"),
    ("angry_close", "basic",    "angry",    "nishi",    "basic",   "normal"),

    # --- angry2 (指差し) ---
    ("angry2_open",  "basic",   "angry",    "waah",     "point",   "normal"),
    ("angry2_close", "basic",   "angry",    "nishi",    "point",   "normal"),

    # --- excited ---
    ("excited_open",  "wide",   "happy",    "hoah",     "peace",   "blush"),
    ("excited_close", "wide",   "happy",    "hohoemi",  "peace",   "blush"),

    # --- shy ---
    ("shy_open",    "basic",    "normal",   "mu",       "basic",   "blush"),
    ("shy_close",   "nikkori",  "normal",   "hohoemi",  "basic",   "blush"),

    # --- serious ---
    ("serious_open",  "basic",  "normal",   "mun",      "basic",   "normal"),
    ("serious_close", "basic",  "normal",   "hohoemi",  "basic",   "normal"),

    # --- serious2 (指差し) ---
    ("serious2_open",  "basic", "normal",   "mun",      "point",   "normal"),
    ("serious2_close", "basic", "normal",   "hohoemi",  "point",   "normal"),

    # --- explain ---
    ("explain_open",  "basic",  "happy",    "waah",     "point",   "normal"),
    ("explain_close", "basic",  "happy",    "hohoemi",  "point",   "normal"),

    # --- explain2 (にっこり) ---
    ("explain2_open",  "nikkori","happy",   "waai",     "point",   "normal"),
    ("explain2_close", "nikkori","happy",   "hohoemi",  "point",   "normal"),

    # --- pleased ---
    ("pleased_open",  "nikkori","happy",    "mufuu",    "basic",   "normal"),
    ("pleased_close", "nikkori","happy",    "hohoemi",  "basic",   "normal"),

    # --- smug (ドヤ顔) ---
    ("smug_open",   "look_away","happy",    "nishi",    "point",   "normal"),
    ("smug_close",  "look_away","happy",    "hohoemi",  "point",   "normal"),

    # --- love (ハート目) ---
    ("love_open",   "heart",    "happy",    "waai",     "basic",   "blush"),
    ("love_close",  "heart",    "happy",    "hohoemi",  "basic",   "blush"),

    # --- relaxed ---
    ("relaxed_open",  "closed", "happy",    "mufuu",    "basic",   "normal"),
    ("relaxed_close", "closed", "happy",    "hohoemi",  "basic",   "normal"),

    # --- dizzy (xx目) ---
    ("dizzy_open",  "xx",       "troubled", "hoah",     "basic",   "normal"),
    ("dizzy_close", "xx",       "troubled", "hohoemi",  "basic",   "normal"),

    # --- pain ---
    ("pain_open",   "closed",   "troubled", "mun",      "basic",   "shadow"),
    ("pain_close",  "closed",   "troubled", "hohoemi",  "basic",   "shadow"),

    # --- whisper ---
    ("whisper_open",  "look_away","normal", "mu",       "mouth",   "normal"),
    ("whisper_close", "look_away","normal", "hohoemi",  "mouth",   "normal"),
]

# 口レイヤー名のマッピング
MOUTH_MAP = {
    "waah":    "*わあ",        # 基本open
    "hohoemi": "*ほほえみ",    # 基本close
    "mu":      "*む",
    "o":       "*お",
    "nishi":   "*にしー",
    "mufuu":   "*むふ",
    "waai":    "*わあーい",
    "hoah":    "*ほあー",
    "mun":     "*むん",
    "ie":      "*いー",
    "pero":    "*ぺろり",
}

def find_layer(layers, name):
    for layer in layers:
        if layer.name == name:
            return layer
        if hasattr(layer, '__iter__'):
            result = find_layer(layer, name)
            if result:
                return result
    return None

def set_visibility(layer, visible):
    layer._record.flags.visible = not visible  # PSD flags: visible=False means shown

def configure_layers(psd, eye, eyebrow, mouth, right_arm, face):
    """指定した表情でレイヤーの可視性を設定する"""

    # ---------- 目グループ ----------
    eye_group = find_layer(psd, '!目')
    if eye_group:
        # 目セット系をすべて非表示にしてから必要なものを表示
        for l in eye_group:
            l.visible = False

        if eye == "nikkori":
            l = find_layer(eye_group, '*にっこり')
            if l: l.visible = True
        elif eye == "closed":
            l = find_layer(eye_group, '*閉じ')
            if l: l.visible = True
        elif eye == "up":
            l = find_layer(eye_group, '*上向き')
            if l: l.visible = True
        elif eye == "xx":
            l = find_layer(eye_group, '*><')
            if l: l.visible = True
        else:
            # 基本目セット系
            basic_set = find_layer(eye_group, '*基本目セット')
            if basic_set:
                basic_set.visible = True
                for l in basic_set:
                    l.visible = False

                # 白目
                if eye == "wide":
                    wb = find_layer(basic_set, '*白目見開き')
                    if wb: wb.visible = True
                else:
                    wb = find_layer(basic_set, '*白目基本')
                    if wb: wb.visible = True

                # 黒目
                kuro = find_layer(basic_set, '!黒目')
                if kuro:
                    kuro.visible = True
                    for l in kuro:
                        l.visible = False
                    if eye == "heart":
                        l = find_layer(kuro, '*ハート')
                        if l: l.visible = True
                    elif eye == "look_away":
                        l = find_layer(kuro, '*目逸らし')
                        if l: l.visible = True
                    elif eye == "camera":
                        l = find_layer(kuro, '*カメラ目線')
                        if l: l.visible = True
                    else:
                        l = find_layer(kuro, '*基本')
                        if l: l.visible = True

    # ---------- 眉グループ ----------
    mayu_group = find_layer(psd, '!まゆ')
    if mayu_group:
        for l in mayu_group:
            l.visible = False
        mayu_map = {
            "normal":   "*普通眉",
            "troubled": "*困り眉",
            "angry":    "*おこ眉",
            "happy":    "*ごきげん眉",
        }
        target = find_layer(mayu_group, mayu_map.get(eyebrow, "*普通眉"))
        if target: target.visible = True

    # ---------- 口グループ ----------
    kuchi_group = find_layer(psd, '!口')
    if kuchi_group:
        for l in kuchi_group:
            l.visible = False
        mouth_layer_name = MOUTH_MAP.get(mouth, "*わあ")
        target = find_layer(kuchi_group, mouth_layer_name)
        if target: target.visible = True

    # ---------- 右腕グループ ----------
    right_arm_group = find_layer(psd, '!右腕')
    if right_arm_group:
        for l in right_arm_group:
            l.visible = False
        arm_map = {
            "basic": "*基本",
            "point": "*ゆびさし",
            "peace": "*ピース",
            "mouth": "*口元",
        }
        target = find_layer(right_arm_group, arm_map.get(right_arm, "*基本"))
        if target: target.visible = True

    # ---------- 顔色グループ ----------
    face_group = find_layer(psd, '!顔色')
    if face_group:
        for l in face_group:
            l.visible = False
        # ほっぺは常に表示
        hokke = find_layer(face_group, 'ほっぺ')
        if hokke: hokke.visible = True
        if face == "shadow":
            shadow = find_layer(face_group, 'かげり')
            if shadow: shadow.visible = True
        elif face == "blush_deep" or face == "blush":
            blush = find_layer(face_group, 'ほっぺ赤め')
            if blush: blush.visible = True

def make_transparent(img):
    """四隅からfloodfillで背景（白）を透過に変換。白目など内部の白は保持。"""
    rgba = img.convert('RGBA')
    arr = np.array(rgba)
    # 白に近いピクセルのマスク（composite()は白背景を返す）
    white_mask = (arr[:,:,0] > 250) & (arr[:,:,1] > 250) & (arr[:,:,2] > 250) & (arr[:,:,3] > 0)
    # 四隅と繋がった領域だけを背景とみなす
    labeled, _ = ndimage.label(white_mask)
    corners = [labeled[0,0], labeled[0,-1], labeled[-1,0], labeled[-1,-1]]
    bg_labels = set(c for c in corners if c > 0)
    if bg_labels:
        bg_mask = np.isin(labeled, list(bg_labels))
        arr[bg_mask, 3] = 0
    return Image.fromarray(arr)

def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"PSD読み込み中: {PSD_PATH}")
    psd = PSDImage.open(PSD_PATH)
    print(f"サイズ: {psd.width}x{psd.height}")
    print(f"出力先: {OUTPUT_DIR}")
    print(f"生成枚数: {len(EXPRESSIONS)}")
    print()

    for i, (name, eye, eyebrow, mouth, right_arm, face) in enumerate(EXPRESSIONS):
        out_path = OUTPUT_DIR / f"{name}.png"
        if out_path.exists():
            print(f"  [{i+1}/{len(EXPRESSIONS)}] スキップ（既存）: {name}.png")
            continue

        print(f"  [{i+1}/{len(EXPRESSIONS)}] 生成中: {name}.png", flush=True)

        # レイヤー設定
        configure_layers(psd, eye, eyebrow, mouth, right_arm, face)

        # 合成・出力（背景を透過）
        img = psd.composite(ignore_preview=True)
        img = make_transparent(img)
        img.save(str(out_path), "PNG")

    print()
    print(f"完了! {len(EXPRESSIONS)}枚を {OUTPUT_DIR} に保存しました")

if __name__ == "__main__":
    main()
