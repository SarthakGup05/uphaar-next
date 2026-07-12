import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { promoBanners } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";

/**
 * GET /api/promo-banners/[id]
 * Public/Admin: Fetch a single banner by ID.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [banner] = await db
      .select()
      .from(promoBanners)
      .where(eq(promoBanners.id, Number(id)));

    if (!banner) {
      return NextResponse.json({ error: "Promo banner not found" }, { status: 404 });
    }

    return NextResponse.json(banner);
  } catch (error) {
    console.error("Fetch Promo Banner Error:", error);
    return NextResponse.json({ error: "Failed to fetch promo banner" }, { status: 500 });
  }
}

/**
 * PUT /api/promo-banners/[id]
 * Admin: Update an existing promo banner.
 */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const [updatedBanner] = await db
      .update(promoBanners)
      .set({
        title: body.title || null,
        subtitle: body.subtitle || null,
        image: body.image,
        link: body.link || "/shop",
        isActive: body.isActive,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
      })
      .where(eq(promoBanners.id, Number(id)))
      .returning();

    if (!updatedBanner) {
      return NextResponse.json({ error: "Promo banner not found" }, { status: 404 });
    }

    return NextResponse.json(updatedBanner);
  } catch (error) {
    console.error("Update Promo Banner Error:", error);
    return NextResponse.json({ error: "Failed to update promo banner" }, { status: 500 });
  }
}

/**
 * DELETE /api/promo-banners/[id]
 * Admin: Delete a promo banner.
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;

    await db.delete(promoBanners).where(eq(promoBanners.id, Number(id)));

    return NextResponse.json({ message: "Promo banner deleted successfully" });
  } catch (error) {
    console.error("Delete Promo Banner Error:", error);
    return NextResponse.json({ error: "Failed to delete promo banner" }, { status: 500 });
  }
}
