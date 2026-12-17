"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { META_STANDARD_EVENTS } from "@/lib/plans";
import { useToast } from "@/components/ui/ToastProvider";
import { Plus, Trash2, CheckCircle2, AlertCircle, X, Shield, Edit3, RefreshCw, HelpCircle } from "lucide-react";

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
  lastCheckError?: string | null;
  _count: { pages: number };
}

export default function ConnectionsPage() {
  const { toast } = useToast();
  const [list, setList] = useState<Connection[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Connection | null>(null);
  const [helpField, setHelpField] = useState<string | null>(null);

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

  function openCreate() {
    setEditingId(null);
    setLabel("");
    setTelegramChatId("");
    setBotToken("");
    setMetaPixelId("");
    setMetaToken("");
    setTestEventCode("");
    setConversionEvent("Subscribe");
    setCountRepeats(false);
    setAutoApprove(true);
    setSkipLiveCheck(false);
    setError("");
    setModalOpen(true);
  }

  function openEdit(c: Connection) {
    setEditingId(c.id);
    setLabel(c.label);
    setTelegramChatId(c.telegramChatId);
    setBotToken("");
    setMetaPixelId(c.metaPixelId);
    setMetaToken("");
    setTestEventCode(c.testEventCode || "");
    setConversionEvent(c.conversionEvent);
    setCountRepeats(c.countRepeats);
    setAutoApprove(c.autoApprove);
    setError("");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent, reloadMe: () => Promise<void>) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (editingId) {
        await apiFetch(`/api/connections/${editingId}`, {
          method: "PATCH",
          body: {
            label,
            telegramChatId,
            ...(botToken ? { botToken } : {}),
            metaPixelId,
            ...(metaToken ? { metaToken } : {}),
            testEventCode: testEventCode || null,
            conversionEvent,
            countRepeats,
            autoApprove,
          },
        });
        toast("Connection updated.", "success");
      } else {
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
        toast("Channel connected!", "success");
      }
      setModalOpen(false);
      await load();
      await reloadMe();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleCheck(id: string) {
    try {
      const res = await apiFetch<{ botUsername?: string }>(`/api/connections/${id}`, { method: "POST" });
      toast(`Verified! Bot @${res.botUsername || "bot"} has Invite Users permission.`, "success");
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Verification check failed", "error");
      await load();
    }
  }

  async function handleDelete(id: string, reloadMe: () => Promise<void>) {
    await apiFetch(`/api/connections/${id}`, { method: "DELETE" });
    setConfirmDelete(null);
    toast("Connection removed.", "info");
    await load();
    await reloadMe();
  }

  return (
    <AppShell title="Smart Tracking">
      {({ reloadMe }) => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[25px] font-extrabold tracking-tight">Smart Tracking Connections</h1>
              <p className="text-xs text-[var(--pp-muted)]">
                Connect your Telegram bot, channel, and Meta Pixel. Tokens are encrypted with AES-256-GCM at rest.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pp-accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--pp-accent-hover)]"
            >
              <Plus className="h-4 w-4" /> Connect your channel
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[var(--pp-accent-border)] bg-[var(--pp-accent-soft)] px-4 py-3 text-xs text-[var(--pp-ink)]">
            <Shield className="h-4 w-4 shrink-0 text-[var(--pp-accent)]" />
            <span>
              Bot tokens and Meta Conversions API tokens are encrypted before storage and never exposed in published pages.
            </span>
          </div>

          {list.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-10 text-center">
              <p className="text-sm font-bold">Your community, connected.</p>
              <p className="mt-1 text-xs text-[var(--pp-muted)]">
                Link a Telegram channel &amp; Meta Pixel to start sending verified join requests.
              </p>
              <button
                type="button"
                onClick={openCreate}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--pp-accent)] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" /> Connect your first channel
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {list.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold">{c.label}</h3>
                      <p className="text-xs text-[var(--pp-muted)]">
                        Channel: {c.telegramChatId} · Pixel: {c.metaPixelId}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        c.isVerified
                          ? "bg-[var(--pp-success-soft)] text-[var(--pp-success)]"
                          : "bg-[var(--pp-warning-soft)] text-[var(--pp-warning)]"
                      }`}
                    >
                      {c.isVerified ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                      {c.isVerified ? "Verified" : "Pending check"}
                    </span>
                  </div>
                  {c.lastCheckError && (
                    <p className="mt-2 text-[11px] text-[var(--pp-danger)]">{c.lastCheckError}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="rounded-lg bg-[var(--pp-surface-subtle)] px-2 py-1">Event: {c.conversionEvent}</span>
                    <span className="rounded-lg bg-[var(--pp-surface-subtle)] px-2 py-1">Auto-approve: {c.autoApprove ? "ON" : "OFF"}</span>
                    {c.testEventCode && (
                      <span className="rounded-lg bg-[var(--pp-warning-soft)] px-2 py-1 text-[var(--pp-warning)]">
                        TEST: {c.testEventCode}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pp-border)] pt-3 text-xs">
                    <span className="text-[var(--pp-muted)]">{c._count.pages} page(s) attached</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCheck(c.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--pp-border)] px-2.5 py-1 font-semibold hover:bg-[var(--pp-surface-subtle)]"
                      >
                        <RefreshCw className="h-3 w-3" /> Check
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--pp-border)] px-2.5 py-1 font-semibold hover:bg-[var(--pp-surface-subtle)]"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(c)}
                        className="inline-flex items-center gap-1 text-red-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {modalOpen && (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
              <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">{editingId ? "Edit Connection" : "Connect Your Telegram Channel"}</h2>
                  <button type="button" aria-label="Close" onClick={() => setModalOpen(false)}>
                    <X className="h-5 w-5 text-[var(--pp-muted)]" />
                  </button>
                </div>

                <form onSubmit={(e) => handleSave(e, reloadMe)} className="space-y-3.5 text-xs">
                  <div>
                    <label className="mb-1 block font-semibold">Connection Name</label>
                    <input required value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Main VIP Channel" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="font-semibold">Telegram Channel ID</label>
                        <button type="button" onClick={() => setHelpField(helpField === "chat" ? null : "chat")} className="inline-flex items-center gap-0.5 text-[10px] text-[var(--pp-accent)]">
                          <HelpCircle className="h-3 w-3" /> How to get
                        </button>
                      </div>
                      <input required value={telegramChatId} onChange={(e) => setTelegramChatId(e.target.value)} placeholder="-1001234567890" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                    </div>
                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="font-semibold">Telegram Bot Token</label>
                        <button type="button" onClick={() => setHelpField(helpField === "bot" ? null : "bot")} className="inline-flex items-center gap-0.5 text-[10px] text-[var(--pp-accent)]">
                          <HelpCircle className="h-3 w-3" /> How to get
                        </button>
                      </div>
                      <input required={!editingId} type="password" value={botToken} onChange={(e) => setBotToken(e.target.value)} placeholder={editingId ? "Leave blank to keep existing" : "1234567890:AAH..."} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                    </div>
                  </div>
                  {helpField === "chat" && (
                    <div className="rounded-lg bg-[var(--pp-surface-subtle)] p-2.5 text-[11px] text-[var(--pp-muted)]">
                      Forward a channel post to @userinfobot or @RawDataBot to copy your channel ID starting with <code>-100</code>.
                    </div>
                  )}
                  {helpField === "bot" && (
                    <div className="rounded-lg bg-[var(--pp-surface-subtle)] p-2.5 text-[11px] text-[var(--pp-muted)]">
                      Message @BotFather on Telegram → <code>/newbot</code>, copy the HTTP API token, and add the bot as an Admin in your channel with Invite Users permission.
                    </div>
                  )}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-semibold">Meta Pixel ID</label>
                      <input required value={metaPixelId} onChange={(e) => setMetaPixelId(e.target.value)} placeholder="123456789012345" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">Test Event Code (optional)</label>
                      <input value={testEventCode} onChange={(e) => setTestEventCode(e.target.value)} placeholder="TEST12345" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Meta Conversions API Token</label>
                    <input required={!editingId} type="password" value={metaToken} onChange={(e) => setMetaToken(e.target.value)} placeholder={editingId ? "Leave blank to keep existing" : "EAAG..."} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Conversion Event</label>
                    <select value={conversionEvent} onChange={(e) => setConversionEvent(e.target.value)} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5">
                      {META_STANDARD_EVENTS.map((ev) => (
                        <option key={ev} value={ev}>{ev} {ev === "Purchase" ? "(sent with value ₹0)" : ""}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="flex items-center justify-between rounded-xl border border-[var(--pp-border)] p-2.5">
                      <span>Count repeat requests from same user</span>
                      <input type="checkbox" checked={countRepeats} onChange={(e) => setCountRepeats(e.target.checked)} />
                    </label>
                    <label className="flex items-center justify-between rounded-xl border border-[var(--pp-border)] p-2.5">
                      <span>Auto-approve join requests</span>
                      <input type="checkbox" checked={autoApprove} onChange={(e) => setAutoApprove(e.target.checked)} />
                    </label>
                    {!editingId && (
                      <label className="flex items-center justify-between rounded-xl border border-[var(--pp-border)] p-2.5">
                        <span>Save offline (skip live Telegram API ping)</span>
                        <input type="checkbox" checked={skipLiveCheck} onChange={(e) => setSkipLiveCheck(e.target.checked)} />
                      </label>
                    )}
                  </div>

                  {error && <p className="font-medium text-red-600">{error}</p>}

                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--pp-border)] px-4 py-2 font-semibold">Cancel</button>
                    <button type="submit" disabled={saving} className="rounded-lg bg-[var(--pp-accent)] px-4 py-2 font-bold text-white disabled:opacity-50">
                      {saving ? "Saving..." : editingId ? "Save Changes" : "Validate & Connect ↗"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {confirmDelete && (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
              <div className="w-full max-w-sm rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
                <h2 className="text-base font-bold">Remove connection?</h2>
                <p className="mt-1.5 text-xs text-[var(--pp-muted)]">
                  Smart Tracking on pages attached to <strong>{confirmDelete.label}</strong> will stop sending Meta events.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button type="button" onClick={() => setConfirmDelete(null)} className="rounded-lg border border-[var(--pp-border)] px-4 py-2 text-xs font-semibold">Cancel</button>
                  <button type="button" onClick={() => handleDelete(confirmDelete.id, reloadMe)} className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white">Remove</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
