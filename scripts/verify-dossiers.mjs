import fs from "fs";
import path from "path";
import ts from "typescript";

const dossierDir = path.resolve("src/content/dossiers");
const files = fs
  .readdirSync(dossierDir)
  .filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts");

// 新稿字数要求：7000–9000 纯汉字（约 30–36 分钟口播）。
// 既有三篇长稿按旧标准写成，保留不改，仅对新稿强制上限。
const MIN_CJK = 7000;
const MAX_CJK = 9000;
const LEGACY_LONG_FORM = new Set(["FILE-034", "FILE-072", "FILE-170"]);

const bannedExact = ["而是", "并非", "而不是", "记账", "与其说", "不如说"];
const bannedRegex = [
  /不是[^。\n！？]{0,40}，?而是/g,
  /是[^。\n！？]{1,25}，?不是[^。\n！？]{1,25}/g,
  /不是[^。\n！？]{1,25}，?是[^。\n！？]{1,25}/g,
];

function loadTs(p) {
  const src = fs.readFileSync(p, "utf8");
  const out = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const mod = { exports: {} };
  const fn = new Function("exports", "module", "require", out);
  fn(mod.exports, mod, () => ({}));
  return mod.exports;
}

let allOk = true;
for (const file of files) {
  const fullPath = path.join(dossierDir, file);
  const mod = loadTs(fullPath);
  const dossier = mod.default || Object.values(mod)[0];
  if (!dossier || !dossier.chapters) continue;

  const fullText = [
    dossier.hookText,
    ...dossier.chapters.map((c) => `${c.title}\n${c.leadSummary}\n${c.content}`),
  ].join("\n\n");

  const cjkCount = (fullText.match(/[\u4e00-\u9fff]/g) || []).length;
  const nonWsCount = fullText.replace(/\s+/g, "").length;

  console.log(
    `\n[${dossier.caseCode}] ${dossier.title}\n  Chapters: ${dossier.chapters.length} | Pure CJK: ${cjkCount} | Non-WS: ${nonWsCount}`
  );
  if (cjkCount < MIN_CJK) {
    console.error(`  FAIL: Pure CJK count ${cjkCount} < ${MIN_CJK}`);
    allOk = false;
  } else if (cjkCount > MAX_CJK) {
    if (LEGACY_LONG_FORM.has(dossier.caseCode)) {
      console.log(`  WARN: legacy long-form dossier has ${cjkCount} CJK chars (> ${MAX_CJK}); new dossiers must be ${MIN_CJK}–${MAX_CJK}`);
    } else {
      console.error(`  FAIL: Pure CJK count ${cjkCount} > ${MAX_CJK} (new dossiers must be ${MIN_CJK}–${MAX_CJK})`);
      allOk = false;
    }
  }

  for (const b of bannedExact) {
    const idx = fullText.indexOf(b);
    if (idx !== -1) {
      const snippet = fullText.slice(Math.max(0, idx - 20), idx + 35).replace(/\n/g, " ");
      console.error(`  BANNED WORD "${b}" found: ...${snippet}...`);
      allOk = false;
    }
  }
  for (const re of bannedRegex) {
    const matches = [...fullText.matchAll(re)];
    for (const m of matches) {
      console.error(`  BANNED PATTERN "${re}" matched: ${m[0]}`);
      allOk = false;
    }
  }
}

if (!allOk) {
  process.exit(1);
} else {
  console.log("\nALL DOSSIERS PASSED LENGTH & STYLE VERIFICATION!");
}
