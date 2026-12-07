"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Truck, Gift, ShieldCheck, Palette } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import api from "@/lib/axios";
import { ProductGridSkeleton } from "@/components/skeletons/public-skeletons";

interface Product {
  id: number;
  title: string;
  slug: string;
  category: string;
  price: string | number;
  image: string;
}

const VALUE_PILLARS = [
  {
    icon: Palette,
    title: "Handcrafted in India",
    description: "Poured and finished in small studio batches",
  },
  {
    icon: Truck,
    title: "Free shipping over ₹1,999",
    description: "Safe pan-India delivery with careful cushioning",
  },
  {
    icon: Gift,
    title: "Gift-ready packaging",
    description: "Complimentary note cards on hamper orders",
  },
  {
    icon: ShieldCheck,
    title: "Direct studio support",
    description: "Custom colors and bulk orders via WhatsApp",
  },
];

export default function FeaturedCollection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get("/products");
        if (Array.isArray(data)) {
          setProducts(data.slice(0, 4));
        }
      } catch (error) {
        console.error("Failed to fetch featured products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <section className="bg-white border-t border-stone-200/70 py-16 md:py-24">
      <div className="container mx-auto px-6 md:px-12">
        <div className="mb-10 md:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#5F6F52] mb-2">Studio favorites</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-stone-900 tracking-tight">
              Best sellers
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-900 transition-colors"
          >
            <span>View all products</span>
            <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                title={product.title}
                category={product.category}
                price={Number(product.price)}
                image={product.image}
                slug={product.slug}
                id={product.id}
              />
            ))}
          </div>
        )}

        {/* E-Commerce Value Strip */}
        <div className="mt-16 pt-12 border-t border-stone-200/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {VALUE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex items-start gap-3">
                <div className="shrink-0 h-9 w-9 rounded-lg bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-center text-stone-700">
                  <Icon strokeWidth={1.5} className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-stone-900">{pillar.title}</h3>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">{pillar.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}