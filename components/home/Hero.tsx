"use client";

import * as React from "react";
import { useState, useEffect, useCallback } from "react";
import { m, AnimatePresence, Variants } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import api from "@/lib/axios";
import { HeroSkeleton } from "@/components/skeletons/public-skeletons";
import imageKitLoader from "@/lib/imagekit-loader";

// Interface must match DB schema + UI needs
interface Slide {
  id: number;
  image: string;
  title: string;
  subtitle: string;
  cta: string;
  align: "left" | "center" | "right";
  order: number;
}

const slideVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 1000 : -1000,
    opacity: 0,
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? 1000 : -1000,
    opacity: 0,
  }),
};

const textVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.6, ease: "easeOut" }
  },
};

export default function Hero({ initialSlides = [] }: { initialSlides?: Slide[] }) {
  const [slides, setSlides] = useState<Slide[]>(initialSlides);
  const [loading, setLoading] = useState(false);
  const [[page, direction], setPage] = useState([0, 0]);

  // Sync internal state immediately if initialSlides prop updates from SSR/revalidation
  useEffect(() => {
    setSlides(initialSlides);
    // Reset page to 0 if slides changed to avoid out of bounds
    setPage([0, 0]);
  }, [initialSlides]);

  const slideIndex = slides.length > 0 ? Math.abs(page % slides.length) : 0;
  const currentSlide = slides[slideIndex];

  const paginate = useCallback((newDirection: number) => {
    setPage([page + newDirection, newDirection]);
  }, [page]);

  useEffect(() => {
    if (slides.length <= 1) return; // Don't autoplay if 0 or 1 slide
    const timer = setInterval(() => {
      paginate(1);
    }, 5000);
    return () => clearInterval(timer);
  }, [paginate, slides.length]);

  // Swipe logic helpers
  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  if (slides.length === 0) {
    return null;
  }

  return (
    <section className="relative h-[80vh] md:h-screen w-full overflow-hidden bg-background">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <m.div
          key={page}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 30 },
            opacity: { duration: 0.2 },
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={1}
          onDragEnd={(e, { offset, velocity }) => {
            const swipe = swipePower(offset.x, velocity.x);
            if (swipe < -swipeConfidenceThreshold) {
              paginate(1);
            } else if (swipe > swipeConfidenceThreshold) {
              paginate(-1);
            }
          }}
          className="absolute inset-0 h-full w-full"
        >
          {/* Background Image with Zoom Effect */}
          <div className="relative h-full w-full overflow-hidden">
            <m.div
              initial={{ scale: 1 }}
              animate={{ scale: 1.1 }}
              transition={{ duration: 10, ease: "linear" }}
              className="relative h-full w-full"
            >
              <Image
                src={currentSlide.image}
                alt={currentSlide.title}
                fill
                loader={imageKitLoader}
                sizes="100vw"
                className="object-cover"
                priority
                fetchPriority="high"
              />
            </m.div>
            {/* Moody Vignette & Dark Overlay to replicate mockup atmosphere */}
            <div className="absolute inset-0 bg-black/45" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_15%,rgba(0,0,0,0.8)_100%)]" />
          </div>

          {/* Text Content */}
          <div className="absolute inset-0 flex items-center justify-center text-center px-6 md:px-20">
            <div className="max-w-5xl text-white pt-6 md:pt-10 mx-auto">
              <m.div
                key={`text-${page}`}
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.15 } }
                }}
              >
                <m.p
                  variants={textVariants}
                  className="text-2xl md:text-3xl font-cursive text-[#D4AF37] mb-4 md:mb-6 drop-shadow-md"
                >
                  {currentSlide.title.toLowerCase().includes("anniversary")
                    ? "✨ Celebrating 2 Years of Handcrafted Love ✨"
                    : "Handcrafted Art & Decor • Est. 2024"}
                </m.p>

                <m.h1
                  variants={textVariants}
                  className="mb-6 md:mb-8 font-serif text-5xl sm:text-6xl md:text-8xl lg:text-[6rem] font-normal leading-[1.05] tracking-tight text-white drop-shadow-2xl max-w-4xl mx-auto"
                >
                  {currentSlide.title}
                </m.h1>

                <m.p
                  variants={textVariants}
                  className="mb-6 md:mb-8 text-sm sm:text-base md:text-lg font-light leading-relaxed text-white/90 mx-auto max-w-lg md:max-w-xl tracking-wide drop-shadow-md"
                >
                  {currentSlide.subtitle}
                </m.p>

                {currentSlide.title.toLowerCase().includes("anniversary") && (
                  <m.div
                    variants={textVariants}
                    className="mb-8 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs sm:text-sm font-medium tracking-wide shadow-lg"
                  >
                    <span>🎁 Use Code: <strong className="font-mono text-[#FACC15]">ANNIV20</strong> for up to 20% OFF</span>
                  </m.div>
                )}

                <m.div
                  variants={textVariants}
                  className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
                >
                  <Button
                    asChild
                    size="lg"
                    className="w-full sm:w-auto h-12 md:h-13 rounded-none border border-white/50 bg-transparent text-white px-8 text-xs md:text-sm font-bold uppercase tracking-[0.2em] transition-all duration-300 hover:bg-white hover:text-stone-950 hover:border-white active:scale-98"
                  >
                    <Link href="/shop">
                      {currentSlide.cta || "Shop Collection"}
                    </Link>
                  </Button>
                  
                  <Button
                    asChild
                    size="lg"
                    className="w-full sm:w-auto h-12 md:h-13 rounded-none border border-white/30 bg-transparent text-white px-8 text-xs md:text-sm font-bold uppercase tracking-[0.2em] transition-all duration-300 hover:bg-[#5F6F52] hover:text-white hover:border-[#5F6F52] active:scale-98"
                  >
                    <Link href="/workshops">
                      Explore Workshops
                    </Link>
                  </Button>
                </m.div>
              </m.div>
            </div>
          </div>
        </m.div>
      </AnimatePresence>

      {/* Navigation Buttons */}
      {slides.length > 1 && (
        <>
          <div className="absolute bottom-12 right-12 z-20 hidden flex-col gap-4 md:flex">
            <div className="flex gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="h-14 w-14 rounded-full border border-white/20 bg-black/20 text-white backdrop-blur-md transition-all hover:bg-white hover:text-black hover:border-transparent hover:scale-110"
                onClick={() => paginate(-1)}
              >
                <ArrowLeft className="h-6 w-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-14 w-14 rounded-full border border-white/20 bg-black/20 text-white backdrop-blur-md transition-all hover:bg-white hover:text-black hover:border-transparent hover:scale-110"
                onClick={() => paginate(1)}
              >
                <ArrowRight className="h-6 w-6" />
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 z-10 -translate-y-1/2 md:hidden text-white/70 hover:text-white"
            onClick={() => paginate(-1)}
          >
            <ArrowLeft className="h-8 w-8" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 z-10 -translate-y-1/2 md:hidden text-white/70 hover:text-white"
            onClick={() => paginate(1)}
          >
            <ArrowRight className="h-8 w-8" />
          </Button>

          {/* Pagination Indicators */}
          <div className="absolute bottom-12 left-12 z-20 flex gap-4 md:bottom-16">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setPage([index, index > slideIndex ? 1 : -1])}
                className="group relative h-1 overflow-hidden rounded-full bg-white/30 transition-all duration-500"
                style={{ width: index === slideIndex ? "4rem" : "2rem" }}
              >
                <span className={`absolute left-0 top-0 h-full bg-white transition-all duration-500 ${index === slideIndex ? "w-full" : "w-0 group-hover:w-full"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}