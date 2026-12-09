import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 text-slate-800 dark:bg-slate-950 dark:text-slate-200">
      <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
        <Link href="/">
          <BrandLogo />
        </Link>
        <h1 className="text-2xl font-extrabold">Refund Policy</h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          PulsePage plans are digital SaaS subscriptions that activate immediately upon payment confirmation. Every Free workspace includes a 72-hour Smart Tracking trial so you can verify the workflow before purchasing.
        </p>
        <h2 className="text-base font-bold">Duplicate Payments</h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          If you are accidentally charged twice for the same billing period, contact support with your payment ID or UTR number for a full refund of the duplicate charge within 5–7 business days.
        </p>
      </div>
    </div>
  );
}
