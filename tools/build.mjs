#!/usr/bin/env node
// 从 data/topics.json 重新生成：
//   - topics/<地区>/<编号>_<名称>.md   每集选题卡
//   - catalog.md                       100 题总目录
//   - data/topics.csv                  供 Excel / 表格软件打开的版本
// 用法：node tools/build.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "data", "topics.json");
const TOPICS_DIR = path.join(ROOT, "topics");
const SCRIPTS_DIR = path.join(ROOT, "scripts");
const CATALOG_FILE = path.join(ROOT, "catalog.md");
const CSV_FILE = path.join(ROOT, "data", "topics.csv");

const OUTLINE_SECTIONS = [
  ["openingHook", "开场钩子（0–3 min）"],
  ["historicalSetup", "历史背景（3–10 min）"],
  ["climaxActs", "高潮与核心事件（10–22 min）"],
  ["twistAndAftermath", "反转与余波（22–30 min）"],
];

const REQUIRED = [
  "code",
  "hookTitle",
  "subjectName",
  "originalName",
  "era",
  "region",
  "nobilityRank",
  "entityType",
  "tone",
  "summary",
  "scriptOutline",
  "explosionScore",
  "depthScore",
];

const pad3 = (n) => String(n).padStart(3, "0");

// 文件名安全化：替换 Windows / Markdown 链接中不安全的字符
function safeName(name) {
  return name
    .replace(/[\\/:*?"<>|]/g, (c) =>
      ({ "/": "／", "\\": "＼", ":": "：", "*": "＊", "?": "？", '"': "＂", "<": "＜", ">": "＞", "|": "｜" })[c]
    )
    .replace(/\s+/g, " ")
    .trim();
}

function regionDir(region) {
  return safeName(region) || "未分类";
}

function topicRelPath(t) {
  return `topics/${regionDir(t.region)}/${pad3(t.code)}_${safeName(t.subjectName)}.md`;
}

function validate(topics) {
  if (!Array.isArray(topics) || topics.length === 0) {
    throw new Error("data/topics.json 为空或格式不是数组");
  }
  const codes = new Set();
  for (const t of topics) {
    for (const k of REQUIRED) {
      if (t[k] === undefined || t[k] === null || t[k] === "") {
        throw new Error(`第 ${t.code ?? "?"} 条缺少字段 ${k}`);
      }
    }
    for (const [k] of OUTLINE_SECTIONS) {
      if (!t.scriptOutline[k]) throw new Error(`第 ${t.code} 条缺少 scriptOutline.${k}`);
    }
    if (!Array.isArray(t.scriptOutline.researchKeywords)) {
      throw new Error(`第 ${t.code} 条 researchKeywords 应为数组`);
    }
    if (!Number.isInteger(t.code) || t.code <= 0) throw new Error(`编号非法：${t.code}`);
    if (codes.has(t.code)) throw new Error(`编号重复：${t.code}`);
    codes.add(t.code);
    for (const k of ["explosionScore", "depthScore"]) {
      if (typeof t[k] !== "number" || Number.isNaN(t[k])) throw new Error(`第 ${t.code} 条 ${k} 应为数字`);
    }
  }
}

function renderTopic(t) {
  const lines = [];
  lines.push(`# ${pad3(t.code)} · ${t.subjectName}`);
  lines.push("");
  lines.push(`> ${t.hookTitle}`);
  lines.push("");
  lines.push("| 字段 | 内容 |");
  lines.push("| --- | --- |");
  lines.push(`| 编号 | ${pad3(t.code)} |`);
  lines.push(`| 主角 / 事件 | ${t.subjectName} |`);
  lines.push(`| 原名 | ${t.originalName} |`);
  lines.push(`| 年代 | ${t.era} |`);
  lines.push(`| 地区 | ${t.region} |`);
  lines.push(`| 身份 | ${t.nobilityRank} |`);
  lines.push(`| 类型 | ${t.entityType} |`);
  lines.push(`| 基调 | ${t.tone} |`);
  lines.push(`| 爆点值 | ${t.explosionScore} / 100 |`);
  lines.push(`| 深度值 | ${t.depthScore} / 5 |`);
  lines.push("");
  lines.push("## 选题摘要");
  lines.push("");
  lines.push(t.summary);
  lines.push("");
  lines.push("## 脚本大纲（30 分钟）");
  for (const [key, label] of OUTLINE_SECTIONS) {
    lines.push("");
    lines.push(`### ${label}`);
    lines.push("");
    lines.push(t.scriptOutline[key]);
  }
  lines.push("");
  lines.push("## 研究关键词");
  lines.push("");
  for (const kw of t.scriptOutline.researchKeywords) lines.push(`- \`${kw}\``);
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("本文件由 `data/topics.json` 自动生成，请勿直接修改；要扩写逐字稿请运行 `node tools/new-script.mjs " + t.code + "`。");
  lines.push("");
  return lines.join("\n");
}

function csvCell(value) {
  const s = String(value ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function renderCsv(topics) {
  const header = [
    "编号",
    "爆点标题",
    "主角/事件",
    "原名",
    "年代",
    "地区",
    "身份",
    "类型",
    "基调",
    "爆点值",
    "深度值",
    "摘要",
    "开场钩子(0-3min)",
    "历史背景(3-10min)",
    "高潮与核心事件(10-22min)",
    "反转与余波(22-30min)",
    "研究关键词",
  ];
  const rows = topics.map((t) =>
    [
      pad3(t.code),
      t.hookTitle,
      t.subjectName,
      t.originalName,
      t.era,
      t.region,
      t.nobilityRank,
      t.entityType,
      t.tone,
      t.explosionScore,
      t.depthScore,
      t.summary,
      ...OUTLINE_SECTIONS.map(([k]) => t.scriptOutline[k]),
      t.scriptOutline.researchKeywords.join("; "),
    ]
      .map(csvCell)
      .join(",")
  );
  return "\uFEFF" + [header.map(csvCell).join(","), ...rows].join("\r\n") + "\r\n";
}

function findScript(code) {
  if (!fs.existsSync(SCRIPTS_DIR)) return null;
  const prefix = `${pad3(code)}_`;
  const hit = fs
    .readdirSync(SCRIPTS_DIR)
    .filter((f) => f.startsWith(prefix) && f.endsWith(".md"))
    .sort()[0];
  return hit || null;
}

function countBy(topics, key) {
  const map = new Map();
  for (const t of topics) map.set(t[key], (map.get(t[key]) || 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

function linkify(text) {
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function renderCatalog(topics) {
  const sorted = [...topics].sort((a, b) => a.code - b.code);
  const scriptsDone = sorted.filter((t) => findScript(t.code)).length;
  const avgExplosion = (topics.reduce((s, t) => s + t.explosionScore, 0) / topics.length).toFixed(1);
  const lines = [];
  lines.push("# 选题总目录（100 题）");
  lines.push("");
  lines.push("> 本文件由 `data/topics.json` 自动生成（`node tools/build.mjs`）。点击编号进入对应选题卡。");
  lines.push("");
  lines.push(`- 选题总数：**${topics.length}** ｜ 已生成逐字稿：**${scriptsDone}** ｜ 平均爆点值：**${avgExplosion}**`);
  lines.push(
    "- 按地区：" + countBy(topics, "region").map(([k, v]) => `${k} ${v}`).join("；")
  );
  lines.push(
    "- 按基调：" + countBy(topics, "tone").map(([k, v]) => `${k} ${v}`).join("；")
  );
  lines.push(
    "- 按类型：" + countBy(topics, "entityType").map(([k, v]) => `${k} ${v}`).join("；")
  );
  lines.push("");
  lines.push("| 编号 | 逐字稿 | 爆点标题 | 主角 / 事件 | 原名 | 年代 | 地区 | 类型 | 基调 | 爆点 | 深度 |");
  lines.push("| --- | :---: | --- | --- | --- | --- | --- | --- | --- | :---: | :---: |");
  for (const t of sorted) {
    const script = findScript(t.code);
    const scriptCell = script ? `[✅](${encodeURI(`scripts/${script}`)})` : "—";
    const rel = t.code ? encodeURI(topicRelPath(t)) : "";
    lines.push(
      `| [${pad3(t.code)}](${rel}) | ${scriptCell} | ${linkify(t.hookTitle)} | ${linkify(t.subjectName)} | ${linkify(t.originalName)} | ${linkify(t.era)} | ${linkify(t.region)} | ${linkify(t.entityType)} | ${linkify(t.tone)} | ${t.explosionScore} | ${t.depthScore} |`
    );
  }
  lines.push("");
  return lines.join("\n");
}

function main() {
  const topics = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  validate(topics);

  // topics/ 为生成目录：每次重建，避免改名 / 换地区后的残留文件
  fs.rmSync(TOPICS_DIR, { recursive: true, force: true });
  fs.mkdirSync(TOPICS_DIR, { recursive: true });

  const manifest = [];
  for (const t of topics) {
    const rel = topicRelPath(t);
    const abs = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, renderTopic(t), "utf8");
    manifest.push({ code: t.code, file: rel });
  }

  fs.writeFileSync(CATALOG_FILE, renderCatalog(topics), "utf8");
  fs.writeFileSync(CSV_FILE, renderCsv(topics), "utf8");

  const regions = new Set(topics.map((t) => t.region));
  console.log(`已生成 ${manifest.length} 张选题卡（${regions.size} 个地区）`);
  console.log("已更新 catalog.md、data/topics.csv");
}

main();
