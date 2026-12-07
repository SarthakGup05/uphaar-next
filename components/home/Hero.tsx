"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { m, AnimatePresence, Variants } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import imageKitLoader from "@/lib/imagekit-loader";
import { cn } from "@/lib/utils";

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
  enter: {
    opacity: 0,
  },
  center: {
    zIndex: 1,
    opacity: 1,
  },
  exit: {
    zIndex: 0,
    opacity: 0,
  },
};

const textVariants: Variants = {
  hidden: { y: 10, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Hero({ initialSlides = [] }: { initialSlides?: Slide[] }) {
  const slides = initialSlides;
  const [[page, direction], setPage] = useState([0, 0]);

  const slideIndex = slides.length > 0 ? Math.abs(page % slides.length) : 0;
  const currentSlide = slides[slideIndex];

  const paginate = (newDirection: number) => {
    setPage(([prevPage]) => [prevPage + newDirection, newDirection]);
  };

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setPage(([prevPage]) => [prevPage + 1, 1]);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  if (slides.length === 0) {
    return null;
  }

  const isCentered = currentSlide.align === "center";
  const isRight = currentSlide.align === "right";

  return (
    <section className="relative h-[82vh] min-h-[560px] md:h-[90vh] w-full overflow-hidden bg-stone-900">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <m.div
          key={page}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.4}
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
          {/* Background Image */}
          <div className="relative h-full w-full overflow-hidden">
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
            <div
              className={cn(
                "absolute inset-0",
                isCentered
                  ? "bg-black/45"
                  : isRight
                    ? "bg-gradient-to-l from-black/75 via-black/45 to-black/15"
                    : "bg-gradient-to-r from-black/75 via-black/45 to-black/15"
              )}
            />
          </div>

          {/* Text Content */}
          <div className="absolute inset-0 flex items-center">
            <div className="container mx-auto px-6 md:px-12 pt-16">
              <div
                className={cn(
                  "max-w-2xl text-white",
                  isCentered && "mx-auto text-center",
                  isRight && "ml-auto text-right"
                )}
              >
                <m.div
                  key={`text-${page}`}
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.06 } },
                  }}
                >
                  <m.p
                    variants={textVariants}
                    className="text-xs sm:text-sm font-medium text-stone-200 mb-3"
                  >
                    {currentSlide.title.toLowerCase().includes("anniversary")
                      ? "2nd anniversary collection · Code ANNIV20 for up to 20% off"
                      : "Handcrafted art & decor · Made in India"}
                  </m.p>

                  <m.h1
                    variants={textVariants}
                    className="mb-4 md:mb-6 font-serif text-4xl sm:text-5xl md:text-7xl font-normal leading-[1.06] tracking-[-0.02em] text-white"
                  >
                    {currentSlide.title}
                  </m.h1>

                  {currentSlide.subtitle && (
                    <m.p
                      variants={textVariants}
                      className={cn(
                        "mb-8 text-base md:text-lg font-normal leading-relaxed text-stone-200 max-w-xl",
                        isCentered && "mx-auto",
                        isRight && "ml-auto"
                      )}
                    >
                      {currentSlide.subtitle}
                    </m.p>
                  )}

                  <m.div
                    variants={textVariants}
                    className={cn(
                      "flex flex-col sm:flex-row items-stretch sm:items-center gap-3",
                      isCentered && "justify-center",
                      isRight && "justify-end"
                    )}
                  >
                    <Button
                      asChild
                      size="lg"
                      className="h-12 rounded-lg bg-[#FAF8F5] text-stone-900 hover:bg-white px-6 text-sm font-medium transition-colors active:scale-[0.98]"
                    >
                      <Link href="/shop">
                        {currentSlide.cta || "Shop collection"}
                      </Link>
                    </Button>

                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="h-12 rounded-lg border-white/35 bg-black/25 text-white hover:bg-white/15 hover:text-white px-6 text-sm font-medium transition-colors active:scale-[0.98]"
                    >
                      <Link href="/workshops">
                        Explore workshops
                      </Link>
                    </Button>
                  </m.div>
                </m.div>
              </div>
            </div>
          </div>
        </m.div>
      </AnimatePresence>

      {/* Navigation Controls */}
      {slides.length > 1 && (
        <>
          <div className="absolute bottom-8 right-6 md:right-12 z-20 hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous slide"
              className="h-10 w-10 rounded-lg border border-white/25 bg-black/30 text-white hover:bg-white hover:text-stone-900 transition-colors"
              onClick={() => paginate(-1)}
            >
              <ArrowLeft strokeWidth={1.5} className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next slide"
              className="h-10 w-10 rounded-lg border border-white/25 bg-black/30 text-white hover:bg-white hover:text-stone-900 transition-colors"
              onClick={() => paginate(1)}
            >
              <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile Navigation */}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 md:hidden text-white/80 hover:text-white hover:bg-black/20"
            onClick={() => paginate(-1)}
          >
            <ArrowLeft strokeWidth={1.5} className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 md:hidden text-white/80 hover:text-white hover:bg-black/20"
            onClick={() => paginate(1)}
          >
            <ArrowRight strokeWidth={1.5} className="h-5 w-5" />
          </Button>

          {/* Pagination Indicators */}
          <div className="absolute bottom-8 left-6 md:left-12 z-20 flex items-center gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => setPage([index, index > slideIndex ? 1 : -1])}
                className={cn(
                  "h-1.5 rounded-full transition-[width,background-color] duration-200",
                  index === slideIndex ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70"
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}