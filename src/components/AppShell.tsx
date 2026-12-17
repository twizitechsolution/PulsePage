"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Zap,
  BarChart3,
  Megaphone,
  Building2,
  Globe,
  Bell,
  CreditCard,
  LifeBuoy,
  Settings,
  LogOut,
  Plus,
  Moon,
  Sun,
  Menu,
  X,
  LayoutGrid,
  ShieldCheck,
  Briefcase,
  Trash2,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { CreatePageModal } from "./CreatePageModal";
import { HelpWidget } from "./HelpWidget";
import { apiFetch, setClientCsrf } from "@/lib/client-api";

export interface MePayload {
  user: {
    id: string;
    email: string;
    name: string;
    phone: string | null;
    emailVerified: boolean;
    isAdmin: boolean;
  } | null;
  csrf: string | null;
  workspace?: {
    id: string;
    name: string;
    planTier: string;
    planName: string;
    pageLimit: number;
    pageCount: number;
    subdomainLimit: number;
    subdomainCount: number;
    trackingSlots: number;
    trackingUsed: number;
    templateLimit: number;
    customDomain: boolean;
    csvExport: boolean;
    utmReports: boolean;
    trialUsed: boolean;
    trialActive: boolean;
    trialEndsAt: string | null;
    unreadNotifications: number;
    agencyWalletUsd: number;
  };
}

export function AppShell({
  title,
  breadcrumb = "Workspace",
  children,
}: {
  title: string;
  breadcrumb?: string;
  children: (ctx: { me: MePayload; reloadMe: () => Promise<void>; openCreate: (templateId?: string | React.MouseEvent<unknown>) => void }) => React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<MePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [initialTemplateId, setInitialTemplateId] = useState<string>("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [dark, setDark] = useState(false);

  async function loadMe() {
    try {
      const data = await apiFetch<MePayload>("/api/me");
      if (!data.user) {
        router.replace("/login");
        return;
      }
      if (data.csrf) setClientCsrf(data.csrf);
      setMe(data);
    } catch {
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMe();
    const isDark = localStorage.getItem("pp_theme") === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem("pp_theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  async function handleLogout() {
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/");
  }

  if (loading || !me?.user || !me.workspace) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--pp-bg)]">
        <div className="flex flex-col items-center gap-2 text-xs font-medium text-[var(--pp-muted)]">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--pp-border)] border-t-[var(--pp-accent)]" />
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  const ws = me.workspace;
  const pagePct = ws.pageLimit >= 1000 ? 0 : Math.min(100, Math.round((ws.pageCount / Math.max(1, ws.pageLimit)) * 100));
  const trackPct = ws.trackingSlots > 0 ? Math.min(100, Math.round((ws.trackingUsed / ws.trackingSlots) * 100)) : 0;

  const navGroups = [
    {
      label: "Workspace",
      items: [
        { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
        { href: "/pages", label: "Landing pages", icon: FileText, badge: String(ws.pageCount) },
        { href: "/templates", label: "Templates", icon: LayoutGrid },
        {
          href: "/connections",
          label: "Smart Tracking",
          icon: Zap,
          badge: `${ws.trackingUsed}/${ws.trackingSlots}`,
        },
        { href: "/analytics", label: "Analytics", icon: BarChart3 },
        { href: "/trash", label: "Deleted items", icon: Trash2 },
      ],
    },
    {
      label: "Grow",
      items: [
        { href: "/meta-ads", label: "Meta Ads accounts", icon: Megaphone },
        { href: "/agency-accounts", label: "Agency ad accounts", icon: Building2 },
        { href: "/subdomains", label: "Domains", icon: Globe },
        { href: "/review-creative", label: "Review creative", icon: ShieldCheck },
        { href: "/hire-expert", label: "Hire ad expert", icon: Briefcase },
      ],
    },
    {
      label: "Account",
      items: [
        {
          href: "/notifications",
          label: "Notifications",
          icon: Bell,
          badge: ws.unreadNotifications > 0 ? String(ws.unreadNotifications) : undefined,
        },
        { href: "/billing", label: "Plan & billing", icon: CreditCard },
        { href: "/support", label: "Help & support", icon: LifeBuoy },
        { href: "/settings", label: "Settings", icon: Settings },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--pp-surface)] px-3 py-4">
      <div>
        <div className="mb-5 flex items-center justify-between px-2">
          <Link href="/dashboard">
            <BrandLogo />
          </Link>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-1 text-[var(--pp-muted)] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-5">
          {navGroups.map((g) => (
            <div key={g.label}>
              <div className="mb-1.5 px-2.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--pp-muted)]">
                {g.label}
              </div>
              <div className="space-y-0.5">
                {g.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenu(false)}
                      className={`flex items-center justify-between rounded-[9px] border px-2.5 py-2 text-[13.5px] transition ${
                        active
                          ? "border-[var(--pp-accent-border)] bg-[var(--pp-accent-soft)] font-bold text-[var(--pp-ink)]"
                          : "border-transparent font-medium text-[var(--pp-ink-secondary)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-ink)]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-[17px] w-[17px] ${
                            active ? "text-[var(--pp-accent)]" : "text-[var(--pp-muted)]"
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span className="rounded-full bg-[var(--pp-surface-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--pp-muted)]">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-6 space-y-2 border-t border-[var(--pp-border)] pt-4">
        <div className="rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-3">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--pp-ink)]">
            <span>{ws.planName} plan</span>
            <Link href="/billing" className="text-[var(--pp-accent)] hover:underline">
              Upgrade
            </Link>
          </div>
          <div className="mt-2.5 space-y-2 text-[11px] text-[var(--pp-muted)]">
            <div>
              <div className="mb-1 flex justify-between">
                <span>Landing pages</span>
                <span className="font-semibold text-[var(--pp-ink)]">
                  {ws.pageCount} / {ws.pageLimit >= 1000 ? "∞" : ws.pageLimit}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--pp-border)]">
                <div className="h-full rounded-full bg-[var(--pp-accent)]" style={{ width: `${pagePct}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between">
                <span>Smart Tracking</span>
                <span className="font-semibold text-[var(--pp-ink)]">
                  {ws.trackingUsed} / {ws.trackingSlots}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--pp-border)]">
                <div className="h-full rounded-full bg-[var(--pp-accent)]" style={{ width: `${trackPct}%` }} />
              </div>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-[9px] px-2.5 py-2 text-xs font-medium text-[var(--pp-muted)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-danger)]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="truncate">Log out · {me.user.email}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--pp-bg)] text-[var(--pp-ink)]">
      <aside className="hidden w-[240px] shrink-0 border-r border-[var(--pp-border)] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-[260px] border-r border-[var(--pp-border)] bg-[var(--pp-surface)]">
            {sidebarContent}
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileMenu(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[58px] items-center justify-between border-b border-[var(--pp-border)] bg-[var(--pp-surface)]/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenu(true)}
              className="rounded-lg border border-[var(--pp-border)] p-1.5 text-[var(--pp-muted)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-[13px] text-[var(--pp-muted)]">
              <span>{breadcrumb}</span> <span className="mx-1.5">/</span>
              <span className="font-bold text-[var(--pp-ink)]">{title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[var(--pp-border)] bg-[var(--pp-surface)] text-[var(--pp-muted)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-ink)]"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[9px] bg-[var(--pp-accent)] px-4 py-2 text-xs font-bold text-white transition hover:bg-[var(--pp-accent-hover)]"
            >
              <Plus className="h-4 w-4" />
              <span>Create a page</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-7">
          {children({
            me,
            reloadMe: loadMe,
            openCreate: (templateId?: string | React.MouseEvent<unknown>) => {
              setInitialTemplateId(typeof templateId === "string" ? templateId : "");
              setCreateOpen(true);
            },
          })}
        </main>
      </div>

      <CreatePageModal open={createOpen} initialTemplateId={initialTemplateId} onClose={() => setCreateOpen(false)} />
      <HelpWidget user={me.user} />
    </div>
  );
}
