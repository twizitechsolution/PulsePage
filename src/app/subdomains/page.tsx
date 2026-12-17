"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { Globe, Plus, Trash2 } from "lucide-react";

interface SubdomainRow {
  id: string;
  name: string;
  _count: { pages: number };
}

export default function SubdomainsPage() {
  const [subdomains, setSubdomains] = useState<SubdomainRow[]>([]);
  const [limit, setLimit] = useState(1);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const res = await apiFetch<{ subdomains: SubdomainRow[]; limit: number }>("/api/subdomains");
    setSubdomains(res.subdomains);
    setLimit(res.limit);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function handleCreate(e: React.FormEvent, reloadMe: () => Promise<void>) {
    e.preventDefault();
    setError("");
    const cleaned = newName.trim().toLowerCase();
    if (!/^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])?$/.test(cleaned)) {
      setError("Subdomain must be 3–32 characters using only lowercase letters, numbers, and hyphens (cannot start or end with a hyphen).");
      return;
    }
    try {
      await apiFetch("/api/subdomains", { method: "POST", body: { name: cleaned } });
      setNewName("");
      await load();
      await reloadMe();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create subdomain");
    }
  }

  async function handleDelete(id: string, reloadMe: () => Promise<void>) {
    setError("");
    try {
      await apiFetch(`/api/subdomains?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await load();
      await reloadMe();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete subdomain");
    }
  }

  return (
    <AppShell title="Domains">
      {({ reloadMe }) => (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold">Your Domains &amp; Subdomains</h1>
            <p className="text-xs text-slate-500">
              {subdomains.length} of {limit} subdomains used on your plan. Connect custom domains inside Page Settings.
            </p>
          </div>

          <form
            onSubmit={(e) => handleCreate(e, reloadMe)}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-1 items-center rounded-xl border border-slate-300 px-3 dark:border-slate-700">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value.toLowerCase())}
                placeholder="your-community"
                className="w-full bg-transparent py-2.5 text-sm outline-none"
              />
              <span className="text-xs font-semibold text-slate-400">.pulsepage.io</span>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#C2410C]"
            >
              <Plus className="h-4 w-4" /> Create subdomain
            </button>
            {error && <p className="w-full text-xs font-medium text-red-600">{error}</p>}
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {subdomains.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="h-5 w-5 text-[#EA580C]" />
                  <div>
                    <div className="text-sm font-bold">{s.name}.pulsepage.io</div>
                    <div className="text-xs text-slate-500">{s._count.pages} page(s)</div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${s.name}.pulsepage.io`}
                  onClick={() => handleDelete(s.id, reloadMe)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                  title="Delete subdomain"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
