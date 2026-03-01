const fs = require("fs");
const path = require("path");
const yaml = require("yaml");

const ROOT = process.cwd();

const chapterByScene = {
  1: "第1章：導入茶番",
  2: "第2章：導入（めたん登場・即完売の解説）",
  3: "第3章：作品紹介",
  4: "第4章：Netflix×コロリドの歴史と\"異変\"",
  5: "第5章：ヒットの理由",
  6: "第6章：劇場公開の内容",
  7: "第7章：チケット争奪戦・転売・本当に終わる問題",
  8: "第8章：まとめ",
};

const getCurrentProjectId = () => {
  const projectsPath = path.join(ROOT, "projects", "projects.json");
  if (!fs.existsSync(projectsPath)) {
    throw new Error(`projects.json が見つかりません: ${projectsPath}`);
  }
  const projects = JSON.parse(fs.readFileSync(projectsPath, "utf8"));
  if (!projects.current) {
    throw new Error("projects.json に current が設定されていません");
  }
  return projects.current;
};

const normalizeImageFolder = (line) => {
  const src = line?.visual?.type === "image" ? line.visual?.src : undefined;
  if (!src || typeof src !== "string") {
    return String(line.id);
  }

  if (/^https?:\/\//i.test(src)) {
    return String(line.id);
  }

  let normalized = src.replace(/^content\//, "");
  normalized = normalized.replace(/\\/g, "/");
  normalized = normalized.replace(/\/+$/, "");

  const ext = path.extname(normalized);
  if (ext) {
    const dir = path.dirname(normalized);
    if (dir && dir !== ".") {
      return dir;
    }
    return path.basename(normalized, ext);
  }

  return normalized || String(line.id);
};

const escapeCsv = (value) => {
  if (value === undefined || value === null) return "";
  const str = String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, "\"\"")}"` : str;
};

const parseCsvRows = (content) => {
  const rows = [];
  let row = [];
  let field = "";
  let i = 0;
  let inQuotes = false;

  while (i < content.length) {
    const ch = content[i];

    if (inQuotes) {
      if (ch === "\"") {
        if (content[i + 1] === "\"") {
          field += "\"";
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }

    if (ch === "\"") {
      inQuotes = true;
      i += 1;
      continue;
    }

    if (ch === ",") {
      row.push(field);
      field = "";
      i += 1;
      continue;
    }

    if (ch === "\r") {
      i += 1;
      continue;
    }

    if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i += 1;
      continue;
    }

    field += ch;
    i += 1;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
};

const loadExistingSheetMap = (csvPath) => {
  const byId = new Map();
  if (!fs.existsSync(csvPath)) return byId;

  let content = fs.readFileSync(csvPath, "utf8");
  if (content.charCodeAt(0) === 0xfeff) {
    content = content.slice(1);
  }

  const rows = parseCsvRows(content);
  if (rows.length === 0) return byId;

  const header = rows[0];
  const idxId = header.indexOf("id");
  const idxFolder = header.indexOf("image_folder_id");
  const idxCitation = header.indexOf("引用元");
  if (idxId < 0) return byId;

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const id = Number(row[idxId]);
    if (!Number.isFinite(id) || !Number.isInteger(id)) continue;
    byId.set(id, {
      imageFolderId: idxFolder >= 0 ? (row[idxFolder] || "").trim() : "",
      citation: idxCitation >= 0 ? (row[idxCitation] || "").trim() : "",
    });
  }

  return byId;
};

const writeUtf8Bom = (outPath, content) => {
  const bom = Buffer.from([0xef, 0xbb, 0xbf]);
  const body = Buffer.from(content, "utf8");
  fs.writeFileSync(outPath, Buffer.concat([bom, body]));
};

const ensureImageFolders = (contentDir, folderIds) => {
  fs.mkdirSync(contentDir, { recursive: true });
  folderIds.forEach((id) => {
    const safe = String(id).trim();
    if (!safe) return;
    fs.mkdirSync(path.join(contentDir, safe), { recursive: true });
  });
};

const main = () => {
  const projectId = getCurrentProjectId();
  const scriptPath = path.join(ROOT, "config", "script.yaml");
  const outDir = path.join(ROOT, "projects", projectId, "out");
  const outPath = path.join(outDir, "script_edit_sheet.csv");
  const fallbackOutPath = path.join(outDir, "script_edit_sheet_latest.csv");
  const contentDir = path.join(ROOT, "projects", projectId, "content");
  const existingById = loadExistingSheetMap(outPath);

  const parsed = yaml.parse(fs.readFileSync(scriptPath, "utf8")) || {};
  const lines = Array.isArray(parsed.lines) ? parsed.lines : [];

  const headers = [
    "id",
    "chapter",
    "scene",
    "character",
    "emotion",
    "pauseAfter",
    "current_text",
    "current_displayText",
    "current_subtitle_text",
    "image_folder_id",
    "引用元",
    "new_text",
    "new_displayText",
    "new_emotion",
    "new_pauseAfter",
    "instruction_note",
  ];

  const rows = [headers.join(",")];
  const folderIds = new Set();

  lines.forEach((line) => {
    const currentDisplayText = line.displayText ?? "";
    const currentSubtitleText = line.displayText ?? line.text ?? "";
    const existing = existingById.get(line.id) || {};
    const imageFolderId = (existing.imageFolderId || "").trim() || normalizeImageFolder(line);
    const citation = (existing.citation || "").trim() || (line.visual?.sourceCitation || "");
    folderIds.add(imageFolderId);

    rows.push(
      [
        line.id,
        chapterByScene[line.scene] ?? `第${line.scene}章`,
        line.scene,
        line.character,
        line.emotion ?? "",
        line.pauseAfter ?? "",
        line.text ?? "",
        currentDisplayText,
        currentSubtitleText,
        imageFolderId,
        citation,
        "",
        "",
        "",
        "",
        "",
      ]
        .map(escapeCsv)
        .join(",")
    );
  });

  fs.mkdirSync(outDir, { recursive: true });
  const csvContent = rows.join("\n");

  try {
    writeUtf8Bom(outPath, csvContent);
    console.log(`updated: ${outPath} (${lines.length} rows)`);
  } catch (error) {
    if (error && error.code === "EBUSY") {
      writeUtf8Bom(fallbackOutPath, csvContent);
      console.log(`locked: ${outPath}`);
      console.log(`updated: ${fallbackOutPath} (${lines.length} rows)`);
    } else {
      throw error;
    }
  }

  ensureImageFolders(contentDir, folderIds);
  console.log(`image folders ready: ${contentDir} (${folderIds.size} folders)`);
};

main();
