"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { X } from "lucide-react";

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
  orders: { id: string; clientName: string; accountName: string; niche: string; quantity: number; amountInr: number; status: string }[];
  topups: { id: string; amountUsd: number; totalUsdt: number; txHash: string; status: string }[];
}

export default function AgencyAccountsPage() {
  const [data, setData] = useState<AgencyData | null>(null);
  const [buyOpen, setBuyOpen] = useState(false);
  const [topupOpen, setTopupOpen] = useState(false);

  const [clientName, setClientName] = useState("");
  const [niche, setNiche] = useState("Trading");
  const [quantity, setQuantity] = useState(1);
  const [accountName, setAccountName] = useState("");
  const [bmId1, setBmId1] = useState("");
  const [amountUsd, setAmountUsd] = useState(100);
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const res = await apiFetch<AgencyData>("/api/agency");
    setData(res);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/api/agency", {
        method: "POST",
        body: { action: "order", clientName, niche, quantity, accountName, bmId1 },
      });
      setBuyOpen(false);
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
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Top-up failed");
    }
  }

  return (
    <AppShell title="Agency ad accounts" breadcrumb="Grow">
      {() => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold">Agency Ad Accounts</h1>
              <p className="text-xs text-slate-500">
                1 account + 3 replacements = 4 accounts · ₹5,000 per pack · Wallet: ${data?.walletUsd.toFixed(2) || "0.00"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTopupOpen(true)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
              >
                Top up USDT
              </button>
              <button
                type="button"
                onClick={() => setBuyOpen(true)}
                className="rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-bold text-white"
              >
                Buy account
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold">Your Orders ({data?.orders.length || 0})</h2>
            {!data?.orders.length ? (
              <p className="text-xs text-slate-400">No agency ad account orders yet.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {data.orders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between rounded-xl border p-3 dark:border-slate-800">
                    <div>
                      <strong>{o.accountName}</strong> ({o.niche}) · Client: {o.clientName}
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold dark:bg-slate-800">{o.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {buyOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">Buy Agency Ad Account</h2>
                  <button type="button" onClick={() => setBuyOpen(false)}>
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                <form onSubmit={submitOrder} className="space-y-3 text-xs">
                  <input required value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client name" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  <select value={niche} onChange={(e) => setNiche(e.target.value)} className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800">
                    {["Trading", "Stock market", "Forex", "Games", "Health", "Other"].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                  <input type="number" min={1} max={5} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  <input required value={accountName} onChange={(e) => setAccountName(e.target.value)} placeholder="Ad account name" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  <input required value={bmId1} onChange={(e) => setBmId1(e.target.value)} placeholder="Business Manager ID 1" className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  {error && <p className="text-red-600">{error}</p>}
                  <button type="submit" className="w-full rounded-xl bg-[#EA580C] py-2.5 font-bold text-white">
                    Continue · ₹{(quantity * 5000).toLocaleString("en-IN")}
                  </button>
                </form>
              </div>
            </div>
          )}

          {topupOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">Deposit USDT (TRC20)</h2>
                  <button type="button" onClick={() => setTopupOpen(false)}>
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                <form onSubmit={submitTopup} className="space-y-3 text-xs">
                  <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
                    Send TRC20 USDT to: <code className="font-mono font-bold">{data?.settings.usdtAddress}</code>
                  </div>
                  <input type="number" min={100} value={amountUsd} onChange={(e) => setAmountUsd(Number(e.target.value))} className="w-full rounded-xl border p-2.5 dark:border-slate-700 dark:bg-slate-800" />
                  <div className="text-slate-500">
                    Total with 5% fee: <strong>${(amountUsd * 1.05).toFixed(2)} USDT</strong>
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
