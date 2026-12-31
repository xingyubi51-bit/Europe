import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { dossiers, readingProgress } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function PATCH(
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

    const body = await request.json();
    const lastChapterOrder = Number(body.lastChapterOrder ?? 1);
    const completedChapters = Array.isArray(body.completedChapters)
      ? body.completedChapters
          .map((n: unknown) => Number(n))
          .filter((n: number) => !Number.isNaN(n))
      : undefined;

    const [existing] = await db
      .select()
      .from(readingProgress)
      .where(eq(readingProgress.dossierId, dossier.id));

    if (!existing) {
      const [inserted] = await db
        .insert(readingProgress)
        .values({
          dossierId: dossier.id,
          lastChapterOrder: Number.isNaN(lastChapterOrder) ? 1 : lastChapterOrder,
          completedChapters: completedChapters ?? [],
        })
        .returning();
      return NextResponse.json({ progress: inserted });
    }

    const [updated] = await db
      .update(readingProgress)
      .set({
        lastChapterOrder: Number.isNaN(lastChapterOrder)
          ? existing.lastChapterOrder
          : lastChapterOrder,
        completedChapters: completedChapters ?? existing.completedChapters,
        updatedAt: new Date(),
      })
      .where(eq(readingProgress.dossierId, dossier.id))
      .returning();

    return NextResponse.json({ progress: updated });
  } catch (error) {
    console.error("PATCH /api/dossiers/[code]/progress error:", error);
    return NextResponse.json(
      { error: "Failed to update progress" },
      { status: 500 }
    );
  }
}
