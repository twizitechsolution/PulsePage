"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/ui/ToastProvider";
import { RotateCcw, Trash2 } from "lucide-react";

interface TrashedPage {
  id: string;
  name: string;
  slug: string;
  trashedAt: string;
  subdomain: { name: string };
}

export default function TrashPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<TrashedPage[]>([]);
  const [confirmPurge, setConfirmPurge] = useState<TrashedPage | null>(null);

  async function loadTrash() {
    const res = await apiFetch<{ pages: TrashedPage[] }>("/api/trash");
    setItems(res.pages);
  }

  useEffect(() => {
    loadTrash().catch(() => {});
  }, []);

  async function restore(id: string, reloadMe: () => Promise<void>) {
    await apiFetch("/api/trash", { method: "POST", body: { id } });
    toast("Page restored as Draft. Open the editor to publish.", "success");
    await loadTrash();
    await reloadMe();
  }

  async function purge(id: string) {
    await apiFetch("/api/trash", { method: "DELETE", body: { id } });
    setConfirmPurge(null);
    toast("Page permanently deleted.", "info");
    await loadTrash();
  }

  return (
    <AppShell title="Deleted items">
      {({ reloadMe }) => (
        <div className="space-y-5">
          <div>
            <h1 className="text-[25px] font-extrabold tracking-tight">Deleted Items</h1>
            <p className="text-xs text-[var(--pp-muted)]">
              Deleted pages stay here for 24 hours. Restore them as drafts before then, or delete permanently.
            </p>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-10 text-center text-sm text-[var(--pp-muted)]">
              Nothing here.
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-4"
                >
                  <div>
                    <div className="text-sm font-bold">{p.name}</div>
                    <div className="font-mono text-xs text-[var(--pp-muted)]">
                      /p/{p.subdomain.name}/{p.slug}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => restore(p.id, reloadMe)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--pp-border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmPurge(p)}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete permanently
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {confirmPurge && (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
              <div className="w-full max-w-sm rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
                <h2 className="text-base font-bold">Delete permanently?</h2>
                <p className="mt-1.5 text-xs text-[var(--pp-muted)]">
                  This will permanently remove <strong>{confirmPurge.name}</strong> and its version history. This cannot be undone.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button type="button" onClick={() => setConfirmPurge(null)} className="rounded-lg border border-[var(--pp-border)] px-4 py-2 text-xs font-semibold">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => purge(confirmPurge.id)}
                    className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
                  >
                    Delete permanently
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
