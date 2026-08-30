"use client";

import type { InquiryFormData } from "@/types";
import {
  SERVICE_OPTIONS,
  BUDGET_OPTIONS,
  TIMELINE_OPTIONS,
  GOAL_OPTIONS,
  SOURCE_OPTIONS,
} from "@/lib/constants";
import {
  TextField,
  TextAreaField,
  MultiOptionGrid,
  SingleOptionGrid,
} from "./fields";

type Errors = Partial<Record<string, string>>;

interface StepProps {
  data: InquiryFormData;
  errors: Errors;
  set: <K extends keyof InquiryFormData>(key: K, value: InquiryFormData[K]) => void;
}

function StepHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-7">
      <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-gold-400/90">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-white leading-tight">
        {title}
      </h2>
      <div className="accent-bar-gold mt-3.5" />
    </div>
  );
}

/* ───────────────────  STEP 01 — LET'S MEET  ─────────────────── */
export function Step01Contact({ data, errors, set }: StepProps) {
  return (
    <div>
      <StepHeader eyebrow="Step 01 — Let's Meet" title="Tell us who you are" />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="fullName"
          label="Full Name"
          value={data.fullName}
          onChange={(v) => set("fullName", v)}
          error={errors.fullName}
          placeholder="Ahmed Mohamed"
          autoComplete="name"
          required
        />
        <TextField
          id="brandName"
          label="Brand / Company Name"
          value={data.brandName}
          onChange={(v) => set("brandName", v)}
          error={errors.brandName}
          placeholder="Your brand"
          autoComplete="organization"
          required
        />
        <TextField
          id="email"
          label="Email Address"
          type="email"
          inputMode="email"
          value={data.email}
          onChange={(v) => set("email", v)}
          error={errors.email}
          placeholder="you@company.com"
          autoComplete="email"
          required
        />
        <TextField
          id="phone"
          label="Phone Number"
          type="tel"
          inputMode="tel"
          value={data.phone}
          onChange={(v) => set("phone", v)}
          error={errors.phone}
          placeholder="+20 100 123 4567"
          autoComplete="tel"
          required
        />
      </div>
    </div>
  );
}

/* ───────────────────  STEP 02 — YOUR PROJECT  ─────────────────── */
export function Step02Project({ data, errors, set }: StepProps) {
  const toggle = (value: string) => {
    const next = data.services.includes(value)
      ? data.services.filter((s) => s !== value)
      : [...data.services, value];
    set("services", next);
  };

  return (
    <div>
      <StepHeader eyebrow="Step 02 — Your Project" title="What do you need help with?" />
      <div className="space-y-6">
        <MultiOptionGrid
          legend="Select all that apply"
          options={SERVICE_OPTIONS}
          selected={data.services}
          onToggle={toggle}
          error={errors.services}
          columns={2}
          required
        />
        <TextAreaField
          id="projectDescription"
          label="Tell us about your project"
          value={data.projectDescription}
          onChange={(v) => set("projectDescription", v)}
          error={errors.projectDescription}
          placeholder="What do you need, where are you now, what are your goals, any challenges or ideas you already have…"
          rows={6}
          maxLength={3000}
          required
        />
      </div>
    </div>
  );
}

/* ───────────────────  STEP 03 — PROJECT DETAILS  ─────────────────── */
export function Step03Details({ data, errors, set }: StepProps) {
  return (
    <div>
      <StepHeader eyebrow="Step 03 — Project Details" title="Scope & ambitions" />
      <div className="space-y-6">
        <SingleOptionGrid
          legend="What is your approximate budget?"
          options={BUDGET_OPTIONS}
          value={data.budget}
          onSelect={(v) => set("budget", v)}
          error={errors.budget}
          columns={3}
          required
        />
        <SingleOptionGrid
          legend="When would you like to start?"
          options={TIMELINE_OPTIONS}
          value={data.timeline}
          onSelect={(v) => set("timeline", v)}
          error={errors.timeline}
          columns={3}
          required
        />
        <SingleOptionGrid
          legend="What is the main goal of this project?"
          options={GOAL_OPTIONS}
          value={data.mainGoal}
          onSelect={(v) => set("mainGoal", v)}
          error={errors.mainGoal}
          columns={2}
          required
        />
      </div>
    </div>
  );
}

/* ───────────────────  STEP 04 — FINAL DETAILS  ─────────────────── */
export function Step04Final({ data, errors, set }: StepProps) {
  return (
    <div>
      <StepHeader eyebrow="Step 04 — Final Details" title="Almost there" />
      <div className="space-y-6">
        <SingleOptionGrid
          legend="How did you hear about CashBack?"
          options={SOURCE_OPTIONS}
          value={data.source}
          onSelect={(v) => set("source", v)}
          error={errors.source}
          columns={3}
          required
        />
        <TextAreaField
          id="additionalNotes"
          label="Anything else we should know? (optional)"
          value={data.additionalNotes}
          onChange={(v) => set("additionalNotes", v)}
          placeholder="Links, references, timing constraints, anything on your mind…"
          rows={4}
          maxLength={2000}
        />
      </div>
    </div>
  );
}
