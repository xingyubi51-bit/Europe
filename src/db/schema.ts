import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const dossiers = pgTable("dossiers", {
  id: serial("id").primaryKey(),
  caseCode: text("case_code").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  originalTitle: text("original_title").notNull(),
  year: text("year").notNull(),
  eraLabel: text("era_label").notNull(),
  location: text("location").notNull(),
  categoryLabel: text("category_label").notNull(),
  atmosphereTag: text("atmosphere_tag").notNull(),
  coverImage: text("cover_image").notNull(),
  hookText: text("hook_text").notNull(),
  hookDurationSec: integer("hook_duration_sec").notNull().default(8),
  selectionReason: text("selection_reason").notNull(),
  factBoundaryNote: text("fact_boundary_note").notNull(),
  cjkCharCount: integer("cjk_char_count").notNull().default(0),
  totalCharCount: integer("total_char_count").notNull().default(0),
  readMinutes: integer("read_minutes").notNull().default(25),
  sortOrder: integer("sort_order").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dossierChapters = pgTable("dossier_chapters", {
  id: serial("id").primaryKey(),
  dossierId: integer("dossier_id")
    .notNull()
    .references(() => dossiers.id, { onDelete: "cascade" }),
  chapterOrder: integer("chapter_order").notNull(),
  actLabel: text("act_label").notNull(),
  title: text("title").notNull(),
  leadSummary: text("lead_summary").notNull(),
  content: text("content").notNull(),
  cjkCharCount: integer("cjk_char_count").notNull().default(0),
});

export const evidenceNodes = pgTable("evidence_nodes", {
  id: serial("id").primaryKey(),
  dossierId: integer("dossier_id")
    .notNull()
    .references(() => dossiers.id, { onDelete: "cascade" }),
  nodeOrder: integer("node_order").notNull(),
  timeMarker: text("time_marker").notNull(),
  title: text("title").notNull(),
  detail: text("detail").notNull(),
  nodeType: text("node_type").notNull(), // 'fact' | 'anomaly' | 'hypothesis'
});

export const readerNotes = pgTable("reader_notes", {
  id: serial("id").primaryKey(),
  dossierId: integer("dossier_id")
    .notNull()
    .references(() => dossiers.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  hypothesisTag: text("hypothesis_tag").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const readingProgress = pgTable("reading_progress", {
  id: serial("id").primaryKey(),
  dossierId: integer("dossier_id")
    .notNull()
    .references(() => dossiers.id, { onDelete: "cascade" })
    .unique(),
  lastChapterOrder: integer("last_chapter_order").notNull().default(1),
  completedChapters: jsonb("completed_chapters").$type<number[]>().notNull().default([]),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const catalogCases = pgTable("catalog_cases", {
  id: serial("id").primaryKey(),
  externalId: integer("external_id").notNull().unique(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  originalTitle: text("original_title").notNull(),
  year: text("year").notNull(),
  era: text("era").notNull(),
  location: text("location").notNull(),
  region: text("region").notNull(),
  category: text("category").notNull(),
  statusTag: text("status_tag").notNull(),
  complexity: integer("complexity").notNull(),
  summary: text("summary").notNull(),
  isFeatured: integer("is_featured").notNull().default(0),
});
