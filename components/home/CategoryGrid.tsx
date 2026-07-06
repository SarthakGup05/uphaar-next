"use client";

import { motion, Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
  resin: "/categories/resin-1.png", // Fluid abstract/resin art
  candles: "/categories/candles-1.png", // Luxury burning candle
  concrete: "/categories/concrete-1.png", // Concrete homeware
  gifts: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&q=80&w=800", // Curated gift hamper
};

const defaultCategories: CategoryData[] = [
  {
    id: "Resin",
    title: "Resin Art",
    description: "Ocean waves & floral preservation.",
    href: "/shop?category=resin",
    image: CATEGORY_IMAGES.resin,
    count: 0
  },
  {
    id: "Candles",
    title: "Candles",
    description: "Hand-poured soy wax.",
    href: "/shop?category=candles",
    image: CATEGORY_IMAGES.candles,
    count: 0
  },
  {
    id: "Concrete",
    title: "Concrete",
    description: "Minimalist planters & trays.",
    href: "/shop?category=concrete",
    image: CATEGORY_IMAGES.concrete,
    count: 0
  },
];

const getCuratedImage = (categoryName: string, fallbackImage: string) => {
  const norm = categoryName.toLowerCase().trim();
  if (norm.includes("resin")) return CATEGORY_IMAGES.resin;
  if (norm.includes("candle")) return CATEGORY_IMAGES.candles;
  if (norm.includes("concrete")) return CATEGORY_IMAGES.concrete;
  if (norm.includes("gift") || norm.includes("hamper")) return CATEGORY_IMAGES.gifts;
  return fallbackImage;
};

const getCuratedDetails = (categoryName: string, fallbackDesc: string) => {
  const norm = categoryName.toLowerCase().trim();
  if (norm.includes("resin")) {
    return {
      title: "Resin Artistry",
      desc: "Ocean waves and organic florals preserved in glasslike art."
    };
  }
  if (norm.includes("candle")) {
    return {
      title: "Luxury Candles",
      desc: "Hand-poured wellness aromas made with clean soy wax."
    };
  }
  if (norm.includes("concrete")) {
    return {
      title: "Concrete Homeware",
      desc: "Architectural trays, bowls, and modern table details."
    };
  }
  if (norm.includes("gift") || norm.includes("hamper")) {
    return {
      title: "Gift hampers",
      desc: "Bespoke gift boxes thoughtfully packaged for occasions."
    };
  }
  return {
    title: categoryName,
    desc: fallbackDesc
  };
};

// Framer Motion Animation Settings
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.8, ease: "easeOut" } 
  }
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1
    }
  }
};

export default function CategoryGrid() {
  const [categories, setCategories] = useState<CategoryData[]>(defaultCategories);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data: products } = await api.get("/products");

        if (Array.isArray(products) && products.length > 0) {
          const categoryMap = new Map<string, any>();

          products.forEach((p: any) => {
            const catName = p.category;
            if (!categoryMap.has(catName)) {
              categoryMap.set(catName, {
                id: catName,
                title: catName,
                description: `Explore our ${catName} collection`,
                href: `/shop?category=${catName.toLowerCase()}`,
                image: p.image,
                count: 1
              });
            } else {
              categoryMap.get(catName).count++;
            }
          });

          const dynamicCategories = Array.from(categoryMap.values());
          if (dynamicCategories.length > 0) {
            setCategories(dynamicCategories.slice(0, 3));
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
      <section className="bg-stone-50/50 border-t border-stone-200/60 py-20 md:py-28">
        <div className="container mx-auto px-6 md:px-12">
          <div className="mb-14 text-center max-w-xl mx-auto">
            <Skeleton className="h-4 w-32 mx-auto mb-3" />
            <Skeleton className="h-12 w-64 mx-auto mb-4" />
            <Skeleton className="h-5 w-80 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className={i % 2 !== 0 ? "lg:-translate-y-8" : "lg:translate-y-8"}>
                <Skeleton className="rounded-t-full aspect-[3/4.5] w-full animate-pulse bg-stone-200" />
                <Skeleton className="h-6 w-32 mt-6 mb-2" />
                <Skeleton className="h-4 w-48" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-stone-50/50 border-t border-stone-200/60 py-20 md:py-28 overflow-hidden">
      <div className="container mx-auto px-6 md:px-12">
        
        {/* Section Header */}
        <div className="mb-14 md:mb-20 text-center max-w-2xl mx-auto">
          <span className="text-[#5F6F52] text-xs font-bold uppercase tracking-widest">Our Collections</span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-stone-900 mt-2 tracking-tight">
            Sculptural Objects
          </h2>
          <p className="mt-3 text-base md:text-lg text-stone-500 italic max-w-lg mx-auto">
            Thoughtfully designed handcrafted pieces to elevate modern interiors.
          </p>
        </div>

        {/* Staggered Roman Arch Grid Layout */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16 items-start"
        >
          {categories.map((cat, idx) => {
            const curated = getCuratedDetails(cat.title, cat.description);
            const curatedImage = getCuratedImage(cat.title, cat.image);
            
            // Stagger column offsets vertically on large screens
            const offsetClass = idx === 1 ? "lg:-translate-y-8" : "lg:translate-y-8";

            return (
              <motion.div
                key={cat.id}
                variants={cardVariants}
                className={`flex flex-col group ${offsetClass}`}
              >
                <Link href={cat.href} className="relative block">
                  
                  {/* Roman Arch Mask Container */}
                  <div className="rounded-t-full aspect-[3/4.5] w-full overflow-hidden relative shadow-[0_15px_35px_rgba(0,0,0,0.05)] border border-stone-200/40 hover:shadow-[0_25px_50px_rgba(0,0,0,0.12)] transition-all duration-700 ease-out bg-stone-100">
                    
                    {/* Lifestyle Image */}
                    <Image
                      src={curatedImage}
                      alt={curated.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                      priority={idx === 0}
                    />

                    {/* Dark gradient mask on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    {/* Floating circular arrow action indicator */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 backdrop-blur-sm text-stone-900 shadow-xl border border-black/5 hover:scale-110 transition-transform duration-300">
                        <ArrowUpRight className="h-5 w-5 text-stone-800" />
                      </div>
                    </div>
                  </div>

                  {/* Clean Editorial Labels below Arch */}
                  <div className="mt-6 flex flex-col items-center md:items-start transition-all duration-300 transform group-hover:translate-y-[-2px]">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#5F6F52] bg-[#5F6F52]/10 border border-[#5F6F52]/15 px-3 py-1 rounded-full mb-3 shrink-0">
                      {cat.count} {cat.count === 1 ? 'item' : 'items'}
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-stone-900 leading-tight mb-2 group-hover:text-[#5F6F52] transition-colors duration-300">
                      {curated.title}
                    </h3>
                    <p className="text-sm text-stone-500 max-w-[270px] text-center md:text-left leading-relaxed">
                      {curated.desc}
                    </p>
                  </div>

                </Link>
              </motion.div>
            );
          })}
        </motion.div>

        {/* View All Call-to-action Footer links */}
        <div className="mt-20 md:mt-24 text-center border-t border-stone-250/20 pt-8">
          <Link 
            href="/shop" 
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white hover:bg-stone-50 px-8 py-3.5 text-sm font-semibold text-stone-800 shadow-sm transition-all duration-300"
          >
            Explore All Categories <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

      </div>
    </section>
  );
}