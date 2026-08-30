import type { LeadStatus } from "@/types";

// Single source of truth for every option shown in the inquiry form.
export const SERVICE_OPTIONS = [
  "Marketing",
  "Branding",
  "Social Media",
  "Content Creation",
  "Video Production",
  "Video Editing",
  "Paid Ads",
  "Website",
  "Full Marketing Campaign",
  "Other",
] as const;

export const BUDGET_OPTIONS = [
  "Under 10,000 EGP",
  "10,000 – 25,000 EGP",
  "25,000 – 50,000 EGP",
  "50,000 – 100,000 EGP",
  "100,000+ EGP",
  "Not sure yet",
] as const;

export const TIMELINE_OPTIONS = [
  "ASAP",
  "Within 2 weeks",
  "Within 1 month",
  "1–3 months",
  "Just exploring for now",
] as const;

export const GOAL_OPTIONS = [
  "Increase sales",
  "Build brand awareness",
  "Launch a new brand/product",
  "Improve social media presence",
  "Generate leads",
  "Create premium content",
  "Rebrand",
  "Other",
] as const;

export const SOURCE_OPTIONS = [
  "Instagram",
  "Facebook",
  "TikTok",
  "Google",
  "Referral",
  "Website",
  "Other",
] as const;

export const LEAD_STATUSES: LeadStatus[] = [
  "New",
  "Contacted",
  "In Discussion",
  "Proposal Sent",
  "Won",
  "Lost",
];

// Tailwind class tokens per status — used by badges, filters and stats.
export const STATUS_STYLES: Record<
  LeadStatus,
  { label: string; dot: string; text: string; bg: string; border: string }
> = {
  New: {
    label: "New",
    dot: "bg-gold-400",
    text: "text-gold-300",
    bg: "bg-gold-500/10",
    border: "border-gold-500/30",
  },
  Contacted: {
    label: "Contacted",
    dot: "bg-sky-400",
    text: "text-sky-300",
    bg: "bg-sky-500/10",
    border: "border-sky-500/25",
  },
  "In Discussion": {
    label: "In Discussion",
    dot: "bg-violet-400",
    text: "text-violet-300",
    bg: "bg-violet-500/10",
    border: "border-violet-500/25",
  },
  "Proposal Sent": {
    label: "Proposal Sent",
    dot: "bg-amber-400",
    text: "text-amber-300",
    bg: "bg-amber-500/10",
    border: "border-amber-500/25",
  },
  Won: {
    label: "Won",
    dot: "bg-emerald-400",
    text: "text-emerald-300",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/25",
  },
  Lost: {
    label: "Lost",
    dot: "bg-rose-400",
    text: "text-rose-300",
    bg: "bg-rose-500/10",
    border: "border-rose-500/25",
  },
};
