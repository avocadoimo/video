# -*- coding: utf-8 -*-
import sys
import os
import time
import hashlib
import subprocess
import requests
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options

# UTF-8出力設定
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

def get_project_content_dir():
    """現在のプロジェクトのcontentディレクトリを取得"""
    try:
        result = subprocess.run(
            ["npx", "ts-node", "scripts/get-project-path.ts", "content"],
            capture_output=True,
            text=True,
            encoding='utf-8'
        )
        path = result.stdout.strip().split('\n')[0]  # 最初の行のみ取得（警告を無視）
        return path
    except Exception as e:
        print(f"警告: プロジェクトパス取得失敗、public/contentを使用")
        return "public/content"

def fetch_image_with_click(query, key, output_dir):
    """サムネイルをクリックして大きい画像を取得"""
    Path(output_dir).mkdir(parents=True, exist_ok=True)

    chrome_options = Options()
    chrome_options.add_argument('--headless')
    chrome_options.add_argument('--disable-gpu')
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--window-size=1920,1080')

    try:
        driver = webdriver.Chrome(options=chrome_options)

        search_url = f"https://www.google.com/search?q={query}&tbm=isch&tbs=il:cl"
        print(f"検索: {query}")
        driver.get(search_url)
        time.sleep(5)

        # スクロールして画像を読み込む
        driver.execute_script("window.scrollTo(0, 800);")
        time.sleep(2)

        # サムネイル画像を取得
        thumbnails = driver.find_elements(By.CSS_SELECTOR, "img[data-src], img[src^='http']")

        for thumb in thumbnails[:30]:
            try:
                # サムネイルをクリック
                thumb.click()
                time.sleep(3)

                # 大きい画像を探す
                large_images = driver.find_elements(By.CSS_SELECTOR, "img[src^='http']")

                for img in large_images:
                    src = img.get_attribute('src')

                    # Google静的画像をスキップ
                    if not src or 'gstatic' in src or 'google.com/logos' in src:
                        continue

                    # 十分に長いURL（実画像）
                    if len(src) < 100:
                        continue

                    print(f"  画像URL: {src[:80]}...")

                    # ダウンロード
                    headers = {
                        'User-Agent': 'Mozilla/5.0',
                        'Referer': 'https://www.google.com/'
                    }

                    response = requests.get(src, headers=headers, timeout=15)

                    if response.status_code != 200:
                        continue

                    img_data = response.content

                    # 最低30KB
                    if len(img_data) < 30000:
                        continue

                    # 保存（キーベースのファイル名）
                    ext = "jpg"
                    if img_data[:4] == b'\x89PNG':
                        ext = "png"
                    elif img_data[:4] == b'RIFF':
                        ext = "webp"

                    filename = f"{key}.{ext}"
                    filepath = os.path.join(output_dir, filename)

                    with open(filepath, 'wb') as f:
                        f.write(img_data)

                    print(f"  OK: {filename} ({len(img_data)} bytes)")
                    driver.quit()
                    return filename

            except Exception as e:
                continue

        print(f"  失敗: 画像取得できず")
        driver.quit()
        return None

    except Exception as e:
        print(f"  エラー: {str(e)[:100]}")
        try:
            driver.quit()
        except:
            pass
        return None

# 各町の画像クエリ
searches = [
    ("nakano", "中野駅 北口"),
    ("nakano_broadway", "中野ブロードウェイ 外観"),
    ("akabane", "赤羽駅 東口"),
    ("akabane_izakaya", "赤羽 居酒屋街"),
    ("kichijoji", "吉祥寺駅"),
    ("inokashira", "井の頭公園 ボート"),
    ("kawasaki", "川崎駅 東口"),
    ("lazona", "ラゾーナ川崎"),
    ("kitasenju", "北千住駅"),
    ("kitasenju_shopping", "北千住 サンロード商店街"),
]

print("=" * 60)
print("画像取得開始（プロジェクトフォルダに保存）")
print("=" * 60)
print()

# プロジェクトのcontentディレクトリを取得
output_dir = get_project_content_dir()
print(f"保存先: {output_dir}")
print()

results = {}
for i, (key, query) in enumerate(searches, 1):
    print(f"[{i}/{len(searches)}] {key}")
    filename = fetch_image_with_click(query, key, output_dir)
    if filename:
        results[key] = filename
    time.sleep(4)
    print()

print("=" * 60)
print(f"完了: {len(results)}/{len(searches)}")
print("=" * 60)
print()

if results:
    print("取得した画像:")
    for key, filename in results.items():
        print(f"  {key}: {filename}")
