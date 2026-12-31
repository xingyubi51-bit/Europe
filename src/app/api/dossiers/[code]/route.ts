import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  dossiers,
  dossierChapters,
  evidenceNodes,
  readerNotes,
  readingProgress,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { asc, desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    await ensureSeeded();
    const { code } = await context.params;
    const normalizedCode = decodeURIComponent(code).toUpperCase();

    const [dossier] = await db
      .select()
      .from(dossiers)
      .where(eq(dossiers.caseCode, normalizedCode));

    if (!dossier) {
      return NextResponse.json({ error: "Dossier not found" }, { status: 404 });
    }

    const chapters = await db
      .select()
      .from(dossierChapters)
      .where(eq(dossierChapters.dossierId, dossier.id))
      .orderBy(asc(dossierChapters.chapterOrder));

    const evidence = await db
      .select()
      .from(evidenceNodes)
      .where(eq(evidenceNodes.dossierId, dossier.id))
      .orderBy(asc(evidenceNodes.nodeOrder));

    const notes = await db
      .select()
      .from(readerNotes)
      .where(eq(readerNotes.dossierId, dossier.id))
      .orderBy(desc(readerNotes.createdAt));

    const [progress] = await db
      .select()
      .from(readingProgress)
      .where(eq(readingProgress.dossierId, dossier.id));

    const format = request.nextUrl.searchParams.get("format");
    if (format === "markdown") {
      const mdLines = [
        `# ${dossier.caseCode}｜${dossier.title}`,
        ``,
        `> ${dossier.subtitle}`,
        ``,
        `- **原案名**：${dossier.originalTitle}`,
        `- **时间**：${dossier.year}`,
        `- **地点**：${dossier.location}`,
        `- **纯汉字字数**：${dossier.cjkCharCount} 字`,
        ``,
        `## 开篇前十秒钩子（约 ${dossier.hookDurationSec} 秒）`,
        ``,
        `> ${dossier.hookText}`,
        ``,
        `## 事实与推测边界说明`,
        ``,
        `${dossier.factBoundaryNote}`,
        ``,
        ...chapters.flatMap((ch) => [
          `---`,
          ``,
          `## ${ch.actLabel}：${ch.title}`,
          ``,
          `*${ch.leadSummary}*`,
          ``,
          ch.content,
          ``,
        ]),
      ].join("\n");

      return new NextResponse(mdLines, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Content-Disposition": `attachment; filename="${dossier.caseCode}.md"`,
        },
      });
    }

    return NextResponse.json({
      dossier,
      chapters,
      evidence,
      notes,
      progress: progress ?? { lastChapterOrder: 1, completedChapters: [] },
    });
  } catch (error) {
    console.error("GET /api/dossiers/[code] error:", error);
    return NextResponse.json(
      { error: "Failed to load dossier" },
      { status: 500 }
    );
  }
}
