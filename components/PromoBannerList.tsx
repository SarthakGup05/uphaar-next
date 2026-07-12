"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PromoBanner {
    id: number;
    title: string | null;
    subtitle: string | null;
    image: string;
    link: string;
}

export function PromoBannerList() {
    const { data: banners, isLoading } = useQuery<PromoBanner[]>({
        queryKey: ["active-promo-banners"],
        queryFn: async () => {
            const res = await fetch("/api/promo-banners");
            if (!res.ok) throw new Error("Failed to fetch promo banners");
            return res.json();
        },
    });

    if (isLoading || !banners || banners.length === 0) {
        return null;
    }

    return (
        <div className="w-full relative py-6 overflow-hidden">
            <div className="container mx-auto px-4">
                <div className="space-y-6">
                    {banners.map((banner, idx) => (
                        <motion.div
                            key={banner.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: idx * 0.1 }}
                            className="relative w-full rounded-3xl overflow-hidden border border-stone-200/10 text-white shadow-[0_20px_50px_rgba(0,0,0,0.15)] group min-h-[350px] sm:min-h-[400px] md:min-h-[450px] flex flex-col justify-end items-start p-8 sm:p-12 md:p-16"
                        >
                            {/* Full Width Background Image */}
                            <div className="absolute inset-0 w-full h-full">
                                <Image
                                    src={banner.image}
                                    alt={banner.title || "Promotional Banner"}
                                    fill
                                    sizes="100vw"
                                    className="object-cover transition-transform duration-1000 group-hover:scale-102"
                                    priority
                                />
                            </div>

                            {/* Absolute Top Left Corner Badge (on the marked area) */}
                            <div className="absolute top-0 left-0 z-20 px-5 py-2 bg-[#FACC15] text-stone-950 text-[10px] sm:text-xs font-black tracking-widest uppercase rounded-br-2xl shadow-md">
                                Limited Time Celebration
                            </div>

                            {/* Middle: Optional Content overlay */}
                            {(banner.title || banner.subtitle) && (
                                <div className="relative z-10 max-w-xl lg:max-w-2xl space-y-3 pb-4">
                                    {banner.title && (
                                        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight drop-shadow-sm">
                                            {banner.title}
                                        </h2>
                                    )}
                                    {banner.subtitle && (
                                        <p className="text-stone-200 text-sm sm:text-base lg:text-lg font-light leading-relaxed max-w-lg drop-shadow-sm">
                                            {banner.subtitle}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Bottom Left: Explore Button (At Red Mark) */}
                            <div className="relative z-20">
                                <Link href={banner.link}>
                                    <Button
                                        size="lg"
                                        className="bg-white hover:bg-stone-50 text-stone-950 border border-stone-200 rounded-xl px-6 h-12 shadow-md flex items-center gap-2 font-bold cursor-pointer group/btn"
                                    >
                                        Explore Now
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                                    </Button>
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
