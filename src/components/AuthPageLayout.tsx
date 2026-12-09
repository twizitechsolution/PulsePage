import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { AuthPanel } from "@/components/AuthPanel";
import { ShieldCheck, Zap, BarChart3 } from "lucide-react";

export function AuthPageLayout({ mode }: { mode: "login" | "signup" | "forgot" }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between border-r border-[var(--pp-border)] bg-[var(--pp-surface)] p-10 lg:flex">
        <Link href="/">
          <BrandLogo />
        </Link>
        <div className="max-w-md space-y-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--pp-ink)]">
            Stop paying Meta for empty Telegram clicks.
          </h1>
          <p className="text-sm leading-relaxed text-[var(--pp-muted)]">
            Build high-converting landing pages, issue unique per-visitor Telegram invite links, and send only verified join requests to Meta Conversions API.
          </p>
          <div className="space-y-3 pt-2 text-xs text-[var(--pp-ink-secondary)]">
            <div className="flex items-center gap-2.5">
              <Zap className="h-4 w-4 text-[var(--pp-accent)]" />
              <span>72-hour free Smart Tracking trial on every new workspace</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[var(--pp-accent)]" />
              <span>AES-256-GCM encrypted Bot &amp; Meta CAPI tokens</span>
            </div>
            <div className="flex items-center gap-2.5">
              <BarChart3 className="h-4 w-4 text-[var(--pp-accent)]" />
              <span>Full-funnel visibility from ad click to confirmed join</span>
            </div>
          </div>
        </div>
        <div className="text-xs text-[var(--pp-muted)]">
          © {new Date().getFullYear()} PulsePage
        </div>
      </div>

      <div className="flex flex-col items-center justify-center bg-[var(--pp-bg)] p-6">
        <div className="mb-8 lg:hidden">
          <Link href="/">
            <BrandLogo />
          </Link>
        </div>
        <div className="w-full max-w-md rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-7 shadow-sm">
          <AuthPanel initialMode={mode} />
        </div>
      </div>
    </div>
  );
}
