# 🤖 Claude Code 用：動画生成システム・完全実装指示書

このドキュメントは、現在のプロジェクトに施されたすべてのカスタマイズを Claude Code でストレートに再現するための指示書です。

---

## 1. プロジェクト管理の修正 (`scripts/project-manager.ts`)

`public/content` への同期を再帰的に行い、フォルダ構造を維持するように修正します。

```typescript
// scripts/project-manager.ts 内の updateSymlinks 関数を以下に差し替え
function updateSymlinks(projectId: string) {
  const projectDir = path.join(PROJECTS_DIR, projectId);
  const configDir = path.join(process.cwd(), "config");
  const publicDir = path.join(process.cwd(), "public");

  // config/script.yaml の同期
  const scriptLink = path.join(configDir, "script.yaml");
  if (fs.existsSync(scriptLink)) fs.unlinkSync(scriptLink);
  fs.copyFileSync(path.join(projectDir, "script.yaml"), scriptLink);

  // public/content の再帰的同期
  const contentLink = path.join(publicDir, "content");
  if (fs.existsSync(contentLink)) fs.rmSync(contentLink, { recursive: true });
  const projectContent = path.join(projectDir, "content");
  if (fs.existsSync(projectContent)) {
    fs.mkdirSync(contentLink, { recursive: true });
    fs.cpSync(projectContent, contentLink, { recursive: true });
  }

  // public/voices の同期
  const voicesLink = path.join(publicDir, "voices");
  if (fs.existsSync(voicesLink)) fs.rmSync(voicesLink, { recursive: true });
  fs.mkdirSync(voicesLink, { recursive: true });
  const projectVoices = path.join(projectDir, "voices");
  if (fs.existsSync(projectVoices)) {
    fs.readdirSync(projectVoices).forEach(f => fs.copyFileSync(path.join(projectVoices, f), path.join(voicesLink, f)));
  }
}
```

---

## 2. 画像フォルダの自動解決 (`scripts/sync-script.ts`)

フォルダ名が指定された場合に、中の最初の画像を自動特定するロジックを挿入します。

```typescript
// scripts/sync-script.ts の processedLines 生成(map)内に以下を挿入
const visual = line.visual ? { ...line.visual } : undefined;
if (visual && visual.type === "image" && visual.src) {
  const targetPath = path.join(ROOT_DIR, "public", "content", visual.src);
  try {
    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
      const files = fs.readdirSync(targetPath);
      const imageFile = files.find(f => /\.(png|jpe?g|webp|avif)$/i.test(f) && !f.startsWith("."));
      if (imageFile) visual.src = `${visual.src}/${imageFile}`;
    }
  } catch (e) {}
}
```

---

## 3. 字幕のページネーション (`src/components/Subtitle.tsx`)

句読点で分割し、最大2行ずつ切り替えるロジックを実装します。

```typescript
// SubtitleProps に durationInFrames: number を追加
// paginateText 関数と、Subtitle コンポーネント内の動的な timing ロジックを実装
export const Subtitle: React.FC<SubtitleProps> = ({ text, character, durationInFrames }) => {
  const frame = useCurrentFrame();
  const pages = useMemo(() => paginateText(text), [text]);
  // ... 全体の文字数比率で各ページの表示時間を割り当て ...
  const opacity = interpolate(relativeFrame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  // ...
};
```

---

## 4. ビジュアルレイアウト (`src/components/SceneVisuals.tsx`)

画像の高さを固定し、中央に美しく配置します。

```typescript
// src/components/SceneVisuals.tsx のスタイル調整
const contentContainer = {
  top: 140, left: 350, right: 350, bottom: 280,
  display: "flex", alignItems: "center", justifyContent: "center"
};

// Img タグのスタイル
<Img src={...} style={{
  height: "100%", width: "auto", objectFit: "contain",
  borderRadius: 16, boxShadow: "0 12px 48px rgba(0,0,0,0.6)"
}} />
```

---

## 5. Main.tsx での連携修正

```tsx
// src/Main.tsx で Subtitle に duration を渡す
<Subtitle
  text={currentLine.displayText ?? currentLine.text}
  character={currentLine.character}
  durationInFrames={getLineDuration(currentLine)}
/>
```
