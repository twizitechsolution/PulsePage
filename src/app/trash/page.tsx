"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { RotateCcw, Trash2 } from "lucide-react";

interface TrashedPage {
  id: string;
  name: string;
  slug: string;
  trashedAt: string;
  subdomain: { name: string };
}

export default function TrashPage() {
  const [items, setItems] = useState<TrashedPage[]>([]);

  async function loadTrash() {
    const res = await apiFetch<{ pages: TrashedPage[] }>("/api/trash");
    setItems(res.pages);
  }

  useEffect(() => {
    loadTrash().catch(() => {});
  }, []);

  async function restore(id: string, reloadMe: () => Promise<void>) {
    await apiFetch("/api/trash", { method: "POST", body: { id } });
    await loadTrash();
    await reloadMe();
  }

  async function purge(id: string) {
    await apiFetch("/api/trash", { method: "DELETE", body: { id } });
    await loadTrash();
  }

  return (
    <AppShell title="Deleted items">
      {({ reloadMe }) => (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold">Deleted Items</h1>
            <p className="text-xs text-slate-500">
              Deleted pages stay here for 24 hours. Restore them before then, or delete permanently.
            </p>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Nothing here.
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="text-sm font-bold">{p.name}</div>
                    <div className="text-xs text-slate-500">
                      /{p.subdomain.name}/{p.slug}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => restore(p.id, reloadMe)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => purge(p.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete permanently
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
