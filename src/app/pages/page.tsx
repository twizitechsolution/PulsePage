"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/ui/ToastProvider";
import { Plus, Trash2, ExternalLink, Edit3, Zap, Copy, Files, EyeOff, Search, BarChart3 } from "lucide-react";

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
  const { toast } = useToast();
  const [pages, setPages] = useState<PageRow[]>([]);
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [search, setSearch] = useState("");
  const [confirmTrash, setConfirmTrash] = useState<PageRow | null>(null);

  async function loadPages() {
    const res = await apiFetch<{ pages: PageRow[] }>("/api/pages");
    setPages(res.pages);
  }

  useEffect(() => {
    loadPages().catch(() => {});
  }, []);

  async function handleTrash(id: string, reloadMe: () => Promise<void>) {
    await apiFetch(`/api/pages/${id}`, { method: "DELETE" });
    setConfirmTrash(null);
    toast("Page moved to Deleted items (kept for 24 hours).", "info");
    await loadPages();
    await reloadMe();
  }

  async function handleDuplicate(id: string, reloadMe: () => Promise<void>) {
    try {
      await apiFetch(`/api/pages/${id}/duplicate`, { method: "POST" });
      toast("Page duplicated as Draft.", "success");
      await loadPages();
      await reloadMe();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not duplicate page", "error");
    }
  }

  async function handleUnpublish(id: string) {
    await apiFetch(`/api/pages/${id}/unpublish`, { method: "POST" });
    toast("Page unpublished and reverted to Draft.", "info");
    await loadPages();
  }

  return (
    <AppShell title="Landing pages">
      {({ me, reloadMe, openCreate }) => {
        const ws = me.workspace!;
        const filtered = pages.filter(
          (p) =>
            (filter === "ALL" || p.status === filter) &&
            (!search || p.name.toLowerCase().includes(search.toLowerCase()) || p.slug.toLowerCase().includes(search.toLowerCase())),
        );

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-[25px] font-extrabold tracking-tight">Landing Pages</h1>
                <p className="text-xs text-[var(--pp-muted)]">
                  {ws.planName} plan · {ws.pageCount} of {ws.pageLimit >= 1000 ? "∞" : ws.pageLimit} pages used ·{" "}
                  Smart Tracking {ws.trackingUsed} / {ws.trackingSlots}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  href="/trash"
                  className="rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--pp-ink-secondary)] hover:bg-[var(--pp-surface-subtle)]"
                >
                  Deleted items
                </Link>
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pp-accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--pp-accent-hover)]"
                >
                  <Plus className="h-4 w-4" /> Create a page
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(["ALL", "PUBLISHED", "DRAFT"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                      filter === tab
                        ? "bg-[var(--pp-accent)] text-white"
                        : "border border-[var(--pp-border)] bg-[var(--pp-surface)] text-[var(--pp-ink-secondary)]"
                    }`}
                  >
                    {tab === "ALL" ? "All" : tab === "PUBLISHED" ? "Live" : "Draft"}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--pp-muted)]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search pages..."
                  className="w-full rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] py-2 pl-8 pr-3 text-xs outline-none focus:border-[var(--pp-accent)]"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-10 text-center">
                <p className="text-sm font-semibold">No landing pages match your filter.</p>
                <p className="mt-1 text-xs text-[var(--pp-muted)]">Launch your first tracked Telegram page in under a minute.</p>
                <button
                  type="button"
                  onClick={openCreate}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--pp-accent)] px-4 py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Create a page
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((p) => {
                  const livePath = `/p/${p.subdomain.name}/${p.slug}`;
                  return (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-bold">{p.name}</h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              p.status === "PUBLISHED"
                                ? "bg-[var(--pp-success-soft)] text-[var(--pp-success)]"
                                : "bg-[var(--pp-surface-subtle)] text-[var(--pp-muted)]"
                            }`}
                          >
                            {p.status === "PUBLISHED" ? "Live" : "Draft"}
                          </span>
                        </div>
                        <div className="mt-1 font-mono text-[11px] text-[var(--pp-muted)]">{livePath}</div>
                        {p.trackingMode === "TELEGRAM" && (
                          <div className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[var(--pp-accent-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--pp-accent)]">
                            <Zap className="h-3 w-3" /> Smart Tracking · {p.connection?.conversionEvent || "Subscribe"}
                          </div>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pp-border)] pt-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            href={`/editor/${p.id}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-[var(--pp-accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--pp-accent-hover)]"
                          >
                            <Edit3 className="h-3 w-3" /> Edit
                          </Link>
                          {p.status === "PUBLISHED" && (
                            <a
                              href={livePath}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--pp-border)] px-2.5 py-1.5 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
                            >
                              <ExternalLink className="h-3 w-3" /> View
                            </a>
                          )}
                          <button
                            type="button"
                            title="Copy live link"
                            aria-label="Copy live link"
                            onClick={() => {
                              navigator.clipboard.writeText(`${window.location.origin}${livePath}`);
                              toast("Page link copied.", "info");
                            }}
                            className="rounded-lg border border-[var(--pp-border)] p-1.5 text-[var(--pp-muted)] hover:text-[var(--pp-ink)]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <Link
                            href={`/analytics?page=${p.id}`}
                            title="Page analytics"
                            aria-label="Page analytics"
                            className="rounded-lg border border-[var(--pp-border)] p-1.5 text-[var(--pp-muted)] hover:text-[var(--pp-ink)]"
                          >
                            <BarChart3 className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Duplicate page"
                            aria-label="Duplicate page"
                            onClick={() => handleDuplicate(p.id, reloadMe)}
                            className="rounded-lg p-1.5 text-[var(--pp-muted)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-ink)]"
                          >
                            <Files className="h-4 w-4" />
                          </button>
                          {p.status === "PUBLISHED" && (
                            <button
                              type="button"
                              title="Unpublish page"
                              aria-label="Unpublish page"
                              onClick={() => handleUnpublish(p.id)}
                              className="rounded-lg p-1.5 text-[var(--pp-muted)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-warning)]"
                            >
                              <EyeOff className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            title="Move to Trash"
                            aria-label="Move to Trash"
                            onClick={() => setConfirmTrash(p)}
                            className="rounded-lg p-1.5 text-[var(--pp-muted)] hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {confirmTrash && (
              <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
                <div className="w-full max-w-sm rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
                  <h2 className="text-base font-bold">Move page to Trash?</h2>
                  <p className="mt-1.5 text-xs text-[var(--pp-muted)]">
                    <strong>{confirmTrash.name}</strong> will be unpublished and kept in Deleted items for 24 hours.
                  </p>
                  <div className="mt-5 flex justify-end gap-2">
                    <button type="button" onClick={() => setConfirmTrash(null)} className="rounded-lg border border-[var(--pp-border)] px-4 py-2 text-xs font-semibold">
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTrash(confirmTrash.id, reloadMe)}
                      className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
                    >
                      Move to Trash
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }}
    </AppShell>
  );
}
