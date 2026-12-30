import { sql, count } from "drizzle-orm";
import { db } from "./index";
import { medievalTopics } from "./schema";
import { SEED_TOPICS_PART_1 } from "./seed-data-1";
import { SEED_TOPICS_PART_2 } from "./seed-data-2";

let seedPromise: Promise<void> | null = null;

async function runEnsureSeeded(): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS medieval_topics (
      id SERIAL PRIMARY KEY,
      code INTEGER NOT NULL UNIQUE,
      hook_title TEXT NOT NULL,
      custom_title TEXT,
      subject_name TEXT NOT NULL,
      original_name TEXT NOT NULL,
      era TEXT NOT NULL,
      region TEXT NOT NULL,
      nobility_rank TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      tone TEXT NOT NULL,
      summary TEXT NOT NULL,
      script_outline JSONB NOT NULL,
      explosion_score INTEGER NOT NULL DEFAULT 85,
      depth_score INTEGER NOT NULL DEFAULT 5,
      status TEXT NOT NULL DEFAULT 'unread',
      is_bookmarked BOOLEAN NOT NULL DEFAULT FALSE,
      custom_notes TEXT NOT NULL DEFAULT '',
      is_custom BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  const [{ value: existingCount }] = await db
    .select({ value: count() })
    .from(medievalTopics);

  if (existingCount === 0) {
    const allTopics = [...SEED_TOPICS_PART_1, ...SEED_TOPICS_PART_2];
    await db
      .insert(medievalTopics)
      .values(allTopics)
      .onConflictDoNothing({ target: medievalTopics.code });
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runEnsureSeeded().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
