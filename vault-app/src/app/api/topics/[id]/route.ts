import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { medievalTopics } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import type { TopicStatus } from "@/types/topic";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: TopicStatus[] = [
  "unread",
  "shortlisted",
  "drafting",
  "completed",
];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const topicId = Number(id);
    if (!Number.isInteger(topicId) || topicId <= 0) {
      return NextResponse.json({ error: "无效的选题 ID" }, { status: 400 });
    }

    const body = await request.json();
    const updates: Partial<typeof medievalTopics.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (typeof body.isBookmarked === "boolean") {
      updates.isBookmarked = body.isBookmarked;
    }

    if (typeof body.status === "string") {
      if (!ALLOWED_STATUSES.includes(body.status as TopicStatus)) {
        return NextResponse.json({ error: "无效的状态值" }, { status: 400 });
      }
      updates.status = body.status;
    }

    if (typeof body.customNotes === "string") {
      updates.customNotes = body.customNotes;
    }

    if (body.customTitle === null || typeof body.customTitle === "string") {
      updates.customTitle =
        body.customTitle === null || body.customTitle.trim() === ""
          ? null
          : body.customTitle.trim();
    }

    if (typeof body.hookTitle === "string" && body.hookTitle.trim() !== "") {
      updates.hookTitle = body.hookTitle.trim();
    }

    const [updated] = await db
      .update(medievalTopics)
      .set(updates)
      .where(eq(medievalTopics.id, topicId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "未找到该选题" }, { status: 404 });
    }

    return NextResponse.json({
      topic: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/topics/[id] failed:", error);
    return NextResponse.json({ error: "保存更新失败" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const topicId = Number(id);
    if (!Number.isInteger(topicId) || topicId <= 0) {
      return NextResponse.json({ error: "无效的选题 ID" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(medievalTopics)
      .where(eq(medievalTopics.id, topicId))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "未找到该选题" }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    console.error("DELETE /api/topics/[id] failed:", error);
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
