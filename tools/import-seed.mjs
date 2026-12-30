// 从原始选题库应用（vault-app）的种子数据中导出 data/topics.json。
// 用法：node tools/import-seed.mjs
// 说明：内容以 data/topics.json 为准；仅在需要回溯原始种子数据时运行本脚本。

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SEED_DIR = path.join(ROOT, "vault-app", "src", "db");
const OUT_FILE = path.join(ROOT, "data", "topics.json");

function loadSeedFile(filename) {
  let source = fs.readFileSync(path.join(SEED_DIR, filename), "utf8");
  source = source
    .replace(/^import[^\n]*\n/, "")
    .replace(/export const SEED_TOPICS_PART_\d+[^=]*=/, "module.exports =");
  const sandbox = { module: { exports: {} }, exports: {} };
  vm.runInNewContext(source, sandbox, { filename });
  if (!Array.isArray(sandbox.module.exports)) {
    throw new Error(`${filename} 未导出数组`);
  }
  return sandbox.module.exports;
}

const topics = [
  ...loadSeedFile("seed-data-1.ts"),
  ...loadSeedFile("seed-data-2.ts"),
];

// 基本校验：字段齐全、编号唯一
const required = [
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
const outlineKeys = [
  "openingHook",
  "historicalSetup",
  "climaxActs",
  "twistAndAftermath",
  "researchKeywords",
];

const seen = new Set();
for (const t of topics) {
  for (const k of required) {
    if (t[k] === undefined || t[k] === null || t[k] === "") {
      throw new Error(`第 ${t.code} 条缺少字段 ${k}`);
    }
  }
  for (const k of outlineKeys) {
    if (t.scriptOutline?.[k] === undefined) {
      throw new Error(`第 ${t.code} 条 scriptOutline 缺少 ${k}`);
    }
  }
  if (seen.has(t.code)) throw new Error(`编号重复：${t.code}`);
  seen.add(t.code);
}

fs.writeFileSync(OUT_FILE, JSON.stringify(topics, null, 2) + "\n", "utf8");
console.log(`已导出 ${topics.length} 条选题 -> data/topics.json`);
