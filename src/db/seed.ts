import { db } from "./index";
import {
  dossiers,
  dossierChapters,
  evidenceNodes,
  readerNotes,
  readingProgress,
  catalogCases,
} from "./schema";
import { CURATED_DOSSIERS, countCjk, countNonWs } from "@/content/dossiers";
import catalogData from "@/content/catalogCases.json";
import { eq, sql } from "drizzle-orm";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existingDossiers = await db
    .select({ id: dossiers.id, caseCode: dossiers.caseCode, cjkCharCount: dossiers.cjkCharCount })
    .from(dossiers);

  const existingByCode = new Map(existingDossiers.map((d) => [d.caseCode, d]));

  for (const item of CURATED_DOSSIERS) {
    const fullText = [
      item.hookText,
      ...item.chapters.map((c) => `${c.title}\n${c.leadSummary}\n${c.content}`),
    ].join("\n\n");
    const cjkCharCount = countCjk(fullText);
    const totalCharCount = countNonWs(fullText);
    const readMinutes = Math.max(20, Math.round(cjkCharCount / 450));

    const found = existingByCode.get(item.caseCode);
    if (!found) {
      const [inserted] = await db
        .insert(dossiers)
        .values({
          caseCode: item.caseCode,
          title: item.title,
          subtitle: item.subtitle,
          originalTitle: item.originalTitle,
          year: item.year,
          eraLabel: item.eraLabel,
          location: item.location,
          categoryLabel: item.categoryLabel,
          atmosphereTag: item.atmosphereTag,
          coverImage: item.coverImage,
          hookText: item.hookText,
          hookDurationSec: item.hookDurationSec,
          selectionReason: item.selectionReason,
          factBoundaryNote: item.factBoundaryNote,
          cjkCharCount,
          totalCharCount,
          readMinutes,
          sortOrder: item.sortOrder,
        })
        .returning();

      await db.insert(dossierChapters).values(
        item.chapters.map((ch) => ({
          dossierId: inserted.id,
          chapterOrder: ch.chapterOrder,
          actLabel: ch.actLabel,
          title: ch.title,
          leadSummary: ch.leadSummary,
          content: ch.content,
          cjkCharCount: countCjk(ch.content),
        }))
      );

      await db.insert(evidenceNodes).values(
        item.evidenceNodes.map((ev) => ({
          dossierId: inserted.id,
          nodeOrder: ev.nodeOrder,
          timeMarker: ev.timeMarker,
          title: ev.title,
          detail: ev.detail,
          nodeType: ev.nodeType,
        }))
      );

      await db.insert(readingProgress).values({
        dossierId: inserted.id,
        lastChapterOrder: 1,
        completedChapters: [],
      });

      const starterNote = getStarterNote(item.caseCode);
      if (starterNote) {
        await db.insert(readerNotes).values({
          dossierId: inserted.id,
          authorName: starterNote.authorName,
          hypothesisTag: starterNote.hypothesisTag,
          content: starterNote.content,
        });
      }
    } else if (found.cjkCharCount !== cjkCharCount) {
      await db
        .update(dossiers)
        .set({
          title: item.title,
          subtitle: item.subtitle,
          hookText: item.hookText,
          selectionReason: item.selectionReason,
          factBoundaryNote: item.factBoundaryNote,
          cjkCharCount,
          totalCharCount,
          readMinutes,
        })
        .where(eq(dossiers.id, found.id));
    }
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(catalogCases);

  if (count < catalogData.length) {
    for (const row of catalogData) {
      await db
        .insert(catalogCases)
        .values({
          externalId: row.externalId,
          code: row.code,
          title: row.title,
          originalTitle: row.originalTitle,
          year: row.year,
          era: row.era,
          location: row.location,
          region: row.region,
          category: row.category,
          statusTag: row.statusTag,
          complexity: row.complexity,
          summary: row.summary,
          isFeatured: row.isFeatured,
        })
        .onConflictDoNothing();
    }
  }
}

function getStarterNote(caseCode: string) {
  if (caseCode === "FILE-034") {
    return {
      authorName: "档案复核员",
      hypothesisTag: "熟人诱导推演",
      content:
        "重点留意施利滕鲍尔1925年在废墟旁脱口说出的“冻土挖不动”。如果凶手确实花时间试过掩埋六具尸体却放弃，这与随后在屋里连续四天喂牛挤奶的行为逻辑完全连贯——凶手极度熟悉农庄土地状况，并且不急于立刻逃离。",
    };
  }
  if (caseCode === "FILE-170") {
    return {
      authorName: "数字鉴证笔记",
      hypothesisTag: "密码锁与#509断点",
      content:
        "4月5日13:37起iPhone连续输错PIN码，但次日4月6日又有人停留过时钟界面看时间。这说明持机者当时精神尚存一定秩序（确认昼夜时间），唯独无法向克里斯问出四位数密码。",
    };
  }
  if (caseCode === "FILE-072") {
    return {
      authorName: "冷战线索引注",
      hypothesisTag: "导弹演习与白锌棺",
      content:
        "12月22日军方刚在机密会议上比对完“企鹅”导弹试射窗口，12月23日警局即火速定调自杀，翌年2月却又反常使用防腐蚀白锌棺安葬。冷战情报局当时极可能已经掌握了某种不便公诸报端的线索。",
    };
  }
  return null;
}
