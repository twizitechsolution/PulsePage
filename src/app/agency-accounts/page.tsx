"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { X, Copy, Check, RefreshCw } from "lucide-react";

interface AgencyData {
  walletUsd: number;
  settings: {
    priceInrPerAccount: number;
    replacementsIncluded: number;
    depositFeePercent: number;
    minDepositUsd: number;
    usdtNetwork: string;
    usdtAddress: string;
  };
  orders: {
    id: string;
    clientName: string;
    accountName: string;
    niche: string;
    quantity: number;
    amountInr: number;
    status: string;
    currency?: string;
    timezone?: string;
    replacementsLeft?: number;
    createdAt?: string;
  }[];
  topups: {
    id: string;
    amountUsd: number;
    totalUsdt: number;
    txHash: string;
    status: string;
    createdAt?: string;
  }[];
}

export default function AgencyAccountsPage() {
  const [data, setData] = useState<AgencyData | null>(null);
  const [tab, setTab] = useState<"accounts" | "history">("accounts");
  const [buyOpen, setBuyOpen] = useState(false);
  const [topupOpen, setTopupOpen] = useState(false);

  const [clientName, setClientName] = useState("");
  const [niche, setNiche] = useState("Trading");
  const [quantity, setQuantity] = useState(1);
  const [currency, setCurrency] = useState("USD");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [accountName, setAccountName] = useState("");
  const [bmId1, setBmId1] = useState("");
  const [bmId2, setBmId2] = useState("");
  const [bmId3, setBmId3] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [amountUsd, setAmountUsd] = useState(100);
  const [txHash, setTxHash] = useState("");
  const [copiedUsdt, setCopiedUsdt] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const res = await apiFetch<AgencyData>("/api/agency");
    setData(res);
    if (res.settings?.minDepositUsd) {
      setAmountUsd((prev) => (prev < res.settings.minDepositUsd ? res.settings.minDepositUsd : prev));
    }
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!termsAccepted) {
      setError("Please accept the Agency Ad Account terms to continue.");
      return;
    }
    try {
      await apiFetch("/api/agency", {
        method: "POST",
        body: {
          action: "order",
          clientName,
          niche,
          quantity,
          currency,
          timezone,
          accountName,
          bmId1,
          bmId2: bmId2.trim() || undefined,
          bmId3: bmId3.trim() || undefined,
        },
      });
      setBuyOpen(false);
      setClientName("");
      setAccountName("");
      setBmId1("");
      setBmId2("");
      setBmId3("");
      setTermsAccepted(false);
      setNotice("Agency ad account order submitted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order failed");
    }
  }

  async function submitTopup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/api/agency", {
        method: "POST",
        body: { action: "topup", amountUsd, txHash },
      });
      setTopupOpen(false);
      setTxHash("");
      setNotice("USDT deposit submitted for verification.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Top-up failed");
    }
  }

  async function requestReplacement(orderId: string) {
    setError("");
    setNotice("");
    try {
      await apiFetch("/api/agency", {
        method: "POST",
        body: { action: "replacement", orderId },
      });
      setNotice("Replacement request submitted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Replacement request failed");
    }
  }

  async function copyUsdtAddress() {
    if (!data?.settings.usdtAddress) return;
    await navigator.clipboard.writeText(data.settings.usdtAddress);
    setCopiedUsdt(true);
    setTimeout(() => setCopiedUsdt(false), 1800);
  }

  const pricePerAccount = data?.settings.priceInrPerAccount || 5000;
  const feePercent = data?.settings.depositFeePercent ?? 5;
  const minDeposit = data?.settings.minDepositUsd ?? 100;
  const usdtNetwork = data?.settings.usdtNetwork || "TRC20";

  return (
    <AppShell title="Agency ad accounts" breadcrumb="Grow">
      {() => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold">Agency Ad Accounts</h1>
              <p className="text-xs text-slate-500">
                1 account + {data?.settings.replacementsIncluded ?? 3} replacements = {1 + (data?.settings.replacementsIncluded ?? 3)} accounts · ₹{pricePerAccount.toLocaleString("en-IN")} per pack · Wallet: ${data?.walletUsd.toFixed(2) || "0.00"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setTopupOpen(true);
                }}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
              >
                Top up USDT
              </button>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setBuyOpen(true);
                }}
                className="rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-bold text-white"
              >
                Buy account
              </button>
            </div>
          </div>

          {notice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300">
              {notice}
            </div>
          )}
          {error && !buyOpen && !topupOpen && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="flex gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setTab("accounts")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                tab === "accounts" ? "bg-[#EA580C] text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              Accounts ({data?.orders.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setTab("history")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                tab === "history" ? "bg-[#EA580C] text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              History ({(data?.orders.length || 0) + (data?.topups.length || 0)})
            </button>
          </div>

          {tab === "accounts" ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 text-sm font-bold">Your Agency Accounts ({data?.orders.length || 0})</h2>
              {!data?.orders.length ? (
                <p className="text-xs text-slate-400">No agency ad account orders yet.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {data.orders.map((o) => (
                    <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {o.accountName} <span className="font-normal text-slate-500">({o.niche})</span>
                        </div>
                        <div className="text-slate-500">
                          Client: {o.clientName} · Qty: {o.quantity} · {o.currency || "USD"} ({o.timezone || "Asia/Kolkata"})
                          {typeof o.replacementsLeft === "number" ? ` · Replacements left: ${o.replacementsLeft}` : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {o.status === "DELIVERED" && (o.replacementsLeft ?? 0) > 0 && (
                          <button
                            type="button"
                            onClick={() => requestReplacement(o.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 font-semibold text-[#EA580C] hover:bg-orange-100"
                          >
                            <RefreshCw className="h-3 w-3" /> Request replacement
                          </button>
                        )}
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold dark:bg-slate-800">{o.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-3 text-sm font-bold">Order History ({data?.orders.length || 0})</h2>
                {!data?.orders.length ? (
                  <p className="text-xs text-slate-400">No orders yet.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {data.orders.map((o) => (
                      <div key={o.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                        <div>
                          <strong>{o.accountName}</strong> · ₹{o.amountInr.toLocaleString("en-IN")} · {o.quantity} pack(s)
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold dark:bg-slate-800">{o.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-3 text-sm font-bold">USDT Top-up History ({data?.topups.length || 0})</h2>
                {!data?.topups.length ? (
                  <p className="text-xs text-slate-400">No USDT deposits yet.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {data.topups.map((t) => (
                      <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                        <div>
                          <strong>${t.amountUsd.toFixed(2)} USD</strong> (Sent: ${t.totalUsdt.toFixed(2)} USDT) · Tx: <code className="text-[11px]">{t.txHash}</code>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold dark:bg-slate-800">{t.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {buyOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-label="Buy Agency Ad Account">
              <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">Buy Agency Ad Account</h2>
                  <button type="button" aria-label="Close modal" onClick={() => setBuyOpen(false)}>
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                <form onSubmit={submitOrder} className="space-y-3 text-xs">
                  <input required value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client name" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  <div className="grid grid-cols-2 gap-2">
                    <select value={niche} onChange={(e) => setNiche(e.target.value)} className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800">
                      {["Trading", "Stock market", "Forex", "Games", "Health", "Other"].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                    <input type="number" min={1} max={5} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} placeholder="Quantity" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800">
                      {["USD", "INR", "EUR", "GBP"].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800">
                      {["Asia/Kolkata", "UTC", "America/New_York", "Europe/London", "Asia/Dubai"].map((tz) => (
                        <option key={tz} value={tz}>{tz}</option>
                      ))}
                    </select>
                  </div>
                  <input required value={accountName} onChange={(e) => setAccountName(e.target.value)} placeholder="Ad account name" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  <input required value={bmId1} onChange={(e) => setBmId1(e.target.value)} placeholder="Business Manager ID 1" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={bmId2} onChange={(e) => setBmId2(e.target.value)} placeholder="BM ID 2 (optional)" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                    <input value={bmId3} onChange={(e) => setBmId3(e.target.value)} placeholder="BM ID 3 (optional)" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  </div>
                  <label className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 rounded"
                    />
                    <span>I agree to the Agency Ad Account compliance terms and understand replacements apply only to non-policy account bans.</span>
                  </label>
                  {error && <p className="text-red-600">{error}</p>}
                  <button type="submit" className="w-full rounded-xl bg-[#EA580C] py-2.5 font-bold text-white">
                    Continue · ₹{(quantity * pricePerAccount).toLocaleString("en-IN")}
                  </button>
                </form>
              </div>
            </div>
          )}

          {topupOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-label="Deposit USDT">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">Deposit USDT ({usdtNetwork})</h2>
                  <button type="button" aria-label="Close modal" onClick={() => setTopupOpen(false)}>
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                <form onSubmit={submitTopup} className="space-y-3 text-xs">
                  <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
                    <div className="mb-1 font-semibold">Send {usdtNetwork} USDT to:</div>
                    <div className="flex items-center justify-between gap-2">
                      <code className="break-all font-mono font-bold">{data?.settings.usdtAddress || "Configure USDT address in Admin"}</code>
                      {data?.settings.usdtAddress && (
                        <button
                          type="button"
                          onClick={copyUsdtAddress}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-200/70 px-2 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-200"
                        >
                          {copiedUsdt ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedUsdt ? "Copied" : "Copy"}
                        </button>
                      )}
                    </div>
                  </div>
                  <input type="number" min={minDeposit} value={amountUsd} onChange={(e) => setAmountUsd(Number(e.target.value))} className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  <div className="text-slate-500">
                    Minimum ${minDeposit} · Total with {feePercent}% fee: <strong>${(amountUsd * (1 + feePercent / 100)).toFixed(2)} USDT</strong>
                  </div>
                  <input required value={txHash} onChange={(e) => setTxHash(e.target.value)} placeholder="Transaction hash (TxID)" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  {error && <p className="text-red-600">{error}</p>}
                  <button type="submit" className="w-full rounded-xl bg-[#EA580C] py-2.5 font-bold text-white">
                    I have sent it
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
