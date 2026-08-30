export type LeadStatus =
  | "New"
  | "Contacted"
  | "In Discussion"
  | "Proposal Sent"
  | "Won"
  | "Lost";

export interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  brandName: string;
  services: string[]; // parsed from the stored JSON string
  projectDescription: string;
  budget: string;
  timeline: string;
  mainGoal: string;
  source: string;
  additionalNotes?: string | null;
  status: LeadStatus;
  internalNotes?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface NotificationItem {
  id: string;
  leadId?: string | null;
  title: string;
  message: string;
  brand?: string | null;
  service?: string | null;
  budget?: string | null;
  isRead: boolean;
  createdAt: string | Date;
}

export interface InquiryFormData {
  // Step 01 — Let's Meet
  fullName: string;
  email: string;
  phone: string;
  brandName: string;

  // Step 02 — Your Project
  services: string[];
  projectDescription: string;

  // Step 03 — Project Details
  budget: string;
  timeline: string;
  mainGoal: string;

  // Step 04 — Final Details
  source: string;
  additionalNotes: string;
}

export interface AdminStats {
  total: number;
  New: number;
  Contacted: number;
  "In Discussion": number;
  "Proposal Sent": number;
  Won: number;
  Lost: number;
}
