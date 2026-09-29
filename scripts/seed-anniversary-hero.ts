import { config } from "dotenv";
config({ path: ".env" });

async function main() {
  console.log("🌸 Seeding 2nd Anniversary Hero Slide...");
  const { db } = await import("@/lib/db");
  const { heroSlides } = await import("@/lib/db/schema");
  const { eq } = await import("drizzle-orm");

  const anniversarySlide = {
    title: "2nd Anniversary Special",
    subtitle: "Two years of crafting happiness with love. Celebrate our milestone with up to 20% OFF tiered discounts on handcrafted decor & gifts.",
    image: "https://images.unsplash.com/photo-1608755728617-aefab37d2edd?q=80&w=2670&auto=format&fit=crop",
    cta: "Claim Anniversary Savings",
    align: "center" as const,
    order: 0,
    isActive: true,
  };

  try {
    const existing = await db.query.heroSlides.findFirst({
      where: eq(heroSlides.title, anniversarySlide.title),
    });

    if (!existing) {
      await db.insert(heroSlides).values(anniversarySlide);
      console.log("✅ Inserted 2nd Anniversary Hero Slide as Slide #1 (order: 0)!");
    } else {
      await db.update(heroSlides).set(anniversarySlide).where(eq(heroSlides.id, existing.id));
      console.log("🔄 Updated 2nd Anniversary Hero Slide!");
    }

    const allSlides = await db.select().from(heroSlides);
    console.log(`📊 Total Hero Slides in DB: ${allSlides.length}`);
    allSlides.forEach((s) => console.log(`   - [Order ${s.order}] ${s.title}`));

    console.log("🎉 Hero slide setup complete!");
  } catch (error) {
    console.error("❌ Error setting up anniversary hero slide:", error);
  }

  process.exit(0);
}

main();
