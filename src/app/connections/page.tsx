"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { META_STANDARD_EVENTS } from "@/lib/plans";
import { Plus, Trash2, CheckCircle2, AlertCircle, X, Shield } from "lucide-react";

interface Connection {
  id: string;
  label: string;
  telegramChatId: string;
  botUsername: string | null;
  metaPixelId: string;
  testEventCode: string | null;
  conversionEvent: string;
  countRepeats: boolean;
  autoApprove: boolean;
  isVerified: boolean;
  _count: { pages: number };
}

export default function ConnectionsPage() {
  const [list, setList] = useState<Connection[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [label, setLabel] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [botToken, setBotToken] = useState("");
  const [metaPixelId, setMetaPixelId] = useState("");
  const [metaToken, setMetaToken] = useState("");
  const [testEventCode, setTestEventCode] = useState("");
  const [conversionEvent, setConversionEvent] = useState<string>("Subscribe");
  const [countRepeats, setCountRepeats] = useState(false);
  const [autoApprove, setAutoApprove] = useState(true);
  const [skipLiveCheck, setSkipLiveCheck] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await apiFetch<{ connections: Connection[] }>("/api/connections");
    setList(res.connections);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await apiFetch("/api/connections", {
        method: "POST",
        body: {
          label,
          telegramChatId,
          botToken,
          metaPixelId,
          metaToken,
          testEventCode: testEventCode || null,
          conversionEvent,
          countRepeats,
          autoApprove,
          skipLiveCheck,
        },
      });
      setModalOpen(false);
      setLabel("");
      setTelegramChatId("");
      setBotToken("");
      setMetaPixelId("");
      setMetaToken("");
      setTestEventCode("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/connections/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <AppShell title="Smart Tracking">
      {() => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold">Smart Tracking Connections</h1>
              <p className="text-xs text-slate-500">
                Connect your Telegram bot, channel, and Meta Pixel. Tokens are encrypted with AES-256-GCM at rest.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C2410C]"
            >
              <Plus className="h-4 w-4" /> Connect your channel
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#F8CDB9] bg-[#FFF1EA]/70 px-4 py-3 text-xs text-[#7C2D12] dark:border-indigo-900/50 dark:bg-[#431407]/30 dark:text-[#FED7AA]">
            <Shield className="h-4 w-4 shrink-0" />
            <span>
              Bot tokens and Meta Conversions API tokens are encrypted before storage and never exposed in published pages.
            </span>
          </div>

          {list.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm font-bold">Your community, connected.</p>
              <p className="mt-1 text-xs text-slate-500">
                Link a Telegram channel & Meta Pixel to start sending verified join requests.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> Connect your first channel
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {list.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold">{c.label}</h3>
                      <p className="text-xs text-slate-500">
                        Channel: {c.telegramChatId} · Pixel: {c.metaPixelId}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        c.isVerified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {c.isVerified ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                      {c.isVerified ? "Verified" : "Pending check"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                      Event: {c.conversionEvent}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                      Auto-approve: {c.autoApprove ? "ON" : "OFF"}
                    </span>
                    {c.testEventCode && (
                      <span className="rounded-lg bg-amber-100 px-2 py-1 text-amber-800">
                        TEST: {c.testEventCode}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                    <span className="text-slate-500">{c._count.pages} page(s) attached</span>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="inline-flex items-center gap-1 text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
              <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">Connect Your Telegram Channel</h2>
                  <button type="button" onClick={() => setModalOpen(false)}>
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>

                <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
                  <div>
                    <label className="mb-1 block font-semibold">Connection Name</label>
                    <input
                      required
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="Main VIP Trading Channel"
                      className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-semibold">Telegram Channel ID</label>
                      <input
                        required
                        value={telegramChatId}
                        onChange={(e) => setTelegramChatId(e.target.value)}
                        placeholder="-1001234567890"
                        className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">Telegram Bot Token</label>
                      <input
                        required
                        type="password"
                        value={botToken}
                        onChange={(e) => setBotToken(e.target.value)}
                        placeholder="1234567890:AAH..."
                        className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-semibold">Meta Pixel ID</label>
                      <input
                        required
                        value={metaPixelId}
                        onChange={(e) => setMetaPixelId(e.target.value)}
                        placeholder="123456789012345"
                        className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">Test Event Code (optional)</label>
                      <input
                        value={testEventCode}
                        onChange={(e) => setTestEventCode(e.target.value)}
                        placeholder="TEST12345"
                        className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Meta Conversions API Token</label>
                    <input
                      required
                      type="password"
                      value={metaToken}
                      onChange={(e) => setMetaToken(e.target.value)}
                      placeholder="EAAG..."
                      className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Conversion Event</label>
                    <select
                      value={conversionEvent}
                      onChange={(e) => setConversionEvent(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    >
                      {META_STANDARD_EVENTS.map((ev) => (
                        <option key={ev} value={ev}>
                          {ev} {ev === "Purchase" ? "(sent with value ₹0)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="flex items-center justify-between rounded-xl border border-slate-200 p-2.5 dark:border-slate-800">
                      <span>Count repeat requests from same user</span>
                      <input type="checkbox" checked={countRepeats} onChange={(e) => setCountRepeats(e.target.checked)} />
                    </label>
                    <label className="flex items-center justify-between rounded-xl border border-slate-200 p-2.5 dark:border-slate-800">
                      <span>Auto-approve join requests</span>
                      <input type="checkbox" checked={autoApprove} onChange={(e) => setAutoApprove(e.target.checked)} />
                    </label>
                    <label className="flex items-center justify-between rounded-xl border border-slate-200 p-2.5 dark:border-slate-800">
                      <span>Save offline (skip live Telegram API ping)</span>
                      <input type="checkbox" checked={skipLiveCheck} onChange={(e) => setSkipLiveCheck(e.target.checked)} />
                    </label>
                  </div>

                  {error && <p className="font-medium text-red-600">{error}</p>}

                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-xl bg-[#EA580C] px-4 py-2 font-bold text-white disabled:opacity-50"
                    >
                      {saving ? "Validating..." : "Validate & Connect ↗"}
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
