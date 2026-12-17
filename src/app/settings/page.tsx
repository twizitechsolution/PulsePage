"use client";

import React, { useState } from "react";
import Link from "next/link";
import { User, Shield, CreditCard, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/ui/ToastProvider";

export default function SettingsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState<"profile" | "security" | "plan">("profile");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [initLoaded, setInitLoaded] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <AppShell title="Settings" breadcrumb="Account">
      {({ me, reloadMe }) => {
        if (!initLoaded && me.user) {
          setName(me.user.name);
          setPhone(me.user.phone || "");
          setInitLoaded(true);
        }

        async function saveProfile(e: React.FormEvent) {
          e.preventDefault();
          setSaving(true);
          try {
            await apiFetch("/api/profile", { method: "PATCH", body: { name, phone } });
            await reloadMe();
            toast("Profile updated.", "success");
          } catch (error) {
            toast(error instanceof Error ? error.message : "Failed to save profile", "error");
          } finally {
            setSaving(false);
          }
        }

        async function changePassword(e: React.FormEvent) {
          e.preventDefault();
          if (newPassword !== confirmPassword) {
            toast("New password and confirmation do not match.", "error");
            return;
          }
          setSaving(true);
          try {
            const res = await apiFetch<{ message: string }>("/api/profile/password", {
              method: "POST",
              body: { currentPassword, newPassword },
            });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            toast(res.message, "success");
          } catch (error) {
            toast(error instanceof Error ? error.message : "Failed to update password", "error");
          } finally {
            setSaving(false);
          }
        }

        const ws = me.workspace!;

        const tabs = [
          { id: "profile" as const, label: "Account profile", icon: User },
          { id: "security" as const, label: "Security", icon: Shield },
          { id: "plan" as const, label: "My plan & quotas", icon: CreditCard },
        ];

        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-[25px] font-extrabold tracking-[-0.03em] text-[var(--pp-ink)]">
                Account Settings
              </h1>
              <p className="mt-0.5 text-xs text-[var(--pp-muted)]">
                Manage your personal profile, security credentials, and workspace quotas.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:items-start">
              {/* Left Settings Navigation */}
              <nav className="flex flex-row gap-1.5 overflow-x-auto rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-2 lg:flex-col">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                        active
                          ? "bg-[var(--pp-accent-soft)] text-[var(--pp-accent)]"
                          : "text-[var(--pp-ink-secondary)] hover:bg-[var(--pp-surface-subtle)]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
                <Link
                  href="/billing"
                  className="flex shrink-0 items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold text-[var(--pp-ink-secondary)] transition hover:bg-[var(--pp-surface-subtle)]"
                >
                  <span>Plan &amp; billing</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--pp-muted)]" />
                </Link>
              </nav>

              {/* Right Content Panel */}
              <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 sm:p-8">
                {tab === "profile" && (
                  <form onSubmit={saveProfile} className="space-y-6">
                    <div className="border-b border-[var(--pp-border)] pb-4">
                      <h2 className="text-base font-bold text-[var(--pp-ink)]">Account Profile</h2>
                      <p className="mt-0.5 text-xs text-[var(--pp-muted)]">
                        Update your display name and contact number for support notifications.
                      </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
                          Your Name
                        </label>
                        <input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
                          Mobile Number (optional)
                        </label>
                        <input
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
                        Email Address
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          disabled
                          value={me.user?.email || ""}
                          className="w-full max-w-md rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--pp-muted)]"
                        />
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--pp-success-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--pp-success)]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-end border-t border-[var(--pp-border)] pt-5">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-[var(--pp-accent)] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--pp-accent-hover)] disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save profile"}
                      </button>
                    </div>
                  </form>
                )}

                {tab === "security" && (
                  <form onSubmit={changePassword} className="space-y-6">
                    <div className="border-b border-[var(--pp-border)] pb-4">
                      <h2 className="text-base font-bold text-[var(--pp-ink)]">Password &amp; Security</h2>
                      <p className="mt-0.5 text-xs text-[var(--pp-muted)]">
                        Updating your password automatically signs out all other active sessions.
                      </p>
                    </div>

                    <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
                          Current Password
                        </label>
                        <input
                          type="password"
                          required
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
                          New Password (min 10 chars)
                        </label>
                        <input
                          type="password"
                          required
                          minLength={10}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          required
                          minLength={10}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end border-t border-[var(--pp-border)] pt-5">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-[var(--pp-accent)] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--pp-accent-hover)] disabled:opacity-50"
                      >
                        {saving ? "Updating..." : "Update password"}
                      </button>
                    </div>
                  </form>
                )}

                {tab === "plan" && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--pp-border)] pb-4">
                      <div>
                        <h2 className="text-base font-bold text-[var(--pp-ink)]">{ws.planName} Plan</h2>
                        <p className="mt-0.5 text-xs text-[var(--pp-muted)]">
                          Active workspace quotas and feature limits.
                        </p>
                      </div>
                      <Link
                        href="/billing"
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--pp-accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--pp-accent-hover)]"
                      >
                        Upgrade plan <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-4">
                        <div className="text-xs font-semibold text-[var(--pp-muted)]">Landing Pages</div>
                        <div className="mt-1 text-2xl font-extrabold tabular-nums">
                          {ws.pageCount} / {ws.pageLimit >= 1000 ? "∞" : ws.pageLimit}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-4">
                        <div className="text-xs font-semibold text-[var(--pp-muted)]">Smart Tracking Slots</div>
                        <div className="mt-1 text-2xl font-extrabold tabular-nums">
                          {ws.trackingUsed} / {ws.trackingSlots}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-4">
                        <div className="text-xs font-semibold text-[var(--pp-muted)]">Subdomains</div>
                        <div className="mt-1 text-2xl font-extrabold tabular-nums">
                          {ws.subdomainCount} / {ws.subdomainLimit}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }}
    </AppShell>
  );
}
