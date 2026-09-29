import { config } from "dotenv";
config({ path: ".env" });

async function main() {
  console.log("🌸 Seeding 2nd Anniversary Promotions & Coupons...");
  const { db } = await import("@/lib/db");
  const { coupons, promoBanners } = await import("@/lib/db/schema");
  const { eq } = await import("drizzle-orm");

  const anniversaryCoupons = [
    {
      code: "ANNIV10",
      discountType: "PERCENTAGE",
      discountValue: "10.00",
      minOrderValue: "500.00",
      validUntil: new Date("2026-10-15T23:59:59.999Z"),
      isActive: true,
    },
    {
      code: "ANNIV15",
      discountType: "PERCENTAGE",
      discountValue: "15.00",
      minOrderValue: "1000.00",
      validUntil: new Date("2026-10-15T23:59:59.999Z"),
      isActive: true,
    },
    {
      code: "ANNIV20",
      discountType: "PERCENTAGE",
      discountValue: "20.00",
      minOrderValue: "1500.00",
      validUntil: new Date("2026-10-15T23:59:59.999Z"),
      isActive: true,
    },
  ];

  try {
    for (const c of anniversaryCoupons) {
      const existing = await db.query.coupons.findFirst({
        where: eq(coupons.code, c.code),
      });

      if (!existing) {
        await db.insert(coupons).values(c);
        console.log(`✅ Inserted coupon: ${c.code}`);
      } else {
        await db.update(coupons).set(c).where(eq(coupons.id, existing.id));
        console.log(`🔄 Updated coupon: ${c.code}`);
      }
    }

    // Check if promo banner already exists
    const existingBanner = await db.query.promoBanners.findFirst({
      where: eq(promoBanners.image, "/aniverserry.jpeg"),
    });

    if (!existingBanner) {
      await db.insert(promoBanners).values({
        title: "2nd Anniversary Celebration Special",
        subtitle: "Handcrafted with love. Enjoy up to 20% OFF tiered discounts on orders above ₹500 till Oct 15.",
        image: "/aniverserry.jpeg",
        link: "/shop",
        isActive: true,
      });
      console.log("✅ Inserted Anniversary Promo Banner!");
    } else {
      console.log("ℹ️ Anniversary Promo Banner already present.");
    }

    console.log("🎉 Seeding completed successfully!");
  } catch (err) {
    console.error("❌ Failed to seed anniversary promos:", err);
  }

  process.exit(0);
}

main();
