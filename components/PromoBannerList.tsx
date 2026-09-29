"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Copy, Check, Clock, Gift, Tag, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import confetti from "canvas-confetti";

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
    toast.success(`Coupon code "${code}" copied to clipboard! 🎉`, {
      description: "Paste it at checkout to claim your celebratory discount.",
    });

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.65 },
      colors: ["#7A2336", "#C29B77", "#B4C7A8", "#E8A598"],
    });

    setTimeout(() => {
      setCopiedCode(null);
    }, 2500);
  };

  if (isLoading || !banners || banners.length === 0) {
    return null;
  }

  return (
    <section className="w-full relative py-8 md:py-12 overflow-hidden">
      <div className="container mx-auto px-4 md:px-8">
        <div className="space-y-10">
          {banners.map((banner, idx) => {
            const isAnniversaryBanner =
              banner.image.includes("aniverserry") ||
              banner.title?.toLowerCase().includes("anniversary");

            return (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="relative w-full rounded-3xl overflow-hidden border border-[#EAE2D7] bg-gradient-to-br from-[#FFFDF9] via-[#FAF5EE] to-[#F4EDE2] shadow-[0_20px_50px_rgba(122,35,54,0.06)] hover:shadow-[0_25px_60px_rgba(122,35,54,0.1)] transition-all duration-500"
              >
                {/* Ambient Decorative Glows */}
                <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#E8A598]/15 blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-[#B4C7A8]/15 blur-3xl pointer-events-none" />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-10 lg:p-12 relative z-10">
                  {/* Left Column: Clear, High-Contrast Typography & Value Props */}
                  <div className="lg:col-span-7 flex flex-col justify-center space-y-6 order-2 lg:order-1">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#7A2336]/10 text-[#7A2336] text-xs font-bold tracking-wider uppercase w-fit">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Limited Time Celebration • Up to 20% OFF</span>
                    </div>

                    {/* Headline */}
                    {banner.title && (
                      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-900 leading-[1.18]">
                        {banner.title}
                      </h2>
                    )}

                    {/* Subtitle */}
                    {banner.subtitle && (
                      <p className="text-stone-600 text-sm sm:text-base lg:text-lg font-normal leading-relaxed max-w-xl">
                        {banner.subtitle}
                      </p>
                    )}

                    {/* Tier Discount Cards (If Anniversary or General Promo) */}
                    {isAnniversaryBanner && (
                      <div className="space-y-2.5 pt-1">
                        <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                          Tiered Celebration Savings
                        </div>
                        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-lg">
                          {/* 10% Tier */}
                          <button
                            type="button"
                            onClick={() => handleCopyCode("ANNIV10")}
                            className="p-3 rounded-2xl border border-[#F3D7C6] bg-gradient-to-b from-[#FDF3EB] to-[#FAECE2] text-center hover:scale-102 hover:shadow-xs transition-all cursor-pointer group/tier"
                            title="Click to copy code ANNIV10"
                          >
                            <span className="block font-serif text-xl sm:text-2xl font-bold text-[#9C5A37]">
                              10%
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                              OFF
                            </span>
                            <span className="text-[11px] text-stone-700 font-medium block mt-1">
                              ₹500+
                            </span>
                          </button>

                          {/* 15% Tier */}
                          <button
                            type="button"
                            onClick={() => handleCopyCode("ANNIV15")}
                            className="p-3 rounded-2xl border border-[#CCE0C8] bg-gradient-to-b from-[#EEF5EB] to-[#E3EFE0] text-center hover:scale-102 hover:shadow-xs transition-all cursor-pointer group/tier relative"
                            title="Click to copy code ANNIV15"
                          >
                            <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.2 rounded-full bg-[#7A2336] text-white text-[9px] font-bold uppercase tracking-wider">
                              Popular
                            </span>
                            <span className="block font-serif text-xl sm:text-2xl font-bold text-[#4D6D47]">
                              15%
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                              OFF
                            </span>
                            <span className="text-[11px] text-stone-700 font-medium block mt-1">
                              ₹1,000+
                            </span>
                          </button>

                          {/* 20% Tier */}
                          <button
                            type="button"
                            onClick={() => handleCopyCode("ANNIV20")}
                            className="p-3 rounded-2xl border border-[#F0C5CC] bg-gradient-to-b from-[#FBECEE] to-[#F7DEE2] text-center hover:scale-102 hover:shadow-xs transition-all cursor-pointer group/tier"
                            title="Click to copy code ANNIV20"
                          >
                            <span className="block font-serif text-xl sm:text-2xl font-bold text-[#9B3C53]">
                              20%
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                              OFF
                            </span>
                            <span className="text-[11px] text-stone-700 font-medium block mt-1">
                              ₹1,500+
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
                          className="bg-[#7A2336] hover:bg-[#631c2b] text-white rounded-xl px-7 h-12 shadow-sm flex items-center gap-2 font-semibold cursor-pointer group/btn"
                        >
                          <span>Explore Collection</span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                        </Button>
                      </Link>

                      {isAnniversaryBanner && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode("ANNIV20")}
                          className="px-4 h-12 rounded-xl border border-stone-300/80 bg-white/80 hover:bg-white text-stone-800 text-xs font-mono font-bold flex items-center gap-2 transition-all shadow-2xs active:scale-95 cursor-pointer"
                        >
                          {copiedCode === "ANNIV20" ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-600" />
                              <span className="text-emerald-700">Code Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-stone-500" />
                              <span>Code: ANNIV20</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Footnote / Trust Badges */}
                    <div className="flex items-center gap-4 text-xs text-stone-500 pt-1">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#7A2336]" /> Valid till 15 October
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-[#7A2336] fill-[#7A2336]/20" /> Small Business Love
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Pristine Image Showcase (Preserving Natural Artwork Aspect Ratio) */}
                  <div className="lg:col-span-5 flex justify-center items-center order-1 lg:order-2">
                    <div className="relative w-full max-w-md aspect-[3/4] sm:aspect-[4/5] lg:aspect-[3/4] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(122,35,54,0.12)] border-4 border-white bg-white group/img">
                      <Image
                        src={banner.image}
                        alt={banner.title || "Promotional Banner"}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 450px"
                        className="object-contain sm:object-cover transition-transform duration-700 group-hover/img:scale-103"
                        priority
                      />

                      {/* Floating Artwork Badge */}
                      <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-stone-200/60 text-stone-900 text-[11px] font-medium shadow-xs flex items-center gap-1.5">
                        <Gift className="w-3 h-3 text-[#7A2336]" />
                        <span>The Uphaar Box & Devinacrafts</span>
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
