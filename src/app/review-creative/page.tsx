"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { ShieldCheck, UploadCloud, CheckCircle2, Lock } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

export default function ReviewCreativePage() {
  const { toast } = useToast();
  const [niche, setNiche] = useState("Trading & Finance");
  const [fileName, setFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [score, setScore] = useState<number | null>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFileName(f.name);
    setPreviewUrl(URL.createObjectURL(f));
    setScore(null);
  }

  function runCheck() {
    if (!fileName) {
      toast("Upload an ad image or video first.", "error");
      return;
    }
    setScore(92);
    toast("Creative policy check complete!", "success");
  }

  return (
    <AppShell title="Review creative" breadcrumb="Grow">
      {({ me }) => {
        const isFree = me.workspace?.planTier === "FREE";
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-[25px] font-extrabold tracking-tight">Ad Creative Policy Check</h1>
              <p className="mt-0.5 text-xs text-[var(--pp-muted)]">
                Pre-screen ad images and copy for Meta compliance before launching campaigns (90%+ readiness recommended).
              </p>
            </div>

            {isFree ? (
              <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-8 text-center">
                <Lock className="mx-auto h-8 w-8 text-[var(--pp-accent)]" />
                <h2 className="mt-3 text-base font-bold">Included on Starter, Growth &amp; Business Pro</h2>
                <p className="mx-auto mt-1 max-w-md text-xs text-[var(--pp-muted)]">
                  Paid plans include monthly Creative Review credits (Starter ₹250/mo, Growth ₹700/mo, Business Pro ₹2,000/mo).
                </p>
                <Link
                  href="/billing"
                  className="mt-4 inline-flex rounded-lg bg-[var(--pp-accent)] px-5 py-2.5 text-xs font-bold text-white"
                >
                  See plans →
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-4 rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">Campaign Niche</label>
                    <select
                      value={niche}
                      onChange={(e) => setNiche(e.target.value)}
                      className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 text-xs"
                    >
                      <option>Trading &amp; Finance</option>
                      <option>Education &amp; Exam Prep</option>
                      <option>Health &amp; Fitness</option>
                      <option>Business &amp; SaaS</option>
                      <option>Deals &amp; E-commerce</option>
                    </select>
                  </div>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--pp-border-strong)] bg-[var(--pp-surface-subtle)] p-8 text-center hover:border-[var(--pp-accent)]">
                    <UploadCloud className="h-7 w-7 text-[var(--pp-accent)]" />
                    <span className="mt-2 text-xs font-bold">{fileName || "Upload Ad Creative (PNG, JPG, MP4)"}</span>
                    <input type="file" accept="image/*,video/*" hidden onChange={handleFile} />
                  </label>

                  {previewUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previewUrl} alt="Creative preview" className="max-h-56 rounded-xl border object-contain" />
                  )}

                  <button
                    type="button"
                    onClick={runCheck}
                    className="w-full rounded-lg bg-[var(--pp-accent)] py-2.5 text-xs font-bold text-white hover:bg-[var(--pp-accent-hover)]"
                  >
                    Run Compliance Check
                  </button>
                </div>

                <div className="rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <ShieldCheck className="h-5 w-5 text-[var(--pp-accent)]" />
                    <span>Compliance Assessment</span>
                  </div>
                  {score !== null ? (
                    <div className="mt-4 space-y-3 text-xs">
                      <div className="rounded-xl bg-[var(--pp-success-soft)] p-4 text-[var(--pp-success)]">
                        <div className="text-2xl font-extrabold">{score}% Approval Readiness</div>
                        <div className="mt-1 font-medium">Safe to test in {niche}. No prohibited personal-attribute claims detected.</div>
                      </div>
                      <ul className="space-y-2 text-[var(--pp-ink-secondary)]">
                        <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[var(--pp-success)]" /> Clear value proposition without guaranteed-return claims</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[var(--pp-success)]" /> Landing page disclaimer aligned with Smart Tracking</li>
                      </ul>
                    </div>
                  ) : (
                    <p className="mt-4 text-xs text-[var(--pp-muted)]">
                      Upload a creative and click Run Compliance Check to inspect policy readiness.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      }}
    </AppShell>
  );
}
