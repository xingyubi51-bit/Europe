import { db } from "@/db";
import {
  dossiers,
  dossierChapters,
  evidenceNodes,
  readerNotes,
  readingProgress,
  catalogCases,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { asc, desc, eq, sql } from "drizzle-orm";
import ArchiveClient, {
  DossierDetailPayload,
  DossierSummary,
} from "@/components/ArchiveClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();

  const dossierRows = await db
    .select()
    .from(dossiers)
    .orderBy(asc(dossiers.sortOrder));

  const progressRows = await db.select().from(readingProgress);
  const progressByDossierId = new Map(
    progressRows.map((p) => [p.dossierId, p])
  );

  const chapterCountRows = await db
    .select({
      dossierId: dossierChapters.dossierId,
      count: sql<number>`count(*)::int`,
    })
    .from(dossierChapters)
    .groupBy(dossierChapters.dossierId);
  const countByDossierId = new Map(
    chapterCountRows.map((r) => [r.dossierId, r.count])
  );

  const initialDossiers: DossierSummary[] = dossierRows.map((d) => {
    const p = progressByDossierId.get(d.id);
    return {
      ...d,
      chapterCount: countByDossierId.get(d.id) ?? 7,
      progress: p
        ? {
            lastChapterOrder: p.lastChapterOrder,
            completedChapters: p.completedChapters,
          }
        : { lastChapterOrder: 1, completedChapters: [] },
    };
  });

  const firstDossier = initialDossiers[0];
  const firstChapters = await db
    .select()
    .from(dossierChapters)
    .where(eq(dossierChapters.dossierId, firstDossier.id))
    .orderBy(asc(dossierChapters.chapterOrder));

  const firstEvidence = await db
    .select()
    .from(evidenceNodes)
    .where(eq(evidenceNodes.dossierId, firstDossier.id))
    .orderBy(asc(evidenceNodes.nodeOrder));

  const firstNotesRows = await db
    .select()
    .from(readerNotes)
    .where(eq(readerNotes.dossierId, firstDossier.id))
    .orderBy(desc(readerNotes.createdAt));

  const [{ totalCatalog }] = await db
    .select({ totalCatalog: sql<number>`count(*)::int` })
    .from(catalogCases);

  const initialDetail: DossierDetailPayload = {
    dossier: firstDossier,
    chapters: firstChapters,
    evidence: firstEvidence,
    notes: firstNotesRows.map((n) => ({
      ...n,
      createdAt: n.createdAt.toISOString(),
    })),
    progress: firstDossier.progress,
  };

  return (
    <ArchiveClient
      initialDossiers={initialDossiers}
      initialDetail={initialDetail}
      initialTotalCatalog={totalCatalog}
    />
  );
}
