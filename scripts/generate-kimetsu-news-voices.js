#!/usr/bin/env node
/* eslint-disable no-console */
const fs = require("fs");
const path = require("path");

const HOST = "http://127.0.0.1:50021";
const SPEAKER_ID = 8; // 春日部つむぎ

const SEGMENTS = [
  {
    file: "kimetsu_news_01_tsumugi.wav",
    text: "劇場版、鬼滅の刃、無限城編第一章、猗窩座再来が、公開最速で興行収入三百億円を突破しました。",
  },
  {
    file: "kimetsu_news_02_tsumugi.wav",
    text: "フランス、パリで行われた舞台挨拶でも、大きな注目を集めています。",
  },
  {
    file: "kimetsu_news_03_tsumugi.wav",
    text: "今週の全国映画動員ランキングでは、第一位を獲得しました。",
  },
  {
    file: "kimetsu_news_04_tsumugi.wav",
    text: "公開から、八週連続で首位を維持しています。",
  },
  {
    file: "kimetsu_news_05_tsumugi.wav",
    text: "累計興行収入は、三百十四億円を超えました。",
  },
  {
    file: "kimetsu_news_06_tsumugi.wav",
    text: "公開四十六日で三百億円を達成し、これまでの最速記録を塗り替えています。",
  },
  {
    file: "kimetsu_news_07_tsumugi.wav",
    text: "国内歴代興収二位の、千と千尋の神隠し、およそ三百十六億円にも迫る勢いです。",
  },
  {
    file: "kimetsu_news_08_tsumugi.wav",
    text: "パリでのイベントには、竈門炭治郎役の花江夏樹さんが登壇しました。",
  },
  {
    file: "kimetsu_news_09_tsumugi.wav",
    text: "会場では、現地ファンの熱気に包まれ、コールアンドレスポンスで盛り上がりを見せました。",
  },
  {
    file: "kimetsu_news_10_tsumugi.wav",
    text: "鬼滅の刃のコールが響く中、舞台挨拶は大成功となりました。",
  },
  {
    file: "kimetsu_news_11_tsumugi.wav",
    text: "無限城編第一章は、今後、世界百五十以上の国と地域で上映される予定です。",
  },
];

const getOutputDir = () => {
  const root = process.cwd();
  const projectsJson = path.join(root, "projects", "projects.json");
  if (!fs.existsSync(projectsJson)) {
    return path.join(root, "public", "voices");
  }

  try {
    const projects = JSON.parse(fs.readFileSync(projectsJson, "utf-8"));
    if (projects.current) {
      return path.join(root, "projects", projects.current, "voices");
    }
  } catch (_err) {}
  return path.join(root, "public", "voices");
};

const checkVoicevox = async () => {
  const response = await fetch(`${HOST}/version`);
  if (!response.ok) {
    throw new Error("VOICEVOXに接続できません");
  }
  const version = await response.text();
  console.log(`VOICEVOX version: ${version}`);
};

const synthesize = async (text) => {
  const encoded = encodeURIComponent(text);
  const queryRes = await fetch(`${HOST}/audio_query?speaker=${SPEAKER_ID}&text=${encoded}`, {
    method: "POST",
  });
  if (!queryRes.ok) {
    throw new Error(`audio_query failed: ${queryRes.status}`);
  }
  const query = await queryRes.json();

  query.speedScale = 1.12;
  query.pitchScale = 0;
  query.intonationScale = 1;
  query.prePhonemeLength = 0.05;
  query.postPhonemeLength = 0.08;

  const synthRes = await fetch(`${HOST}/synthesis?speaker=${SPEAKER_ID}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(query),
  });
  if (!synthRes.ok) {
    throw new Error(`synthesis failed: ${synthRes.status}`);
  }
  return Buffer.from(await synthRes.arrayBuffer());
};

const main = async () => {
  await checkVoicevox();

  const outputDir = getOutputDir();
  fs.mkdirSync(outputDir, { recursive: true });
  console.log(`outputDir: ${outputDir}`);

  for (const segment of SEGMENTS) {
    const wav = await synthesize(segment.text);
    const out = path.join(outputDir, segment.file);
    fs.writeFileSync(out, wav);
    console.log(`generated: ${segment.file}`);
  }

  console.log(`done: ${SEGMENTS.length} files`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
