"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Mail, Phone, Building2, User, Target, Wallet, Clock,
  Radio, FileText, StickyNote, Calendar, Trash2, Loader2, Check,
} from "lucide-react";
import type { Lead, LeadStatus } from "@/types";
import { LEAD_STATUSES, STATUS_STYLES } from "@/lib/constants";
import { StatusBadge } from "./StatusBadge";
import { formatFullDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function LeadDetailModal({
  lead,
  onClose,
  onUpdated,
  onDeleted,
}: {
  lead: Lead;
  onClose: () => void;
  onUpdated: (lead: Lead) => void;
  onDeleted: (id: string) => void;
}) {
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changeStatus = async (next: LeadStatus) => {
    if (next === status || saving) return;
    const prev = status;
    setStatus(next);
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Update failed");
      onUpdated(json.lead);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 1600);
    } catch (e) {
      setStatus(prev); // revert on failure
      setError(e instanceof Error ? e.message : "Failed to update status");
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Delete failed");
      onDeleted(lead.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete lead");
      setDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.98 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={`Lead details for ${lead.fullName}`}
          className="glass-main-card max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-t-[28px] sm:rounded-[28px]"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#F6E29C] to-[#9B7517] text-sm font-bold text-black">
                {lead.fullName.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")}
              </span>
              <div>
                <h2 className="font-heading text-xl font-bold text-white">{lead.fullName}</h2>
                <p className="text-sm text-gold-200/80">{lead.brandName}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="btn-ghost focus-gold flex h-9 w-9 items-center justify-center rounded-full text-gray-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="max-h-[calc(92vh-210px)] overflow-y-auto px-6 py-6 sm:px-8">
            {/* Status control */}
            <Section title="Status">
              <div className="flex flex-wrap gap-2">
                {LEAD_STATUSES.map((s) => {
                  const active = status === s;
                  const st = STATUS_STYLES[s];
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={saving}
                      onClick={() => changeStatus(s)}
                      className={cn(
                        "focus-gold rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all disabled:opacity-60",
                        active
                          ? cn(st.bg, st.border, st.text, "ring-1 ring-inset ring-white/10")
                          : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
                      )}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 h-4 text-xs">
                {saving && (
                  <span className="inline-flex items-center gap-1.5 text-gray-500">
                    <Loader2 className="h-3 w-3 animate-spin" /> Saving…
                  </span>
                )}
                {justSaved && !saving && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <Check className="h-3 w-3" /> Status updated
                  </span>
                )}
              </div>
            </Section>

            {/* Contact */}
            <Section title="Contact">
              <Field icon={User} label="Name" value={lead.fullName} />
              <Field icon={Mail} label="Email" value={lead.email} href={`mailto:${lead.email}`} />
              <Field icon={Phone} label="Phone" value={lead.phone} href={`tel:${lead.phone}`} />
              <Field icon={Building2} label="Brand / Company" value={lead.brandName} gold />
            </Section>

            {/* Project */}
            <Section title="Project">
              <div className="mb-4">
                <FieldLabel icon={FileText} label="Services" />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {lead.services.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2.5 py-1 text-xs text-gold-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <FieldLabel icon={FileText} label="Project Description" />
                <p className="mt-2 whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-black/20 p-4 text-sm leading-relaxed text-gray-300">
                  {lead.projectDescription}
                </p>
              </div>
              <Field icon={Target} label="Main Goal" value={lead.mainGoal} />
            </Section>

            {/* Business */}
            <Section title="Business">
              <Field icon={Wallet} label="Budget" value={lead.budget} gold />
              <Field icon={Clock} label="Timeline" value={lead.timeline} />
              <Field icon={Radio} label="Heard About CashBack" value={lead.source} />
            </Section>

            {/* Additional */}
            {lead.additionalNotes && (
              <Section title="Additional">
                <FieldLabel icon={StickyNote} label="Additional Notes" />
                <p className="mt-2 whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-black/20 p-4 text-sm leading-relaxed text-gray-300">
                  {lead.additionalNotes}
                </p>
              </Section>
            )}

            <Section title="Meta">
              <Field icon={Calendar} label="Submitted" value={formatFullDateTime(lead.createdAt)} />
            </Section>

            {error && (
              <p role="alert" className="mt-2 text-sm text-rose-400">
                {error}
              </p>
            )}
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] px-6 py-4 sm:px-8">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              Current: <StatusBadge status={status} size="sm" />
            </div>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="btn-ghost focus-gold inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium text-rose-300/90 hover:border-rose-500/40 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Delete permanently?</span>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                  className="btn-ghost focus-gold rounded-full px-3 py-2 text-xs text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={doDelete}
                  disabled={deleting}
                  className="focus-gold inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
                >
                  {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  Confirm
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-400/80">
        {title}
      </h3>
      {children}
    </section>
  );
}

function FieldLabel({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-gray-500">
      <Icon className="h-3.5 w-3.5 text-gray-600" />
      {label}
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  value,
  href,
  gold,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  href?: string;
  gold?: boolean;
}) {
  return (
    <div className="mb-3 flex items-start justify-between gap-4 border-b border-white/[0.04] pb-3 last:border-0">
      <FieldLabel icon={Icon} label={label} />
      {href ? (
        <a
          href={href}
          className={cn(
            "text-right text-sm font-medium hover:underline",
            gold ? "text-gold-300" : "text-gray-200"
          )}
        >
          {value}
        </a>
      ) : (
        <span
          className={cn(
            "text-right text-sm font-medium",
            gold ? "text-gold-300" : "text-gray-200"
          )}
        >
          {value}
        </span>
      )}
    </div>
  );
}
