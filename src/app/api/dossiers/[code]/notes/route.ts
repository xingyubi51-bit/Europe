import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { dossiers, readerNotes } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { and, desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(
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
    const authorName = String(body.authorName ?? "匿名调查员").trim() || "匿名调查员";
    const hypothesisTag = String(body.hypothesisTag ?? "现场疑点").trim() || "现场疑点";
    const content = String(body.content ?? "").trim();

    if (!content) {
      return NextResponse.json(
        { error: "Note content is required" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(readerNotes)
      .values({
        dossierId: dossier.id,
        authorName: authorName.slice(0, 40),
        hypothesisTag: hypothesisTag.slice(0, 30),
        content: content.slice(0, 2000),
      })
      .returning();

    const notes = await db
      .select()
      .from(readerNotes)
      .where(eq(readerNotes.dossierId, dossier.id))
      .orderBy(desc(readerNotes.createdAt));

    return NextResponse.json({ note: created, notes }, { status: 201 });
  } catch (error) {
    console.error("POST /api/dossiers/[code]/notes error:", error);
    return NextResponse.json(
      { error: "Failed to save note" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    await ensureSeeded();
    const { code } = await context.params;
    const normalizedCode = decodeURIComponent(code).toUpperCase();
    const idParam = request.nextUrl.searchParams.get("id");
    const noteId = Number(idParam);

    if (!noteId || Number.isNaN(noteId)) {
      return NextResponse.json({ error: "Valid note id required" }, { status: 400 });
    }

    const [dossier] = await db
      .select()
      .from(dossiers)
      .where(eq(dossiers.caseCode, normalizedCode));

    if (!dossier) {
      return NextResponse.json({ error: "Dossier not found" }, { status: 404 });
    }

    await db
      .delete(readerNotes)
      .where(
        and(eq(readerNotes.id, noteId), eq(readerNotes.dossierId, dossier.id))
      );

    const notes = await db
      .select()
      .from(readerNotes)
      .where(eq(readerNotes.dossierId, dossier.id))
      .orderBy(desc(readerNotes.createdAt));

    return NextResponse.json({ notes });
  } catch (error) {
    console.error("DELETE /api/dossiers/[code]/notes error:", error);
    return NextResponse.json(
      { error: "Failed to delete note" },
      { status: 500 }
    );
  }
}
