"use client";

import { useState, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, AlertTriangle } from "lucide-react";
import type { InquiryFormData } from "@/types";
import {
  inquiryStep1Schema,
  inquiryStep2Schema,
  inquiryStep3Schema,
  inquiryStep4Schema,
  inquiryFormSchema,
} from "@/lib/validations";
import { StepProgress } from "./StepProgress";
import {
  Step01Contact,
  Step02Project,
  Step03Details,
  Step04Final,
} from "./steps";
import { SuccessScreen } from "./SuccessScreen";
import { LiveSummary } from "./LiveSummary";
import type { ZodTypeAny } from "zod";

const TOTAL_STEPS = 4;

const EMPTY: InquiryFormData = {
  fullName: "",
  email: "",
  phone: "",
  brandName: "",
  services: [],
  projectDescription: "",
  budget: "",
  timeline: "",
  mainGoal: "",
  source: "",
  additionalNotes: "",
};

const STEP_SCHEMAS: Record<number, ZodTypeAny> = {
  1: inquiryStep1Schema,
  2: inquiryStep2Schema,
  3: inquiryStep3Schema,
  4: inquiryStep4Schema,
};

type Errors = Partial<Record<string, string>>;

export function MultiStepInquiryForm() {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [data, setData] = useState<InquiryFormData>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submittedRef = useRef(false); // hard guard against duplicate submits

  const set = useCallback(
    <K extends keyof InquiryFormData>(key: K, value: InquiryFormData[K]) => {
      setData((prev) => ({ ...prev, [key]: value }));
      // Clear the error for a field as soon as the user edits it.
      setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    },
    []
  );

  const validateStep = useCallback(
    (targetStep: number): boolean => {
      const schema = STEP_SCHEMAS[targetStep];
      const result = schema.safeParse(data);
      if (result.success) {
        setErrors({});
        return true;
      }
      const fieldErrors = result.error.flatten().fieldErrors;
      const next: Errors = {};
      for (const key of Object.keys(fieldErrors)) {
        const msg = fieldErrors[key as keyof typeof fieldErrors]?.[0];
        if (msg) next[key] = msg;
      }
      setErrors(next);
      return false;
    },
    [data]
  );

  const goNext = useCallback(() => {
    if (!validateStep(step)) return;
    setDirection(1);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  }, [step, validateStep]);

  const goBack = useCallback(() => {
    setDirection(-1);
    setErrors({});
    setStep((s) => Math.max(s - 1, 1));
  }, []);

  const submit = useCallback(async () => {
    if (submitting || submittedRef.current) return; // prevent duplicates
    if (!validateStep(4)) return;

    // Final full-schema safety net before hitting the server.
    const full = inquiryFormSchema.safeParse(data);
    if (!full.success) {
      const fieldErrors = full.error.flatten().fieldErrors;
      const firstKey = Object.keys(fieldErrors)[0];
      // Jump the user back to the earliest step that has an error.
      const stepOf: Record<string, number> = {
        fullName: 1, email: 1, phone: 1, brandName: 1,
        services: 2, projectDescription: 2,
        budget: 3, timeline: 3, mainGoal: 3,
        source: 4, additionalNotes: 4,
      };
      if (firstKey && stepOf[firstKey]) setStep(stepOf[firstKey]);
      const next: Errors = {};
      for (const key of Object.keys(fieldErrors)) {
        const msg = fieldErrors[key as keyof typeof fieldErrors]?.[0];
        if (msg) next[key] = msg;
      }
      setErrors(next);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(full.data),
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Something went wrong. Please try again.");
      }

      submittedRef.current = true;
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      // Note: we deliberately keep all entered data intact on failure.
    } finally {
      setSubmitting(false);
    }
  }, [submitting, validateStep, data]);

  // Enter advances / submits, except inside a textarea.
  const onKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
      e.preventDefault();
      if (step < TOTAL_STEPS) goNext();
      else submit();
    }
  };

  if (submitted) {
    return (
      <div className="glass-main-card w-full max-w-2xl rounded-[28px] p-8 sm:p-12">
        <SuccessScreen brandName={data.brandName} />
      </div>
    );
  }

  const variants = {
    enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 40 : -40 }),
    center: { opacity: 1, x: 0 },
    exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -40 : 40 }),
  };

  return (
    <div className="glass-main-card w-full max-w-5xl rounded-[28px] overflow-hidden">
      <div className="grid lg:grid-cols-[1.55fr_1fr]">
        {/* ── Form column ── */}
        <div className="p-6 sm:p-9 lg:p-10">
          <StepProgress current={step} total={TOTAL_STEPS} />

          <form
            onSubmit={(e) => e.preventDefault()}
            onKeyDown={onKeyDown}
            className="mt-8"
            noValidate
          >
            <div className="relative min-h-[340px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  {step === 1 && <Step01Contact data={data} errors={errors} set={set} />}
                  {step === 2 && <Step02Project data={data} errors={errors} set={set} />}
                  {step === 3 && <Step03Details data={data} errors={errors} set={set} />}
                  {step === 4 && <Step04Final data={data} errors={errors} set={set} />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Submission error banner */}
            <AnimatePresence>
              {submitError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                  role="alert"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Navigation ── */}
            <div className="mt-8 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={goBack}
                disabled={step === 1 || submitting}
                className="btn-ghost focus-gold inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-gray-300 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {step < TOTAL_STEPS ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="btn-gold-glow focus-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold uppercase tracking-wider"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  disabled={submitting}
                  aria-busy={submitting}
                  className="btn-gold-glow focus-gold inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold uppercase tracking-wider"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Let&apos;s Make It Happen
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* ── Brand / live-summary column ── */}
        <LiveSummary data={data} step={step} />
      </div>
    </div>
  );
}
