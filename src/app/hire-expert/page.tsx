"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/ui/ToastProvider";
import { Briefcase, CheckCircle2 } from "lucide-react";

export default function HireExpertPage() {
  const { toast } = useToast();
  const [monthlySpend, setMonthlySpend] = useState("Up to ₹1.5 Lakh / mo");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleRequest(e: React.FormEvent, email: string, name: string) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/api/support/request", {
        method: "POST",
        body: {
          name: name || "Workspace Owner",
          email,
          topic: "Hire Ad Expert",
          message: `Budget: ${monthlySpend}. Details: ${notes}`,
        },
      });
      setNotes("");
      toast("Request received! An ad specialist will reach out within 1 working day.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not submit request", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell title="Hire ad expert" breadcrumb="Grow">
      {({ me }) => (
        <div className="space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--pp-accent-soft)] px-3 py-1 text-[11px] font-bold text-[var(--pp-accent)]">
              Managed Growth Service
            </span>
            <h1 className="mt-2 text-[25px] font-extrabold tracking-tight">Hire a Meta &amp; Telegram Ad Expert</h1>
            <p className="mt-0.5 text-xs text-[var(--pp-muted)]">
              Transparent management fees for Telegram community acquisition campaigns.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Briefcase className="h-5 w-5 text-[var(--pp-accent)]" />
                <span>Service Charge Structure</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-4">
                  <div className="text-xs font-semibold text-[var(--pp-muted)]">Ad spend up to ₹1.5 Lakh</div>
                  <div className="mt-1 text-xl font-extrabold">₹15,000 fixed</div>
                </div>
                <div className="rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-4">
                  <div className="text-xs font-semibold text-[var(--pp-muted)]">Ad spend above ₹1.5 Lakh</div>
                  <div className="mt-1 text-xl font-extrabold">10% of ad spend</div>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-[var(--pp-ink-secondary)]">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[var(--pp-success)]" /> Full Smart Tracking + Meta CAPI setup</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[var(--pp-success)]" /> High-converting landing page &amp; creative testing</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[var(--pp-success)]" /> Weekly cost-per-join optimization</li>
              </ul>
            </div>

            <form
              onSubmit={(e) => handleRequest(e, me.user!.email, me.user!.name)}
              className="space-y-4 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 text-xs"
            >
              <h2 className="text-base font-bold">Request Dedicated Ad Management</h2>
              <div>
                <label className="mb-1.5 block font-semibold">Monthly Ad Budget</label>
                <select
                  value={monthlySpend}
                  onChange={(e) => setMonthlySpend(e.target.value)}
                  className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5"
                >
                  <option>Up to ₹1.5 Lakh / mo</option>
                  <option>₹1.5 Lakh – ₹5 Lakh / mo</option>
                  <option>Above ₹5 Lakh / mo</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block font-semibold">Channel Niche &amp; Goals</label>
                <textarea
                  required
                  minLength={5}
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us about your Telegram channel and target cost per join..."
                  className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[var(--pp-accent)] py-2.5 font-bold text-white hover:bg-[var(--pp-accent-hover)] disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Request Callback"}
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
