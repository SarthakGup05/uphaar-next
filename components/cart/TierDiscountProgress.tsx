"use client";

import React from "react";
import { Sparkles, Check, Gift } from "lucide-react";

interface TierDiscountProgressProps {
  subtotal: number;
  onApplyCode?: (code: string) => void;
  appliedCode?: string;
  compact?: boolean;
}

export function TierDiscountProgress({
  subtotal,
  onApplyCode,
  appliedCode,
  compact = false,
}: TierDiscountProgressProps) {
  const maxThreshold = 1500;
  const progressPercent = Math.min(100, Math.round((subtotal / maxThreshold) * 100));

  let eligibleTier = null;
  let nextTier = null;
  let remainingForNext = 0;

  if (subtotal >= 1500) {
    eligibleTier = { percent: 20, code: "ANNIV20", min: 1500 };
  } else if (subtotal >= 1000) {
    eligibleTier = { percent: 15, code: "ANNIV15", min: 1000 };
    nextTier = { percent: 20, code: "ANNIV20", min: 1500 };
    remainingForNext = 1500 - subtotal;
  } else if (subtotal >= 500) {
    eligibleTier = { percent: 10, code: "ANNIV10", min: 500 };
    nextTier = { percent: 15, code: "ANNIV15", min: 1000 };
    remainingForNext = 1000 - subtotal;
  } else {
    nextTier = { percent: 10, code: "ANNIV10", min: 500 };
    remainingForNext = 500 - subtotal;
  }

  return (
    <div
      className={`rounded-2xl border border-[#EDE3D6] bg-gradient-to-br from-[#FFFDF9] via-[#FAF6F0] to-[#F5ECE0] p-4 text-stone-900 shadow-xs relative overflow-hidden ${
        compact ? "text-xs" : "text-sm"
      }`}
    >
      {/* Decorative ambient subtle glow */}
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-[#E8A598]/10 blur-2xl pointer-events-none" />

      {/* Header Info */}
      <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
        <div className="flex items-center gap-1.5 font-semibold text-stone-800">
          <Sparkles className="w-4 h-4 text-[#7A2336] shrink-0" />
          <span>2nd Anniversary Savings</span>
        </div>
        {eligibleTier && (
          <span className="px-2 py-0.5 rounded-full bg-[#7A2336]/10 text-[#7A2336] font-bold text-[11px]">
            {eligibleTier.percent}% Unlocked!
          </span>
        )}
      </div>

      {/* Dynamic Status message */}
      <p className="text-stone-600 text-xs mb-3 relative z-10">
        {nextTier ? (
          <>
            Add{" "}
            <span className="font-bold text-stone-900">
              ₹{remainingForNext.toLocaleString()}
            </span>{" "}
            more to unlock{" "}
            <span className="font-bold text-[#7A2336]">
              {nextTier.percent}% OFF
            </span>{" "}
            ({nextTier.code})
          </>
        ) : (
          <span className="font-medium text-emerald-800 flex items-center gap-1">
            <Check className="w-3.5 h-3.5" />
            Max 20% discount milestone reached!
          </span>
        )}
      </p>

      {/* Milestone Progress Bar */}
      <div className="space-y-1.5 relative z-10">
        <div className="relative w-full h-2.5 bg-stone-200/80 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#C29B77] via-[#B4C7A8] to-[#7A2336] transition-all duration-500 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Milestone Steps markers */}
        <div className="flex justify-between text-[10px] font-bold text-stone-500 pt-0.5">
          <span className={subtotal >= 500 ? "text-[#7A2336] font-black" : ""}>
            ₹500 (10%)
          </span>
          <span className={subtotal >= 1000 ? "text-[#7A2336] font-black" : ""}>
            ₹1,000 (15%)
          </span>
          <span className={subtotal >= 1500 ? "text-[#7A2336] font-black" : ""}>
            ₹1,500 (20%)
          </span>
        </div>
      </div>

      {/* One-click Auto-Apply Button */}
      {eligibleTier && onApplyCode && appliedCode !== eligibleTier.code && (
        <div className="mt-3 pt-3 border-t border-stone-200/60 flex items-center justify-between gap-2 relative z-10">
          <span className="text-[11px] text-stone-600">
            Eligible code: <strong className="font-mono text-stone-800">{eligibleTier.code}</strong>
          </span>
          <button
            onClick={() => onApplyCode(eligibleTier.code)}
            className="px-3 py-1 rounded-lg bg-[#7A2336] hover:bg-[#631c2b] text-white text-[11px] font-bold transition-all shadow-xs cursor-pointer active:scale-95 flex items-center gap-1"
          >
            <Gift className="w-3 h-3" />
            Apply {eligibleTier.code}
          </button>
        </div>
      )}

      {eligibleTier && appliedCode === eligibleTier.code && (
        <div className="mt-2 text-right">
          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 inline-flex items-center gap-1">
            <Check className="w-3 h-3" /> {eligibleTier.code} Applied
          </span>
        </div>
      )}
    </div>
  );
}
