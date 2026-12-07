"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Palette, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutSection() {
  return (
    <section className="bg-[#FAF8F5] py-16 md:py-24 border-t border-stone-200/70">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* LEFT: Clean Framed Studio Image */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] max-w-lg mx-auto rounded-2xl overflow-hidden border border-stone-200/80 bg-stone-100">
              <Image
                src="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=900"
                alt="Handcrafted resin art and homeware in studio"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* RIGHT: Story & Craft Pillars */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm font-medium text-[#5F6F52]">Our studio</p>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-stone-900 leading-[1.12] tracking-tight">
              Handcrafted details for modern homes
            </h2>

            <div className="space-y-4 text-stone-600 text-base leading-relaxed max-w-xl">
              <p>
                The Uphaar Box was built around the joy of thoughtful gifting. Whether you are styling a quiet corner at home or putting together custom corporate hampers, each object is made to be kept.
              </p>
              <p>
                Every piece is poured, sanded, and finished by hand in small batches—combining raw concrete, glass-clear resin, clean-burning soy wax, and take-home DIY kits.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-stone-200/80 max-w-xl">
              <div className="flex gap-3">
                <div className="shrink-0 h-9 w-9 bg-[#5F6F52]/10 rounded-lg flex items-center justify-center text-[#5F6F52]">
                  <Palette strokeWidth={1.5} className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <h3 className="font-medium text-stone-900 text-sm">Small-batch craft</h3>
                  <p className="text-sm text-stone-600 mt-1 leading-relaxed">
                    Poured, cured, and hand-finished in our studio so no two pieces are identical.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="shrink-0 h-9 w-9 bg-[#A98467]/15 rounded-lg flex items-center justify-center text-[#8C684D]">
                  <Leaf strokeWidth={1.5} className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <h3 className="font-medium text-stone-900 text-sm">Mindful materials</h3>
                  <p className="text-sm text-stone-600 mt-1 leading-relaxed">
                    Clean-burning natural soy wax and plastic-free protective gift packaging.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                asChild
                size="lg"
                className="rounded-lg bg-stone-900 hover:bg-stone-800 text-white h-11 px-6 text-sm font-medium gap-2 transition-colors active:scale-[0.98]"
              >
                <Link href="/about">
                  <span>Read our story</span>
                  <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
