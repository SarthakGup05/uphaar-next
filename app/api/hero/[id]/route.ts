import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { heroSlides } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/hero/[id]
 * Public/Admin: Fetch a single slide by ID.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [slide] = await db
      .select()
      .from(heroSlides)
      .where(eq(heroSlides.id, Number(id)));

    if (!slide) {
      return NextResponse.json({ error: "Slide not found" }, { status: 404 });
    }

    return NextResponse.json(slide);
  } catch (error) {
    console.error("Fetch Slide Error:", error);
    return NextResponse.json({ error: "Failed to fetch slide" }, { status: 500 });
  }
}

/**
 * PUT /api/hero/[id]
 * Admin: Update an existing slide.
 */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> } // In Next.js 15+, params is a Promise
) {
  const session = await getSession();
  if (!session || session.user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const body = await request.json();

    const [updatedSlide] = await db
      .update(heroSlides)
      .set({
        title: body.title,
        subtitle: body.subtitle,
        image: body.image,
        cta: body.cta,
        align: body.align,
        order: body.order,
        isActive: body.isActive,
      })
      .where(eq(heroSlides.id, Number(id)))
      .returning();

    revalidatePath("/");
    revalidatePath("/admin/hero");

    return NextResponse.json(updatedSlide);
  } catch (error) {
    console.error("Update Slide Error:", error);
    return NextResponse.json({ error: "Failed to update slide" }, { status: 500 });
  }
}

/**
 * DELETE /api/hero/[id]
 * Admin: Delete a slide.
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;

    await db.delete(heroSlides).where(eq(heroSlides.id, Number(id)));

    revalidatePath("/");
    revalidatePath("/admin/hero");

    return NextResponse.json({ message: "Slide deleted successfully" });
  } catch (error) {
    console.error("Delete Slide Error:", error);
    return NextResponse.json({ error: "Failed to delete slide" }, { status: 500 });
  }
}
