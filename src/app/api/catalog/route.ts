import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { catalogCases } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { asc, desc, eq, ilike, or, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await ensureSeeded();
    const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
    const category = request.nextUrl.searchParams.get("category")?.trim() ?? "";
    const era = request.nextUrl.searchParams.get("era")?.trim() ?? "";
    const featuredOnly = request.nextUrl.searchParams.get("featured") === "1";

    const conditions = [];
    if (q) {
      conditions.push(
        or(
          ilike(catalogCases.title, `%${q}%`),
          ilike(catalogCases.originalTitle, `%${q}%`),
          ilike(catalogCases.code, `%${q}%`),
          ilike(catalogCases.location, `%${q}%`),
          ilike(catalogCases.summary, `%${q}%`)
        )
      );
    }
    if (category && category !== "all") {
      conditions.push(eq(catalogCases.category, category));
    }
    if (era && era !== "all") {
      conditions.push(eq(catalogCases.era, era));
    }
    if (featuredOnly) {
      conditions.push(eq(catalogCases.isFeatured, 1));
    }

    const cases = await db
      .select()
      .from(catalogCases)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(catalogCases.isFeatured), asc(catalogCases.externalId));

    return NextResponse.json({ cases, total: cases.length });
  } catch (error) {
    console.error("GET /api/catalog error:", error);
    return NextResponse.json(
      { error: "Failed to load archive catalog" },
      { status: 500 }
    );
  }
}
