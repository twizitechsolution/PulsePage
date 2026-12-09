import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 text-slate-800 dark:bg-slate-950 dark:text-slate-200">
      <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
        <Link href="/">
          <BrandLogo />
        </Link>
        <h1 className="text-2xl font-extrabold">Privacy Policy</h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          PulsePage collects only the account, landing page, and attribution metadata required to deliver landing pages and verified Telegram-to-Meta conversion tracking.
        </p>
        <h2 className="text-base font-bold">1. Credential Encryption</h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Telegram Bot tokens, Meta Conversions API tokens, and Meta Ad Account tokens are encrypted at rest using AES-256-GCM and are never exposed in published landing pages.
        </p>
        <h2 className="text-base font-bold">2. Visitor & Attribution Data</h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          When visitors interact with published pages, we record anonymized visitor IDs, UTM parameters, and Meta browser identifiers (`_fbp`, `_fbc`) strictly for attribution reporting requested by the workspace owner.
        </p>
      </div>
    </div>
  );
}
