"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { Plus, Trash2, ExternalLink, Edit3, Zap } from "lucide-react";

interface PageRow {
  id: string;
  name: string;
  slug: string;
  status: string;
  trackingMode: string;
  subdomain: { name: string };
  customDomain?: { host: string; status: string } | null;
  connection?: { label: string; conversionEvent: string } | null;
}

export default function PagesListPage() {
  const [pages, setPages] = useState<PageRow[]>([]);
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  async function loadPages() {
    const res = await apiFetch<{ pages: PageRow[] }>("/api/pages");
    setPages(res.pages);
  }

  useEffect(() => {
    loadPages().catch(() => {});
  }, []);

  async function handleTrash(id: string, reloadMe: () => Promise<void>) {
    await apiFetch(`/api/pages/${id}`, { method: "DELETE" });
    await loadPages();
    await reloadMe();
  }

  return (
    <AppShell title="Landing pages">
      {({ me, reloadMe, openCreate }) => {
        const ws = me.workspace!;
        const filtered = pages.filter((p) => filter === "ALL" || p.status === filter);

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold">Landing Pages</h1>
                <p className="text-xs text-slate-500">
                  {ws.planName} plan · {ws.pageCount} of {ws.pageLimit >= 1000 ? "∞" : ws.pageLimit} pages used ·{" "}
                  Smart Tracking {ws.trackingUsed} / {ws.trackingSlots}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/trash"
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                >
                  Deleted items
                </Link>
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C2410C]"
                >
                  <Plus className="h-4 w-4" /> Create a page
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              {(["ALL", "PUBLISHED", "DRAFT"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
                    filter === tab
                      ? "bg-[#EA580C] text-white"
                      : "border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {tab === "ALL" ? "All" : tab === "PUBLISHED" ? "Live" : "Draft"}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                <p className="text-sm font-semibold">No landing pages here yet.</p>
                <p className="mt-1 text-xs text-slate-500">Launch your first tracked Telegram page in under a minute.</p>
                <button
                  type="button"
                  onClick={openCreate}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-4 w-4" /> Create a page
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold">{p.name}</h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            p.status === "PUBLISHED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {p.status === "PUBLISHED" ? "Live" : "Draft"}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        /p/{p.subdomain.name}/{p.slug}
                      </div>
                      {p.trackingMode === "TELEGRAM" && (
                        <div className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#FFF1EA] px-2 py-1 text-[11px] font-semibold text-[#C2410C] dark:bg-[#431407]/60 dark:text-[#FDBA74]">
                          <Zap className="h-3 w-3" /> Smart Tracking · {p.connection?.conversionEvent || "Subscribe"}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/editor/${p.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-[#EA580C]"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </Link>
                        {p.status === "PUBLISHED" && (
                          <a
                            href={`/p/${p.subdomain.name}/${p.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                          >
                            <ExternalLink className="h-3 w-3" /> View
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTrash(p.id, reloadMe)}
                        title="Move to Trash"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }}
    </AppShell>
  );
}
