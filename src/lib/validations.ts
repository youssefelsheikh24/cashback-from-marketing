import { z } from "zod";

// Accepts Egyptian (01xxxxxxxxx / +20…) and general international formats.
const phoneRegex = /^(\+?\d{1,4}[\s-]?)?(\(?\d{1,4}\)?[\s-]?)?[\d\s-]{7,15}$/;

export const inquiryStep1Schema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(120),
  phone: z
    .string()
    .trim()
    .min(8, "Phone number must be at least 8 digits")
    .max(25, "Phone number is too long")
    .refine(
      (val) => phoneRegex.test(val),
      "Please enter a valid phone number (e.g. +20 100 123 4567)"
    ),
  brandName: z
    .string()
    .trim()
    .min(2, "Brand / Company name is required")
    .max(100),
});

export const inquiryStep2Schema = z.object({
  services: z
    .array(z.string())
    .min(1, "Please select at least one service you need help with"),
  projectDescription: z
    .string()
    .trim()
    .min(15, "Please tell us a little more about your project (at least 15 characters)")
    .max(3000, "Project description is too long (max 3000 characters)"),
});

export const inquiryStep3Schema = z.object({
  budget: z.string().min(1, "Please select your approximate budget"),
  timeline: z.string().min(1, "Please select your desired timeline"),
  mainGoal: z.string().min(1, "Please select the main goal of your project"),
});

export const inquiryStep4Schema = z.object({
  source: z.string().min(1, "Please tell us how you heard about CashBack"),
  additionalNotes: z.string().max(2000).optional().default(""),
});

// Full submission schema — the source of truth validated on the server.
export const inquiryFormSchema = z.object({
  fullName: inquiryStep1Schema.shape.fullName,
  email: inquiryStep1Schema.shape.email,
  phone: inquiryStep1Schema.shape.phone,
  brandName: inquiryStep1Schema.shape.brandName,

  services: inquiryStep2Schema.shape.services,
  projectDescription: inquiryStep2Schema.shape.projectDescription,

  budget: inquiryStep3Schema.shape.budget,
  timeline: inquiryStep3Schema.shape.timeline,
  mainGoal: inquiryStep3Schema.shape.mainGoal,

  source: inquiryStep4Schema.shape.source,
  additionalNotes: inquiryStep4Schema.shape.additionalNotes,
});

export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "In Discussion",
  "Proposal Sent",
  "Won",
  "Lost",
] as const;

export const leadUpdateSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  internalNotes: z.string().max(2000).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
