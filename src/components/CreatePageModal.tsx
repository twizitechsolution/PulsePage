"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Lock, Plus, LayoutGrid, ArrowUpRight } from "lucide-react";
import { apiFetch } from "@/lib/client-api";
import { TopicIcon } from "@/components/ui/TopicIcon";

interface TemplateItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  minPlan: string;
  orderIndex: number;
  previewIcon: string;
  paletteJson: { bg: string; ink: string; accent: string };
  locked: boolean;
}

interface SubdomainItem {
  id: string;
  name: string;
}

export function CreatePageModal({
  open,
  onClose,
  initialTemplateId,
}: {
  open: boolean;
  onClose: () => void;
  initialTemplateId?: string;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [subdomainName, setSubdomainName] = useState("");
  const [subdomainId, setSubdomainId] = useState("");
  const [subdomains, setSubdomains] = useState<SubdomainItem[]>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [unlockedCount, setUnlockedCount] = useState(5);
  const [category, setCategory] = useState("All");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (initialTemplateId !== undefined) {
      setSelectedTemplateId(initialTemplateId);
    }
    Promise.all([
      apiFetch<{ templates: TemplateItem[]; unlockedCount: number }>("/api/templates"),
      apiFetch<{ subdomains: SubdomainItem[] }>("/api/subdomains"),
    ])
      .then(([tData, sData]) => {
        setTemplates(tData.templates);
        setUnlockedCount(tData.unlockedCount);
        setSubdomains(sData.subdomains);
        if (sData.subdomains.length > 0 && !subdomainId) {
          setSubdomainId(sData.subdomains[0].id);
        }
      })
      .catch(() => {});
  }, [open, subdomainId]);

  if (!open) return null;

  const categories = ["All", "Trading", "Gaming", "Health", "Education", "Business", "Career", "Lifestyle", "Entertainment", "Shopping"];
  const visibleTemplates = templates.filter((t) => category === "All" || t.category === category);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Please enter a page name.");
      return;
    }
    if (!subdomainId && !subdomainName.trim()) {
      setError("Please enter or select a subdomain.");
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ page: { id: string } }>("/api/pages", {
        method: "POST",
        body: {
          name: name.trim(),
          subdomainId: subdomainId || undefined,
          subdomainName: subdomainId ? undefined : subdomainName.trim().toLowerCase(),
          templateId: selectedTemplateId || undefined,
        },
      });
      onClose();
      router.push(`/editor/${res.page.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create page");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--pp-border)] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--pp-ink)]">Create a Landing Page</h2>
            <p className="text-xs text-[var(--pp-muted)]">Pick a template or start from a blank canvas.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--pp-muted)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--pp-muted)]">
                Page Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My community page"
                required
                className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--pp-accent)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--pp-muted)]">
                Subdomain
              </label>
              {subdomains.length > 0 ? (
                <select
                  value={subdomainId}
                  onChange={(e) => setSubdomainId(e.target.value)}
                  className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--pp-accent)]"
                >
                  {subdomains.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}.pulsepage.io
                    </option>
                  ))}
                  <option value="">+ Claim new subdomain</option>
                </select>
              ) : null}

              {(subdomains.length === 0 || subdomainId === "") && (
                <div className="mt-1 flex items-center rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3">
                  <input
                    type="text"
                    value={subdomainName}
                    onChange={(e) => setSubdomainName(e.target.value.replace(/[^a-z0-9-]/gi, "").toLowerCase())}
                    placeholder="your-brand"
                    className="w-full bg-transparent py-2.5 text-sm outline-none"
                  />
                  <span className="text-xs font-medium text-[var(--pp-muted)]">.pulsepage.io</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--pp-ink-secondary)]">
                <LayoutGrid className="h-4 w-4 text-[var(--pp-accent)]" />
                <span>
                  {unlockedCount} of {templates.length} templates unlocked on your plan
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      category === c
                        ? "bg-[var(--pp-accent)] text-white"
                        : "bg-[var(--pp-surface-subtle)] text-[var(--pp-ink-secondary)] hover:bg-[var(--pp-border)]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid max-h-72 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
              <button
                type="button"
                onClick={() => setSelectedTemplateId("")}
                className={`flex flex-col items-center justify-center rounded-xl border-2 p-4 text-center transition ${
                  selectedTemplateId === ""
                    ? "border-[var(--pp-accent)] bg-[var(--pp-accent-soft)]"
                    : "border-dashed border-[var(--pp-border-strong)] hover:border-[var(--pp-accent)]"
                }`}
              >
                <Plus className="mb-2 h-6 w-6 text-[var(--pp-accent)]" />
                <span className="text-xs font-semibold">Blank Canvas</span>
                <span className="mt-0.5 text-[11px] text-[var(--pp-muted)]">Start from scratch</span>
              </button>

              {visibleTemplates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  disabled={t.locked}
                  onClick={() => !t.locked && setSelectedTemplateId(t.id)}
                  className={`relative flex flex-col items-start rounded-xl border-2 p-3 text-left transition ${
                    t.locked
                      ? "cursor-not-allowed border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] opacity-60"
                      : selectedTemplateId === t.id
                        ? "border-[var(--pp-accent)] bg-[var(--pp-accent-soft)]"
                        : "border-[var(--pp-border)] hover:border-[var(--pp-accent-border)]"
                  }`}
                >
                  <div
                    className="mb-2 flex h-12 w-full items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: t.paletteJson?.bg || "#FFF1EA",
                      color: t.paletteJson?.accent || "#EA580C",
                    }}
                  >
                    <TopicIcon name={t.previewIcon} className="h-5 w-5" />
                  </div>
                  <div className="line-clamp-1 text-xs font-semibold text-[var(--pp-ink)]">
                    {t.name}
                  </div>
                  <div className="text-[11px] text-[var(--pp-muted)]">{t.category}</div>
                  {t.locked && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-[var(--pp-surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--pp-muted)]">
                      <Lock className="h-2.5 w-2.5" /> {t.minPlan}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[var(--pp-danger-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--pp-danger)]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[var(--pp-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--pp-border)] px-4 py-2 text-xs font-semibold text-[var(--pp-ink-secondary)] hover:bg-[var(--pp-surface-subtle)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pp-accent)] px-5 py-2 text-xs font-bold text-white hover:bg-[var(--pp-accent-hover)] disabled:opacity-50"
            >
              {loading ? "Creating..." : <><span>Open Builder</span><ArrowUpRight className="h-4 w-4" /></>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
