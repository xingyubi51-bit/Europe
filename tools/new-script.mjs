#!/usr/bin/env node
// 为某一集生成逐字稿骨架：scripts/<编号>_<名称>.md
// 用法：
//   node tools/new-script.mjs 1         生成第 1 集骨架
//   node tools/new-script.mjs 1 --force 覆盖已有文件
//   node tools/new-script.mjs --all     为所有尚无逐字稿的选题批量生成骨架

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "data", "topics.json");
const SCRIPTS_DIR = path.join(ROOT, "scripts");

const OUTLINE_SECTIONS = [
  ["openingHook", "一、开场钩子（0–3 min）"],
  ["historicalSetup", "二、历史背景（3–10 min）"],
  ["climaxActs", "三、高潮与核心事件（10–22 min）"],
  ["twistAndAftermath", "四、反转与余波（22–30 min）"],
];

const pad3 = (n) => String(n).padStart(3, "0");

function safeName(name) {
  return name
    .replace(/[\\/:*?"<>|]/g, (c) =>
      ({ "/": "／", "\\": "＼", ":": "：", "*": "＊", "?": "？", '"': "＂", "<": "＜", ">": "＞", "|": "｜" })[c]
    )
    .replace(/\s+/g, " ")
    .trim();
}

const regionDir = (r) => safeName(r) || "未分类";

function scriptPath(t) {
  return path.join(SCRIPTS_DIR, `${pad3(t.code)}_${safeName(t.subjectName)}.md`);
}

function topicLink(t) {
  return `../topics/${regionDir(t.region)}/${pad3(t.code)}_${safeName(t.subjectName)}.md`;
}

function renderSkeleton(t) {
  const L = [];
  L.push(`# ${pad3(t.code)} · ${t.subjectName}｜逐字稿`);
  L.push("");
  L.push(`> **爆点标题**：${t.hookTitle}`);
  L.push(">");
  L.push(`> 原始选题卡：[${pad3(t.code)} · ${t.subjectName}](${encodeURI(topicLink(t))})`);
  L.push("");
  L.push(
    `- 年代：${t.era} ｜ 地区：${t.region} ｜ 类型：${t.entityType} ｜ 基调：${t.tone} ｜ 爆点 ${t.explosionScore} / 深度 ${t.depthScore}`
  );
  L.push(`- 主角 / 事件：${t.subjectName}（${t.originalName}）`);
  L.push(`- 身份：${t.nobilityRank}`);
  L.push("");
  L.push("---");
  L.push("");
  L.push("## 原始提纲（扩写时可删改）");
  L.push("");
  L.push(`**一句话摘要**：${t.summary}`);
  L.push("");
  for (const [k, label] of OUTLINE_SECTIONS) {
    L.push(`**${label.replace(/^[一二三四]、/, "")}**：${t.scriptOutline[k]}`);
    L.push("");
  }
  L.push(`**研究关键词**：${t.scriptOutline.researchKeywords.map((k) => `\`${k}\``).join("、")}`);
  L.push("");
  L.push("---");
  L.push("");
  L.push("## 逐字稿正文");
  L.push("");
  for (const [, label] of OUTLINE_SECTIONS) {
    L.push(`### ${label}`);
    L.push("");
    L.push("（待扩写）");
    L.push("");
  }
  L.push("## 史料来源与事实核查");
  L.push("");
  L.push("- （列出使用的史料、文献、争议点；区分史实与传说）");
  L.push("");
  L.push("## 分镜与画面提示");
  L.push("");
  L.push("- （按段落写出画面、地图、人物、道具、字幕卡）");
  L.push("");
  L.push("## 配音与字幕备注");
  L.push("");
  L.push("- （语气、停顿、生僻字读音、英文/德文原名读法）");
  L.push("");
  return L.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const all = args.includes("--all");
  const codeArgs = args.filter((a) => !a.startsWith("--"));

  const topics = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  const byCode = new Map(topics.map((t) => [t.code, t]));

  fs.mkdirSync(SCRIPTS_DIR, { recursive: true });

  let targets;
  if (all) {
    targets = topics.filter((t) => force || !fs.existsSync(scriptPath(t)));
  } else {
    if (codeArgs.length === 0) {
      console.error("用法：node tools/new-script.mjs <编号> [更多编号...] [--force] | --all [--force]");
      process.exit(1);
    }
    targets = codeArgs.map((raw) => {
      const code = Number(raw);
      const t = byCode.get(code);
      if (!t) {
        console.error(`找不到编号 ${raw}（可用范围：${Math.min(...byCode.keys())}–${Math.max(...byCode.keys())}）`);
        process.exit(1);
      }
      return t;
    });
  }

  let created = 0;
  for (const t of targets) {
    const file = scriptPath(t);
    if (fs.existsSync(file) && !force) {
      console.log(`跳过（已存在）：scripts/${path.basename(file)}`);
      continue;
    }
    fs.writeFileSync(file, renderSkeleton(t), "utf8");
    console.log(`已生成：scripts/${path.basename(file)}`);
    created++;
  }
  console.log(`完成，新建 ${created} 个逐字稿骨架。`);
}

main();
