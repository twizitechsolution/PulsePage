"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { CheckCircle2, X } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface PlanItem {
  tier: "FREE" | "STARTER" | "GROWTH" | "PRO";
  name: string;
  monthlyInr: number;
  yearlyInr: number;
  yearlyMonthlyEquivalent: number;
  pageLimit: number;
  trackingSlots: number;
  templateLimit: number;
  customDomain: boolean;
  description: string;
}

interface BillingData {
  currentPlan: string;
  plans: PlanItem[];
  razorpayReady: boolean;
  razorpayKeyId: string;
  upiId: string;
  upiName: string;
  payments: { id: string; planTier: string; billingPeriod: string; amountInr: number; provider: string; status: string; createdAt: string }[];
}

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

export default function BillingPage() {
  const { toast } = useToast();
  const [data, setData] = useState<BillingData | null>(null);
  const [yearly, setYearly] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPercent: number } | null>(null);
  const [upiModal, setUpiModal] = useState<PlanItem | null>(null);
  const [utr, setUtr] = useState("");

  async function applyPromo() {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      return;
    }
    try {
      const res = await apiFetch<{ valid: boolean; code: string; discountPercent: number }>("/api/billing/promo", {
        method: "POST",
        body: { code, planTier: "STARTER", billingPeriod: yearly ? "YEARLY" : "MONTHLY" },
      });
      if (res.valid) {
        setAppliedPromo({ code: res.code, discountPercent: res.discountPercent });
        toast(`Promo ${res.code} applied (-${res.discountPercent}%)`, "success");
      }
    } catch (err) {
      setAppliedPromo(null);
      toast(err instanceof Error ? err.message : "Invalid promo code", "error");
    }
  }

  async function load() {
    const res = await apiFetch<BillingData>("/api/billing");
    setData(res);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function loadRazorpayScript(): Promise<boolean> {
    if (window.Razorpay) return true;
    return new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  async function handleRazorpayCheckout(plan: PlanItem, reloadMe: () => Promise<void>) {
    if (plan.tier === "FREE") return;
    try {
      const order = await apiFetch<{ orderId: string; amountInr: number; amountPaise: number; keyId: string }>(
        "/api/billing/order",
        {
          method: "POST",
          body: {
            planTier: plan.tier,
            billingPeriod: yearly ? "YEARLY" : "MONTHLY",
            promoCode: promoCode || undefined,
          },
        },
      );

      if (data?.razorpayReady && order.keyId) {
        const loaded = await loadRazorpayScript();
        if (loaded && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: order.keyId,
            amount: order.amountPaise,
            currency: "INR",
            name: "PulsePage",
            description: `${plan.name} (${yearly ? "Yearly" : "Monthly"})`,
            order_id: order.orderId,
            handler: async (resp: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              await apiFetch("/api/billing/verify", { method: "POST", body: resp });
              toast(`${plan.name} plan activated!`, "success");
              await load();
              await reloadMe();
            },
          });
          rzp.open();
          return;
        }
      }

      toast(
        `Order ${order.orderId} created for ₹${order.amountInr}. Configure live Razorpay keys in .env to launch checkout.`,
        "info",
      );
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Checkout failed", "error");
    }
  }

  async function submitUpi(e: React.FormEvent) {
    e.preventDefault();
    if (!upiModal) return;
    try {
      const res = await apiFetch<{ message: string }>("/api/billing/upi/submit", {
        method: "POST",
        body: {
          planTier: upiModal.tier,
          billingPeriod: yearly ? "YEARLY" : "MONTHLY",
          utrNumber: utr,
        },
      });
      setUpiModal(null);
      setUtr("");
      toast(res.message, "success");
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Invalid UTR", "error");
    }
  }

  return (
    <AppShell title="Plan & billing" breadcrumb="Account">
      {({ reloadMe }) => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold">Plan & Billing</h1>
              <p className="text-xs text-slate-500">Current plan: {data?.currentPlan || "FREE"}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <input
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo code"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={applyPromo}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  Apply
                </button>
              </div>
              {appliedPromo && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
                  {appliedPromo.code} (-{appliedPromo.discountPercent}%)
                </span>
              )}
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setYearly(false)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${!yearly ? "bg-[#EA580C] text-white" : ""}`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setYearly(true)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${yearly ? "bg-[#EA580C] text-white" : ""}`}
                >
                  Yearly (-20%)
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(data?.plans || []).map((p) => {
              const price = yearly ? p.yearlyMonthlyEquivalent : p.monthlyInr;
              const isCurrent = data?.currentPlan === p.tier;
              return (
                <div
                  key={p.tier}
                  className={`flex flex-col justify-between rounded-2xl border p-5 ${
                    isCurrent ? "border-[#EA580C] bg-white dark:bg-slate-900" : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold">{p.name}</h3>
                      {isCurrent && <span className="rounded-full bg-[#FFEDD5] px-2 py-0.5 text-[10px] font-bold text-[#C2410C]">Active</span>}
                    </div>
                    <div className="mt-2 text-2xl font-extrabold tabular-nums">
                      {appliedPromo && p.tier !== "FREE" ? (
                        <>
                          <span className="mr-2 text-sm font-normal text-slate-400 line-through">₹{price.toLocaleString("en-IN")}</span>
                          ₹{Math.round(price * (1 - appliedPromo.discountPercent / 100)).toLocaleString("en-IN")}
                        </>
                      ) : (
                        <>₹{price.toLocaleString("en-IN")}</>
                      )}
                      <span className="text-xs font-normal text-slate-500">/mo</span>
                    </div>
                    <ul className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#EA580C]" /> {p.pageLimit >= 1000 ? "Unlimited" : p.pageLimit} pages</li>
                      <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#EA580C]" /> {p.trackingSlots} Smart Tracking slots</li>
                      <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#EA580C]" /> {p.templateLimit} templates</li>
                    </ul>
                  </div>

                  {p.tier !== "FREE" && (
                    <div className="mt-5 space-y-2">
                      <button
                        type="button"
                        disabled={isCurrent}
                        onClick={() => handleRazorpayCheckout(p, reloadMe)}
                        className="w-full rounded-xl bg-[#EA580C] py-2 text-xs font-bold text-white hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800"
                      >
                        {isCurrent ? "Current plan" : "Pay with Razorpay"}
                      </button>
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => setUpiModal(p)}
                          className="w-full rounded-xl border border-slate-300 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                        >
                          Pay by UPI (UTR)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold">Payment History</h2>
            {!data?.payments.length ? (
              <p className="text-xs text-slate-400">No payments yet.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {data.payments.map((pay) => (
                  <div key={pay.id} className="flex items-center justify-between rounded-xl border p-3 dark:border-slate-800">
                    <span>
                      <strong>{pay.planTier}</strong> ({pay.billingPeriod}) · ₹{pay.amountInr} · {pay.provider}
                    </span>
                    <span className="font-bold">{pay.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {upiModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-label="Pay via UPI">
              <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-bold">Pay {upiModal.name} via UPI</h2>
                  <button type="button" aria-label="Close modal" onClick={() => setUpiModal(null)}>
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                {!data?.upiId ? (
                  <div className="space-y-3 text-xs">
                    <p className="rounded-xl bg-amber-50 p-3 text-amber-900">
                      UPI ID is not configured yet. Ask your platform administrator to set a UPI ID in Admin → Platform Settings, or pay via Razorpay.
                    </p>
                    <button type="button" onClick={() => setUpiModal(null)} className="w-full rounded-xl border py-2 font-semibold">
                      Close
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submitUpi} className="space-y-3 text-xs">
                    <p className="text-slate-500">
                      Pay ₹{(yearly ? upiModal.yearlyInr : upiModal.monthlyInr).toLocaleString("en-IN")} to UPI ID{" "}
                      <strong>{data.upiId}</strong> ({data.upiName}) and enter your 12-digit UTR below.
                    </p>
                    <input
                      required
                      maxLength={12}
                      value={utr}
                      onChange={(e) => setUtr(e.target.value.replace(/\D/g, ""))}
                      placeholder="12-digit UTR number"
                      className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    />
                    <button type="submit" className="w-full rounded-xl bg-[#EA580C] py-2.5 font-bold text-white">
                      Submit UTR for Verification
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
