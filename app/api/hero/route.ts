import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { heroSlides } from "@/lib/db/schema";
import { asc, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/hero
 * Public: Fetches all active slides ordered by 'order' field.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";

  try {
    let query = db
      .select()
      .from(heroSlides)
      .orderBy(asc(heroSlides.order))
      .$dynamic();

    if (!all) {
      query = query.where(eq(heroSlides.isActive, true));
    }

    const slides = await query;
    return NextResponse.json(slides);
  } catch (error) {
    console.error("Fetch Slides Error:", error);
    return NextResponse.json({ error: "Failed to fetch slides" }, { status: 500 });
  }
}

/**
 * POST /api/hero
 * Admin: Create a new slide.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();

    const [newSlide] = await db
      .insert(heroSlides)
      .values({
        title: body.title,
        subtitle: body.subtitle,
        image: body.image,
        cta: body.cta,
        align: body.align,
        order: body.order,
        isActive: body.isActive !== undefined ? body.isActive : true,
      })
      .returning();

    revalidatePath("/");
    revalidatePath("/admin/hero");

    return NextResponse.json(newSlide, { status: 201 });
  } catch (error) {
    console.error("Create Slide Error:", error);
    return NextResponse.json({ error: "Failed to create slide" }, { status: 500 });
  }
}
