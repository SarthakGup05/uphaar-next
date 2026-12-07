"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { Skeleton } from "@/components/ui/skeleton";

interface CategoryData {
  id: string;
  title: string;
  description: string;
  href: string;
  image: string;
  count: number;
}

const CATEGORY_IMAGES: Record<string, string> = {
  resin: "/categories/resin-1.png",
  candles: "/categories/candles-1.png",
  concrete: "/categories/concrete-1.png",
  gifts: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&q=80&w=800",
  diy: "/categories/resin-2.png",
};

const defaultCategories: CategoryData[] = [
  {
    id: "Resin",
    title: "Resin Art",
    description: "Ocean waves and floral preservation.",
    href: "/shop?category=resin",
    image: CATEGORY_IMAGES.resin,
    count: 0,
  },
  {
    id: "Candles",
    title: "Scented Candles",
    description: "Hand-poured natural soy wax.",
    href: "/shop?category=candles",
    image: CATEGORY_IMAGES.candles,
    count: 0,
  },
  {
    id: "Concrete Decor",
    title: "Concrete Decor",
    description: "Minimalist planters and trays.",
    href: "/shop?category=concrete%20decor",
    image: CATEGORY_IMAGES.concrete,
    count: 0,
  },
  {
    id: "Gift Hampers",
    title: "Gift Hampers",
    description: "Thoughtfully boxed sets for occasions.",
    href: "/shop?category=gift%20hampers",
    image: CATEGORY_IMAGES.gifts,
    count: 0,
  },
  {
    id: "DIY",
    title: "DIY Kits",
    description: "All-in-one studio craft kits for home.",
    href: "/shop?category=diy",
    image: CATEGORY_IMAGES.diy,
    count: 0,
  },
];

const getCuratedImage = (categoryName: string, fallbackImage: string) => {
  const norm = categoryName.toLowerCase().trim();
  if (norm.includes("resin")) return CATEGORY_IMAGES.resin;
  if (norm.includes("candle")) return CATEGORY_IMAGES.candles;
  if (norm.includes("concrete")) return CATEGORY_IMAGES.concrete;
  if (norm.includes("gift") || norm.includes("hamper")) return CATEGORY_IMAGES.gifts;
  if (norm.includes("diy")) return CATEGORY_IMAGES.diy;
  return fallbackImage;
};

const getCuratedDetails = (categoryName: string, fallbackDesc: string) => {
  const norm = categoryName.toLowerCase().trim();
  if (norm.includes("resin")) {
    return {
      title: "Resin Artistry",
      desc: "Ocean waves and organic florals preserved in glass-clear resin.",
    };
  }
  if (norm.includes("candle")) {
    return {
      title: "Scented Candles",
      desc: "Hand-poured wellness aromas made with clean soy wax.",
    };
  }
  if (norm.includes("concrete")) {
    return {
      title: "Concrete Decor",
      desc: "Architectural trays, bowls, and modern table accents.",
    };
  }
  if (norm.includes("gift") || norm.includes("hamper")) {
    return {
      title: "Gift Hampers",
      desc: "Bespoke gift boxes packaged ready for celebrations.",
    };
  }
  if (norm.includes("diy")) {
    return {
      title: "DIY Craft Kits",
      desc: "Pre-measured materials and guides to pour and craft at home.",
    };
  }
  return {
    title: categoryName,
    desc: fallbackDesc,
  };
};

export default function CategoryGrid() {
  const [categories, setCategories] = useState<CategoryData[]>(defaultCategories);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data: products } = await api.get("/products");

        if (Array.isArray(products) && products.length > 0) {
          const categoryMap = new Map<string, CategoryData>();

          products.forEach((p: { category: string; image: string }) => {
            const catName = p.category;
            if (!categoryMap.has(catName)) {
              categoryMap.set(catName, {
                id: catName,
                title: catName,
                description: `Explore our ${catName} collection`,
                href: `/shop?category=${encodeURIComponent(catName.toLowerCase())}`,
                image: p.image,
                count: 1,
              });
            } else {
              const existing = categoryMap.get(catName);
              if (existing) existing.count += 1;
            }
          });

          const dynamicCategories = Array.from(categoryMap.values());
          if (dynamicCategories.length > 0) {
            setCategories(dynamicCategories);
          }
        }
      } catch (error) {
        console.error("Failed to fetch products for categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <section className="bg-[#FAF8F5] border-t border-stone-200/70 py-16 md:py-24">
        <div className="container mx-auto px-6 md:px-12">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <Skeleton className="h-4 w-28 mb-3" />
              <Skeleton className="h-10 w-64" />
            </div>
            <Skeleton className="h-5 w-24 hidden sm:block" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="rounded-xl aspect-[4/5] w-full bg-stone-200/70" />
                <Skeleton className="h-5 w-32 mt-4 mb-2" />
                <Skeleton className="h-4 w-44" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const gridColsClass =
    categories.length >= 5
      ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
      : categories.length === 4
        ? "grid-cols-2 md:grid-cols-4"
        : "grid-cols-1 md:grid-cols-3";

  return (
    <section className="bg-[#FAF8F5] border-t border-stone-200/70 py-16 md:py-24">
      <div className="container mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="mb-10 md:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#5F6F52] mb-2">Shop by category</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-stone-900 tracking-tight">
              Collections
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-900 transition-colors"
          >
            <span>Browse all</span>
            <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
          </Link>
        </div>

        {/* Clean E-Commerce Category Grid */}
        <div className={`grid ${gridColsClass} gap-6`}>
          {categories.map((cat, idx) => {
            const curated = getCuratedDetails(cat.title, cat.description);
            const curatedImage = getCuratedImage(cat.title, cat.image);

            return (
              <Link key={cat.id} href={cat.href} className="group flex flex-col">
                <div className="rounded-xl aspect-[4/5] w-full overflow-hidden relative border border-stone-200/80 bg-stone-100">
                  <Image
                    src={curatedImage}
                    alt={curated.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    priority={idx === 0}
                  />
                </div>

                <div className="mt-4 flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl font-medium text-stone-900 group-hover:text-[#5F6F52] transition-colors">
                      {curated.title}
                    </h3>
                    {cat.count > 0 && (
                      <span className="text-xs text-stone-500 tabular-nums shrink-0">
                        {cat.count} {cat.count === 1 ? "item" : "items"}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed line-clamp-2">
                    {curated.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}