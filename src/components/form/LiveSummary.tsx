"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Sparkles } from "lucide-react";
import type { InquiryFormData } from "@/types";

/**
 * The frosted brand column on the right of the form (desktop) — mirrors the
 * reference design's inset glass panel. It reflects the client's live input
 * back to them, which keeps the multi-step flow feeling responsive & premium.
 */
export function LiveSummary({
  data,
  step,
}: {
  data: InquiryFormData;
  step: number;
}) {
  const hasBrand = data.brandName.trim().length > 0;

  return (
    <div className="relative hidden lg:flex flex-col justify-between p-9 lg:p-10 border-l border-white/[0.06] bg-gradient-to-b from-white/[0.02] to-transparent overflow-hidden">
      {/* ambient glow */}
      <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-gold-500/15 blur-[90px]" />

      {/* Top: brand welcome pill */}
      <div className="relative z-10">
        <div className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs">
          <Sparkles className="h-3.5 w-3.5 text-gold-400" />
          <span className="font-semibold tracking-wide text-gray-200">
            {hasBrand ? data.brandName : "Let's Work Together"}
          </span>
        </div>

        <h3 className="mt-7 font-heading text-2xl font-bold leading-tight text-white">
          Build something
          <br />
          <span className="text-gold-gradient">unforgettable.</span>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-gray-400">
          Tell us about your vision. We craft brands, campaigns and content that
          make people stop scrolling.
        </p>
      </div>

      {/* Middle: live selection summary */}
      <div className="relative z-10 my-8">
        <div className="glass-inset-card rounded-2xl p-5">
          <p className="text-[10px] uppercase tracking-[0.25em] text-gray-500 mb-3">
            Your brief so far
          </p>
          <SummaryRow label="Brand" value={data.brandName} />
          <SummaryRow
            label="Services"
            value={
              data.services.length
                ? `${data.services.slice(0, 2).join(", ")}${
                    data.services.length > 2 ? ` +${data.services.length - 2}` : ""
                  }`
                : ""
            }
          />
          <SummaryRow label="Budget" value={data.budget} />
          <SummaryRow label="Timeline" value={data.timeline} last />
        </div>
      </div>

      {/* Bottom: trust badge */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center rounded-lg bg-[#0b0b0f] px-3 py-2">
          <Image
            src="/logo.png"
            alt="CashBack"
            width={110}
            height={36}
            className="h-5 w-auto object-contain"
          />
        </span>
        <div className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] text-gray-300">
          <ShieldCheck className="h-3.5 w-3.5 text-gold-400" />
          <span className="font-medium">Private &amp; Secure</span>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 py-2.5 ${
        last ? "" : "border-b border-white/[0.05]"
      }`}
    >
      <span className="text-[11px] uppercase tracking-wider text-gray-500">
        {label}
      </span>
      <AnimatePresence mode="wait">
        <motion.span
          key={value || "empty"}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className={`text-right text-[13px] font-medium ${
            value ? "text-gold-200" : "text-gray-700"
          }`}
        >
          {value || "—"}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
