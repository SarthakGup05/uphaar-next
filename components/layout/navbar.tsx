"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X, ChevronDown, Instagram, Facebook, Gift } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { CartSheet } from "@/components/Cartsheet";
import { cn } from "@/lib/utils";

// --- Configuration ---
const SHOP_CATEGORIES = [
  { name: "Resin Art", href: "/shop?category=resin" },
  { name: "Scented Candles", href: "/shop?category=candles" },
  { name: "Concrete Decor", href: "/shop?category=concrete%20decor" },
  { name: "Gift Hampers", href: "/shop?category=gift%20hampers" },
  { name: "DIY Kits", href: "/shop?category=diy" },
  { name: "Workshops", href: "/workshops" },
  { name: "Shop all", href: "/shop" },
];

const MAIN_LINKS = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { scrollY } = useScroll();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setIsSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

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
        {/* Announcement Bar */}
        <AnimatePresence>
          {!isScrolled && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "w-full overflow-hidden border-b transition-colors duration-200 mb-2",
                isHome ? "bg-black/25 border-white/10 text-white" : "bg-stone-900 border-stone-800 text-stone-100"
              )}
            >
              <div className="container mx-auto flex items-center justify-center h-8 px-4 text-center">
                <Link
                  href="/shop"
                  className="hover:opacity-85 transition-opacity flex items-center gap-2 text-xs font-normal"
                >
                  <span>2nd anniversary: up to 20% off with code <span className="font-mono font-medium">ANNIV20</span></span>
                  <span className="hidden sm:inline text-white/60">·</span>
                  <span className="hidden sm:inline text-white/80">Free shipping over ₹1,999</span>
                  <span className="underline underline-offset-4 ml-1 font-medium">Shop now</span>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="container mx-auto px-6 md:px-12 h-full">
          <div className="flex items-center justify-between h-12">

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

                {/* Shop Dropdown Trigger */}
                <div className="group relative h-full flex items-center">
                  <Link 
                    href="/shop" 
                    className={cn(
                      "flex items-center gap-1 text-sm font-medium transition-colors py-2",
                      isHome && !isScrolled ? "text-white/90 hover:text-white" : "text-stone-700 hover:text-stone-900"
                    )}
                  >
                    Shop <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                  </Link>

                  {/* Dropdown Content */}
                  <div className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-[opacity,transform] duration-200 transform group-hover:translate-y-0 translate-y-1 z-50">
                    <div className="w-56 bg-white border border-stone-200/80 shadow-[0_8px_24px_rgba(0,0,0,0.06)] rounded-xl p-2 flex flex-col gap-0.5">
                      {SHOP_CATEGORIES.map((cat) => (
                        <Link
                          key={cat.name}
                          href={cat.href}
                          className="text-sm text-stone-700 hover:text-stone-900 hover:bg-stone-100/80 transition-colors block px-3 py-2 font-medium rounded-lg"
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
              <Link href="/" className="flex items-center gap-2.5 group transition-opacity duration-200 hover:opacity-85">
                <Gift 
                  strokeWidth={1.5} 
                  className={cn(
                    "w-5 h-5 sm:w-6 sm:h-6 transition-colors duration-200",
                    isHome && !isScrolled ? "text-white" : "text-[#5F6F52]"
                  )} 
                />
                <span className={cn(
                  "font-serif font-medium tracking-tight transition-colors duration-200 text-lg sm:text-xl whitespace-nowrap",
                  isHome && !isScrolled ? "text-white" : "text-stone-900"
                )}>
                  The Uphaar Box
                </span>
              </Link>
            </div>

            {/* RIGHT: Utilities (Search, Contact, Cart) */}
            <div className="flex-1 flex items-center justify-end gap-4 md:gap-6">

              {/* Desktop Only Extra Link */}
              <Link
                href="/contact"
                className={cn(
                  "hidden md:block text-sm font-medium transition-colors",
                  isHome && !isScrolled ? "text-white/90 hover:text-white" : "text-stone-700 hover:text-stone-900"
                )}
              >
                Contact
              </Link>

              <button
                type="button"
                aria-label="Search products"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className={cn(
                  "p-1.5 rounded-lg transition-colors",
                  isHome && !isScrolled ? "text-white hover:bg-white/10" : "text-stone-800 hover:bg-stone-100"
                )}
              >
                <Search strokeWidth={1.5} className="w-[18px] h-[18px]" />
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
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-4 right-4 md:left-12 md:right-12 top-full z-50 overflow-hidden bg-white border border-stone-200/80 shadow-[0_8px_24px_rgba(0,0,0,0.08)] mt-2 rounded-xl"
            >
              <form onSubmit={handleSearchSubmit} className="container mx-auto px-4 py-3 flex items-center gap-3">
                <Search strokeWidth={1.5} className="w-[18px] h-[18px] text-stone-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products"
                  className="w-full bg-transparent border-none text-sm placeholder:text-stone-400 focus:ring-0 text-stone-900 font-sans outline-none"
                  autoFocus
                />
                <Button type="submit" size="sm" variant="secondary" className="h-8 rounded-lg text-xs px-3 bg-stone-900 text-white hover:bg-stone-800">
                  Search
                </Button>
                <button 
                  type="button"
                  aria-label="Close search"
                  onClick={() => setIsSearchOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-stone-100 transition-colors"
                >
                  <X strokeWidth={1.5} className="w-[18px] h-[18px] text-stone-500" />
                </button>
              </form>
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
        "relative text-sm font-medium transition-colors duration-200 group py-2",
        isDark ? "text-white/90 hover:text-white" : "text-stone-700 hover:text-stone-900"
      )}
    >
      {children}
      <span
        className={cn(
          "absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1.5px] transition-[width] duration-200 ease-out group-hover:w-full",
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
        <div className="p-6 pb-4 border-b border-stone-200/80">
          <h2 className="font-serif text-xl font-medium text-stone-900">The Uphaar Box</h2>
          <p className="text-xs text-stone-500 mt-1">Handcrafted art and gifts</p>
        </div>

        {/* Scrollable Links Area */}
        <div className="flex-1 overflow-y-auto py-6 px-6 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-stone-400 mb-1">Menu</span>
            {MAIN_LINKS.map((link) => (
              <MobileLink key={link.href} href={link.href}>{link.name}</MobileLink>
            ))}
          </div>

          <div className="h-px bg-stone-200/80 w-full" />

          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-stone-400 mb-1">Collections</span>
            {SHOP_CATEGORIES.map((cat) => (
              <MobileLink key={cat.href} href={cat.href} isSub>{cat.name}</MobileLink>
            ))}
          </div>
        </div>

        {/* Mobile Footer */}
        <div className="p-6 border-t border-stone-200/80 bg-stone-50">
          <div className="flex gap-4 mb-4">
            <Instagram strokeWidth={1.5} className="w-5 h-5 text-stone-600" />
            <Facebook strokeWidth={1.5} className="w-5 h-5 text-stone-600" />
          </div>
          <p className="text-xs text-stone-500">© {new Date().getFullYear()} The Uphaar Box</p>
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