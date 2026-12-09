"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/client-api";
import { Bell, CheckCheck } from "lucide-react";

interface NotifItem {
  id: string;
  title: string;
  body: string;
  tag: string;
  actionUrl: string | null;
  createdAt: string;
  read: boolean;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotifItem[]>([]);
  const [tab, setTab] = useState<"ALL" | "UNREAD">("ALL");

  async function load() {
    const res = await apiFetch<{ notifications: NotifItem[] }>("/api/notifications");
    setItems(res.notifications);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function markRead(notificationId?: string, reloadMe?: () => Promise<void>) {
    await apiFetch("/api/notifications/read", {
      method: "POST",
      body: notificationId ? { notificationId } : {},
    });
    await load();
    if (reloadMe) await reloadMe();
  }

  const visible = items.filter((n) => (tab === "UNREAD" ? !n.read : true));

  return (
    <AppShell title="Notifications" breadcrumb="Account">
      {({ reloadMe }) => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-extrabold">Notifications</h1>
            <button
              type="button"
              onClick={() => markRead(undefined, reloadMe)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
            >
              <CheckCheck className="h-4 w-4" /> Mark all as read
            </button>
          </div>

          <div className="flex gap-2">
            {(["ALL", "UNREAD"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
                  tab === t ? "bg-[#EA580C] text-white" : "border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                {t === "ALL" ? "All" : `Unread (${items.filter((i) => !i.read).length})`}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {visible.length === 0 ? (
              <div className="rounded-2xl border bg-white p-8 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
                No notifications here.
              </div>
            ) : (
              visible.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-2xl border p-5 ${
                    n.read
                      ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                      : "border-[#F97316] bg-[#FFF1EA]/40 dark:bg-[#431407]/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Bell className="mt-0.5 h-4 w-4 text-[#EA580C]" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{n.title}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold dark:bg-slate-800">
                            {n.tag}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{n.body}</p>
                        {n.actionUrl && (
                          <Link href={n.actionUrl} className="mt-2 inline-block text-xs font-semibold text-[#EA580C] hover:underline">
                            Open →
                          </Link>
                        )}
                      </div>
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markRead(n.id, reloadMe)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
