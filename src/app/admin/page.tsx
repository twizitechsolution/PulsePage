"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Users,
  CreditCard,
  Building2,
  Settings,
  Bell,
  LifeBuoy,
  FileText,
  ArrowLeft,
  LogOut,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { apiFetch, setClientCsrf } from "@/lib/client-api";
import { useToast } from "@/components/ui/ToastProvider";
import { BrandLogo } from "@/components/BrandLogo";

interface AdminData {
  users: {
    id: string;
    email: string;
    name: string;
    isAdmin: boolean;
    memberships: { workspace: { id: string; planTier: string; _count: { pages: number; connections: number } } }[];
  }[];
  payments: { id: string; planTier: string; amountInr: number; provider: string; utrNumber: string | null; status: string; workspace: { name: string } }[];
  agencyOrders: { id: string; clientName: string; accountName: string; amountInr: number; status: string; workspace: { name: string } }[];
  agencyTopups: { id: string; amountUsd: number; txHash: string; status: string; workspace: { name: string } }[];
  supportRequests: { id: string; email: string; topic: string; message: string; status: string }[];
  promoCodes: { id: string; code: string; discountPercent: number; usedCount: number; maxUses: number }[];
  auditLogs: { id: string; action: string; createdAt: string; user: { email: string } | null }[];
  platformSettings: {
    upiId: string;
    upiName: string;
    usdtAddress: string;
    usdtNetwork: string;
    depositFeePercent: number;
    agencyPriceInr: number;
    supportEmail: string;
    supportPhone: string;
    supportWhatsapp: string;
    supportTelegram: string;
  };
}

function AdminPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [data, setData] = useState<AdminData | null>(null);
  const initialTab = searchParams.get("tab");
  const validTabs = ["users", "payments", "agency", "settings", "notifications", "support", "audit"] as const;
  const [tab, setTab] = useState<(typeof validTabs)[number]>(
    validTabs.includes(initialTab as (typeof validTabs)[number])
      ? (initialTab as (typeof validTabs)[number])
      : "users",
  );
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");
  const [settingsForm, setSettingsForm] = useState<AdminData["platformSettings"] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const me = await apiFetch<{ user: { isAdmin: boolean } | null; csrf: string | null }>("/api/me");
      if (!me.user) {
        router.replace("/login");
        return;
      }
      if (me.csrf) setClientCsrf(me.csrf);
      if (!me.user.isAdmin) {
        setError("Administrator privileges required.");
        setLoading(false);
        return;
      }
      const res = await apiFetch<AdminData>("/api/admin");
      setData(res);
      setSettingsForm(res.platformSettings);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Admin access denied");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function approvePayment(paymentId: string) {
    await apiFetch("/api/admin", { method: "POST", body: { action: "approve_payment", paymentId } });
    toast("Payment approved & plan activated.", "success");
    await load();
  }

  async function grantPlan(workspaceId: string, planTier: string) {
    await apiFetch("/api/admin", { method: "POST", body: { action: "grant_plan", workspaceId, planTier } });
    toast(`Granted ${planTier} plan.`, "success");
    await load();
  }

  async function broadcast(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/api/admin", { method: "POST", body: { action: "broadcast_notification", title: notifTitle, body: notifBody } });
    setNotifTitle("");
    setNotifBody("");
    toast("Notification broadcasted.", "success");
    await load();
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsForm) return;
    await apiFetch("/api/admin", { method: "POST", body: { action: "save_settings", ...settingsForm } });
    toast("Platform settings saved.", "success");
    await load();
  }

  async function resolveTicket(ticketId: string) {
    await apiFetch("/api/admin", { method: "POST", body: { action: "resolve_support", ticketId } });
    toast("Ticket marked resolved.", "success");
    await load();
  }

  async function deliverAgencyOrder(orderId: string) {
    await apiFetch("/api/admin", { method: "POST", body: { action: "update_agency_order", orderId, status: "DELIVERED" } });
    toast("Agency order marked delivered.", "success");
    await load();
  }

  async function approveTopup(topupId: string) {
    await apiFetch("/api/admin", { method: "POST", body: { action: "approve_topup", topupId } });
    toast("USDT top-up credited to wallet.", "success");
    await load();
  }

  async function handleLogout() {
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
  }

  const navItems = [
    { id: "users" as const, label: "Users & Plans", icon: Users },
    { id: "payments" as const, label: "Payments", icon: CreditCard },
    { id: "agency" as const, label: "Agency Orders", icon: Building2 },
    { id: "settings" as const, label: "Platform Settings", icon: Settings },
    { id: "notifications" as const, label: "Broadcasts", icon: Bell },
    { id: "support" as const, label: "Support Tickets", icon: LifeBuoy },
    { id: "audit" as const, label: "Audit Logs", icon: FileText },
  ];

  const sidebar = (
    <div className="flex h-full flex-col justify-between bg-[var(--pp-surface)] px-3 py-4">
      <div>
        <div className="mb-5 flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <BrandLogo />
            <span className="rounded bg-[#18181B] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
              Admin
            </span>
          </div>
          <button type="button" aria-label="Close admin menu" onClick={() => setMobileMenu(false)} className="rounded-lg p-1 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setMobileMenu(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-[9px] border px-3 py-2 text-left text-[13.5px] transition ${
                  active
                    ? "border-[var(--pp-accent-border)] bg-[var(--pp-accent-soft)] font-bold text-[var(--pp-ink)]"
                    : "border-transparent font-medium text-[var(--pp-ink-secondary)] hover:bg-[var(--pp-surface-subtle)]"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-[var(--pp-accent)]" : "text-[var(--pp-muted)]"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-[var(--pp-border)] pt-3 text-xs">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-[9px] px-3 py-2 font-semibold text-[var(--pp-ink-secondary)] hover:bg-[var(--pp-surface-subtle)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to User App
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-[9px] px-3 py-2 font-medium text-[var(--pp-muted)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-danger)]"
        >
          <LogOut className="h-3.5 w-3.5" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--pp-bg)] text-[var(--pp-ink)]">
      <aside className="hidden w-[240px] shrink-0 border-r border-[var(--pp-border)] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebar}</div>
      </aside>

      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-[260px] border-r border-[var(--pp-border)] bg-[var(--pp-surface)]">{sidebar}</div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileMenu(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[58px] items-center justify-between border-b border-[var(--pp-border)] bg-[var(--pp-surface)]/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open admin menu" onClick={() => setMobileMenu(true)} className="rounded-lg border border-[var(--pp-border)] p-1.5 lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-bold">
              <ShieldCheck className="h-4 w-4 text-[var(--pp-accent)]" />
              <span>Admin Control Center</span>
            </div>
          </div>
          <Link href="/dashboard" className="text-xs font-semibold text-[var(--pp-muted)] hover:text-[var(--pp-ink)]">
            Workspace →
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-7">
          {loading ? (
            <div className="py-12 text-center text-xs text-[var(--pp-muted)]">Loading admin console...</div>
          ) : error ? (
            <div className="rounded-xl bg-[var(--pp-danger-soft)] p-4 text-xs font-semibold text-[var(--pp-danger)]">{error}</div>
          ) : (
            <div className="space-y-6">
              <h1 className="text-[24px] font-extrabold tracking-tight capitalize">
                {navItems.find((n) => n.id === tab)?.label}
              </h1>

              {data && tab === "users" && (
                <div className="overflow-x-auto rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--pp-border)] text-[10.5px] uppercase text-[var(--pp-muted)]">
                      <tr>
                        <th className="py-2.5 pr-4">User</th>
                        <th className="py-2.5 pr-4">Plan</th>
                        <th className="py-2.5 pr-4">Pages</th>
                        <th className="py-2.5 text-right">Grant Plan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--pp-border)]">
                      {data.users.map((u) => {
                        const ws = u.memberships[0]?.workspace;
                        return (
                          <tr key={u.id}>
                            <td className="py-3 pr-4">
                              <div className="font-bold">{u.email}</div>
                              <div className="text-[11px] text-[var(--pp-muted)]">{u.name}</div>
                            </td>
                            <td className="py-3 pr-4 font-semibold">{ws?.planTier || "-"}</td>
                            <td className="py-3 pr-4 tabular-nums">{ws?._count.pages ?? 0}</td>
                            <td className="py-3 text-right">
                              {ws && (
                                <div className="inline-flex flex-wrap justify-end gap-1">
                                  {["FREE", "STARTER", "GROWTH", "PRO"].map((tier) => (
                                    <button
                                      key={tier}
                                      type="button"
                                      onClick={() => grantPlan(ws.id, tier)}
                                      className={`rounded-md border px-2 py-1 text-[10px] font-bold ${
                                        ws.planTier === tier
                                          ? "border-[var(--pp-accent)] bg-[var(--pp-accent-soft)] text-[var(--pp-accent)]"
                                          : "border-[var(--pp-border)] hover:bg-[var(--pp-surface-subtle)]"
                                      }`}
                                    >
                                      {tier}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {data && tab === "payments" && (
                <div className="space-y-2 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5 text-xs">
                  {data.payments.length === 0 ? (
                    <p className="text-[var(--pp-muted)]">No payments recorded yet.</p>
                  ) : (
                    data.payments.map((p) => (
                      <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--pp-border)] py-3 last:border-0">
                        <div>
                          <strong>{p.workspace.name}</strong> · {p.planTier} · ₹{p.amountInr} · {p.provider}{" "}
                          {p.utrNumber ? `(UTR: ${p.utrNumber})` : ""}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{p.status}</span>
                          {p.status === "PENDING" && (
                            <button type="button" onClick={() => approvePayment(p.id)} className="rounded-lg bg-[var(--pp-accent)] px-3 py-1 font-bold text-white">
                              Approve
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {data && tab === "agency" && (
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5 text-xs">
                    <h2 className="font-bold">Agency Account Orders</h2>
                    {data.agencyOrders.length === 0 ? (
                      <p className="text-[var(--pp-muted)]">No orders yet.</p>
                    ) : (
                      data.agencyOrders.map((o) => (
                        <div key={o.id} className="flex items-center justify-between border-b border-[var(--pp-border)] py-2.5 last:border-0">
                          <div><strong>{o.workspace.name}</strong> · {o.accountName} ({o.clientName}) · ₹{o.amountInr}</div>
                          {o.status === "PENDING" ? (
                            <button type="button" onClick={() => deliverAgencyOrder(o.id)} className="rounded-lg bg-[var(--pp-accent)] px-2.5 py-1 font-bold text-white">Mark Delivered</button>
                          ) : (
                            <span className="font-bold text-[var(--pp-success)]">{o.status}</span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                  <div className="space-y-2 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5 text-xs">
                    <h2 className="font-bold">USDT Wallet Top-ups</h2>
                    {data.agencyTopups.length === 0 ? (
                      <p className="text-[var(--pp-muted)]">No top-ups yet.</p>
                    ) : (
                      data.agencyTopups.map((t) => (
                        <div key={t.id} className="flex items-center justify-between border-b border-[var(--pp-border)] py-2.5 last:border-0">
                          <div><strong>{t.workspace.name}</strong> · ${t.amountUsd} · <span className="font-mono">{t.txHash.slice(0, 12)}...</span></div>
                          {t.status === "PENDING" ? (
                            <button type="button" onClick={() => approveTopup(t.id)} className="rounded-lg bg-[var(--pp-accent)] px-2.5 py-1 font-bold text-white">Approve</button>
                          ) : (
                            <span className="font-bold text-[var(--pp-success)]">{t.status}</span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {settingsForm && tab === "settings" && (
                <form onSubmit={saveSettings} className="grid max-w-3xl gap-4 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 text-xs sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-semibold">Manual UPI ID</label>
                    <input value={settingsForm.upiId} onChange={(e) => setSettingsForm({ ...settingsForm, upiId: e.target.value })} placeholder="merchant@upi" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-semibold">UPI Display Name</label>
                    <input value={settingsForm.upiName} onChange={(e) => setSettingsForm({ ...settingsForm, upiName: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-semibold">Agency USDT Address</label>
                    <input value={settingsForm.usdtAddress} onChange={(e) => setSettingsForm({ ...settingsForm, usdtAddress: e.target.value })} placeholder="T..." className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-semibold">USDT Network</label>
                    <input value={settingsForm.usdtNetwork} onChange={(e) => setSettingsForm({ ...settingsForm, usdtNetwork: e.target.value })} placeholder="TRC20" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-semibold">Deposit Fee (%)</label>
                    <input type="number" step="0.1" value={settingsForm.depositFeePercent} onChange={(e) => setSettingsForm({ ...settingsForm, depositFeePercent: Number(e.target.value) })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-semibold">Agency Account Price (INR)</label>
                    <input type="number" value={settingsForm.agencyPriceInr} onChange={(e) => setSettingsForm({ ...settingsForm, agencyPriceInr: Number(e.target.value) })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-semibold">Support Email</label>
                    <input value={settingsForm.supportEmail} onChange={(e) => setSettingsForm({ ...settingsForm, supportEmail: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-semibold">Support Phone</label>
                    <input value={settingsForm.supportPhone} onChange={(e) => setSettingsForm({ ...settingsForm, supportPhone: e.target.value })} placeholder="+91 98765 43210" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-semibold">Support WhatsApp</label>
                    <input value={settingsForm.supportWhatsapp} onChange={(e) => setSettingsForm({ ...settingsForm, supportWhatsapp: e.target.value })} placeholder="+919876543210" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-semibold">Support Telegram Handle</label>
                    <input value={settingsForm.supportTelegram} onChange={(e) => setSettingsForm({ ...settingsForm, supportTelegram: e.target.value })} placeholder="pulsepage_support" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  </div>
                  <div className="pt-2 sm:col-span-2">
                    <button type="submit" className="rounded-lg bg-[var(--pp-accent)] px-5 py-2.5 font-bold text-white hover:bg-[var(--pp-accent-hover)]">
                      Save Platform Settings
                    </button>
                  </div>
                </form>
              )}

              {data && tab === "notifications" && (
                <form onSubmit={broadcast} className="max-w-lg space-y-4 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 text-xs">
                  <input required value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} placeholder="Announcement title" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  <textarea required rows={4} value={notifBody} onChange={(e) => setNotifBody(e.target.value)} placeholder="Message for all users" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                  <button type="submit" className="rounded-lg bg-[var(--pp-accent)] px-5 py-2.5 font-bold text-white">Broadcast Notification</button>
                </form>
              )}

              {data && tab === "support" && (
                <div className="space-y-2 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5 text-xs">
                  {data.supportRequests.length === 0 ? (
                    <p className="text-[var(--pp-muted)]">No support requests yet.</p>
                  ) : (
                    data.supportRequests.map((s) => (
                      <div key={s.id} className="flex items-center justify-between border-b border-[var(--pp-border)] py-3 last:border-0">
                        <div><strong>{s.email}</strong> ({s.topic}): {s.message}</div>
                        {s.status === "OPEN" ? (
                          <button type="button" onClick={() => resolveTicket(s.id)} className="rounded-lg bg-[var(--pp-ink)] px-3 py-1 font-semibold text-white">Resolve</button>
                        ) : (
                          <span className="font-bold text-[var(--pp-success)]">RESOLVED</span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {data && tab === "audit" && (
                <div className="space-y-1.5 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-5 text-xs">
                  {data.auditLogs.map((l) => (
                    <div key={l.id} className="flex justify-between border-b border-[var(--pp-border)] py-2 last:border-0">
                      <span><strong>{l.action}</strong> · {l.user?.email || "system"}</span>
                      <span className="text-[var(--pp-muted)]">{new Date(l.createdAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading admin console...</div>}>
      <AdminPageContent />
    </Suspense>
  );
}
