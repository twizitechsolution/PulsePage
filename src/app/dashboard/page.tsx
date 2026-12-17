"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { Users, MousePointerClick, Send, CheckCircle2, Circle, ArrowRight, Plus, Edit3 } from "lucide-react";
import { TrendChart } from "@/components/ui/TrendChart";

interface AnalyticsData {
  summary: {
    visitors: number;
    joinClicks: number;
    joinRequests: number;
    confirmedJoins: number;
    metaAccepted: number;
  };
  trend: { date: string; visits: number; requests: number; joins: number }[];
  pages: { id: string; name: string; slug: string; status: string }[];
}

export default function DashboardPage() {
  const [days, setDays] = useState(7);
  const [selectedPage, setSelectedPage] = useState("");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [series, setSeries] = useState<"visits" | "requests" | "joins">("visits");

  useEffect(() => {
    const to = new Date();
    const from = new Date(to.getTime() - days * 86_400_000);
    apiFetch<AnalyticsData>(
      `/api/analytics?page=${encodeURIComponent(selectedPage)}&from=${from.toISOString()}&to=${to.toISOString()}`,
    )
      .then(setData)
      .catch(() => {});
  }, [days, selectedPage]);

  return (
    <AppShell title="Overview">
      {({ me, openCreate }) => {
        const ws = me.workspace!;
        const s = data?.summary || { visitors: 0, joinClicks: 0, joinRequests: 0, confirmedJoins: 0, metaAccepted: 0 };
        const stepsDone = [
          ws.subdomainCount > 0,
          ws.pageCount > 0,
          ws.trackingUsed > 0,
          (data?.pages || []).some((p) => p.status === "PUBLISHED"),
        ].filter(Boolean).length;

        const ctr = s.visitors > 0 ? Math.round((s.joinClicks / s.visitors) * 100) : 0;
        const reqRate = s.joinClicks > 0 ? Math.round((s.joinRequests / s.joinClicks) * 100) : 0;
        const capiRate = s.joinRequests > 0 ? Math.round((s.metaAccepted / s.joinRequests) * 100) : 0;

        return (
          <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-[25px] font-extrabold tracking-[-0.03em] text-[var(--pp-ink)]">
                  Workspace Overview
                </h1>
                <p className="mt-0.5 text-xs text-[var(--pp-muted)]">
                  Welcome back, {me.user?.name || "Creator"} · Conversion performance for {days === 1 ? "today" : `the last ${days} days`}.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-[10px] border border-[var(--pp-border)] bg-[var(--pp-surface)] p-1">
                  {[
                    { label: "Today", d: 1 },
                    { label: "7 days", d: 7 },
                    { label: "30 days", d: 30 },
                  ].map((opt) => (
                    <button
                      key={opt.d}
                      type="button"
                      onClick={() => setDays(opt.d)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                        days === opt.d
                          ? "bg-[var(--pp-accent)] text-white"
                          : "text-[var(--pp-muted)] hover:text-[var(--pp-ink)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <select
                  value={selectedPage}
                  onChange={(e) => setSelectedPage(e.target.value)}
                  className="rounded-[10px] border border-[var(--pp-border)] bg-[var(--pp-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--pp-ink)] outline-none"
                >
                  <option value="">All landing pages</option>
                  {(data?.pages || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 4 Executive KPI Cards with Funnel Conversion Badges */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Visitors", val: s.visitors, sub: "Unique landing sessions", icon: Users, hl: false },
                { label: "Join clicks", val: s.joinClicks, sub: `${ctr}% click-through rate`, icon: MousePointerClick, hl: false },
                { label: "Telegram requests", val: s.joinRequests, sub: `${reqRate}% click-to-request`, icon: Send, hl: true },
                { label: "Meta accepted", val: s.metaAccepted, sub: `${capiRate}% CAPI delivery`, icon: CheckCircle2, hl: false },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className={`rounded-2xl border p-5 ${
                      kpi.hl
                        ? "border-[var(--pp-accent-border)] bg-[var(--pp-accent-soft)]"
                        : "border-[var(--pp-border)] bg-[var(--pp-surface)]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[var(--pp-muted)]">
                      <span>{kpi.label}</span>
                      <Icon className="h-4 w-4 text-[var(--pp-accent)]" />
                    </div>
                    <div
                      className={`mt-2 text-[28px] font-extrabold tabular-nums tracking-tight ${
                        kpi.hl ? "text-[var(--pp-accent)]" : "text-[var(--pp-ink)]"
                      }`}
                    >
                      {kpi.val.toLocaleString("en-IN")}
                    </div>
                    <div className="mt-1 text-[11px] font-medium text-[var(--pp-muted)]">{kpi.sub}</div>
                  </div>
                );
              })}
            </div>

            {/* Bento Analytics + Setup */}
            <div className="grid gap-5 lg:grid-cols-3">
              <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5 lg:col-span-2">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[var(--pp-ink)]">Conversion Timeline</h2>
                    <p className="text-[11px] text-[var(--pp-muted)]">Daily visits, Telegram join requests, and confirmed joins</p>
                  </div>
                  <div className="flex gap-1.5">
                    {(["visits", "requests", "joins"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setSeries(k)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition ${
                          series === k
                            ? "bg-[var(--pp-accent)] text-white"
                            : "bg-[var(--pp-surface-subtle)] text-[var(--pp-muted)] hover:text-[var(--pp-ink)]"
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
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[var(--pp-ink)]">Launch Readiness</h2>
                  <span className="rounded-full bg-[var(--pp-accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--pp-accent)]">
                    {stepsDone} / 4
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-xs">
                  {[
                    { done: ws.subdomainCount > 0, label: "Claim workspace subdomain", href: "/subdomains" },
                    { done: ws.pageCount > 0, label: "Create landing page", href: "/pages" },
                    { done: ws.trackingUsed > 0, label: "Enable Smart Tracking", href: "/connections" },
                    { done: (data?.pages || []).some((p) => p.status === "PUBLISHED"), label: "Publish live URL", href: "/pages" },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="flex items-center justify-between rounded-xl border border-[var(--pp-border)] px-3 py-2.5 transition hover:bg-[var(--pp-surface-subtle)]"
                    >
                      <span className={`inline-flex items-center gap-2 ${item.done ? "line-through text-[var(--pp-muted)]" : "font-semibold text-[var(--pp-ink)]"}`}>
                        {item.done ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--pp-success)]" /> : <Circle className="h-3.5 w-3.5 text-[var(--pp-muted)]" />}
                        <span>{item.label}</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--pp-muted)]" />
                    </Link>
                  ))}
                </div>
                <Link
                  href="/analytics"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--pp-accent)] hover:underline"
                >
                  Open full attribution report <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Landing Pages Table */}
            <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[var(--pp-ink)]">Active Landing Pages ({ws.pageCount})</h2>
                <Link href="/pages" className="text-xs font-semibold text-[var(--pp-accent)] hover:underline">
                  Manage all →
                </Link>
              </div>
              {data?.pages && data.pages.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--pp-border)] text-[10.5px] uppercase tracking-wider text-[var(--pp-muted)]">
                      <tr>
                        <th className="py-2.5 pr-4">Page Name</th>
                        <th className="py-2.5 pr-4">Path</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--pp-border)]">
                      {data.pages.slice(0, 6).map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 pr-4 font-bold text-[var(--pp-ink)]">{p.name}</td>
                          <td className="py-3 pr-4 font-mono text-[11px] text-[var(--pp-muted)]">/{p.slug}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                p.status === "PUBLISHED"
                                  ? "bg-[var(--pp-success-soft)] text-[var(--pp-success)]"
                                  : "bg-[var(--pp-surface-subtle)] text-[var(--pp-muted)]"
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <Link
                              href={`/editor/${p.id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--pp-border)] px-2.5 py-1 text-[11px] font-semibold hover:bg-[var(--pp-surface-subtle)]"
                            >
                              <Edit3 className="h-3 w-3" /> Studio
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex items-center gap-1.5 rounded-[9px] bg-[var(--pp-accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--pp-accent-hover)]"
                >
                  <Plus className="h-4 w-4" /> Create your first page
                </button>
              )}
            </div>
          </div>
        );
      }}
    </AppShell>
  );
}
