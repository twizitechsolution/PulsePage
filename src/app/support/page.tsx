"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { Mail, MessageCircle, Phone, Send } from "lucide-react";

const FAQS = [
  ["How does Smart Tracking work?", "Each visitor gets a unique Telegram invite link on button click. When they send a join request, your bot receives it and PulsePage sends your chosen Meta Conversions API event."],
  ["Does a button click count as a join?", "No. Visitors, button clicks, join requests, and confirmed joins are tracked separately."],
  ["How do I test before going live?", "Paste your Meta Events Manager Test Event Code into your Smart Tracking connection."],
  ["How long are deleted pages kept?", "Deleted pages remain in Trash for 24 hours before permanent removal."],
];

interface SupportConfig {
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  telegram?: string | null;
}

export default function SupportPage() {
  const [topic, setTopic] = useState("Setup help");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [config, setConfig] = useState<SupportConfig | null>(null);

  useEffect(() => {
    apiFetch<SupportConfig>("/api/support-config")
      .then(setConfig)
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent, email: string, name: string) {
    e.preventDefault();
    setStatus(null);
    try {
      const res = await apiFetch<{ message: string }>("/api/support/request", {
        method: "POST",
        body: { name: name || "Workspace User", email, topic, message },
      });
      setMessage("");
      setStatus({ type: "ok", text: res.message });
    } catch (err) {
      setStatus({ type: "err", text: err instanceof Error ? err.message : "Could not send request" });
    }
  }

  const filteredFaqs = FAQS.filter(
    ([q, a]) => !search || (q + " " + a).toLowerCase().includes(search.toLowerCase()),
  );

  const supportEmail = config?.email || "support@pulsepage.io";

  return (
    <AppShell title="Help & support" breadcrumb="Account">
      {({ me }) => (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href={`mailto:${supportEmail}`}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#EA580C]/50 dark:border-slate-800 dark:bg-slate-900"
            >
              <Mail className="h-5 w-5 text-[#EA580C]" />
              <div className="min-w-0">
                <div className="text-xs font-bold">Email Support</div>
                <div className="truncate text-[11px] text-slate-500">{supportEmail}</div>
              </div>
            </a>
            {config?.telegram && (
              <a
                href={config.telegram.startsWith("http") ? config.telegram : `https://t.me/${config.telegram.replace(/^@/, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#EA580C]/50 dark:border-slate-800 dark:bg-slate-900"
              >
                <Send className="h-5 w-5 text-[#EA580C]" />
                <div className="min-w-0">
                  <div className="text-xs font-bold">Telegram</div>
                  <div className="truncate text-[11px] text-slate-500">{config.telegram}</div>
                </div>
              </a>
            )}
            {config?.whatsapp && (
              <a
                href={config.whatsapp.startsWith("http") ? config.whatsapp : `https://wa.me/${config.whatsapp.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#EA580C]/50 dark:border-slate-800 dark:bg-slate-900"
              >
                <MessageCircle className="h-5 w-5 text-[#EA580C]" />
                <div className="min-w-0">
                  <div className="text-xs font-bold">WhatsApp</div>
                  <div className="truncate text-[11px] text-slate-500">{config.whatsapp}</div>
                </div>
              </a>
            )}
            {config?.phone && (
              <a
                href={`tel:${config.phone}`}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#EA580C]/50 dark:border-slate-800 dark:bg-slate-900"
              >
                <Phone className="h-5 w-5 text-[#EA580C]" />
                <div className="min-w-0">
                  <div className="text-xs font-bold">Phone</div>
                  <div className="truncate text-[11px] text-slate-500">{config.phone}</div>
                </div>
              </a>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold">Help &amp; Support</h1>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search quick answers..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
              <div className="space-y-2">
                {filteredFaqs.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                    No matching FAQs found for &ldquo;{search}&rdquo;.
                  </div>
                ) : (
                  filteredFaqs.map(([q, a]) => (
                    <details key={q} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <summary className="cursor-pointer text-xs font-bold">{q}</summary>
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{a}</p>
                    </details>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold">Send a Support Request</h2>
              <p className="mt-1 text-xs text-slate-500">Logged in as {me.user?.email}</p>
              <form
                onSubmit={(e) => handleSubmit(e, me.user!.email, me.user!.name)}
                className="mt-4 space-y-3 text-xs"
              >
                <div>
                  <label className="mb-1 block font-semibold">Topic</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option>Setup help</option>
                    <option>Telegram / Meta tracking</option>
                    <option>Billing &amp; plans</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Message</label>
                  <textarea
                    required
                    minLength={5}
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help?"
                    className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                {status && (
                  <p className={`font-semibold ${status.type === "err" ? "text-red-600" : "text-emerald-600"}`}>
                    {status.text}
                  </p>
                )}
                <button type="submit" className="rounded-xl bg-[#EA580C] px-4 py-2.5 font-bold text-white">
                  Send Request
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
