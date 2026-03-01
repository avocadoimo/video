/**
 * config/telop-overrides.json → src/data/telop-overrides.ts
 * GUIエディターからテロップスタイルを変更した後、このスクリプトを実行して反映します。
 */
import * as fs from "fs";
import * as path from "path";

const ROOT = path.resolve(process.cwd());
const JSON_PATH = path.join(ROOT, "config", "telop-overrides.json");
const TS_PATH = path.join(ROOT, "src", "data", "telop-overrides.ts");

const raw = fs.readFileSync(JSON_PATH, "utf-8");
const overrides: Record<string, Record<string, unknown>> = JSON.parse(raw);

const lines: string[] = [
  "// このファイルは config/telop-overrides.json から自動生成されます",
  "// 直接編集しないでください — npm run sync-telop-overrides で更新",
  "",
  "export interface TelopOverride {",
  "  fillColor?: string;",
  "  outlineColor?: string;",
  "  outlineWidth?: number;",
  "  fontWeight?: number;",
  "  letterSpacing?: string;",
  "}",
  "",
  "export const telopOverrides: Record<string, TelopOverride> = " +
    JSON.stringify(overrides, null, 2) +
    ";",
  "",
];

fs.writeFileSync(TS_PATH, lines.join("\n"), "utf-8");
console.log(`[sync-telop-overrides] ${Object.keys(overrides).length} overrides written to ${TS_PATH}`);
