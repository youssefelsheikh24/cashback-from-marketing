"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Bell, Loader2 } from "lucide-react";
import type { Lead, NotificationItem } from "@/types";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { StatsOverview } from "@/components/admin/StatsOverview";
import { FilterBar } from "@/components/admin/FilterBar";
import { LeadsTable } from "@/components/admin/LeadsTable";
import { LeadDetailModal } from "@/components/admin/LeadDetailModal";

function Dashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [adminName, setAdminName] = useState("CashBack Admin");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({ total: 0 });
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");

  const [selected, setSelected] = useState<Lead | null>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [connected, setConnected] = useState(false);
  const [highlightIds, setHighlightIds] = useState<Set<string>>(new Set());
  const [alertsOn, setAlertsOn] = useState(false);
  const [exporting, setExporting] = useState(false);

  /* ── Data fetching ── */
  const fetchLeads = useCallback(async () => {
    const p = new URLSearchParams();
    if (debouncedQuery) p.set("q", debouncedQuery);
    if (statusFilter) p.set("status", statusFilter);
    p.set("sort", sort);
    try {
      const res = await fetch(`/api/leads?${p.toString()}`, { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const json = await res.json();
      if (json.success) {
        setLeads(json.leads);
        setStats(json.stats);
      }
    } catch {
      /* keep existing data on transient network error */
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, statusFilter, sort, router]);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (json.success) {
        setNotifications(json.notifications);
        setUnreadCount(json.unreadCount);
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Keep the latest fetchers in refs so the SSE handler never goes stale.
  const fetchLeadsRef = useRef(fetchLeads);
  const fetchNotifsRef = useRef(fetchNotifications);
  useEffect(() => {
    fetchLeadsRef.current = fetchLeads;
    fetchNotifsRef.current = fetchNotifications;
  }, [fetchLeads, fetchNotifications]);

  /* ── Auth identity ── */
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.user?.name && setAdminName(j.user.name))
      .catch(() => {});
  }, []);

  /* ── Debounce search ── */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  /* ── Re-fetch on filter change ── */
  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  /* ── Realtime SSE ── */
  useEffect(() => {
    setAlertsOn(
      typeof Notification !== "undefined" && Notification.permission === "granted"
    );

    const es = new EventSource("/api/notifications/sse");

    es.addEventListener("connected", () => setConnected(true));
    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false); // browser auto-reconnects

    es.onmessage = (evt) => {
      try {
        const payload = JSON.parse(evt.data);
        if (payload.type === "NEW_LEAD") {
          fetchLeadsRef.current();
          fetchNotifsRef.current();
          const id = payload.lead?.id as string | undefined;
          if (id) {
            setHighlightIds((prev) => new Set(prev).add(id));
            setTimeout(() => {
              setHighlightIds((prev) => {
                const next = new Set(prev);
                next.delete(id);
                return next;
              });
            }, 8000);
          }
          // Optional browser notification (only if already granted)
          if (
            typeof Notification !== "undefined" &&
            Notification.permission === "granted"
          ) {
            const name = payload.lead?.fullName || "A new client";
            new Notification("New CashBack Lead", {
              body: `${name} · ${payload.notification?.brand ?? ""}`,
              icon: "/logo.png",
            });
          }
        } else if (payload.type === "STATUS_UPDATE") {
          fetchLeadsRef.current();
        }
      } catch {
        /* ignore malformed event */
      }
    };

    return () => es.close();
  }, []);

  /* ── Deep-link: open a lead from ?leadId= (email "View Lead" links) ── */
  const handledDeepLink = useRef(false);
  useEffect(() => {
    const leadId = searchParams.get("leadId");
    if (!leadId || handledDeepLink.current) return;
    handledDeepLink.current = true;
    (async () => {
      try {
        const res = await fetch(`/api/leads/${leadId}`, { cache: "no-store" });
        const json = await res.json();
        if (json.success) setSelected(json.lead);
      } catch {
        /* ignore */
      } finally {
        router.replace("/admin");
      }
    })();
  }, [searchParams, router]);

  /* ── Notification actions ── */
  const markRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => {});
  };

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    }).catch(() => {});
  };

  const viewLeadFromNotification = async (leadId: string, notificationId: string) => {
    markRead(notificationId);
    try {
      const res = await fetch(`/api/leads/${leadId}`, { cache: "no-store" });
      const json = await res.json();
      if (json.success) setSelected(json.lead);
    } catch {
      /* ignore */
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  };

  const exportCsv = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const p = new URLSearchParams();
      if (debouncedQuery) p.set("q", debouncedQuery);
      if (statusFilter) p.set("status", statusFilter);
      p.set("sort", sort);
      const res = await fetch(`/api/leads/export?${p.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cashback-leads-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      /* ignore — button re-enables */
    } finally {
      setExporting(false);
    }
  };

  const enableAlerts = async () => {
    if (typeof Notification === "undefined") return;
    const perm = await Notification.requestPermission();
    setAlertsOn(perm === "granted");
  };

  return (
    <div className="min-h-screen bg-[#050508]">
      <AdminHeader
        adminName={adminName}
        connected={connected}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkRead={markRead}
        onMarkAllRead={markAllRead}
        onViewLead={viewLeadFromNotification}
        onLogout={logout}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              Leads Overview
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Every project inquiry, captured and ready to convert.
            </p>
          </div>
          {!alertsOn && (
            <button
              type="button"
              onClick={enableAlerts}
              className="btn-ghost focus-gold inline-flex items-center gap-2 self-start rounded-full px-4 py-2.5 text-xs font-medium text-gray-300 hover:text-gold-300 sm:self-auto"
            >
              <Bell className="h-3.5 w-3.5 text-gold-400" />
              Enable desktop alerts
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="mb-6">
          <StatsOverview
            stats={stats}
            activeStatus={statusFilter}
            onSelectStatus={setStatusFilter}
          />
        </div>

        {/* Filters */}
        <div className="mb-4">
          <FilterBar
            query={query}
            onQuery={setQuery}
            sort={sort}
            onSort={setSort}
            resultCount={leads.length}
            onExport={exportCsv}
            exporting={exporting}
          />
        </div>

        {/* Table */}
        {loading ? (
          <div className="glass-inset-card flex items-center justify-center rounded-2xl py-24 text-gray-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-400" />
            Loading leads…
          </div>
        ) : (
          <LeadsTable leads={leads} highlightIds={highlightIds} onOpen={setSelected} />
        )}
      </main>

      {selected && (
        <LeadDetailModal
          lead={selected}
          onClose={() => setSelected(null)}
          onUpdated={(updated) => {
            setSelected(updated);
            setLeads((prev) =>
              prev.map((l) => (l.id === updated.id ? updated : l))
            );
            fetchLeads();
          }}
          onDeleted={(id) => {
            setSelected(null);
            setLeads((prev) => prev.filter((l) => l.id !== id));
            fetchLeads();
            fetchNotifications();
          }}
        />
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#050508] text-gray-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-400" />
          Loading…
        </div>
      }
    >
      <Dashboard />
    </Suspense>
  );
}
