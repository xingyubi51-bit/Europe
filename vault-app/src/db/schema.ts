import {
  pgTable,
  serial,
  integer,
  text,
  boolean,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";

export interface ScriptOutline {
  openingHook: string;
  historicalSetup: string;
  climaxActs: string;
  twistAndAftermath: string;
  researchKeywords: string[];
}

export const medievalTopics = pgTable("medieval_topics", {
  id: serial("id").primaryKey(),
  code: integer("code").notNull().unique(),
  hookTitle: text("hook_title").notNull(),
  customTitle: text("custom_title"),
  subjectName: text("subject_name").notNull(),
  originalName: text("original_name").notNull(),
  era: text("era").notNull(),
  region: text("region").notNull(),
  nobilityRank: text("nobility_rank").notNull(),
  entityType: text("entity_type").notNull(),
  tone: text("tone").notNull(),
  summary: text("summary").notNull(),
  scriptOutline: jsonb("script_outline").$type<ScriptOutline>().notNull(),
  explosionScore: integer("explosion_score").notNull().default(85),
  depthScore: integer("depth_score").notNull().default(5),
  status: text("status").notNull().default("unread"),
  isBookmarked: boolean("is_bookmarked").notNull().default(false),
  customNotes: text("custom_notes").notNull().default(""),
  isCustom: boolean("is_custom").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type MedievalTopicRow = typeof medievalTopics.$inferSelect;
export type NewMedievalTopicRow = typeof medievalTopics.$inferInsert;
