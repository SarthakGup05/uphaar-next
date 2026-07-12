"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Minus,
  Plus,
  ShoppingBag,
  Star,
  StarHalf,
  Share2,
  ArrowLeft,
  ShieldCheck,
  Truck,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Copy,
  Check,
  Tag,
  ThumbsUp,
  MapPin,
  Gift,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useCartStore } from "@/lib/store/cart-store";
import { useActiveCoupons } from "@/lib/hooks/use-coupons";
import { cn } from "@/lib/utils";
import imageKitLoader from "@/lib/imagekit-loader";
import { toast } from "sonner";
import api from "@/lib/axios";

// --- Types ---
interface Product {
  id: number;
  title: string;
  slug: string;
  category: string;
  price: number;
  description: string;
  images: string[];
  rating: number;
  reviews: number;
  stock: number;
  fragrances?: string[];
}

interface ProductDetailsProps {
  product: Product;
}

// --- Helper: Confetti Animation ---
const triggerConfetti = () => {
  const end = Date.now() + 1000;
  const colors = ["#a786df", "#fd86a9", "#fdb68c", "#ebf875"];

  (function frame() {
    confetti({
      particleCount: 2,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors,
    });
    confetti({
      particleCount: 2,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
};

export default function ProductDetails({ product }: ProductDetailsProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const [selectedFragrance, setSelectedFragrance] = useState<string | null>(
    product.category === "Candles" &&
      product.fragrances &&
      product.fragrances.length > 0
      ? product.fragrances[0]
      : null,
  );

  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);
  const [isCouponDialogOpen, setIsCouponDialogOpen] = useState(false);
  const {
    items,
    addItem,
    updateQuantity,
    removeItem,
    coupon: cartCoupon,
    applyCoupon,
    removeCoupon,
    subtotal,
  } = useCartStore();
  const { data: coupons } = useActiveCoupons();

  // Related Products ("Things You Might Like") state & fetch
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(true);

  useEffect(() => {
    const fetchRelated = async () => {
      try {
        setLoadingRelated(true);
        const response = await fetch(
          `/api/products?category=${encodeURIComponent(product.category)}`,
        );
        if (response.ok) {
          const data = await response.json();
          // Filter out current product, parse decimal prices, inject reviews/ratings, and slice to 4
          const transformed = data
            .filter((p: any) => p.id !== product.id)
            .map((item: any) => ({
              ...item,
              price: Number(item.price),
              images: [item.image, ...(item.images || [])].filter(Boolean),
              rating: 4.5 + Math.random() * 0.5,
              reviews: Math.floor(Math.random() * 24) + 6,
            }))
            .slice(0, 4);
          setRelatedProducts(transformed);
        }
      } catch (error) {
        console.error("Error fetching related products:", error);
      } finally {
        setLoadingRelated(false);
      }
    };

    if (product.category) {
      fetchRelated();
    }
  }, [product.category, product.id]);

  // Reviews state
  const [reviewsData, setReviewsData] = useState<{
    reviews: any[];
    totalReviews: number;
    averageRating: number;
    counts: Record<number, number>;
    percentages: Record<number, number>;
    tags: Array<{ name: string; count: number }>;
  }>({
    reviews: [],
    totalReviews: 0,
    averageRating: 4.8,
    counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    percentages: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    tags: [],
  });
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);

  // Review Form state
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [formRating, setFormRating] = useState(5);
  const [formHoverRating, setFormHoverRating] = useState<number | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formComment, setFormComment] = useState("");
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Reward state
  const [rewardedCoupon, setRewardedCoupon] = useState<{
    code: string;
    value: number;
    isVerified: boolean;
  } | null>(null);
  const [isRewardOpen, setIsRewardOpen] = useState(false);

  // Local Helpful Vote Tracker
  const [votedHelpful, setVotedHelpful] = useState<Record<number, boolean>>({});

  const fetchReviews = async () => {
    try {
      setLoadingReviews(true);
      const response = await fetch(`/api/products/${product.id}/reviews`);
      if (response.ok) {
        const data = await response.json();
        setReviewsData(data);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [product.id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formComment.trim() || !formName.trim() || !formEmail.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const response = await fetch(`/api/products/${product.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: formRating,
          title: formTitle,
          comment: formComment,
          customerName: formName,
          customerEmail: formEmail,
          customerPhone: formPhone,
          location: formLocation,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success("Review submitted successfully!");
        
        setFormRating(5);
        setFormTitle("");
        setFormComment("");
        setFormName("");
        setFormEmail("");
        setFormPhone("");
        setFormLocation("");
        setIsWriteReviewOpen(false);

        if (data.rewardedCoupon) {
          setRewardedCoupon(data.rewardedCoupon);
          setIsRewardOpen(true);
        }

        fetchReviews();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || "Failed to submit review.");
      }
    } catch (error) {
      console.error("Submit review error:", error);
      toast.error("An error occurred while submitting your review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleHelpfulUpvote = async (reviewId: number) => {
    if (votedHelpful[reviewId]) {
      toast.info("You've already upvoted this review.");
      return;
    }

    try {
      const response = await fetch(`/api/products/${product.id}/reviews`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId }),
      });

      if (response.ok) {
        setReviewsData((prev) => ({
          ...prev,
          reviews: prev.reviews.map((r) =>
            r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
          ),
        }));
        setVotedHelpful((prev) => ({ ...prev, [reviewId]: true }));
        toast.success("Thank you for your feedback!");
      }
    } catch (error) {
      console.error("Upvote review error:", error);
    }
  };

  const filteredReviews = useMemo(() => {
    if (!selectedTagFilter) return reviewsData.reviews;
    
    // Check if filtering by star rating (number string)
    const starRating = parseInt(selectedTagFilter);
    if (!isNaN(starRating) && starRating >= 1 && starRating <= 5) {
      return reviewsData.reviews.filter((r) => r.rating === starRating);
    }
    
    const filterLower = selectedTagFilter.toLowerCase();
    
    let keywords: string[] = [];
    if (filterLower.includes("quality")) keywords = ["quality", "finish", "premium", "detail"];
    else if (filterLower.includes("divine") || filterLower.includes("smell")) keywords = ["fragrance", "smell", "scent", "aroma"];
    else if (filterLower.includes("package") || filterLower.includes("packaging")) keywords = ["package", "packaging", "box", "wrap"];
    else if (filterLower.includes("gift") || filterLower.includes("gifting")) keywords = ["gift", "gifting", "present", "hamper"];
    else keywords = [filterLower];

    return reviewsData.reviews.filter((r) => {
      const commentLower = r.comment.toLowerCase();
      const titleLower = (r.title || "").toLowerCase();
      return keywords.some((kw) => commentLower.includes(kw) || titleLower.includes(kw));
    });
  }, [selectedTagFilter, reviewsData.reviews]);

  // Cart Logic
  const cartItemId =
    product.id.toString() + (selectedFragrance ? `-${selectedFragrance}` : "");
  const cartItem = items.find((item) => item.id === cartItemId);
  const cartQty = cartItem ? cartItem.quantity : 0;

  const applicableCoupons = useMemo(() => {
    return (
      coupons?.filter(
        (c) => c.productIds.length === 0 || c.productIds.includes(product.id),
      ) || []
    );
  }, [coupons, product.id]);

  // Check if the currently applied cart coupon is one of the applicable coupons for this product
  const activeProductCoupon = useMemo(() => {
    if (!cartCoupon) return null;
    return applicableCoupons.find((c) => c.code === cartCoupon.code);
  }, [cartCoupon, applicableCoupons]);

  const appliedDiscount = useMemo(() => {
    if (!activeProductCoupon) return null;
    return {
      code: activeProductCoupon.code,
      value: parseFloat(activeProductCoupon.discountValue),
      type: activeProductCoupon.discountType as "PERCENTAGE" | "FIXED",
    };
  }, [activeProductCoupon]);

  // Calculate Final Price
  const finalPrice = appliedDiscount
    ? appliedDiscount.type === "PERCENTAGE"
      ? product.price - (product.price * appliedDiscount.value) / 100
      : Math.max(0, product.price - appliedDiscount.value)
    : product.price;

  // --- Handlers ---

  const handleApplyLocal = async (
    code: string,
    value: number,
    type: "PERCENTAGE" | "FIXED",
  ) => {
    if (cartCoupon && cartCoupon.code === code) {
      removeCoupon();
      toast.success("Coupon removed");
      return;
    }

    if (cartCoupon) {
      setIsCouponDialogOpen(true);
      return;
    }

    // Validate minimum order value on the client side
    const couponInfo = applicableCoupons.find((c) => c.code === code);
    if (couponInfo) {
      const minOrder = parseFloat(couponInfo.minOrderValue || "0");
      if (minOrder > product.price) {
        toast.error(`Minimum order of ₹${minOrder} required for this coupon`);
        return;
      }
    }

    // Calculate discount amount for this product
    let discountAmount = 0;
    if (type === "PERCENTAGE") {
      discountAmount = (product.price * value) / 100;
    } else {
      discountAmount = Math.min(value, product.price);
    }

    // Apply coupon globally to the cart store
    applyCoupon({
      code: code,
      discountAmount: discountAmount,
      discountType: type,
    });

    toast.success(`Coupon ${code} applied successfully!`);
    triggerConfetti();
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCoupon(code);
    toast.success("Coupon code copied!");
    triggerConfetti();
    setTimeout(() => setCopiedCoupon(null), 2000);
  };

  const handleBuyNowWhatsApp = () => {
    const phoneNumber = "917000769656";
    let message = `Hello! I would like to buy directly from the product page:\n\n`;
    const itemTitle =
      product.title + (selectedFragrance ? ` (${selectedFragrance})` : "");
    const qty = cartQty > 0 ? cartQty : 1;

    message += `▪️ ${qty}x ${itemTitle} - ₹${(product.price * qty).toLocaleString()}\n`;

    if (appliedDiscount) {
      const discountAmount =
        appliedDiscount.type === "PERCENTAGE"
          ? (product.price * qty * appliedDiscount.value) / 100
          : appliedDiscount.value;
      message += `\nDiscount Applied (${appliedDiscount.code}): -₹${discountAmount.toLocaleString()}`;
    }

    const directShipping =
      finalPrice * qty > 0 && finalPrice * qty < 1999 ? 71 : 0;
    message += `\nShipping: ${directShipping === 0 ? "Free" : `₹${directShipping}`}`;

    const directTotal = finalPrice * qty + directShipping;
    message += `\n\n*Total Estimate: ₹${directTotal.toLocaleString()}*`;
    message += `\n\nPlease confirm availability and shipping details.`;

    window.open(
      `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
    );
  };

  const handleAdd = () => {
    addItem({
      id: cartItemId,
      title:
        product.title + (selectedFragrance ? ` (${selectedFragrance})` : ""),
      price: product.price,
      image: product.images[0],
      quantity: 1,
      slug: product.slug,
    });
    toast.success("Added to cart");
  };

  const handleIncrement = () => {
    if (cartQty >= product.stock) {
      toast.error("Max stock reached");
      return;
    }
    updateQuantity(cartItemId, 1);
  };

  const handleDecrement = () => {
    if (cartQty === 1) {
      removeItem(cartItemId);
    } else {
      updateQuantity(cartItemId, -1);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          text: `Check out this ${product.title} on The Uphaar Box!`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard");
      }
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  // Helper to render stars
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    return (
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, i) => {
          if (i < fullStars) {
            return (
              <Star key={i} className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" />
            );
          }
          if (i === fullStars && hasHalfStar) {
            return (
              <StarHalf
                key={i}
                className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]"
              />
            );
          }
          return (
            <Star key={i} className="w-4 h-4 text-stone-200 fill-stone-100" />
          );
        })}
      </div>
    );
  };

  const savings = product.price - finalPrice;
  const savingsPercent =
    product.price > 0 ? Math.round((savings / product.price) * 100) : 0;

  return (
    <div className="min-h-screen bg-stone-50/30 text-stone-950 pb-24 md:pb-20">
      {/* Breadcrumb Header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center text-sm text-stone-500 overflow-hidden">
          <Link
            href="/shop"
            className="hover:text-stone-900 transition-colors flex items-center gap-1 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back</span>
          </Link>
          <span className="mx-2 text-stone-300">/</span>
          <span className="text-stone-900 font-medium truncate">
            {product.title}
          </span>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr] gap-8 xl:gap-16">
          {/* LEFT COLUMN - GALLERY */}
          <div className="space-y-4">
            <div className="relative aspect-square w-full ml-auto mr-auto max-w-xl overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-sm group">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeImage}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative w-full h-full cursor-zoom-in"
                  onClick={() => setIsLightboxOpen(true)}
                >
                  <Image
                    src={product.images[activeImage]}
                    alt={product.title}
                    fill
                    loader={imageKitLoader}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-center"
                    priority
                  />
                  {/* Hover hint */}
                  <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="bg-white/90 backdrop-blur text-stone-900 rounded-full p-3 shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform">
                      <ZoomIn className="h-6 w-6" />
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Overlay Tags */}
              <div className="absolute left-0 top-0 p-4 flex flex-col gap-2 pointer-events-none">
                <Badge className="bg-stone-900 text-white hover:bg-stone-800 shadow-md">
                  {product.category}
                </Badge>
                {product.stock < 5 && product.stock > 0 && (
                  <Badge
                    variant="destructive"
                    className="animate-pulse shadow-md"
                  >
                    Only {product.stock} left
                  </Badge>
                )}
              </div>
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide max-w-xl mx-auto">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={cn(
                      "relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                      activeImage === idx
                        ? "border-stone-900 opacity-100"
                        : "border-transparent opacity-60 hover:opacity-100",
                    )}
                  >
                    <Image
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      loader={imageKitLoader}
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Signals (Desktop) */}
            <div className="hidden md:grid grid-cols-3 gap-4 mt-8">
              <div className="flex flex-col items-center text-center gap-2 p-4 rounded-xl bg-white border border-stone-100 shadow-sm hover:shadow transition-shadow duration-300">
                <div className="h-10 w-10 rounded-full bg-[#5F6F52]/10 flex items-center justify-center text-[#5F6F52]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-stone-700">
                  100% Authentic
                </span>
              </div>
              <div className="flex flex-col items-center text-center gap-2 p-4 rounded-xl bg-white border border-stone-100 shadow-sm hover:shadow transition-shadow duration-300">
                <div className="h-10 w-10 rounded-full bg-[#A98467]/10 flex items-center justify-center text-[#A98467]">
                  <RotateCcw className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-stone-700">
                  Easy Returns
                </span>
              </div>
              <div className="flex flex-col items-center text-center gap-2 p-4 rounded-xl bg-white border border-stone-100 shadow-sm hover:shadow transition-shadow duration-300">
                <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-600">
                  <Truck className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-stone-700">
                  Shipping ₹71
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - DETAILS */}
          <div className="space-y-6">
            {/* Title Header */}
            <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#A98467] block">
                    Handcrafted Collection
                  </span>
                  <h1 className="text-3xl md:text-4xl font-bold font-serif text-stone-900 leading-tight tracking-wide">
                    {product.title}
                  </h1>

                  <div className="flex items-center gap-2.5 pb-1">
                    {renderStars(reviewsData.averageRating)}
                    <span className="text-xs text-stone-400 font-medium">
                      ({reviewsData.averageRating.toFixed(1)} / 5.0 from {reviewsData.totalReviews} reviews)
                    </span>
                  </div>

                  <p className="text-sm text-stone-500 font-medium pt-0.5">
                    1 Unit
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Share product"
                    className="h-10 w-10 text-stone-400 hover:text-stone-900 hover:bg-stone-50 rounded-full"
                    onClick={handleShare}
                  >
                    <Share2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Fragrance Variant Selector */}
              {product.category === "Candles" &&
                product.fragrances &&
                product.fragrances.length > 0 && (
                  <div className="space-y-3 pb-2">
                    <span className="text-xs text-stone-500 uppercase tracking-wider font-semibold block">
                      Select Fragrance
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {product.fragrances.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setSelectedFragrance(f)}
                          className={cn(
                            "text-xs px-4 py-2.5 rounded-xl font-medium transition-all border",
                            selectedFragrance === f
                              ? "bg-stone-900 border-stone-900 text-white shadow-sm"
                              : "bg-white border-stone-200 text-stone-700 hover:border-stone-400 hover:bg-stone-50",
                          )}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-3">
                      <AnimatePresence mode="popLayout">
                        {appliedDiscount ? (
                          <motion.div
                            key="discounted"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="flex items-center gap-3"
                          >
                            <span className="text-3xl font-bold text-stone-950 block">
                              ₹{finalPrice.toLocaleString()}
                            </span>
                            <span className="relative text-base text-stone-400 px-1 font-medium block">
                              ₹{product.price.toLocaleString()}
                              <motion.span
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{
                                  duration: 0.35,
                                  ease: "easeInOut",
                                }}
                                className="absolute left-0 top-[50%] h-[1.5px] bg-stone-400/80"
                              />
                            </span>
                            <Badge className="bg-[#5F6F52]/10 hover:bg-[#5F6F52]/20 text-[#5F6F52] text-xs font-semibold px-2 py-0.5 border border-[#5F6F52]/20 shadow-none shrink-0">
                              Save {savingsPercent}%
                            </Badge>
                          </motion.div>
                        ) : (
                          <motion.span
                            key="regular"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-3xl font-bold text-stone-900 block"
                          >
                            ₹{product.price.toLocaleString()}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                    <span className="text-xs text-stone-500 block">
                      (Incl. of all taxes)
                    </span>
                    {appliedDiscount && (
                      <motion.span
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="text-[10px] text-stone-400 italic block mt-1"
                      >
                        *Price may vary if delivery charges apply
                      </motion.span>
                    )}
                  </div>

                  {/* Add Button / Counter */}
                  <div className="w-36">
                    {cartQty === 0 ? (
                      <Button
                        size="lg"
                        onClick={handleAdd}
                        disabled={product.stock === 0}
                        className="w-full bg-white hover:bg-[#5F6F52]/5 text-[#5F6F52] border border-[#5F6F52]/30 font-bold rounded-xl shadow-sm transition-all active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="h-4 w-4" />
                        {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                      </Button>
                    ) : (
                      <div className="flex items-center justify-between h-11 w-full rounded-xl bg-[#5F6F52] text-white font-bold px-2.5 shadow-sm">
                        <button
                          onClick={handleDecrement}
                          aria-label="Decrease quantity"
                          className="p-1.5 hover:bg-[#4d5b43] rounded-lg transition-colors"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span>{cartQty}</span>
                        <button
                          onClick={handleIncrement}
                          aria-label="Increase quantity"
                          className="p-1.5 hover:bg-[#4d5b43] rounded-lg transition-colors"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Buy Now Button */}
                <Button
                  size="lg"
                  onClick={handleBuyNowWhatsApp}
                  disabled={product.stock === 0}
                  className="w-full bg-[#5F6F52] hover:bg-[#4d5b43] text-white font-bold h-12 rounded-xl shadow-md transition-all active:scale-[0.98] uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  Buy Now
                </Button>
              </div>
            </div>

            {/* Offers / Coupons */}
            {applicableCoupons.length > 0 && (
              <div className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm space-y-3">
                <h3 className="font-bold text-stone-900 flex items-center gap-2 text-sm uppercase tracking-wide">
                  <Badge className="h-5 w-5 p-0 flex items-center justify-center rounded-full bg-[#A98467] text-white">
                    %
                  </Badge>
                  Offers for you
                </h3>
                <div className="space-y-3">
                  {applicableCoupons.map((coupon) => (
                    <div
                      key={coupon.id}
                      className={cn(
                        "flex gap-3 items-center justify-between p-3 rounded-xl transition-all duration-300 border",
                        appliedDiscount?.code === coupon.code
                          ? "border-blue-300/80 bg-gradient-to-br from-blue-50/60 to-white/90 backdrop-blur-md shadow-sm"
                          : "border-dashed border-stone-200 bg-stone-50/50 group hover:border-[#5F6F52]/30 hover:bg-[#5F6F52]/5",
                      )}
                    >
                      <div className="flex gap-3 items-start">
                        <div
                          className={cn(
                            "h-8 w-8 shrink-0 flex items-center justify-center rounded-full border shadow-sm text-xs transition-colors duration-300 relative overflow-hidden",
                            appliedDiscount?.code === coupon.code
                              ? "bg-gradient-to-br from-blue-100/90 to-white/80 border-blue-200 text-blue-900 shadow-[inset_0_1px_2px_rgba(30,58,138,0.06)]"
                              : "bg-white border-stone-100 text-[#A98467]",
                          )}
                        >
                          <AnimatePresence mode="wait" initial={false}>
                            {appliedDiscount?.code === coupon.code ? (
                              <motion.div
                                key="applied"
                                initial={{
                                  opacity: 0,
                                  scale: 0.5,
                                  rotate: -45,
                                }}
                                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
                                transition={{ duration: 0.2 }}
                                className="flex items-center justify-center"
                              >
                                <Check className="h-4 w-4 stroke-[3]" />
                              </motion.div>
                            ) : (
                              <motion.div
                                key="unapplied"
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.5 }}
                                transition={{ duration: 0.2 }}
                                className="flex items-center justify-center"
                              >
                                <Star className="h-4 w-4 fill-current" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <div>
                          <p
                            className={cn(
                              "text-sm font-semibold transition-colors duration-300",
                              appliedDiscount?.code === coupon.code
                                ? "text-blue-950"
                                : "text-stone-900",
                            )}
                          >
                            Code:{" "}
                            <span className="font-mono">{coupon.code}</span>
                          </p>
                          <p className="text-xs text-stone-500 mt-0.5">
                            Get{" "}
                            <span
                              className={cn(
                                "font-bold transition-colors duration-300",
                                appliedDiscount?.code === coupon.code
                                  ? "text-blue-750"
                                  : "text-[#5F6F52]",
                              )}
                            >
                              {coupon.discountType === "PERCENTAGE"
                                ? `${coupon.discountValue}% OFF`
                                : `₹${coupon.discountValue} OFF`}
                            </span>{" "}
                            on orders above ₹{coupon.minOrderValue || 0}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            handleApplyLocal(
                              coupon.code,
                              parseFloat(coupon.discountValue),
                              coupon.discountType,
                            )
                          }
                          className={cn(
                            "text-xs font-semibold px-3 py-1.5 rounded-lg transition-all border",
                            appliedDiscount?.code === coupon.code
                              ? "bg-blue-950 text-white border-blue-950 hover:bg-blue-900"
                              : "bg-white text-stone-900 border-stone-200 hover:border-stone-900",
                          )}
                        >
                          {appliedDiscount?.code === coupon.code
                            ? "Remove"
                            : "Apply"}
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleCopyCoupon(coupon.code)}
                          aria-label="Copy coupon code"
                          className="h-8 w-8 flex items-center justify-center bg-white border border-stone-200 rounded-lg text-stone-500 hover:text-[#5F6F52] hover:border-[#5F6F52]/40 transition-colors"
                          title="Copy Code"
                        >
                          {copiedCoupon === coupon.code ? (
                            <Check className="h-4 w-4 text-[#5F6F52]" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </motion.button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Product Info Section */}
            <div className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm space-y-4">
              <h3 className="font-bold text-stone-900 text-sm uppercase tracking-wide">
                Product Details
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-100/50">
                  <span className="text-xs text-stone-500 uppercase tracking-wider font-semibold">
                    Category
                  </span>
                  <p className="text-sm font-semibold text-stone-900 mt-1">
                    {product.category}
                  </p>
                </div>
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-100/50">
                  <span className="text-xs text-stone-500 uppercase tracking-wider font-semibold">
                    Material
                  </span>
                  <p className="text-sm font-semibold text-stone-900 mt-1">
                    Premium Quality
                  </p>
                </div>
              </div>

              <div className="text-sm leading-relaxed text-stone-600 space-y-2 pt-1">
                <p>{product.description}</p>
              </div>

              <Accordion
                type="single"
                collapsible
                className="w-full border-t border-stone-100"
              >
                <AccordionItem
                  value="craft"
                  className="border-b border-stone-100"
                >
                  <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3 text-stone-900 font-serif">
                    Artisanal Craftsmanship
                  </AccordionTrigger>
                  <AccordionContent className="text-stone-600 text-sm leading-relaxed pb-3 space-y-2">
                    <p>
                      Every item from The Uphaar Box is individually handcrafted
                      by skilled artisans. Our concrete pieces are cured for
                      several days and finished with protective sealants, while
                      our soy candles are hand-poured in micro-batches using
                      premium clean-burning oils.
                    </p>
                    <p className="text-[11px] text-[#A98467] italic font-medium">
                      Note: Minor variations in texture, bubbles, and shading
                      are hallmarks of unique, handmade objects.
                    </p>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem
                  value="care"
                  className="border-b border-stone-100"
                >
                  <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3 text-stone-900 font-serif">
                    Care Instructions
                  </AccordionTrigger>
                  <AccordionContent className="text-stone-600 text-sm leading-relaxed pb-3">
                    <ul className="space-y-1.5 list-disc list-inside">
                      <li>
                        <span className="font-semibold text-stone-850">
                          Soy Candles:
                        </span>{" "}
                        Trim wick to 1/4&quot; before lighting. Burn for a
                        minimum of 2 hours initially to avoid tunneling.
                      </li>
                      <li>
                        <span className="font-semibold text-stone-850">
                          Concrete & Resin:
                        </span>{" "}
                        Clean with a soft, slightly damp lint-free cloth. Do not
                        soak in water or expose to direct heat.
                      </li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="shipping" className="border-b-0">
                  <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3 text-stone-900 font-serif">
                    Shipping & Returns Policy
                  </AccordionTrigger>
                  <AccordionContent className="text-stone-600 text-sm leading-relaxed pb-2">
                    We offer safe, eco-friendly transit packaging. Flat-rate
                    shipping of ₹71 applies across all pin codes. Returns or
                    replacements are accepted within 7 days of delivery for
                    damaged or defective items.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="container mx-auto px-4 py-12 border-t border-stone-200/40 relative z-10 mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2.2fr] gap-10 xl:gap-16 items-start">
          
          {/* Left Column: Rating Breakdown Dashboard */}
          <div className="space-y-6 lg:sticky lg:top-24">
            <div className="space-y-1.5 text-center lg:text-left">
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#A98467] block">Customer Feedback</span>
              <h2 className="text-2xl font-serif font-bold text-stone-900 leading-tight">Reviews & Ratings</h2>
            </div>

            {/* Glassmorphic Summary Card */}
            <div className="bg-white/60 backdrop-blur-md border border-white/70 border-stone-200/30 rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.015)] relative overflow-hidden space-y-6">
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20 pointer-events-none" />
              
              <div className="flex items-center gap-5 justify-center lg:justify-start">
                <div className="text-center bg-stone-900/5 border border-stone-950/5 rounded-2xl p-4 shrink-0">
                  <span className="block text-4xl font-serif font-bold text-stone-905">{reviewsData.averageRating.toFixed(1)}</span>
                  <span className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider block mt-0.5">out of 5</span>
                </div>
                <div className="space-y-1">
                  <div className="flex gap-0.5">
                    {renderStars(reviewsData.averageRating)}
                  </div>
                  <span className="text-xs text-stone-500 font-medium block">
                    Based on {reviewsData.totalReviews} customer reviews
                  </span>
                </div>
              </div>

              {/* Star Breakdown Bars */}
              <div className="space-y-3 pt-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const percent = reviewsData.percentages[star] || 0;
                  const isSelected = selectedTagFilter === star.toString();
                  return (
                    <div 
                      key={star} 
                      onClick={() => setSelectedTagFilter(isSelected ? null : star.toString())}
                      className={cn(
                        "flex items-center gap-3 text-xs cursor-pointer group p-1 rounded-lg transition-all hover:bg-stone-50/50",
                        isSelected && "bg-amber-500/5 border border-amber-500/10"
                      )}
                    >
                      <span className={cn(
                        "w-10 font-medium text-left transition-colors",
                        isSelected ? "text-stone-950 font-bold" : "text-stone-500 group-hover:text-stone-950"
                      )}>
                        {star} star
                      </span>
                      <div className="flex-1 bg-stone-200/50 h-2 rounded-full overflow-hidden relative">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="bg-[#D4AF37] h-full rounded-full"
                        />
                      </div>
                      <span className="w-8 text-stone-400 text-right font-medium group-hover:text-stone-700">{percent}%</span>
                    </div>
                  );
                })}
              </div>

              {/* Trust highlights badges */}
              <div className="border-t border-stone-200/40 pt-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-700">
                  <div className="h-5 w-5 rounded-full bg-green-50 flex items-center justify-center text-green-605 shrink-0"><Check className="h-3 w-3 stroke-[3]" /></div>
                  <span>98% of buyers recommend this product</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-700">
                  <div className="h-5 w-5 rounded-full bg-green-50 flex items-center justify-center text-green-606 shrink-0"><Check className="h-3 w-3 stroke-[3]" /></div>
                  <span>Verified eco-friendly transit packing</span>
                </div>
              </div>

              {/* Write Review Incentive Action Box */}
              <div className="border-t border-stone-200/40 pt-5 space-y-4">
                <div className="bg-gradient-to-br from-amber-50/50 to-orange-50/30 border border-amber-200/30 rounded-2xl p-4 flex gap-3 items-start relative overflow-hidden">
                  <Gift className="h-5 w-5 text-[#A98467] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-stone-905">Review & Get 15% OFF!</p>
                    <p className="text-[10px] text-stone-500 leading-relaxed">
                      Share your thoughts on this handcrafted creation. Verified buyers instantly unlock a 15% discount code!
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setIsWriteReviewOpen(true)}
                  className="w-full bg-[#5F6F52] hover:bg-[#4d5b43] text-white font-bold h-11 rounded-xl shadow-sm hover:shadow active:scale-95 transition-all text-xs tracking-wider uppercase cursor-pointer"
                >
                  Write a Review
                </Button>
              </div>

            </div>
          </div>

          {/* Right Column: Praise Filters & Reviews List */}
          <div className="space-y-6">
            
            {/* Praise Filter Tags */}
            {reviewsData.reviews.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Filter reviews by keywords</span>
                <div className="flex flex-wrap gap-2">
                  {selectedTagFilter && (
                    <Badge 
                      onClick={() => setSelectedTagFilter(null)}
                      className="bg-stone-900 text-white hover:bg-stone-800 px-3 py-1.5 rounded-xl border border-stone-900 text-xs font-medium cursor-pointer flex items-center gap-1"
                    >
                      Clear Filter <X className="h-3 w-3" />
                    </Badge>
                  )}
                  {reviewsData.tags.map((tag) => (
                    <Badge
                      key={tag.name}
                      onClick={() => setSelectedTagFilter(selectedTagFilter === tag.name ? null : tag.name)}
                      className={cn(
                        "px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer border transition-all",
                        selectedTagFilter === tag.name
                          ? "bg-[#5F6F52] border-[#5F6F52] text-white"
                          : "bg-white border-stone-200 text-stone-700 hover:border-stone-400 hover:bg-stone-50"
                      )}
                    >
                      {tag.name} ({tag.count})
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Spotlighted top review (Amazon style "Top Review from India") */}
            {!selectedTagFilter && reviewsData.reviews.some(r => r.isVerified) && (
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A98467] block">Featured Customer Review</span>
                {(() => {
                  const spotlightReview = reviewsData.reviews.find(r => r.isVerified && r.rating >= 4) || reviewsData.reviews[0];
                  if (!spotlightReview) return null;
                  return (
                    <div className="relative overflow-hidden bg-gradient-to-br from-amber-50/20 via-white/80 to-stone-50/50 border border-amber-200/40 rounded-2xl p-5 shadow-sm">
                      <div className="absolute top-0 right-0 bg-amber-500/10 border-b border-l border-amber-500/20 px-3 py-1 text-[10px] font-bold text-amber-800 rounded-bl-xl uppercase tracking-wider">
                        Top Spotlight Review
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="flex gap-0.5">
                            {renderStars(spotlightReview.rating)}
                          </div>
                          {spotlightReview.title && (
                            <span className="font-bold text-stone-900 text-sm">{spotlightReview.title}</span>
                          )}
                        </div>
                        
                        <p className="text-sm leading-relaxed text-stone-600">{spotlightReview.comment}</p>
                        
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-stone-400">
                          <div className="flex items-center gap-1.5 font-medium flex-wrap">
                            <span className="font-bold text-stone-700">{spotlightReview.customerName}</span>
                            <span>•</span>
                            {spotlightReview.location && (
                              <span className="flex items-center gap-0.5"><MapPin className="h-3 w-3" /> {spotlightReview.location}</span>
                            )}
                            <span>•</span>
                            <Badge className="bg-green-500/10 border border-green-500/20 text-green-700 text-[9px] font-bold px-1.5 py-0 rounded flex items-center gap-0.5">
                              <Check className="h-2.5 w-2.5 stroke-[3]" /> Verified Purchaser
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleHelpfulUpvote(spotlightReview.id)}
                              className={cn(
                                "flex items-center gap-1 text-[11px] font-semibold transition-all px-2.5 py-1 rounded-lg border cursor-pointer",
                                votedHelpful[spotlightReview.id]
                                  ? "bg-stone-900 border-stone-900 text-white"
                                  : "bg-white border-stone-200 text-stone-500 hover:border-stone-400 hover:text-stone-850"
                              )}
                            >
                              <ThumbsUp className="h-3.5 w-3.5" /> Helpful ({spotlightReview.helpfulCount})
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Review List */}
            <div className="space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                {selectedTagFilter ? `Filtered Review List (${filteredReviews.length})` : `All Reviews (${reviewsData.totalReviews})`}
              </span>
              
              {filteredReviews.length === 0 ? (
                <div className="bg-white/40 border border-dashed border-stone-200 rounded-2xl p-8 text-center space-y-2">
                  <p className="text-stone-500 text-sm font-medium">No reviews yet for this selection.</p>
                  <p className="text-xs text-stone-400">Be the first to share your feedback and claim your discount coupon!</p>
                </div>
              ) : (
                <div className="space-y-4 divide-y divide-stone-200/50">
                  {filteredReviews.map((r, index) => (
                    <div key={r.id} className={cn("pt-4 first:pt-0 space-y-2.5", index > 0 && "pt-5")}>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-0.5">
                          {renderStars(r.rating)}
                        </div>
                        {r.title && (
                          <span className="font-bold text-stone-900 text-sm">{r.title}</span>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed text-stone-600">{r.comment}</p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-stone-400">
                        <div className="flex items-center gap-1.5 font-medium flex-wrap">
                          <span className="font-bold text-stone-700">{r.customerName}</span>
                          <span>•</span>
                          {r.location && (
                            <span className="flex items-center gap-0.5"><MapPin className="h-3 w-3 text-stone-400" /> {r.location}</span>
                          )}
                          <span>•</span>
                          {r.isVerified ? (
                            <Badge className="bg-green-500/10 border border-green-500/20 text-green-700 text-[9px] font-bold px-1.5 py-0 rounded flex items-center gap-0.5">
                              <Check className="h-2.5 w-2.5 stroke-[3]" /> Verified Buyer
                            </Badge>
                          ) : (
                            <Badge className="bg-stone-100 border border-stone-200 text-stone-500 text-[9px] font-bold px-1.5 py-0 rounded">
                              Customer Review
                            </Badge>
                          )}
                          <span>•</span>
                          <span>{new Date(r.createdAt).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleHelpfulUpvote(r.id)}
                            className={cn(
                              "flex items-center gap-1.5 text-[11px] font-semibold transition-all px-2.5 py-1 rounded-lg border cursor-pointer",
                              votedHelpful[r.id]
                                ? "bg-stone-900 border-stone-900 text-white"
                                : "bg-white border-stone-200 text-stone-500 hover:border-stone-400 hover:text-stone-850"
                            )}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" /> Helpful ({r.helpfulCount})
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Related Products Section ("Things You Might Like") */}
      <div className="container mx-auto px-4 py-12 border-t border-stone-200/40 mt-8 mb-16 relative z-10">
        <div className="space-y-2 mb-8 text-center sm:text-left">
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#A98467] block">Curated Recommendations</span>
          <h2 className="text-2xl md:text-3xl font-bold font-serif text-stone-900 leading-tight tracking-wide">
            Things You Might Like
          </h2>
        </div>
        
        {loadingRelated ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse space-y-4">
                <div className="aspect-square bg-stone-200/40 rounded-2xl w-full" />
                <div className="h-4 bg-stone-200/40 rounded w-2/3" />
                <div className="h-4 bg-stone-200/40 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : relatedProducts.length === 0 ? (
          <p className="text-stone-500 text-sm italic">No related products found in this category.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <Link
                key={p.id}
                href={`/shop/${p.slug}`}
                className="group relative overflow-hidden bg-white/40 backdrop-blur-sm rounded-2xl p-3 border border-white/50 border-stone-200/20 shadow-[0_4px_30px_rgba(0,0,0,0.015)] flex flex-col justify-between transition-all duration-300 hover:bg-white/85 hover:shadow-[0_12px_40px_rgba(0,0,0,0.04)] hover:-translate-y-1"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20 pointer-events-none" />
                
                {/* Image container */}
                <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-stone-50 border border-stone-200/20 mb-3">
                  <Image
                    src={p.images[0]}
                    alt={p.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  
                  {/* Category tag */}
                  <div className="absolute left-2.5 top-2.5 pointer-events-none">
                    <Badge className="bg-stone-900/80 text-white text-[9px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-md border-none backdrop-blur-sm">
                      {p.category}
                    </Badge>
                  </div>

                  {/* Quick Add Button */}
                  <div className="absolute bottom-2.5 right-2.5 z-10 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        addItem({
                          id: p.id.toString(),
                          title: p.title,
                          price: p.price,
                          image: p.images[0],
                          quantity: 1,
                          slug: p.slug
                        });
                        toast.success(`Added ${p.title} to cart`);
                      }}
                      className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-white/90 hover:bg-[#5F6F52] hover:text-white text-stone-700 flex items-center justify-center shadow-md backdrop-blur-sm transition-all duration-300 active:scale-95 cursor-pointer"
                      title="Quick Add to Cart"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Title & Info */}
                <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3 className="font-serif font-semibold text-stone-900 text-sm sm:text-base line-clamp-1 leading-snug">
                      {p.title}
                    </h3>
                    
                    {/* Rating (Stars Only) */}
                    <div className="flex items-center gap-1">
                      {renderStars(p.rating)}
                      <span className="text-[10px] text-stone-400 font-medium">({p.reviews})</span>
                    </div>
                  </div>

                  <div className="pt-0.5">
                    <span className="text-sm sm:text-base font-bold text-stone-950 block">
                      ₹{p.price.toLocaleString()}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Mobile Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-stone-200 p-3 md:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        {cartQty === 0 ? (
          <div className="flex gap-3">
            <Button
              size="lg"
              onClick={handleAdd}
              disabled={product.stock === 0}
              className="flex-1 h-12 bg-white hover:bg-stone-50 text-[#5F6F52] border border-[#5F6F52]/30 font-bold rounded-xl flex items-center justify-center gap-1.5"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart
            </Button>
            <Button
              size="lg"
              onClick={handleBuyNowWhatsApp}
              disabled={product.stock === 0}
              className="flex-[1.5] h-12 bg-[#5F6F52] hover:bg-[#4d5b43] text-white font-bold rounded-xl shadow-sm"
            >
              Buy Now
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center justify-between h-12 w-28 shrink-0 rounded-xl bg-stone-100/80 px-1.5 font-bold text-stone-900">
              <button
                onClick={handleDecrement}
                aria-label="Decrease quantity"
                className="p-2 bg-white rounded-lg shadow-sm"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm">{cartQty}</span>
              <button
                onClick={handleIncrement}
                aria-label="Increase quantity"
                className="p-2 bg-white rounded-lg shadow-sm"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <Button
              onClick={handleBuyNowWhatsApp}
              className="flex-1 h-12 bg-white hover:bg-stone-50 text-[#5F6F52] border border-[#5F6F52]/30 font-bold rounded-xl"
            >
              Buy Now
            </Button>
            <Link href="/cart" className="flex-1">
              <Button className="w-full h-12 bg-[#5F6F52] hover:bg-[#4d5b43] text-white font-bold rounded-xl">
                View Cart{" "}
                <span className="ml-1.5 bg-[#4d5b43] px-1.5 py-0.5 rounded text-[10px]">
                  ₹{(finalPrice * cartQty).toLocaleString()}
                </span>
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Lightbox Dialog */}
      <Dialog open={isLightboxOpen} onOpenChange={setIsLightboxOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] w-full h-full md:w-auto md:h-auto md:aspect-square p-0 bg-transparent border-none shadow-none flex items-center justify-center overflow-hidden focus:outline-none">
          <div className="relative w-full h-full md:w-[80vh] md:h-[80vh] bg-transparent">
            <DialogTitle className="sr-only">
              {product.title} Image View
            </DialogTitle>

            <button
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm transition-colors"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Navigation Buttons */}
            {product.images.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImage((prev) =>
                      prev === 0 ? product.images.length - 1 : prev - 1,
                    );
                  }}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-50 p-3 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm transition-colors"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // SYNTAX FIXED: Used '?' instead of ':' for ternary operator
                    setActiveImage((prev) =>
                      prev === product.images.length - 1 ? 0 : prev + 1,
                    );
                  }}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-50 p-3 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm transition-colors"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <motion.div
              key={activeImage}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full h-full"
            >
              <Image
                src={product.images[activeImage]}
                alt={product.title}
                fill
                loader={imageKitLoader}
                className="object-contain"
                priority
              />
            </motion.div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Coupon Already Applied Dialog */}
      <Dialog open={isCouponDialogOpen} onOpenChange={setIsCouponDialogOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-stone-200 rounded-2xl shadow-xl p-6">
          <DialogHeader className="space-y-3">
            <DialogTitle className="flex items-center gap-2.5 text-stone-900 font-serif text-xl font-bold">
              <Tag className="h-5 w-5 text-[#5F6F52]" />
              Coupon Already Applied
            </DialogTitle>
            <DialogDescription className="text-stone-600 text-sm leading-relaxed">
              A coupon is already applied to your cart. Only one coupon can be
              applied per order. If you want to use this coupon instead, please
              remove the existing coupon first.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex sm:justify-end">
            <Button
              onClick={() => setIsCouponDialogOpen(false)}
              className="bg-[#5F6F52] hover:bg-[#4d5b43] text-white font-semibold rounded-xl px-5 py-2 transition-all"
            >
              Got it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Write a Review Modal */}
      <Dialog open={isWriteReviewOpen} onOpenChange={setIsWriteReviewOpen}>
        <DialogContent className="sm:max-w-xl bg-white border border-stone-200 rounded-3xl shadow-xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
          <DialogHeader className="space-y-2.5">
            <DialogTitle className="flex items-center gap-2 text-stone-900 font-serif text-xl font-bold">
              <Gift className="h-5 w-5 text-[#A98467]" />
              Write a Product Review
            </DialogTitle>
            <DialogDescription className="text-stone-500 text-xs leading-relaxed">
              Share your genuine feedback with other shoppers. Verified buyers instantly receive a 15% discount coupon!
            </DialogDescription>
            
            {/* Smart Incentivization Banner */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/20 rounded-xl p-3 flex gap-2.5 items-center mt-1.5">
              <Gift className="h-4.5 w-4.5 text-[#A98467] shrink-0" />
              <p className="text-[11px] text-stone-700 font-medium">
                Submit review to get an instant <span className="font-bold text-[#A98467]">10% or 15% discount code</span> for your next checkout!
              </p>
            </div>
          </DialogHeader>

          <form onSubmit={handleSubmitReview} className="space-y-4 pt-4">
            
            {/* Interactive Stars Rating Selector */}
            <div className="space-y-1.5 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">Select Rating</span>
              <div className="flex gap-1.5 items-center justify-center py-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormRating(star)}
                    onMouseEnter={() => setFormHoverRating(star)}
                    onMouseLeave={() => setFormHoverRating(null)}
                    className="focus:outline-none transition-transform duration-150 hover:scale-125 cursor-pointer"
                  >
                    <Star
                      className={cn(
                        "h-7 w-7 transition-colors",
                        star <= (formHoverRating ?? formRating)
                          ? "fill-[#D4AF37] text-[#D4AF37]"
                          : "text-stone-300 fill-stone-100"
                      )}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-stone-700">
                {formRating === 5 ? "Excellent!" : formRating === 4 ? "Very Good" : formRating === 3 ? "Average" : formRating === 2 ? "Below Average" : "Poor"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Reviewer Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Siddharth Gupta"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#5F6F52]"
                />
              </div>

              {/* Reviewer Location */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">City / Location</label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai, Delhi"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#5F6F52]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Reviewer Email */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="name@email.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#5F6F52]"
                />
              </div>

              {/* Reviewer Phone (Optional) */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">WhatsApp Number (to Verify Order)</label>
                <input
                  type="text"
                  placeholder="e.g. 7000769656"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#5F6F52]"
                />
              </div>
            </div>

            {/* Review Title */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Review Headline</label>
              <input
                type="text"
                placeholder="e.g. Smells divine, amazing packaging!"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#5F6F52]"
              />
            </div>

            {/* Review Comment */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Review Details *</label>
              <textarea
                required
                rows={3}
                placeholder="Tell us what you liked or disliked about this handcrafted creation..."
                value={formComment}
                onChange={(e) => setFormComment(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#5F6F52] resize-none"
              />
            </div>

            <DialogFooter className="pt-2 flex sm:justify-end gap-2.5">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsWriteReviewOpen(false)}
                className="rounded-xl px-5 h-11 text-stone-500 font-semibold text-xs uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmittingReview}
                className="bg-[#5F6F52] hover:bg-[#4d5b43] text-white font-bold h-11 rounded-xl px-6 text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                {isSubmittingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Review Reward Modal */}
      <Dialog open={isRewardOpen} onOpenChange={setIsRewardOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-stone-200 rounded-3xl shadow-2xl p-6 sm:p-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/5 via-transparent to-orange-500/5 pointer-events-none" />
          
          <div className="mx-auto h-14 w-14 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 mb-4 animate-bounce">
            <Gift className="h-7 w-7" />
          </div>

          <DialogHeader className="space-y-2">
            <DialogTitle className="font-serif text-2xl font-bold text-stone-900">
              {rewardedCoupon?.isVerified ? "Thank you, VIP Buyer!" : "Thank You For Your Feedback!"}
            </DialogTitle>
            <DialogDescription className="text-stone-500 text-xs leading-relaxed px-2">
              {rewardedCoupon?.isVerified 
                ? "Your purchase has been verified! Here is your exclusive 15% discount code for your next order:" 
                : "Your review has been published. Use this code to save 10% on your next handcrafted order:"}
            </DialogDescription>
          </DialogHeader>

          {/* Coupon Code copy box */}
          {rewardedCoupon && (
            <div className="mt-6 p-4 rounded-2xl bg-stone-50 border border-stone-200/60 relative overflow-hidden flex items-center justify-between gap-3 max-w-xs mx-auto">
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400 block">Coupon Code</span>
                <span className="font-mono text-base font-bold text-[#5F6F52]">{rewardedCoupon.code}</span>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(rewardedCoupon.code);
                  toast.success("Coupon code copied!");
                }}
                className="bg-white hover:bg-stone-50 text-stone-850 border border-stone-200 rounded-xl px-3 shadow-none flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                Copy Code
              </Button>
            </div>
          )}

          <div className="mt-8 flex justify-center">
            <Button
              onClick={() => setIsRewardOpen(false)}
              className="bg-stone-900 hover:bg-stone-850 text-white font-bold rounded-xl px-8 h-11 text-xs tracking-wider uppercase cursor-pointer"
            >
              Start Shopping
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
