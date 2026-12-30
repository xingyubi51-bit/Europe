import { NextRequest, NextResponse } from "next/server";
import { asc, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { medievalTopics, type ScriptOutline } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import type { MedievalTopic, TopicStats, TopicStatus } from "@/types/topic";

export const dynamic = "force-dynamic";

function serializeRow(row: typeof medievalTopics.$inferSelect): MedievalTopic {
  return {
    ...row,
    status: (row.status as TopicStatus) || "unread",
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function computeStats(rows: MedievalTopic[]): TopicStats {
  const byRegion: Record<string, number> = {};
  const byTone: Record<string, number> = {};
  let bookmarked = 0;
  let shortlisted = 0;
  let drafting = 0;
  let completed = 0;

  for (const r of rows) {
    byRegion[r.region] = (byRegion[r.region] || 0) + 1;
    byTone[r.tone] = (byTone[r.tone] || 0) + 1;
    if (r.isBookmarked) bookmarked++;
    if (r.status === "shortlisted") shortlisted++;
    if (r.status === "drafting") drafting++;
    if (r.status === "completed") completed++;
  }

  return {
    total: rows.length,
    bookmarked,
    shortlisted,
    drafting,
    completed,
    byRegion,
    byTone,
  };
}

export async function GET(request: NextRequest) {
  try {
    await ensureSeeded();

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    const region = searchParams.get("region") || "all";
    const tone = searchParams.get("tone") || "all";
    const status = searchParams.get("status") || "all";
    const bookmarkedOnly = searchParams.get("bookmarked") === "true";
    const sort = searchParams.get("sort") || "code";

    const orderBy =
      sort === "score"
        ? [desc(medievalTopics.explosionScore), asc(medievalTopics.code)]
        : [asc(medievalTopics.code)];

    const allRowsRaw = await db
      .select()
      .from(medievalTopics)
      .orderBy(...orderBy);

    const allRows = allRowsRaw.map(serializeRow);
    const stats = computeStats(allRows);

    const filtered = allRows.filter((item) => {
      if (region !== "all" && item.region !== region) return false;
      if (tone !== "all" && item.tone !== tone) return false;
      if (status !== "all" && item.status !== status) return false;
      if (bookmarkedOnly && !item.isBookmarked) return false;
      if (q) {
        const haystack = [
          String(item.code),
          item.hookTitle,
          item.customTitle || "",
          item.subjectName,
          item.originalName,
          item.era,
          item.region,
          item.nobilityRank,
          item.summary,
          item.customNotes,
          ...(item.scriptOutline?.researchKeywords || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sort === "hre_first") {
      filtered.sort((a, b) => {
        const aHre = a.region === "神圣罗马帝国" ? 0 : 1;
        const bHre = b.region === "神圣罗马帝国" ? 0 : 1;
        if (aHre !== bHre) return aHre - bHre;
        return a.code - b.code;
      });
    }

    return NextResponse.json({ topics: filtered, stats });
  } catch (error) {
    console.error("GET /api/topics failed:", error);
    return NextResponse.json(
      { error: "无法加载选题库，请检查数据库连接。" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const body = await request.json();

    const hookTitle = String(body.hookTitle || "").trim();
    const subjectName = String(body.subjectName || "").trim();
    const originalName = String(body.originalName || subjectName).trim();
    const era = String(body.era || "中世纪").trim();
    const region = String(body.region || "神圣罗马帝国").trim();
    const nobilityRank = String(body.nobilityRank || "地方领主").trim();
    const entityType = String(body.entityType || "离谱事件").trim();
    const tone = String(body.tone || "荒诞搞笑").trim();
    const summary = String(body.summary || "").trim();

    if (!hookTitle || !subjectName || !summary) {
      return NextResponse.json(
        { error: "请填写爆款标题、核心人物/事件名和离谱看点摘要。" },
        { status: 400 }
      );
    }

    const [{ maxCode }] = await db
      .select({ maxCode: sql<number>`COALESCE(MAX(${medievalTopics.code}), 100)` })
      .from(medievalTopics);

    const outlineInput = body.scriptOutline || {};
    const scriptOutline: ScriptOutline = {
      openingHook:
        String(outlineInput.openingHook || "").trim() ||
        "0-3min：用最具反差感的核心奇葩场景开场，立刻抛出悬念留住完播率。",
      historicalSetup:
        String(outlineInput.historicalSetup || "").trim() ||
        "3-10min：铺垫神罗/欧洲当时的爵位继承漏洞、教会法理与领主生存焦虑。",
      climaxActs:
        String(outlineInput.climaxActs || "").trim() ||
        "10-22min：层层推进主角的极限操作、荒诞冲突升级与决定性名场面。",
      twistAndAftermath:
        String(outlineInput.twistAndAftermath || "").trim() ||
        "22-30min：揭晓离谱结局、意想不到的历史蝴蝶效应与荒诞人性讽刺。",
      researchKeywords: Array.isArray(outlineInput.researchKeywords)
        ? outlineInput.researchKeywords.map((k: unknown) => String(k).trim()).filter(Boolean)
        : [originalName, era].filter(Boolean),
    };

    const explosionScore = Math.min(
      100,
      Math.max(50, Number(body.explosionScore) || 90)
    );
    const depthScore = Math.min(5, Math.max(1, Number(body.depthScore) || 5));

    const [created] = await db
      .insert(medievalTopics)
      .values({
        code: Number(maxCode) + 1,
        hookTitle,
        subjectName,
        originalName,
        era,
        region,
        nobilityRank,
        entityType,
        tone,
        summary,
        scriptOutline,
        explosionScore,
        depthScore,
        status: "shortlisted",
        isBookmarked: true,
        customNotes: String(body.customNotes || ""),
        isCustom: true,
      })
      .returning();

    return NextResponse.json(
      { topic: serializeRow(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/topics failed:", error);
    return NextResponse.json(
      { error: "创建新选题失败，请重试。" },
      { status: 500 }
    );
  }
}
