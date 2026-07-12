import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { promoBanners } from "@/lib/db/schema";
import { eq, and, or, isNull, lte, gte } from "drizzle-orm";
import { getSession } from "@/lib/auth";

/**
 * GET /api/promo-banners
 * Public/Admin: Fetch active or all promo banners.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";

  try {
    let query = db
      .select()
      .from(promoBanners)
      .orderBy(promoBanners.createdAt)
      .$dynamic();

    if (!all) {
      const now = new Date();
      query = query.where(
        and(
          eq(promoBanners.isActive, true),
          or(isNull(promoBanners.startDate), lte(promoBanners.startDate, now)),
          or(isNull(promoBanners.endDate), gte(promoBanners.endDate, now))
        )
      );
    }

    const banners = await query;
    return NextResponse.json(banners);
  } catch (error) {
    console.error("Fetch Promo Banners Error:", error);
    return NextResponse.json({ error: "Failed to fetch promo banners" }, { status: 500 });
  }
}

/**
 * POST /api/promo-banners
 * Admin: Create a new promo banner.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    const [newBanner] = await db
      .insert(promoBanners)
      .values({
        title: body.title || null,
        subtitle: body.subtitle || null,
        image: body.image,
        link: body.link || "/shop",
        isActive: body.isActive !== undefined ? body.isActive : true,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
      })
      .returning();

    return NextResponse.json(newBanner, { status: 201 });
  } catch (error) {
    console.error("Create Promo Banner Error:", error);
    return NextResponse.json({ error: "Failed to create promo banner" }, { status: 500 });
  }
}
