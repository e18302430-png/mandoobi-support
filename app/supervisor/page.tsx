"use client";

import { useCallback, useEffect, useState } from "react";

type Report = {
  id: string;
  created_at: string;
  domain_label: string;
  issue_label: string;
  severity: string;
  confidence: number;
  neighborhood: string;
  street: string | null;
  status: "pending" | "approved" | "rejected";
  worker_name: string;
  vehicle_label: string;
  notes: string | null;
};

const TABS: { key: string; label: string }[] = [
  { key: "pending", label: "بانتظار الاعتماد" },
  { key: "approved", label: "معتمدة" },
  { key: "rejected", label: "مرفوضة" },
  { key: "all", label: "الكل" },
];

const SEVERITY_STYLE: Record<string, string> = {
  عالية: "bg-nabd-red text-white",
  متوسطة: "bg-nabd-olive text-white",
  منخفضة: "bg-foreground/20 text-foreground",
};

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "الآن";
  if (mins < 60) return `منذ ${mins} د`;
  const hrs = Math.floor(mins / 60);
  return `منذ ${hrs} س`;
}

export default function SupervisorPage() {
  const [tab, setTab] = useState("pending");
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (status: string) => {
    const res = await fetch(`/api/reports?status=${status}`);
    const data = await res.json();
    setReports(data.reports ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    // Polling fetch: setState happens after the awaited response, not
    // synchronously during this effect — intentional, not a render loop.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(tab);
    const interval = setInterval(() => load(tab), 3000);
    return () => clearInterval(interval);
  }, [tab, load]);

  const changeTab = useCallback((key: string) => {
    setLoading(true);
    setTab(key);
  }, []);

  const review = useCallback(
    async (id: string, status: "approved" | "rejected") => {
      setBusyId(id);
      await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reviewer: "ضابط الارتباط" }),
      });
      await load(tab);
      setBusyId(null);
    },
    [load, tab]
  );

  const pendingCount = tab === "pending" ? reports.length : null;

  return (
    <main className="flex flex-1 flex-col bg-background">
      <header className="border-b border-border bg-nabd-teal px-6 py-4 text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div>
            <div className="text-xs font-bold text-nabd-gold">نَبْض</div>
            <h1 className="text-xl font-extrabold">لوحة أمانة المنطقة الشرقية</h1>
          </div>
          {pendingCount !== null && (
            <div className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold">
              {pendingCount} بانتظار الاعتماد
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto w-full max-w-4xl px-6 py-4">
        <div className="mb-4 flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => changeTab(t.key)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition ${
                tab === t.key
                  ? "bg-nabd-teal text-white"
                  : "bg-card text-foreground/60 hover:bg-border"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && <p className="text-sm text-foreground/50">جارٍ التحميل...</p>}

        {!loading && reports.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-foreground/50">
            لا توجد بلاغات في هذا القسم حالياً.
          </div>
        )}

        <div className="flex flex-col gap-3">
          {reports.map((r) => (
            <div
              key={r.id}
              className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/reports/${r.id}/image`}
                alt={r.issue_label}
                className="h-24 w-24 shrink-0 rounded-lg bg-foreground/10 object-cover"
              />

              <div className="flex-1 min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      SEVERITY_STYLE[r.severity] ?? "bg-foreground/20"
                    }`}
                  >
                    {r.severity}
                  </span>
                  <span className="text-xs text-foreground/50">
                    {r.domain_label}
                  </span>
                </div>
                <div className="mb-1 truncate text-lg font-bold text-foreground">
                  {r.issue_label}
                </div>
                <div className="mb-2 text-xs text-foreground/60">
                  {r.neighborhood} · {r.vehicle_label} · {timeAgo(r.created_at)} ·
                  {" "}ثقة {r.confidence}٪
                </div>

                {r.status === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => review(r.id, "approved")}
                      disabled={busyId === r.id}
                      className="rounded-lg bg-nabd-green px-4 py-1.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
                    >
                      اعتماد
                    </button>
                    <button
                      onClick={() => review(r.id, "rejected")}
                      disabled={busyId === r.id}
                      className="rounded-lg border border-border px-4 py-1.5 text-sm font-bold text-foreground/70 transition hover:bg-border disabled:opacity-50"
                    >
                      رفض
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-bold text-foreground/50">
                    {r.status === "approved" ? "✓ معتمد" : "✕ مرفوض"}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
