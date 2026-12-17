"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { TopicIcon } from "@/components/ui/TopicIcon";
import { Lock, Search, ArrowUpRight } from "lucide-react";

interface TemplateItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  layout: string;
  minPlan: string;
  orderIndex: number;
  previewIcon: string;
  paletteJson: { bg: string; ink: string; accent: string };
  locked: boolean;
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [unlockedCount, setUnlockedCount] = useState(5);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    apiFetch<{ templates: TemplateItem[]; unlockedCount: number }>("/api/templates")
      .then((res) => {
        setTemplates(res.templates);
        setUnlockedCount(res.unlockedCount);
      })
      .catch(() => {});
  }, []);

  const categories = ["All", "Trading", "Gaming", "Health", "Education", "Business", "Career", "Lifestyle", "Entertainment", "Shopping"];
  const filtered = templates.filter(
    (t) =>
      (category === "All" || t.category === category) &&
      (!query || t.name.toLowerCase().includes(query.toLowerCase()) || t.category.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <AppShell title="Templates">
      {({ openCreate }) => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-[25px] font-extrabold tracking-tight">Template Library</h1>
              <p className="mt-0.5 text-xs text-[var(--pp-muted)]">
                {unlockedCount} of {templates.length} conversion-ready templates unlocked on your plan.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--pp-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search templates..."
                className="w-full rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] py-2 pl-8 pr-3 text-xs outline-none focus:border-[var(--pp-accent)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  category === c
                    ? "bg-[var(--pp-accent)] text-white"
                    : "border border-[var(--pp-border)] bg-[var(--pp-surface)] text-[var(--pp-ink-secondary)] hover:bg-[var(--pp-surface-subtle)]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-4"
              >
                <div>
                  <div
                    className="mb-3 flex h-24 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: t.paletteJson?.bg || "#FFF1EA",
                      color: t.paletteJson?.accent || "#EA580C",
                    }}
                  >
                    <TopicIcon name={t.previewIcon} className="h-8 w-8" />
                  </div>
                  <div className="text-sm font-bold text-[var(--pp-ink)]">{t.name}</div>
                  <div className="mt-0.5 text-xs text-[var(--pp-muted)]">
                    {t.category} · {t.layout}
                  </div>
                </div>

                <div className="mt-4 border-t border-[var(--pp-border)] pt-3">
                  {t.locked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--pp-muted)]">
                      <Lock className="h-3.5 w-3.5" /> Requires {t.minPlan}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openCreate(t.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--pp-accent)] hover:underline"
                    >
                      Use template <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
