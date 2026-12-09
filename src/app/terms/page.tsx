import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 text-slate-800 dark:bg-slate-950 dark:text-slate-200">
      <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
        <Link href="/">
          <BrandLogo />
        </Link>
        <h1 className="text-2xl font-extrabold">Terms of Service</h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          By creating a PulsePage workspace, you agree to use the landing page builder and Telegram/Meta integrations in compliance with applicable laws, Meta Advertising Policies, and Telegram Terms of Service.
        </p>
        <h2 className="text-base font-bold">1. Acceptable Use</h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Workspaces must not publish phishing, malware, deceptive financial guarantees, or unauthorized third-party brand impersonations.
        </p>
        <h2 className="text-base font-bold">2. Plan Quotas & Expiration</h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Subscription limits apply per workspace. If a paid plan expires, Smart Tracking pauses immediately until renewed.
        </p>
      </div>
    </div>
  );
}
