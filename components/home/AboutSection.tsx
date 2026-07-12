"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, Variants } from "framer-motion";
import { ArrowRight, Sparkles, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Animation Variants
const slideUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.8, ease: "easeOut" } 
  }
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1
    }
  }
};

export default function AboutSection() {
  return (
    <section className="relative bg-gradient-to-br from-stone-50 via-white to-stone-50/50 py-20 md:py-28 border-t border-stone-200/60 overflow-hidden">
      
      {/* Background Decorative Accents */}
      <div className="absolute top-1/4 left-0 w-80 h-80 bg-primary/5 rounded-full blur-[100px] pointer-events-none -translate-x-1/2" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-secondary/8 rounded-full blur-[120px] pointer-events-none translate-x-1/3" />

      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-8 items-center">
          
          {/* LEFT: Overlapping Image Collage */}
          <motion.div 
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative flex items-center justify-center h-[420px] sm:h-[520px] w-full"
          >
            <div className="relative w-full max-w-[450px] aspect-[4/5] group">
              
              {/* Background Frame Accent */}
              <div className="absolute -inset-4 border border-stone-200 rounded-[2.5rem] -z-10 transition-transform duration-700 group-hover:scale-105" />

              {/* Image 1: Main (Resin Art Decor) */}
              <div className="absolute inset-0 rounded-[2rem] overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.08)] z-10 transition-all duration-700 transform group-hover:scale-[0.98] group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.12)]">
                <Image
                  src="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=800"
                  alt="Aesthetic Home Decor & Resin Art"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  priority
                />
                <div className="absolute inset-0 bg-black/5" />
              </div>

              {/* Image 2: Top Right (Luxury Candle) */}
              <div className="absolute -top-10 -right-6 sm:-right-10 w-[45%] aspect-square rounded-[2rem] overflow-hidden shadow-[0_20px_45px_rgba(0,0,0,0.15)] z-20 transition-all duration-700 transform rotate-3 group-hover:rotate-0 group-hover:-translate-y-2 group-hover:translate-x-2">
                <Image
                  src="https://images.unsplash.com/photo-1603006905003-be475563bc59?q=80&w=400"
                  alt="Premium Soy Wax Candle"
                  fill
                  sizes="(max-width: 768px) 30vw, 20vw"
                  className="object-cover"
                />
              </div>

              {/* Image 3: Bottom Left (Concrete Tray) */}
              <div className="absolute -bottom-8 -left-6 sm:-left-10 w-[48%] aspect-square rounded-[2rem] overflow-hidden shadow-[0_20px_45px_rgba(0,0,0,0.15)] z-20 transition-all duration-700 transform -rotate-6 group-hover:rotate-0 group-hover:translate-y-2 group-hover:-translate-x-2">
                <Image
                  src="https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=400"
                  alt="Artisanal Concrete Homeware"
                  fill
                  sizes="(max-width: 768px) 30vw, 20vw"
                  className="object-cover"
                />
              </div>

            </div>
          </motion.div>

          {/* RIGHT: Content & Story */}
          <div className="lg:col-span-6 lg:pl-12 flex flex-col justify-center">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              className="space-y-8"
            >
              {/* Tag / Subtitle */}
              <motion.div variants={slideUp} className="flex items-center gap-2">
                <span className="h-px w-8 bg-[#5F6F52]" />
                <span className="text-2xl text-[#5F6F52] font-cursive">The Art of Gifting</span>
              </motion.div>

              {/* Main Headline */}
              <motion.div variants={slideUp}>
                <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 leading-tight tracking-tight">
                  Artisanal Details <br />
                  <span className="text-stone-500 font-normal font-cursive text-3xl sm:text-4xl block mt-1">for modern homes</span>
                </h2>
              </motion.div>

              {/* Description Body */}
              <motion.div variants={slideUp} className="space-y-4 text-stone-600 text-base md:text-lg leading-relaxed max-w-xl">
                <p>
                  <strong>The Uphaar Box</strong> represents the joy of gifting. We believe that art is the most personal offering you can make—whether upgrading your own space, celebrating a loved one, or selecting custom corporate hampers.
                </p>
                <p>
                  Every piece in our catalog is carefully poured, finished, and curated by hand in our studio. We fuse the raw textures of concrete with the fluid nature of resin and clean burning soy wax to create modern artifacts with a handmade soul.
                </p>
              </motion.div>

              {/* Highlight Pillars */}
              <motion.div 
                variants={slideUp} 
                className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-stone-200/85 max-w-xl"
              >
                <div className="flex gap-4">
                  <div className="flex-shrink-0 h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-[#5F6F52]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-stone-900 text-base">100% Handcrafted</h4>
                    <p className="text-sm text-stone-500 mt-1">Poured, sanded, and detailed in-studio. Every piece holds a unique signature.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 h-10 w-10 bg-secondary/15 rounded-full flex items-center justify-center text-secondary">
                    <Heart className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-stone-900 text-base">Sustainable Soul</h4>
                    <p className="text-sm text-stone-500 mt-1">Toxic-free natural soy wax, local materials, and plastic-free packaging options.</p>
                  </div>
                </div>
              </motion.div>

              {/* CTA Link Button */}
              <motion.div variants={slideUp} className="pt-4">
                <Link href="/about">
                  <Button size="lg" className="rounded-full group hover:shadow-lg transition-all duration-300 gap-2 h-14 px-8 text-base">
                    Read Our Story
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </motion.div>

            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
