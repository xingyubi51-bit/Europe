import { asc } from "drizzle-orm";
import { db } from "@/db";
import { medievalTopics } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import ChronicleVault from "@/components/ChronicleVault";
import type { MedievalTopic, TopicStats, TopicStatus } from "@/types/topic";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();

  const rows = await db
    .select()
    .from(medievalTopics)
    .orderBy(asc(medievalTopics.code));

  const initialTopics: MedievalTopic[] = rows.map((row) => ({
    ...row,
    status: (row.status as TopicStatus) || "unread",
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  const byRegion: Record<string, number> = {};
  const byTone: Record<string, number> = {};
  let bookmarked = 0;
  let shortlisted = 0;
  let drafting = 0;
  let completed = 0;

  for (const r of initialTopics) {
    byRegion[r.region] = (byRegion[r.region] || 0) + 1;
    byTone[r.tone] = (byTone[r.tone] || 0) + 1;
    if (r.isBookmarked) bookmarked++;
    if (r.status === "shortlisted") shortlisted++;
    if (r.status === "drafting") drafting++;
    if (r.status === "completed") completed++;
  }

  const initialStats: TopicStats = {
    total: initialTopics.length,
    bookmarked,
    shortlisted,
    drafting,
    completed,
    byRegion,
    byTone,
  };

  return (
    <ChronicleVault
      initialTopics={initialTopics}
      initialStats={initialStats}
    />
  );
}
