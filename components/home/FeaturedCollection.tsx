"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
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

export default function FeaturedCollection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        // Fetch all products and slice the first 4 for "Featured"
        // In a real app, you'd have a ?featured=true query param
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
    <section className="bg-secondary/5 py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center text-center mb-8 md:mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A98467] mb-2 block">Handpicked Favorites</span>
          <h2 className="font-serif text-3xl font-bold md:text-4xl text-stone-900 tracking-tight">Weekly Best Sellers</h2>
          <div className="h-[2px] w-12 bg-[#5F6F52] mt-4 rounded-full" />
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-8">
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

        <div className="mt-8 md:mt-10 flex justify-center">
          <Link href="/shop">
            <Button variant="outline" size="lg" className="px-8 border-primary text-primary hover:bg-primary hover:text-white">
              View All Products
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}