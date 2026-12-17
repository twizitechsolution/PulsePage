"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { Plus, Trash2, Megaphone, X, HelpCircle, Link2 } from "lucide-react";

interface AdAccount {
  id: string;
  adAccountId: string;
  name: string;
  currency: string;
  isActive: boolean;
}

interface AdMapping {
  id: string;
  adAccountId: string;
  pageId: string;
  campaignName?: string | null;
}

interface PageSummary {
  id: string;
  name: string;
  slug: string;
}

export default function MetaAdsPage() {
  const [accounts, setAccounts] = useState<AdAccount[]>([]);
  const [mappings, setMappings] = useState<AdMapping[]>([]);
  const [pages, setPages] = useState<PageSummary[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [adAccountId, setAdAccountId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [name, setName] = useState("");
  const [mapAdAccountId, setMapAdAccountId] = useState("");
  const [mapPageId, setMapPageId] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [error, setError] = useState("");
  const [mapError, setMapError] = useState("");

  async function load() {
    const [metaRes, pagesRes] = await Promise.all([
      apiFetch<{ accounts: AdAccount[]; mappings?: AdMapping[] }>("/api/meta-ads"),
      apiFetch<{ pages: PageSummary[] }>("/api/pages").catch(() => ({ pages: [] })),
    ]);
    setAccounts(metaRes.accounts || []);
    setMappings(metaRes.mappings || []);
    setPages(pagesRes.pages || []);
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

  async function handleMapPage(e: React.FormEvent) {
    e.preventDefault();
    setMapError("");
    try {
      await apiFetch("/api/meta-ads", {
        method: "POST",
        body: {
          action: "map_page",
          adAccountId: mapAdAccountId,
          pageId: mapPageId,
          campaignName: campaignName.trim() || undefined,
        },
      });
      setMapModalOpen(false);
      setMapAdAccountId("");
      setMapPageId("");
      setCampaignName("");
      await load();
    } catch (err) {
      setMapError(err instanceof Error ? err.message : "Failed to map page");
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold">Meta Ads Accounts</h1>
              <p className="text-xs text-slate-500">
                Connect read-only Meta Ad Accounts (<code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] dark:bg-slate-800">ads_read</code>) to track ad spend alongside verified Telegram joins.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGuideOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#EA580C]" /> How to get
              </button>
              <button
                type="button"
                onClick={() => {
                  if (accounts[0] && !mapAdAccountId) setMapAdAccountId(accounts[0].adAccountId);
                  if (pages[0] && !mapPageId) setMapPageId(pages[0].id);
                  setMapModalOpen(true);
                }}
                disabled={accounts.length === 0 || pages.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Link2 className="h-3.5 w-3.5 text-[#EA580C]" /> Map page
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]"
              >
                <Plus className="h-4 w-4" /> Add ad account
              </button>
            </div>
          </div>

          {guideOpen && (
            <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-xs text-slate-700 dark:border-orange-900/40 dark:bg-orange-950/20 dark:text-slate-300">
              <div className="mb-1.5 flex items-center justify-between font-bold text-slate-900 dark:text-white">
                <span>How to get your Meta Ad Account ID &amp; Access Token</span>
                <button type="button" aria-label="Close guide" onClick={() => setGuideOpen(false)}>
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              </div>
              <ol className="list-inside list-decimal space-y-1 leading-relaxed">
                <li>Open Meta Business Settings → Accounts → Ad Accounts to copy your numeric ID (prefix with <code className="rounded bg-white px-1 dark:bg-slate-800">act_</code>, e.g. <code className="rounded bg-white px-1 dark:bg-slate-800">act_1234567890</code>).</li>
                <li>Create a System User in Business Settings with <code className="rounded bg-white px-1 dark:bg-slate-800">ads_read</code> permission assigned to that ad account.</li>
                <li>Generate a never-expiring System User token (starts with <code className="rounded bg-white px-1 dark:bg-slate-800">EAA...</code>) and paste it below.</li>
              </ol>
            </div>
          )}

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
                  <button type="button" aria-label={`Remove ${a.name}`} onClick={() => handleRemove(a.id)} className="text-red-600 hover:underline">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">Ad-to-Page Mappings</h2>
                <p className="text-xs text-slate-500">Link Meta Ad Accounts or campaigns to specific landing pages for CPA &amp; ROAS attribution.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (accounts[0] && !mapAdAccountId) setMapAdAccountId(accounts[0].adAccountId);
                  if (pages[0] && !mapPageId) setMapPageId(pages[0].id);
                  setMapModalOpen(true);
                }}
                disabled={accounts.length === 0 || pages.length === 0}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                + Add mapping
              </button>
            </div>
            {mappings.length === 0 ? (
              <p className="text-xs text-slate-400">No ad-to-page mappings yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {mappings.map((m) => {
                  const pg = pages.find((p) => p.id === m.pageId);
                  return (
                    <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">{m.adAccountId}</span>
                        <span className="mx-2 text-slate-400">→</span>
                        <span className="font-medium text-[#EA580C]">{pg ? pg.name : m.pageId}</span>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {m.campaignName || "All campaigns"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-label="Add Meta Ad Account">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">Add Meta Ad Account</h2>
                  <button type="button" aria-label="Close modal" onClick={() => setModalOpen(false)}>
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
                      Verify &amp; Connect
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {mapModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-label="Map Ad Account to Page">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">Map Ad Account to Page</h2>
                  <button type="button" aria-label="Close modal" onClick={() => setMapModalOpen(false)}>
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                <form onSubmit={handleMapPage} className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block font-semibold">Meta Ad Account</label>
                    <select
                      required
                      value={mapAdAccountId}
                      onChange={(e) => setMapAdAccountId(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="">Select ad account</option>
                      {accounts.map((a) => (
                        <option key={a.id} value={a.adAccountId}>
                          {a.name} ({a.adAccountId})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Landing Page</label>
                    <select
                      required
                      value={mapPageId}
                      onChange={(e) => setMapPageId(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="">Select landing page</option>
                      {pages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (/{p.slug})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Campaign Name (optional)</label>
                    <input
                      value={campaignName}
                      onChange={(e) => setCampaignName(e.target.value)}
                      placeholder="Telegram_Join_Scale_Q4"
                      className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  {mapError && <p className="text-red-600">{mapError}</p>}
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setMapModalOpen(false)} className="rounded-xl border px-4 py-2">
                      Cancel
                    </button>
                    <button type="submit" className="rounded-xl bg-[#EA580C] px-4 py-2 font-bold text-white">
                      Save Mapping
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
