"use client";

import { useCartStore } from "@/lib/store/cart-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Minus, Plus, ShoppingBag, Tag, Trash2, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { TierDiscountProgress } from "@/components/cart/TierDiscountProgress";

// Helper to determine product type badge
const getItemBadge = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes("candle") || t.includes("wax") || t.includes("pour")) {
        return "Hand-poured Soy";
    }
    if (t.includes("tray") || t.includes("concrete") || t.includes("pot") || t.includes("coaster") || t.includes("clock")) {
        return "Hand-cast Concrete";
    }
    return "Artisanal Handmade";
};

export default function CartPage() {
    const { items, removeItem, updateQuantity, total, subtotal, shipping, totalItems, applyCoupon, removeCoupon, coupon } = useCartStore();
    const [couponCode, setCouponCode] = useState("");
    const [validatingCoupon, setValidatingCoupon] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const cartTotal = total();
    const cartSubtotal = subtotal();
    const itemCount = totalItems();

    const applySpecificCode = async (codeToApply: string) => {
        if (!codeToApply.trim()) return;
        setValidatingCoupon(true);
        try {
            const { data } = await api.post("/coupons/validate", {
                code: codeToApply,
                cartItems: items,
                cartTotal: cartSubtotal
            });

            if (data.valid) {
                applyCoupon({
                    code: data.code,
                    discountAmount: data.discountAmount,
                    discountType: "FIXED"
                });
                toast.success(data.message);
                setCouponCode("");
            } else {
                toast.error(data.message);
            }
        } catch (error: any) {
            toast.error("Failed to apply coupon");
        } finally {
            setValidatingCoupon(false);
        }
    };

    const handleApplyCoupon = () => applySpecificCode(couponCode);

    const handleRemoveCouponAction = () => {
        removeCoupon();
        toast.success("Coupon removed");
    };

    const handleWhatsAppCheckout = () => {
        if (items.length === 0) return;

        const phoneNumber = "917000769656";
        let message = "Hello! I would like to order:\n\n";

        items.forEach((item: any) => {
            message += `▪️ ${item.quantity}x ${item.title} - ₹${item.price * item.quantity}\n`;
        });

        message += `\nSubtotal: ₹${cartSubtotal.toLocaleString()}`;
        if (coupon) {
            message += `\nDiscount (${coupon.code}): -₹${coupon.discountAmount.toLocaleString()}`;
        }
        message += `\n*Total Estimate: ₹${cartTotal.toLocaleString()}*`;
        message += `\n\nPlease confirm availability and shipping details.`;

        window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, "_blank");
    };

    if (!isMounted) return null;

    if (items.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 bg-stone-50/30">
                <div className="w-24 h-24 bg-stone-100 rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag className="h-10 w-10 text-stone-300" />
                </div>
                <h1 className="text-2xl font-serif font-bold text-stone-900 mb-2">Your cart is empty</h1>
                <p className="text-stone-500 mb-8 max-w-sm text-center">
                    Looks like you haven't added any unique handcrafted items yet.
                </p>
                <Link href="/shop">
                    <Button size="lg" className="bg-stone-900 text-white hover:bg-stone-800 rounded-xl px-8">
                        Start Shopping
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-tr from-[#fbf8f5] via-[#f7f5f0] to-[#f0ebd9] text-stone-950 pb-20 relative overflow-hidden">
            {/* Ambient Background Blur Blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-br from-[#A98467]/10 to-[#5F6F52]/5 blur-[120px] opacity-70 pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-br from-[#5F6F52]/10 to-[#A98467]/5 blur-[120px] opacity-70 pointer-events-none" />

            {/* Header */}
            <div className="sticky top-0 z-30 bg-white/40 backdrop-blur-md border-b border-stone-200/40">
                <div className="container mx-auto px-4 h-16 flex items-center">
                    <Link href="/shop" className="mr-4 lg:hidden">
                        <ArrowLeft className="h-6 w-6 text-stone-600" />
                    </Link>
                    <h1 className="text-xl md:text-2xl font-serif font-bold text-stone-900 flex items-center gap-2">
                        Shopping Cart
                        <span className="text-xs font-sans font-medium text-[#5F6F52] bg-[#5F6F52]/10 px-2.5 py-0.5 rounded-full border border-[#5F6F52]/15">
                            {itemCount} items
                        </span>
                    </h1>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 xl:gap-12">

                    {/* Cart Items List */}
                    <div className="space-y-6">
                        {items.map((item) => (
                            <div 
                                key={item.id} 
                                className="group relative overflow-hidden bg-white/50 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-white/70 border-stone-200/40 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex gap-4 sm:gap-6 items-start transition-all duration-300 hover:bg-white/80 hover:shadow-[0_12px_40px_rgba(0,0,0,0.04)] hover:-translate-y-0.5"
                            >
                                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20 pointer-events-none" />
                                
                                {/* Image */}
                                <div className="relative h-24 w-24 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-xl bg-stone-50 border border-stone-200/30">
                                    <Image
                                        src={item.image}
                                        alt={item.title}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0 flex flex-col justify-between h-24 sm:h-32 py-1 relative z-10">
                                    <div>
                                        <div className="flex justify-between items-start gap-2">
                                            <div className="space-y-1">
                                                <h3 className="font-serif font-semibold text-stone-900 text-base sm:text-lg line-clamp-2 leading-snug">
                                                    {item.title}
                                                </h3>
                                                <Badge className="bg-[#A98467]/10 hover:bg-[#A98467]/20 text-[#A98467] border border-[#A98467]/20 text-[9px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-md shadow-none pointer-events-none">
                                                    {getItemBadge(item.title)}
                                                </Badge>
                                            </div>
                                            <button
                                                onClick={() => removeItem(item.id)}
                                                className="text-stone-400 hover:text-red-500 transition-colors p-1.5 -mr-2 cursor-pointer rounded-full hover:bg-red-50/50"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </button>
                                        </div>
                                        <p className="text-sm text-stone-500 font-semibold mt-1.5">
                                            ₹{item.price.toLocaleString()}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between mt-auto">
                                        <div className="flex items-center gap-3 bg-stone-200/40 backdrop-blur-sm border border-stone-200/20 rounded-xl p-1">
                                            <button
                                                onClick={() => {
                                                    if (item.quantity === 1) removeItem(item.id);
                                                    else updateQuantity(item.id, -1);
                                                }}
                                                className="w-8 h-8 flex items-center justify-center bg-white/90 rounded-lg shadow-sm text-stone-600 hover:text-stone-900 active:scale-95 transition-all cursor-pointer"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>
                                            <span className="font-bold text-stone-900 w-4 text-center text-sm">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, 1)}
                                                className="w-8 h-8 flex items-center justify-center bg-white/90 rounded-lg shadow-sm text-stone-600 hover:text-stone-900 active:scale-95 transition-all cursor-pointer"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        <div className="text-right">
                                            <span className="block text-lg font-bold text-[#5F6F52]">
                                                ₹{(item.price * item.quantity).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Trust Signals Inline (Mobile only) */}
                        <div className="lg:hidden grid grid-cols-3 gap-2 mt-6">
                            <div className="flex flex-col items-center justify-center text-center p-3 rounded-xl bg-white/40 backdrop-blur-sm border border-white/60 shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
                                <ShieldCheck className="h-5 w-5 text-stone-500 mb-1" />
                                <span className="text-[10px] font-bold text-stone-700">Secure</span>
                            </div>
                            <div className="flex flex-col items-center justify-center text-center p-3 rounded-xl bg-white/40 backdrop-blur-sm border border-white/60 shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
                                <Truck className="h-5 w-5 text-stone-500 mb-1" />
                                <span className="text-[10px] font-bold text-stone-700">Fast Ship</span>
                            </div>
                            <div className="flex flex-col items-center justify-center text-center p-3 rounded-xl bg-white/40 backdrop-blur-sm border border-white/60 shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
                                <RotateCcw className="h-5 w-5 text-stone-500 mb-1" />
                                <span className="text-[10px] font-bold text-stone-700">Returns</span>
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:sticky lg:top-24 h-fit space-y-6">
                        <TierDiscountProgress
                            subtotal={cartSubtotal}
                            onApplyCode={applySpecificCode}
                            appliedCode={coupon?.code}
                        />

                        <div className="relative overflow-hidden bg-white/60 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-white/70 border-stone-200/30 shadow-[0_12px_40px_rgba(0,0,0,0.025)]">
                            {/* Liquid Glass Highlight Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/30 pointer-events-none" />

                            <h2 className="text-xl font-serif font-bold text-stone-900 mb-6 relative">Order Summary</h2>

                            <div className="space-y-4 relative z-10">
                                <div className="flex justify-between text-stone-600 text-sm">
                                    <span>Subtotal</span>
                                    <span className="font-semibold text-stone-900">₹{cartSubtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-stone-600 text-sm">
                                    <span>Shipping</span>
                                    <span className={cn("font-semibold", shipping() === 0 ? "text-green-600" : "text-stone-900")}>
                                        {shipping() === 0 ? "Free" : `₹${shipping()}`}
                                    </span>
                                </div>
                                {shipping() > 0 && (
                                    <p className="text-[11px] text-stone-400 mt-[-12px] mb-2 text-right">
                                        Add items worth <span className="text-stone-700 font-semibold">₹{(1999 - cartSubtotal).toLocaleString()}</span> more for free shipping
                                    </p>
                                )}

                                {coupon && (
                                    <div className="flex justify-between text-blue-900 bg-gradient-to-br from-blue-50/70 to-white/80 p-3.5 rounded-xl border border-blue-200/50 shadow-sm backdrop-blur-sm relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/35 pointer-events-none" />
                                        <span className="flex items-center gap-1.5 font-semibold text-sm relative">
                                            <Tag className="h-4 w-4 text-blue-900" />
                                            Code: {coupon.code}
                                        </span>
                                        <span className="font-bold relative">-₹{coupon.discountAmount.toLocaleString()}</span>
                                    </div>
                                )}

                                <Separator className="bg-stone-200/50" />

                                <div className="flex justify-between items-end pt-1">
                                    <span className="text-base font-semibold text-stone-900">Total</span>
                                    <div className="text-right">
                                        <span className="block text-3xl font-bold text-stone-950 font-serif leading-none">
                                            ₹{cartTotal.toLocaleString()}
                                        </span>
                                        <span className="text-[11px] text-stone-400 mt-1 block">Including all taxes</span>
                                    </div>
                                </div>
                            </div>

                            {/* Coupon Input */}
                            <div className="mt-6 pt-5 border-t border-stone-200/50 relative z-10">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-450 mb-2 block">Have a coupon?</label>
                                {coupon ? (
                                    <Button
                                        variant="outline"
                                        className="w-full justify-between text-red-500 border-red-100 hover:bg-red-50/50 hover:text-red-700 hover:border-red-200 rounded-xl cursor-pointer"
                                        onClick={handleRemoveCouponAction}
                                    >
                                        Remove Coupon <Trash2 className="h-4 w-4" />
                                    </Button>
                                ) : (
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Enter code"
                                            className="bg-white/50 border-stone-200 rounded-xl h-10 text-sm focus-visible:ring-1 focus-visible:ring-[#5F6F52]"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                                        />
                                        <Button
                                            variant="secondary"
                                            onClick={handleApplyCoupon}
                                            disabled={validatingCoupon || !couponCode}
                                            className="bg-[#5F6F52] hover:bg-[#4d5b43] text-white rounded-xl h-10 font-bold px-5 transition-colors cursor-pointer"
                                        >
                                            {validatingCoupon ? "..." : "Apply"}
                                        </Button>
                                    </div>
                                )}
                            </div>

                            <div className="mt-8 space-y-4 relative z-10">
                                <Button
                                    onClick={() => toast.info("Secure Online checkout (Razorpay) is coming up in the next phase! Please use WhatsApp checkout to place orders now.")}
                                    className="w-full bg-stone-900 hover:bg-stone-850 text-white font-bold h-14 text-base rounded-xl transition-all shadow-md active:scale-[0.98] uppercase tracking-wider cursor-pointer"
                                >
                                    Proceed to Secure Checkout
                                </Button>
                                
                                <Button
                                    onClick={handleWhatsAppCheckout}
                                    className="w-full bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#128C7E] hover:to-[#075e54] text-white font-bold h-14 text-sm rounded-xl transition-all active:scale-[0.98] shadow-[0_4px_20px_rgba(37,211,102,0.15)] hover:shadow-[0_6px_24px_rgba(37,211,102,0.3)] flex items-center justify-center gap-2 cursor-pointer border-none"
                                >
                                    Checkout on WhatsApp (Quick Order)
                                </Button>
                            </div>
                            <p className="text-[11px] text-center text-stone-400 mt-4 px-4 relative z-10">
                                We'll redirect you to WhatsApp with your order details pre-filled.
                            </p>
                        </div>

                        {/* Trust Signals (Desktop) */}
                        <div className="hidden lg:grid grid-cols-3 gap-4 relative z-10">
                            <div className="flex flex-col items-center text-center gap-1.5 p-4 rounded-2xl bg-white/40 border border-white/60 shadow-[0_4px_30px_rgba(0,0,0,0.015)] backdrop-blur-sm">
                                <div className="h-10 w-10 rounded-full bg-blue-50/50 border border-blue-100 flex items-center justify-center text-blue-600 mb-1">
                                    <ShieldCheck className="h-5 w-5" />
                                </div>
                                <span className="text-xs font-bold text-stone-700">100% Authentic</span>
                                <span className="text-[10px] text-stone-500 leading-tight">Handcrafted with love</span>
                            </div>
                            <div className="flex flex-col items-center text-center gap-1.5 p-4 rounded-2xl bg-white/40 border border-white/60 shadow-[0_4px_30px_rgba(0,0,0,0.015)] backdrop-blur-sm">
                                <div className="h-10 w-10 rounded-full bg-green-50/50 border border-green-100 flex items-center justify-center text-green-600 mb-1">
                                    <RotateCcw className="h-5 w-5" />
                                </div>
                                <span className="text-xs font-bold text-stone-700">Easy Returns</span>
                                <span className="text-[10px] text-stone-500 leading-tight">7-day policy</span>
                            </div>
                            <div className="flex flex-col items-center text-center gap-1.5 p-4 rounded-2xl bg-white/40 border border-white/60 shadow-[0_4px_30px_rgba(0,0,0,0.015)] backdrop-blur-sm">
                                <div className="h-10 w-10 rounded-full bg-amber-50/50 border border-amber-100 flex items-center justify-center text-amber-600 mb-1">
                                    <Truck className="h-5 w-5" />
                                </div>
                                <span className="text-xs font-bold text-stone-700">Safe Delivery</span>
                                <span className="text-[10px] text-stone-500 leading-tight">All across India</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
