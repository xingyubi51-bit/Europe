import { NextResponse } from "next/server";
import { db } from "@/db";
import { dossiers, dossierChapters, readingProgress } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { asc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const list = await db
      .select()
      .from(dossiers)
      .orderBy(asc(dossiers.sortOrder));

    const result = await Promise.all(
      list.map(async (d) => {
        const chapters = await db
          .select({
            id: dossierChapters.id,
            chapterOrder: dossierChapters.chapterOrder,
            actLabel: dossierChapters.actLabel,
            title: dossierChapters.title,
            cjkCharCount: dossierChapters.cjkCharCount,
          })
          .from(dossierChapters)
          .where(eq(dossierChapters.dossierId, d.id))
          .orderBy(asc(dossierChapters.chapterOrder));

        const [progress] = await db
          .select()
          .from(readingProgress)
          .where(eq(readingProgress.dossierId, d.id));

        return {
          ...d,
          chapterCount: chapters.length,
          chapters,
          progress: progress ?? { lastChapterOrder: 1, completedChapters: [] },
        };
      })
    );

    return NextResponse.json({ dossiers: result });
  } catch (error) {
    console.error("GET /api/dossiers error:", error);
    return NextResponse.json(
      { error: "Failed to load dossiers" },
      { status: 500 }
    );
  }
}
