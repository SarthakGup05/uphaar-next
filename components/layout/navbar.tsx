"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, X, ChevronDown, Instagram, Facebook, Gift } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { CartSheet } from "@/components/Cartsheet";
import { cn } from "@/lib/utils"; // Assuming you have a standard shadcn utils file

// --- Configuration ---
const SHOP_CATEGORIES = [
  { name: "Resin Art", href: "/shop?category=resin" },
  { name: "Scented Candles", href: "/shop?category=candles" },
  { name: "Concrete Décor", href: "/shop?category=concrete" },
  { name: "Gift Hampers", href: "/shop?category=gifts" },
  { name: "Workshops", href: "/workshops" },
  { name: "Shop All", href: "/shop" },
];

const MAIN_LINKS = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { scrollY } = useScroll();

  // Handle Scroll Appearance
  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (latest > 50 && latest > previous) {
      setIsScrolled(true);
    } else if (latest < 50) {
      setIsScrolled(false);
    }
  });

  return (
    <>
      {/* Main Navbar */}
      <header
        className={cn(
          "z-40 w-full transition-all duration-500 border-b",
          isHome ? "fixed top-0 left-0 right-0" : "sticky top-0 left-0 right-0",
          isScrolled
            ? "glassmorphism py-1.5 shadow-[0_2px_20px_rgba(0,0,0,0.02)] text-stone-900 border-stone-200/20"
            : isHome
              ? "bg-transparent border-transparent py-2.5 md:py-3.5 text-white"
              : "bg-white/80 backdrop-blur-md border-stone-200/40 py-2.5 md:py-3.5 text-stone-900"
        )}
      >
        {/* Announcement Bar - Slim & Elegant (Stacked inside header to avoid overlap) */}
        <AnimatePresence>
          {!isScrolled && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={cn(
                "w-full overflow-hidden border-b transition-colors duration-500 mb-2 md:mb-3",
                isHome ? "bg-white/5 border-white/5 text-white" : "bg-stone-900 border-stone-800 text-white"
              )}
            >
              <div className="container mx-auto flex items-center justify-center h-7 md:h-8 px-4 text-center">
                <Link
                  href="/shop"
                  className="hover:opacity-90 transition-opacity flex items-center gap-1.5 md:gap-2"
                >
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[10px] md:text-[11px] font-medium tracking-[0.15em] uppercase flex items-center gap-1.5 md:gap-2"
                  >
                    <span className="text-[#FACC15]">✨</span>
                    <span>2nd Anniversary Special: Up to 20% OFF with code ANNIV20</span>
                    <span className="hidden sm:inline opacity-70">• Free Shipping over ₹1,999</span>
                    <span className="underline underline-offset-2 ml-1 text-xs">Shop Now &rarr;</span>
                  </motion.p>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="container mx-auto px-6 md:px-12 h-full">
          <div className="flex items-center justify-between">

            {/* LEFT: Mobile Menu & Desktop Nav */}
            <div className="flex-1 flex items-center justify-start">
              {/* Mobile Trigger */}
              <div className="md:hidden">
                <MobileMenu isDark={isHome && !isScrolled} />
              </div>

              {/* Desktop Navigation (Left Side) */}
              <nav className="hidden md:flex items-center gap-8">
                {MAIN_LINKS.filter(l => l.name !== 'Contact').map((link) => (
                  <NavLink key={link.name} href={link.href} isDark={isHome && !isScrolled}>{link.name}</NavLink>
                ))}

                {/* Shop Dropdown Trigger - Simple Hover */}
                <div className="group relative h-full flex items-center">
                  <Link 
                    href="/shop" 
                    className={cn(
                      "flex items-center gap-1 text-xs font-bold uppercase tracking-widest transition-colors py-2",
                      isHome && !isScrolled ? "text-white/80 hover:text-white" : "text-stone-600 hover:text-black"
                    )}
                  >
                    Shop <ChevronDown className="w-3 h-3 opacity-50" />
                  </Link>

                  {/* Dropdown Content */}
                  <div className="absolute top-full left-0 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform group-hover:translate-y-0 translate-y-1.5 z-50">
                    <div className="w-60 bg-white/95 backdrop-blur-md border border-stone-100 shadow-[0_10px_40px_rgba(0,0,0,0.08)] rounded-xl p-4 flex flex-col gap-1.5">
                      {SHOP_CATEGORIES.map((cat) => (
                        <Link
                          key={cat.name}
                          href={cat.href}
                          className="text-sm text-stone-600 hover:text-[#5F6F52] hover:pl-2.5 transition-all duration-300 block py-1.5 font-medium rounded-md hover:bg-stone-50/50"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </nav>
            </div>

            {/* CENTER: Logo */}
            <div className="flex-0 flex justify-center absolute left-1/2 transform -translate-x-1/2">
              <Link href="/" className="flex items-center gap-2 group transition-all duration-300">
                <Gift 
                  strokeWidth={1.5} 
                  className={cn(
                    "w-6 h-6 sm:w-7 sm:h-7 transition-colors duration-300",
                    isHome && !isScrolled ? "text-white group-hover:text-white/80" : "text-[#5F6F52] group-hover:text-[#3A4D39]"
                  )} 
                />
                <div className="flex flex-col leading-[1.1] items-start text-left">
                  <span className={cn(
                    "font-serif font-bold tracking-widest uppercase transition-all duration-300",
                    isScrolled ? "text-[11px] sm:text-xs" : "text-sm sm:text-base",
                    isHome && !isScrolled ? "text-white group-hover:text-white/80" : "text-stone-800 group-hover:text-[#5F6F52]"
                  )}>
                    The Uphaar
                  </span>
                  <span className={cn(
                    "font-serif font-light tracking-[0.25em] uppercase transition-all duration-300 mt-0.5",
                    isScrolled ? "text-[9px] sm:text-[10px]" : "text-[11px] sm:text-xs",
                    isHome && !isScrolled ? "text-white/75 group-hover:text-white/65" : "text-stone-500 group-hover:text-[#5F6F52]"
                  )}>
                    Box
                  </span>
                </div>
              </Link>
            </div>

            {/* RIGHT: Utilities (Search, Contact, Cart) */}
            <div className="flex-1 flex items-center justify-end gap-4 md:gap-6">

              {/* Desktop Only Extra Link */}
              <Link
                href="/contact"
                className={cn(
                  "hidden md:block text-xs font-bold uppercase tracking-widest transition-colors",
                  isHome && !isScrolled ? "text-white/80 hover:text-white" : "text-stone-600 hover:text-black"
                )}
              >
                Contact
              </Link>

              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className={cn(
                  "transition-colors",
                  isHome && !isScrolled ? "text-white hover:text-white/85" : "text-stone-800 hover:text-stone-500"
                )}
              >
                <Search strokeWidth={1.5} className="w-5 h-5" />
              </button>

              <CartSheet
                className={cn(
                  "transition-colors",
                  isHome && !isScrolled ? "text-white hover:text-white/85 hover:bg-transparent" : "text-stone-800 hover:text-stone-500 hover:bg-transparent"
                )}
              />

            </div>
          </div>
        </div>

        {/* Expandable Search Bar */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="absolute left-6 right-6 top-full z-50 overflow-hidden glassmorphism shadow-[0_10px_45px_rgba(0,0,0,0.06)] mt-2 rounded-2xl"
            >
              <div className="container mx-auto px-6 py-4 flex items-center gap-4">
                <Search className="w-5 h-5 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search for gifts, candles, art..."
                  className="w-full bg-transparent border-none text-base placeholder:text-stone-400 focus:ring-0 text-stone-900 font-sans outline-none"
                  autoFocus
                />
                <button 
                  onClick={() => setIsSearchOpen(false)}
                  className="p-1 rounded-full hover:bg-stone-100 transition-colors"
                >
                  <X className="w-5 h-5 text-stone-400 hover:text-stone-800" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

// --- Sub Components ---

function NavLink({ href, children, isDark }: { href: string; children: React.ReactNode; isDark?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "relative text-xs font-bold uppercase tracking-[0.2em] transition-colors duration-300 group py-2",
        isDark ? "text-white/85 hover:text-white" : "text-stone-600 hover:text-stone-900"
      )}
    >
      {children}
      <span
        className={cn(
          "absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1.5px] transition-all duration-300 ease-out group-hover:w-full",
          isDark ? "bg-white" : "bg-[#5F6F52]"
        )}
      />
    </Link>
  );
}

function MobileMenu({ isDark }: { isDark?: boolean }) {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <Button variant="ghost" size="icon" className="-ml-2 hover:bg-transparent">
        <Menu
          strokeWidth={1.5}
          className={cn(
            "h-6 w-6 transition-colors duration-300",
            isDark ? "text-white hover:text-white/80" : "text-stone-800 hover:text-stone-500"
          )}
        />
      </Button>
    );
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-ml-2 hover:bg-transparent">
          <Menu
            strokeWidth={1.5}
            className={cn(
              "h-6 w-6 transition-colors duration-300",
              isDark ? "text-white hover:text-white/80" : "text-stone-800 hover:text-stone-500"
            )}
          />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] border-r-stone-100 bg-white/95 backdrop-blur-sm p-0 flex flex-col">

        {/* Mobile Header */}
        <div className="p-8 pb-4 border-b border-stone-100">
          <h2 className="font-serif text-2xl text-stone-900">THE UPHAAR BOX</h2>
          <p className="text-[10px] uppercase tracking-widest text-stone-500 mt-1">Artisanal Decor</p>
        </div>

        {/* Scrollable Links Area */}
        <div className="flex-1 overflow-y-auto py-6 px-8 flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Menu</span>
            {MAIN_LINKS.map((link) => (
              <MobileLink key={link.href} href={link.href}>{link.name}</MobileLink>
            ))}
          </div>

          <div className="h-px bg-stone-100 w-full my-2" />

          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Collections</span>
            {SHOP_CATEGORIES.map((cat) => (
              <MobileLink key={cat.href} href={cat.href} isSub>{cat.name}</MobileLink>
            ))}
          </div>
        </div>

        {/* Mobile Footer */}
        <div className="p-8 border-t border-stone-100 bg-stone-50">
          <div className="flex gap-4 mb-6">
            <Instagram className="w-5 h-5 text-stone-600" />
            <Facebook className="w-5 h-5 text-stone-600" />
          </div>
          <p className="text-xs text-stone-400">© 2024 The Uphaar Box</p>
        </div>

      </SheetContent>
    </Sheet>
  );
}

function MobileLink({ href, children, isSub = false }: { href: string; children: React.ReactNode, isSub?: boolean }) {
  return (
    <SheetClose asChild>
      <Link
        href={href}
        className={cn(
          "block transition-colors hover:text-stone-900",
          isSub
            ? "text-base font-medium text-stone-600"
            : "text-xl font-serif text-stone-800"
        )}
      >
        {children}
      </Link>
    </SheetClose>
  )
}