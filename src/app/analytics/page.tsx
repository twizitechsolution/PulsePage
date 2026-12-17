"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { TrendChart, TrendPoint } from "@/components/ui/TrendChart";
import { Download } from "lucide-react";

interface AnalyticsResp {
  summary: {
    visitors: number;
    joinClicks: number;
    joinRequests: number;
    confirmedJoins: number;
    metaAccepted: number;
    metaPending: number;
    metaFailed: number;
    metaSkipped: number;
  };
  trend: TrendPoint[];
  devices: { desktop: number; mobile: number; tablet: number };
  sources: { source: string; visits: number; requests: number }[];
  events: {
    id: string;
    pageName: string;
    eventType: string;
    telegramUser: string;
    utmSource: string;
    capiEvent: string | null;
    capiStatus: string | null;
    capiError: string | null;
    createdAt: string;
  }[];
  pages: { id: string; name: string }[];
  plan: { tier: string; csvExport: boolean; utmReports: boolean; analyticsDays: number };
}

export default function AnalyticsPage() {
  const [preset, setPreset] = useState<"1" | "yesterday" | "7" | "30" | "90" | "custom">("7");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [pageId, setPageId] = useState("");
  const [series, setSeries] = useState<"visits" | "requests" | "joins">("visits");
  const [data, setData] = useState<AnalyticsResp | null>(null);

  function computeRange() {
    const now = new Date();
    if (preset === "custom" && customFrom && customTo) {
      return { from: new Date(customFrom), to: new Date(`${customTo}T23:59:59`) };
    }
    if (preset === "yesterday") {
      const y = new Date(now.getTime() - 86_400_000);
      const start = new Date(y.getFullYear(), y.getMonth(), y.getDate());
      const end = new Date(y.getFullYear(), y.getMonth(), y.getDate(), 23, 59, 59);
      return { from: start, to: end };
    }
    const days = Number(preset) || 7;
    return { from: new Date(now.getTime() - days * 86_400_000), to: now };
  }

  useEffect(() => {
    if (preset === "custom" && (!customFrom || !customTo)) return;
    const { from, to } = computeRange();
    apiFetch<AnalyticsResp>(
      `/api/analytics?page=${encodeURIComponent(pageId)}&from=${from.toISOString()}&to=${to.toISOString()}`,
    )
      .then(setData)
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, customFrom, customTo, pageId]);

  const s = data?.summary || {
    visitors: 0,
    joinClicks: 0,
    joinRequests: 0,
    confirmedJoins: 0,
    metaAccepted: 0,
    metaPending: 0,
    metaFailed: 0,
    metaSkipped: 0,
  };

  const { from: exportFrom, to: exportTo } = computeRange();
  const exportHref = `/api/export?page=${encodeURIComponent(pageId)}&from=${exportFrom.toISOString()}&to=${exportTo.toISOString()}`;

  const funnelStages = [
    { label: "Visitors", val: s.visitors },
    { label: "Join Clicks", val: s.joinClicks },
    { label: "Telegram Requests", val: s.joinRequests },
    { label: "Confirmed Joins", val: s.confirmedJoins },
    { label: "Meta Accepted", val: s.metaAccepted },
  ];
  const funnelMax = Math.max(1, s.visitors);

  return (
    <AppShell title="Analytics">
      {() => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[25px] font-extrabold tracking-tight">Conversion Analytics</h1>
              <p className="text-xs text-[var(--pp-muted)]">
                Separate tracking for visitors, button clicks, Telegram join requests, confirmed joins, and Meta CAPI delivery.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "1", label: "Today" },
                  { id: "yesterday", label: "Yesterday" },
                  { id: "7", label: "7d" },
                  { id: "30", label: "30d" },
                  { id: "90", label: "90d" },
                  { id: "custom", label: "Custom" },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setPreset(d.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    preset === d.id
                      ? "bg-[var(--pp-accent)] text-white"
                      : "border border-[var(--pp-border)] bg-[var(--pp-surface)]"
                  }`}
                >
                  {d.label}
                </button>
              ))}
              <select
                value={pageId}
                onChange={(e) => setPageId(e.target.value)}
                className="rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] px-3 py-1.5 text-xs"
              >
                <option value="">All landing pages</option>
                {(data?.pages || []).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              {data?.plan.csvExport && (
                <a
                  href={exportHref}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </a>
              )}
            </div>
          </div>

          {preset === "custom" && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-3 text-xs">
              <label className="font-semibold">From:</label>
              <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="rounded-lg border border-[var(--pp-border-strong)] px-2.5 py-1" />
              <label className="font-semibold">To:</label>
              <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="rounded-lg border border-[var(--pp-border-strong)] px-2.5 py-1" />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Visitors", val: s.visitors },
              { label: "Join Clicks", val: s.joinClicks },
              { label: "Telegram Requests", val: s.joinRequests },
              { label: "Confirmed Joins", val: s.confirmedJoins },
              {
                label: "Meta Accepted",
                val: s.metaAccepted,
                sub: `Pending ${s.metaPending} · Failed ${s.metaFailed} · Skipped ${s.metaSkipped}`,
              },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-4">
                <div className="text-xs font-semibold text-[var(--pp-muted)]">{k.label}</div>
                <div className="mt-1 text-2xl font-extrabold tabular-nums">{k.val}</div>
                {k.sub && <div className="mt-1 text-[10px] text-[var(--pp-muted)]">{k.sub}</div>}
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold">Visitors &amp; Joins Over Time</h2>
                <div className="flex gap-1">
                  {(["visits", "requests", "joins"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setSeries(k)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize ${
                        series === k ? "bg-[var(--pp-accent)] text-white" : "bg-[var(--pp-surface-subtle)] text-[var(--pp-muted)]"
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>
              <TrendChart data={data?.trend || []} series={series} />
            </div>

            <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5">
              <h2 className="mb-4 text-sm font-bold">The Journey to Your Community</h2>
              <div className="space-y-3 text-xs">
                {funnelStages.map((st) => {
                  const pct = Math.round((st.val / funnelMax) * 100);
                  return (
                    <div key={st.label}>
                      <div className="mb-1 flex justify-between font-semibold">
                        <span>{st.label}</span>
                        <span className="tabular-nums">{st.val} ({pct}%)</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--pp-surface-subtle)]">
                        <div className="h-full rounded-full bg-[var(--pp-accent)]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5">
              <h2 className="text-sm font-bold">Devices</h2>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-xl bg-[var(--pp-surface-subtle)] p-3">
                  <div className="text-lg font-extrabold tabular-nums">{data?.devices.mobile ?? 0}</div>
                  <div className="text-[var(--pp-muted)]">Mobile</div>
                </div>
                <div className="rounded-xl bg-[var(--pp-surface-subtle)] p-3">
                  <div className="text-lg font-extrabold tabular-nums">{data?.devices.desktop ?? 0}</div>
                  <div className="text-[var(--pp-muted)]">Desktop</div>
                </div>
                <div className="rounded-xl bg-[var(--pp-surface-subtle)] p-3">
                  <div className="text-lg font-extrabold tabular-nums">{data?.devices.tablet ?? 0}</div>
                  <div className="text-[var(--pp-muted)]">Tablet</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5">
              <h2 className="text-sm font-bold">Sources &amp; UTM Campaigns</h2>
              {!data?.plan.utmReports ? (
                <p className="mt-4 text-xs text-[var(--pp-muted)]">
                  UTM &amp; source attribution is unlocked on Growth and Business Pro plans.
                </p>
              ) : data.sources.length === 0 ? (
                <p className="mt-4 text-xs text-[var(--pp-muted)]">No UTM traffic recorded yet.</p>
              ) : (
                <div className="mt-3 space-y-2 text-xs">
                  {data.sources.map((src) => (
                    <div key={src.source} className="flex justify-between rounded-lg bg-[var(--pp-surface-subtle)] px-3 py-2">
                      <span className="font-semibold">{src.source}</span>
                      <span>{src.visits} visits · {src.requests} requests</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5">
            <h2 className="mb-3 text-sm font-bold">Event Delivery Trail</h2>
            {data?.events && data.events.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--pp-border)] text-[var(--pp-muted)]">
                    <tr>
                      <th className="py-2 pr-4">Time</th>
                      <th className="py-2 pr-4">Page</th>
                      <th className="py-2 pr-4">Type</th>
                      <th className="py-2 pr-4">Telegram User</th>
                      <th className="py-2 pr-4">Meta Event</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--pp-border)]">
                    {data.events.map((ev) => (
                      <tr key={ev.id}>
                        <td className="py-2 pr-4 text-[var(--pp-muted)]">{new Date(ev.createdAt).toLocaleString()}</td>
                        <td className="py-2 pr-4 font-medium">{ev.pageName}</td>
                        <td className="py-2 pr-4">{ev.eventType}</td>
                        <td className="py-2 pr-4">{ev.telegramUser}</td>
                        <td className="py-2 pr-4">{ev.capiEvent || "-"}</td>
                        <td className="py-2 font-semibold">{ev.capiStatus || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-[var(--pp-muted)]">No join clicks or Telegram join requests recorded yet.</p>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
