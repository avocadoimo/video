# -*- coding: utf-8 -*-
"""
プロジェクトのvisual.srcから画像をダウンロードしてフォルダ管理
引用元URLも保存して動画内で表示可能に

保存先: projects/{current}/content/{フォルダ名}/image.jpg
引用元: projects/{current}/content/{フォルダ名}/source.json

使用方法:
  python scripts/fetch-images-for-project.py
"""
import sys
import os
import json
import time
import re
import requests
from pathlib import Path
from urllib.parse import urlparse

# YAMLライブラリ
try:
    import yaml
except ImportError:
    print("PyYAMLがインストールされていません: pip install pyyaml")
    sys.exit(1)

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options

# UTF-8出力設定
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')


def get_project_content_dir():
    """現在のプロジェクトのcontentディレクトリを取得"""
    projects_json = Path("projects/projects.json")

    if not projects_json.exists():
        print("projects.jsonが見つかりません")
        sys.exit(1)

    with open(projects_json, 'r', encoding='utf-8') as f:
        data = json.load(f)

    current = data.get('current')
    if not current:
        print("現在のプロジェクトがありません")
        sys.exit(1)

    project_content = Path(f"projects/{current}/content")
    project_content.mkdir(parents=True, exist_ok=True)
    print(f"📂 プロジェクト: {current}")
    print(f"📁 保存先: {project_content}")
    return project_content


def extract_visual_sources():
    """script.yamlからvisual.srcを抽出"""
    script_path = Path("config/script.yaml")

    if not script_path.exists():
        print("config/script.yaml が見つかりません")
        return []

    with open(script_path, 'r', encoding='utf-8') as f:
        data = yaml.safe_load(f)

    lines = data.get('lines', [])

    sources = []
    seen = set()

    for line in lines:
        visual = line.get('visual', {})
        if visual.get('type') == 'image':
            src = visual.get('src', '')
            if src and src not in seen:
                # フォルダ名を生成（スペースをアンダースコアに）
                folder_name = sanitize_folder_name(src)
                sources.append({
                    'query': src,  # 検索クエリ（元の名前）
                    'folder': folder_name,  # フォルダ名
                })
                seen.add(src)

    return sources


def sanitize_folder_name(name):
    """フォルダ名に使える文字列に変換"""
    # 特殊文字は除去、スペースはアンダースコアに
    name = re.sub(r'[\\/:*?"<>|]', '', name)
    name = name.replace(' ', '_')
    return name[:50]  # 長すぎる場合はカット


def fetch_image(query, output_dir):
    """Seleniumで画像を取得し、引用元URLも保存"""
    chrome_options = Options()
    chrome_options.add_argument('--headless')
    chrome_options.add_argument('--disable-gpu')
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--window-size=1920,1080')

    driver = None
    try:
        driver = webdriver.Chrome(options=chrome_options)
        # 商用利用可能な画像を検索
        search_url = f"https://www.google.com/search?q={query}&tbm=isch"
        print(f"  検索中: {query}")
        driver.get(search_url)
        time.sleep(4)

        # スクロール
        driver.execute_script("window.scrollTo(0, 600);")
        time.sleep(2)

        # サムネイルをクリック
        thumbnails = driver.find_elements(By.CSS_SELECTOR, "img[data-src], img[src^='http']")

        for thumb in thumbnails[:25]:
            try:
                thumb.click()
                time.sleep(2)

                # 大きい画像を探す
                large_images = driver.find_elements(By.CSS_SELECTOR, "img[src^='http']")

                for img in large_images:
                    src = img.get_attribute('src')
                    if not src or 'gstatic' in src or 'google' in src:
                        continue
                    if len(src) < 100:
                        continue

                    # 引用元URLを取得（リンク先ページ）
                    source_url = None
                    try:
                        # 画像の親要素からリンクを探す
                        parent_links = driver.find_elements(By.CSS_SELECTOR, "a[href^='http']")
                        for link in parent_links:
                            href = link.get_attribute('href')
                            if href and 'google' not in href and href != src:
                                parsed = urlparse(href)
                                if parsed.scheme in ['http', 'https'] and parsed.netloc:
                                    source_url = href
                                    break
                    except:
                        pass

                    # ダウンロード
                    response = requests.get(src, headers={
                        'User-Agent': 'Mozilla/5.0',
                        'Referer': 'https://www.google.com/'
                    }, timeout=10)

                    if response.status_code != 200 or len(response.content) < 25000:
                        continue

                    # 拡張子判定
                    data = response.content
                    ext = "jpg"
                    if data[:4] == b'\x89PNG':
                        ext = "png"
                    elif data[:4] == b'RIFF':
                        ext = "webp"

                    # 画像を保存
                    filename = f"image.{ext}"
                    filepath = output_dir / filename
                    with open(filepath, 'wb') as f:
                        f.write(data)

                    # 引用元情報を保存
                    source_info = {
                        'image_url': src,
                        'source_url': source_url or src,
                        'source_domain': urlparse(source_url or src).netloc,
                        'query': query,
                        'fetched_at': time.strftime('%Y-%m-%d %H:%M:%S')
                    }
                    source_file = output_dir / 'source.json'
                    with open(source_file, 'w', encoding='utf-8') as f:
                        json.dump(source_info, f, ensure_ascii=False, indent=2)

                    print(f"  ✅ {filepath} ({len(data)//1024}KB)")
                    print(f"     引用元: {source_info['source_domain']}")
                    driver.quit()
                    return filepath, source_info

            except:
                continue

        print(f"  ❌ 取得失敗")
        driver.quit()
        return None, None

    except Exception as e:
        print(f"  エラー: {str(e)[:50]}")
        if driver:
            driver.quit()
        return None, None


def update_script_yaml(content_dir, results):
    """script.yamlのvisual.srcをフォルダ名に更新"""
    script_path = Path("config/script.yaml")

    with open(script_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # 各結果に対してsrcを更新
    for item in results:
        old_src = item['query']
        new_src = item['folder']
        # YAMLの src: "xxx" を src: "フォルダ名" に置換
        content = content.replace(f'src: "{old_src}"', f'src: "{new_src}"')

    with open(script_path, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"\n📝 script.yaml を更新しました")


def main():
    print("=" * 60)
    print("🖼️  画像ダウンロード（フォルダ管理 + 引用元保存）")
    print("=" * 60)
    print()

    # 出力先を決定
    content_dir = get_project_content_dir()
    print()

    # visual.srcを抽出
    print("📖 script.yaml からvisual.srcを抽出中...")
    sources = extract_visual_sources()

    if not sources:
        print("画像が必要なvisual.srcが見つかりませんでした")
        return

    # 既存フォルダをチェック
    to_download = []
    for item in sources:
        folder_path = content_dir / item['folder']
        if folder_path.exists() and any(folder_path.iterdir()):
            pass  # スキップ
        else:
            to_download.append(item)

    if not to_download:
        print("\n✅ 全ての画像が既に取得済みです")
        return

    # ===== 確認フェーズ =====
    print("\n" + "=" * 60)
    print("📋 取得予定の画像リスト")
    print("=" * 60)
    print()
    print(f"{'No.':<4} {'フォルダ名':<40} 検索ワード")
    print("-" * 60)
    for i, item in enumerate(to_download, 1):
        print(f"{i:<4} {item['folder']:<40} {item['query']}")
    print()
    print(f"合計: {len(to_download)}件")
    print()

    # ユーザー確認
    print("=" * 60)
    response = input("🔍 この内容で画像を検索しますか？ (y/n/edit): ").strip().lower()

    if response == 'edit':
        print("\n検索ワードを編集できます。")
        print("変更しない場合はEnterキーを押してください。")
        print()
        for item in to_download:
            new_query = input(f"  {item['folder']}: [{item['query']}] → ").strip()
            if new_query:
                item['query'] = new_query
        print()
        response = input("🔍 この内容で画像を検索しますか？ (y/n): ").strip().lower()

    if response != 'y':
        print("\nキャンセルしました。")
        return

    print()

    # ===== ダウンロードフェーズ =====
    results = []
    for i, item in enumerate(to_download, 1):
        print(f"[{i}/{len(to_download)}] {item['folder']}")

        # フォルダを作成
        folder_path = content_dir / item['folder']
        folder_path.mkdir(parents=True, exist_ok=True)

        # 画像を取得
        filepath, source_info = fetch_image(item['query'], folder_path)
        if filepath:
            item['source_info'] = source_info
            results.append(item)

        time.sleep(3)

    print()
    print(f"✅ 完了: {len(results)}/{len(to_download)}")

    # script.yamlを更新
    if results:
        update_script_yaml(content_dir, results)

        # 引用元一覧を保存
        citations_file = content_dir / 'citations.json'
        citations = {}
        for item in results:
            if 'source_info' in item:
                citations[item['folder']] = item['source_info']
        with open(citations_file, 'w', encoding='utf-8') as f:
            json.dump(citations, f, ensure_ascii=False, indent=2)
        print(f"📚 引用元一覧を保存: {citations_file}")

        print("\n次: npm run sync-script を実行してください")


if __name__ == "__main__":
    main()
