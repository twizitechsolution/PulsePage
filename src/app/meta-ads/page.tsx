"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { Plus, Trash2, Megaphone, X } from "lucide-react";

interface AdAccount {
  id: string;
  adAccountId: string;
  name: string;
  currency: string;
  isActive: boolean;
}

export default function MetaAdsPage() {
  const [accounts, setAccounts] = useState<AdAccount[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [adAccountId, setAdAccountId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const res = await apiFetch<{ accounts: AdAccount[] }>("/api/meta-ads");
    setAccounts(res.accounts);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/api/meta-ads", { method: "POST", body: { adAccountId, accessToken, name } });
      setModalOpen(false);
      setAdAccountId("");
      setAccessToken("");
      setName("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect");
    }
  }

  async function handleRemove(id: string) {
    await apiFetch(`/api/meta-ads?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load();
  }

  return (
    <AppShell title="Meta Ads accounts" breadcrumb="Grow">
      {() => (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold">Meta Ads Accounts</h1>
              <p className="text-xs text-slate-500">
                Connect read-only Meta Ad Accounts (`ads_read`) to track ad spend alongside verified Telegram joins.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add ad account
            </button>
          </div>

          {accounts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <Megaphone className="mx-auto h-8 w-8 text-[#EA580C]" />
              <p className="mt-2 text-sm font-bold">No ad account connected</p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> Add ad account
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {accounts.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div>
                    <div className="text-sm font-bold">{a.name}</div>
                    <div className="text-xs text-slate-500">{a.adAccountId} · {a.currency}</div>
                  </div>
                  <button type="button" onClick={() => handleRemove(a.id)} className="text-red-600 hover:underline">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">Add Meta Ad Account</h2>
                  <button type="button" onClick={() => setModalOpen(false)}>
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                <form onSubmit={handleAdd} className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block font-semibold">Account Label</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Primary Growth Ad Account"
                      className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Ad Account ID</label>
                    <input
                      required
                      value={adAccountId}
                      onChange={(e) => setAdAccountId(e.target.value)}
                      placeholder="act_1234567890"
                      className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Access Token (ads_read)</label>
                    <input
                      required
                      type="password"
                      value={accessToken}
                      onChange={(e) => setAccessToken(e.target.value)}
                      placeholder="EAA..."
                      className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  {error && <p className="text-red-600">{error}</p>}
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2">
                      Cancel
                    </button>
                    <button type="submit" className="rounded-xl bg-[#EA580C] px-4 py-2 font-bold text-white">
                      Verify & Connect
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
