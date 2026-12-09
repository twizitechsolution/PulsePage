"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { Download, Lock } from "lucide-react";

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
  const [days, setDays] = useState(7);
  const [pageId, setPageId] = useState("");
  const [data, setData] = useState<AnalyticsResp | null>(null);

  useEffect(() => {
    const to = new Date();
    const from = new Date(to.getTime() - days * 86_400_000);
    apiFetch<AnalyticsResp>(
      `/api/analytics?page=${encodeURIComponent(pageId)}&from=${from.toISOString()}&to=${to.toISOString()}`,
    )
      .then(setData)
      .catch(() => {});
  }, [days, pageId]);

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

  return (
    <AppShell title="Analytics">
      {() => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold">Conversion Analytics</h1>
              <p className="text-xs text-slate-500">
                Separate tracking for visitors, button clicks, Telegram join requests, confirmed joins, and Meta CAPI delivery.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[1, 7, 30, 90].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    days === d ? "bg-[#EA580C] text-white" : "border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  }`}
                >
                  {d === 1 ? "Today" : `${d}d`}
                </button>
              ))}
              <select
                value={pageId}
                onChange={(e) => setPageId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <option value="">All landing pages</option>
                {(data?.pages || []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {data?.plan.csvExport && (
                <a
                  href="/api/export"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </a>
              )}
            </div>
          </div>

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
              <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-semibold text-slate-500">{k.label}</div>
                <div className="mt-1 text-2xl font-extrabold">{k.val}</div>
                {k.sub && <div className="mt-1 text-[10px] text-slate-400">{k.sub}</div>}
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-bold">Devices</h2>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div className="text-lg font-extrabold">{data?.devices.mobile ?? 0}</div>
                  <div className="text-slate-500">Mobile</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div className="text-lg font-extrabold">{data?.devices.desktop ?? 0}</div>
                  <div className="text-slate-500">Desktop</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div className="text-lg font-extrabold">{data?.devices.tablet ?? 0}</div>
                  <div className="text-slate-500">Tablet</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-bold">Sources & UTM Campaigns</h2>
              {!data?.plan.utmReports ? (
                <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                  <span>UTM &amp; source attribution is unlocked on Growth and Business Pro plans.</span>
                </p>
              ) : data.sources.length === 0 ? (
                <p className="mt-4 text-xs text-slate-400">No UTM traffic recorded yet.</p>
              ) : (
                <div className="mt-3 space-y-2 text-xs">
                  {data.sources.map((src) => (
                    <div key={src.source} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800">
                      <span className="font-semibold">{src.source}</span>
                      <span>
                        {src.visits} visits · {src.requests} requests
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold">Event Delivery Trail</h2>
            {data?.events && data.events.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="py-2 pr-4">Time</th>
                      <th className="py-2 pr-4">Page</th>
                      <th className="py-2 pr-4">Type</th>
                      <th className="py-2 pr-4">Telegram User</th>
                      <th className="py-2 pr-4">Meta Event</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-slate-800">
                    {data.events.map((ev) => (
                      <tr key={ev.id}>
                        <td className="py-2 pr-4 text-slate-500">{new Date(ev.createdAt).toLocaleString()}</td>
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
              <p className="text-xs text-slate-400">No join clicks or Telegram join requests recorded yet.</p>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
