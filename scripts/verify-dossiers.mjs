import fs from "fs";
import path from "path";
import ts from "typescript";

const dossierDir = path.resolve("src/content/dossiers");
const files = fs
  .readdirSync(dossierDir)
  .filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts");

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
  if (cjkCount < 10000) {
    console.error(`  FAIL: Pure CJK count ${cjkCount} < 10000`);
    allOk = false;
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
