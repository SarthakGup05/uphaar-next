"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Check, Star, StarHalf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/store/cart-store";
import { useActiveCoupons, getBestCouponForProduct } from "@/lib/hooks/use-coupons";
import imageKitLoader from "@/lib/imagekit-loader";

interface ProductProps {
  title: string;
  category: string;
  price: number;
  image: string;
  slug: string;
  id: number;
  rating?: number;
}

const StarRating = ({ rating = 4.2 }: { rating?: number }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  return (
    <div className="flex items-center gap-0.5 tabular-nums">
      {[...Array(5)].map((_, i) => {
        if (i < fullStars) {
          return <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />;
        }
        if (i === fullStars && hasHalfStar) {
          return <StarHalf key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />;
        }
        return <Star key={i} className="w-3.5 h-3.5 text-stone-200 fill-stone-100" />;
      })}
      <span className="text-xs text-stone-500 ml-1">({rating.toFixed(1)})</span>
    </div>
  );
};

export default function ProductCard({
  title,
  category,
  price,
  image,
  slug,
  id,
  rating = 4.2,
}: ProductProps) {
  const addItem = useCartStore((state) => state.addItem);
  const { data: coupons } = useActiveCoupons();
  const [added, setAdded] = useState(false);

  const { bestCoupon, savings } = getBestCouponForProduct(coupons, price, id);
  const finalPrice = price - savings;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addItem({
      id: slug,
      title,
      price: finalPrice,
      image,
      quantity: 1,
      slug,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Link href={`/shop/${slug}`} className="group block h-full w-full">
      <div className="relative flex flex-col h-full bg-white rounded-xl overflow-hidden border border-stone-200/80 transition-[border-color,box-shadow] duration-200 hover:border-stone-300 hover:shadow-[0_4px_16px_rgba(0,0,0,0.05)]">
        {/* Image Container */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
          <Image
            src={image}
            alt={title}
            fill
            loader={imageKitLoader}
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            priority={false}
          />

          {/* Discount Badge */}
          {bestCoupon && (
            <div className="absolute top-3 left-3 z-10">
              <span className="bg-[#7A2336] text-white text-xs font-medium px-2.5 py-1 rounded-md tabular-nums">
                {bestCoupon.discountType === "PERCENTAGE"
                  ? `-${bestCoupon.discountValue}%`
                  : `Save ₹${bestCoupon.discountValue}`}
              </span>
            </div>
          )}

          {/* Quick Add (Desktop Hover) */}
          <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-[transform,opacity] duration-200 ease-out z-20 hidden md:block">
            <Button
              type="button"
              onClick={handleQuickAdd}
              className="w-full bg-white/95 text-stone-900 hover:bg-[#5F6F52] hover:text-white border border-stone-200/80 font-medium h-10 rounded-lg text-xs transition-colors active:scale-[0.98]"
            >
              {added ? (
                <>
                  <Check strokeWidth={1.5} className="mr-1.5 h-4 w-4" /> Added to cart
                </>
              ) : (
                <>
                  <Plus strokeWidth={1.5} className="mr-1.5 h-4 w-4" /> Add to cart
                </>
              )}
            </Button>
          </div>

          {/* Mobile Quick Add */}
          <button
            type="button"
            aria-label={`Add ${title} to cart`}
            onClick={handleQuickAdd}
            className="md:hidden absolute bottom-2.5 right-2.5 h-9 w-9 bg-white/95 text-stone-900 rounded-lg border border-stone-200/80 shadow-xs flex items-center justify-center active:scale-[0.96] transition-transform z-20"
          >
            {added ? (
              <Check strokeWidth={1.5} className="h-4 w-4 text-[#5F6F52]" />
            ) : (
              <Plus strokeWidth={1.5} className="h-4 w-4 text-stone-800" />
            )}
          </button>
        </div>

        {/* Text Content */}
        <div className="p-4 flex flex-col gap-2 flex-grow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-stone-500 truncate">{category}</span>
            <StarRating rating={rating} />
          </div>

          <h3 className="font-serif text-lg font-medium leading-snug text-stone-900 group-hover:text-[#5F6F52] transition-colors line-clamp-2">
            {title}
          </h3>

          <div className="mt-auto pt-1 flex items-baseline gap-2 tabular-nums">
            {savings > 0 ? (
              <>
                <span className="text-base font-semibold text-[#5F6F52]">
                  ₹{finalPrice.toLocaleString()}
                </span>
                <span className="text-xs text-stone-400 line-through">
                  ₹{price.toLocaleString()}
                </span>
              </>
            ) : (
              <span className="text-base font-semibold text-stone-900">
                ₹{price.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}