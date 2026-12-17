"use client";

import React, { useEffect, useState } from "react";
import { MessageSquare, X, Send, Mail, Phone } from "lucide-react";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/ui/ToastProvider";

const WIDGET_FAQS = [
  ["How does Smart Tracking work?", "Each visitor gets a unique Telegram invite link on button click. Meta CAPI fires only when Telegram receives a verified join request."],
  ["Does a button click count as a join?", "No. Visitors, button clicks, join requests, and confirmed joins are counted separately."],
  ["What do I need to connect Telegram?", "A Telegram bot added as a channel admin with Invite Users permission, plus your Meta Pixel ID and CAPI token."],
  ["How do I test before going live?", "Paste your Meta Events Manager Test Event Code into your Smart Tracking connection."],
  ["How long are deleted pages kept?", "Deleted pages remain in Trash for 24 hours before permanent deletion."],
];

export function HelpWidget({ user }: { user?: { name?: string; email?: string } | null }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [contacts, setContacts] = useState<{ email: string; phone: string; whatsapp: string; telegram: string } | null>(null);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (user?.name && !name) setName(user.name);
    if (user?.email && !email) setEmail(user.email);
  }, [user, name, email]);

  useEffect(() => {
    if (!open || contacts) return;
    fetch("/api/support-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setContacts(d))
      .catch(() => {});
  }, [open, contacts]);

  async function sendChat(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/support/request", {
        method: "POST",
        body: { name: name || "Visitor", email, topic: "Live chat", message },
      });
      toast(res.message, "success");
      setMessage("");
      setShowForm(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not send request", "error");
    } finally {
      setSending(false);
    }
  }

  const faqs = WIDGET_FAQS.filter(
    ([q, a]) => !search || (q + " " + a).toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div
          role="dialog"
          aria-label="PulsePage Support"
          className="flex max-h-[75vh] w-80 flex-col overflow-hidden rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] shadow-2xl sm:w-96"
        >
          <div className="flex items-center justify-between bg-[#18181B] px-4 py-3.5 text-white">
            <div>
              <div className="text-sm font-bold">How can we help?</div>
              <div className="text-[11px] text-slate-300">Quick answers &amp; direct support</div>
            </div>
            <button type="button" aria-label="Close support" onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>

          {contacts && (
            <div className="flex flex-wrap gap-2 border-b border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] px-4 py-2.5 text-[11px] font-semibold">
              {contacts.telegram && (
                <a href={`https://t.me/${contacts.telegram}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-[var(--pp-surface)] px-2.5 py-1 border border-[var(--pp-border)]">
                  <Send className="h-3 w-3 text-[#229ED9]" /> Telegram
                </a>
              )}
              {contacts.phone && (
                <a href={`tel:${contacts.phone}`} className="inline-flex items-center gap-1 rounded-lg bg-[var(--pp-surface)] px-2.5 py-1 border border-[var(--pp-border)]">
                  <Phone className="h-3 w-3 text-[#15803D]" /> Call
                </a>
              )}
              <a href={`mailto:${contacts.email || "support@pulsepage.io"}`} className="inline-flex items-center gap-1 rounded-lg bg-[var(--pp-surface)] px-2.5 py-1 border border-[var(--pp-border)]">
                <Mail className="h-3 w-3 text-[var(--pp-accent)]" /> Email
              </a>
            </div>
          )}

          <div className="flex-1 space-y-2.5 overflow-y-auto p-4 text-xs">
            {showForm ? (
              <form onSubmit={sendChat} className="space-y-2.5">
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2" />
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2" />
                <textarea required minLength={5} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your question..." className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2" />
                <div className="flex gap-2">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 rounded-lg border border-[var(--pp-border)] py-2 font-semibold">Back</button>
                  <button type="submit" disabled={sending} className="flex-1 rounded-lg bg-[var(--pp-accent)] py-2 font-bold text-white">Send</button>
                </div>
              </form>
            ) : (
              <>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search questions..."
                  className="w-full rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] px-3 py-2 text-xs outline-none"
                />
                {faqs.length === 0 ? (
                  <p className="py-4 text-center text-[var(--pp-muted)]">No matching FAQs. Tap Talk to a person below.</p>
                ) : (
                  faqs.map(([q, a]) => (
                    <details key={q} className="rounded-xl border border-[var(--pp-border)] p-3">
                      <summary className="cursor-pointer font-bold">{q}</summary>
                      <p className="mt-1.5 text-[var(--pp-muted)]">{a}</p>
                    </details>
                  ))
                )}
              </>
            )}
          </div>

          {!showForm && (
            <div className="border-t border-[var(--pp-border)] p-3">
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="w-full rounded-lg bg-[var(--pp-accent)] py-2 text-xs font-bold text-white hover:bg-[var(--pp-accent-hover)]"
              >
                Talk to a person
              </button>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        aria-label="Toggle support widget"
        onClick={() => setOpen(!open)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--pp-accent)] text-white shadow-lg transition hover:scale-105 hover:bg-[var(--pp-accent-hover)]"
      >
        {open ? <X className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
      </button>
    </div>
  );
}
