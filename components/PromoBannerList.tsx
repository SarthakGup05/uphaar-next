"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight, Copy, Check, Clock, Gift, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface PromoBanner {
  id: number;
  title: string | null;
  subtitle: string | null;
  image: string;
  link: string;
}

export function PromoBannerList() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { data: banners, isLoading } = useQuery<PromoBanner[]>({
    queryKey: ["active-promo-banners"],
    queryFn: async () => {
      const res = await fetch("/api/promo-banners");
      if (!res.ok) throw new Error("Failed to fetch promo banners");
      return res.json();
    },
  });

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon code ${code} copied`, {
      description: "Apply it at checkout for your anniversary discount.",
    });

    setTimeout(() => {
      setCopiedCode(null);
    }, 2500);
  };

  if (isLoading || !banners || banners.length === 0) {
    return null;
  }

  return (
    <section className="w-full relative py-10 md:py-16 bg-[#FAF8F5]">
      <div className="container mx-auto px-6 md:px-12">
        <div className="space-y-8">
          {banners.map((banner, idx) => {
            const isAnniversaryBanner =
              banner.image.includes("aniverserry") ||
              banner.title?.toLowerCase().includes("anniversary");

            return (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full rounded-2xl overflow-hidden border border-stone-200/80 bg-[#FDFBF7] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-10 lg:p-12">
                  {/* Left Column: Typography & Value Props */}
                  <div className="lg:col-span-7 flex flex-col justify-center space-y-6 order-2 lg:order-1">
                    {/* Eyebrow */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#7A2336]/8 text-[#7A2336] text-xs font-medium w-fit">
                      <span>Anniversary offer · Up to 20% off</span>
                    </div>

                    {/* Headline */}
                    {banner.title && (
                      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-stone-900 leading-[1.12]">
                        {banner.title}
                      </h2>
                    )}

                    {/* Subtitle */}
                    {banner.subtitle && (
                      <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-xl">
                        {banner.subtitle}
                      </p>
                    )}

                    {/* Tier Discount Cards */}
                    {isAnniversaryBanner && (
                      <div className="space-y-3 pt-1">
                        <div className="text-xs font-medium text-stone-500">
                          Click a tier to copy its code
                        </div>
                        <div className="grid grid-cols-3 gap-3 max-w-lg tabular-nums">
                          {/* 10% Tier */}
                          <button
                            type="button"
                            onClick={() => handleCopyCode("ANNIV10")}
                            className="p-3.5 rounded-xl border border-stone-200/90 bg-white hover:border-stone-300 hover:bg-stone-50/70 text-left transition-colors cursor-pointer active:scale-[0.98]"
                            title="Copy code ANNIV10"
                          >
                            <span className="block font-serif text-2xl font-medium text-stone-900">
                              10% off
                            </span>
                            <span className="text-xs text-stone-500 block mt-1">
                              Orders ₹500+
                            </span>
                          </button>

                          {/* 15% Tier */}
                          <button
                            type="button"
                            onClick={() => handleCopyCode("ANNIV15")}
                            className="p-3.5 rounded-xl border border-[#5F6F52]/50 bg-[#F7F9F5] hover:border-[#5F6F52] text-left transition-colors cursor-pointer relative active:scale-[0.98]"
                            title="Copy code ANNIV15"
                          >
                            <span className="text-[11px] font-medium text-[#5F6F52] block mb-0.5">
                              Popular
                            </span>
                            <span className="block font-serif text-2xl font-medium text-stone-900">
                              15% off
                            </span>
                            <span className="text-xs text-stone-600 block mt-1">
                              Orders ₹1,000+
                            </span>
                          </button>

                          {/* 20% Tier */}
                          <button
                            type="button"
                            onClick={() => handleCopyCode("ANNIV20")}
                            className="p-3.5 rounded-xl border border-stone-200/90 bg-white hover:border-stone-300 hover:bg-stone-50/70 text-left transition-colors cursor-pointer active:scale-[0.98]"
                            title="Copy code ANNIV20"
                          >
                            <span className="block font-serif text-2xl font-medium text-[#7A2336]">
                              20% off
                            </span>
                            <span className="text-xs text-stone-500 block mt-1">
                              Orders ₹1,500+
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Action Row */}
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <Link href={banner.link || "/shop"}>
                        <Button
                          size="lg"
                          className="bg-[#7A2336] hover:bg-[#631c2b] text-white rounded-lg px-6 h-11 flex items-center gap-2 font-medium cursor-pointer group/btn transition-colors"
                        >
                          <span>Explore collection</span>
                          <ArrowRight strokeWidth={1.5} className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" />
                        </Button>
                      </Link>

                      {isAnniversaryBanner && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode("ANNIV20")}
                          className="px-4 h-11 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-800 text-xs font-mono font-medium flex items-center gap-2 transition-colors active:scale-[0.98] cursor-pointer"
                        >
                          {copiedCode === "ANNIV20" ? (
                            <>
                              <Check strokeWidth={1.5} className="w-4 h-4 text-[#16a34a]" />
                              <span className="text-[#16a34a]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy strokeWidth={1.5} className="w-4 h-4 text-stone-500" />
                              <span>ANNIV20</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Footnote */}
                    <div className="flex items-center gap-4 text-xs text-stone-500 pt-1">
                      <span className="flex items-center gap-1.5">
                        <Clock strokeWidth={1.5} className="w-3.5 h-3.5 text-stone-500" /> Valid till 15 October
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1.5">
                        <Heart strokeWidth={1.5} className="w-3.5 h-3.5 text-stone-500" /> Handcrafted in small batches
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Image Showcase */}
                  <div className="lg:col-span-5 flex justify-center items-center order-1 lg:order-2">
                    <div className="relative w-full max-w-md aspect-[4/5] rounded-xl overflow-hidden border border-stone-200/80 bg-white">
                      <Image
                        src={banner.image}
                        alt={banner.title || "Promotional Banner"}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 450px"
                        className="object-cover"
                        priority
                      />

                      <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-white/95 border border-stone-200/80 text-stone-800 text-xs font-medium flex items-center gap-1.5">
                        <Gift strokeWidth={1.5} className="w-3.5 h-3.5 text-[#7A2336]" />
                        <span>The Uphaar Box × Devinacrafts</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
