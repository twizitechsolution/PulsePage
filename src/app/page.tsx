"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Zap,
  BarChart3,
  Globe,
  Layers,
  Lock,
  X,
  Menu,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { AuthPanel } from "@/components/AuthPanel";
import { HelpWidget } from "@/components/HelpWidget";
import { apiFetch, setClientCsrf } from "@/lib/client-api";
import { PLANS } from "@/lib/plans";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [yearly, setYearly] = useState(false);
  const [compareMode, setCompareMode] = useState<"smart" | "normal">("smart");
  const [authModal, setAuthModal] = useState<"login" | "signup" | "forgot" | null>(null);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    apiFetch<{ user: { email: string; name: string } | null; csrf: string | null }>("/api/me")
      .then((d) => {
        if (d.user) setUser(d.user);
        if (d.csrf) setClientCsrf(d.csrf);
      })
      .catch(() => {});

    const qs = new URLSearchParams(window.location.search);
    if (qs.has("login")) setAuthModal("login");
    if (qs.has("signup")) setAuthModal("signup");
    if (qs.has("forgot")) setAuthModal("forgot");
  }, []);

  const plans = Object.values(PLANS);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#18181B]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#EBE7E0] bg-[#FAF8F5]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-7 text-[15px] font-semibold text-[#3F3F46] md:flex">
            <a href="#how-it-works" className="transition hover:text-[#18181B]">How it works</a>
            <a href="#comparison" className="transition hover:text-[#18181B]">Why it converts</a>
            <a href="#pricing" className="transition hover:text-[#18181B]">Pricing</a>
            <a href="#faqs" className="transition hover:text-[#18181B]">FAQs</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthModal("login")}
                  className="rounded-full px-4 py-2 text-sm font-semibold text-[#3F3F46] transition hover:bg-[#EFECE6]"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModal("signup")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EA580C] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#C2410C]"
                >
                  Sign up free <ArrowRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileNav(!mobileNav)}
            aria-label="Toggle menu"
            className="rounded-lg border border-[#EBE7E0] bg-white p-2 md:hidden"
          >
            {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileNav && (
          <div className="border-t border-[#EBE7E0] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold text-[#3F3F46]">
              <a href="#how-it-works" onClick={() => setMobileNav(false)}>How it works</a>
              <a href="#comparison" onClick={() => setMobileNav(false)}>Why it converts</a>
              <a href="#pricing" onClick={() => setMobileNav(false)}>Pricing</a>
              <a href="#faqs" onClick={() => setMobileNav(false)}>FAQs</a>
              <div className="mt-2 flex gap-2 border-t border-[#EBE7E0] pt-3">
                {user ? (
                  <Link href="/dashboard" className="w-full rounded-xl bg-[#18181B] py-2.5 text-center text-white">
                    Dashboard →
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileNav(false);
                        setAuthModal("login");
                      }}
                      className="flex-1 rounded-xl border border-[#EBE7E0] py-2.5"
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileNav(false);
                        setAuthModal("signup");
                      }}
                      className="flex-1 rounded-xl bg-[#EA580C] py-2.5 text-white"
                    >
                      Sign up free
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-[1040px] px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#F8CDB9] bg-[#FFF1EA] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
          <Zap className="h-3.5 w-3.5" />
          Smart Telegram Tracking Built-In
        </div>
        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-[-0.03em] text-[#18181B] sm:text-[56px] sm:leading-[1.12]">
          Landing Page Builder That Counts{" "}
          <span className="text-[#EA580C]">Real Telegram Joins.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#64748B] sm:text-lg">
          Send only verified Telegram join requests back to Meta Conversions API. Cut wasted ad spend on empty button clicks and launch your tracked page in 60 seconds.
        </p>

        {/* Launch Bar */}
        <div className="mx-auto mt-9 flex max-w-xl flex-col items-stretch gap-2 rounded-2xl border border-[#DCD6CD] bg-white p-2 shadow-sm sm:flex-row sm:items-center">
          <div className="flex-1 px-3 py-2 text-left text-sm font-medium text-[#64748B]">
            yourbrand.<span className="font-semibold text-[#18181B]">pulsepage.io</span>
          </div>
          <button
            type="button"
            onClick={() => (user ? router.push("/pages") : setAuthModal("signup"))}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#C2410C]"
          >
            Create your smart page <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => (user ? router.push("/connections") : setAuthModal("signup"))}
          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#3F3F46] hover:text-[#EA580C]"
        >
          Already have a page? Set up Telegram tracking →
        </button>
      </section>

      {/* Core Capabilities (White Band) */}
      <section className="border-y border-[#EBE7E0] bg-white py-16">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
          <div className="text-center">
            <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#EA580C]">
              Everything Your Funnel Needs
            </div>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#18181B] sm:text-4xl">
              Built for Performance Marketers &amp; Communities
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-[20px] border border-[#EBE7E0] bg-[#FAF8F5] p-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF1EA] text-[#EA580C]">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold">A builder that gets you</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Choose from 100 conversion-focused templates and customize typography, countdowns, and media in our 3-pane visual studio.
              </p>
            </div>

            <div className="rounded-[20px] border border-[#18181B] bg-[#18181B] p-7 text-white">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EA580C] text-white">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold">Track the actual join request</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Each visitor receives a unique invite link. Meta Conversions API fires only when your Telegram bot receives a real join request.
              </p>
            </div>

            <div className="rounded-[20px] border border-[#EBE7E0] bg-[#FAF8F5] p-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF1EA] text-[#EA580C]">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold">A clearer view of growth</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Inspect visitors, button clicks, join requests, confirmed joins, and Meta CAPI acceptance status in one clean funnel.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Attribution Comparison */}
      <section id="comparison" className="mx-auto max-w-[1040px] px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-[#EBE7E0] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EBE7E0] pb-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#18181B]">
                Same ads. Same clicks. Real conversions.
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Compare what Meta Ads Manager optimizes on with Smart Tracking vs. a normal pixel.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#EBE7E0] bg-[#FAF8F5] p-1">
              <button
                type="button"
                onClick={() => setCompareMode("smart")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  compareMode === "smart" ? "bg-[#EA580C] text-white" : "text-[#64748B]"
                }`}
              >
                Smart Tracking System
              </button>
              <button
                type="button"
                onClick={() => setCompareMode("normal")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  compareMode === "normal" ? "bg-[#18181B] text-white" : "text-[#64748B]"
                }`}
              >
                Normal Meta Pixel
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 tabular-nums sm:grid-cols-4">
            {[
              { label: "Landing Visitors", val: "1,000" },
              { label: "Join Button Clicks", val: "240" },
              { label: "Real Telegram Joins", val: "132" },
              {
                label: "Conversions Sent to Meta",
                val: compareMode === "smart" ? "132" : "240",
                note: compareMode === "smart" ? "100% verified join requests" : "108 empty clicks wasted",
                highlight: compareMode === "smart",
              },
            ].map((m) => (
              <div
                key={m.label}
                className={`rounded-xl border p-4 ${
                  m.highlight
                    ? "border-[#F8CDB9] bg-[#FFF1EA]"
                    : "border-[#EBE7E0] bg-[#FAF8F5]"
                }`}
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {m.label}
                </div>
                <div className="mt-1.5 text-2xl font-extrabold text-[#18181B]">{m.val}</div>
                {m.note && (
                  <div
                    className={`mt-1 text-[11px] font-semibold ${
                      m.highlight ? "text-[#EA580C]" : "text-[#B45309]"
                    }`}
                  >
                    {m.note}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-[1040px] px-4 pb-16 sm:px-6">
        <div className="text-center">
          <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#EA580C]">
            How It Works
          </div>
          <h2 className="mt-2 text-3xl font-extrabold text-[#18181B]">
            From Blank Page to Verified Conversions in 3 Steps
          </h2>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Globe,
              step: "01",
              title: "Claim your link & domain",
              desc: "Publish on yourbrand.pulsepage.io or connect a custom domain with automated DNS checks.",
            },
            {
              icon: ShieldCheck,
              step: "02",
              title: "Build with 100 templates",
              desc: "Customize mobile-ready layouts visually and drop in your tracked Telegram Join button.",
            },
            {
              icon: Lock,
              step: "03",
              title: "Track real Telegram joins",
              desc: "Every join request triggers Meta CAPI with event_id deduplication and optional auto-approval.",
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.step} className="rounded-2xl border border-[#EBE7E0] bg-white p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1EA] text-[#EA580C]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-extrabold text-[#94A3B8]">{s.step}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[#18181B]">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-[#EBE7E0] bg-white py-16">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
          <div className="text-center">
            <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#EA580C]">
              Pricing
            </div>
            <h2 className="mt-2 text-3xl font-extrabold text-[#18181B]">
              Simple, Transparent Plans
            </h2>
            <div className="mt-5 inline-flex items-center rounded-xl border border-[#EBE7E0] bg-[#FAF8F5] p-1">
              <button
                type="button"
                onClick={() => setYearly(false)}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  !yearly ? "bg-[#18181B] text-white" : "text-[#64748B]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setYearly(true)}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  yearly ? "bg-[#EA580C] text-white" : "text-[#64748B]"
                }`}
              >
                Yearly (Save 20%)
              </button>
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((p) => {
              const price = yearly ? p.yearlyMonthlyEquivalent : p.monthlyInr;
              return (
                <div
                  key={p.tier}
                  className={`flex flex-col justify-between rounded-[20px] border p-6 ${
                    p.recommended
                      ? "border-[#F8CDB9] bg-gradient-to-b from-[#FFF4EE] to-[#FFFAF7]"
                      : "border-[#ECE8E1] bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-[#18181B]">{p.name}</h3>
                      {p.recommended && (
                        <span className="rounded-full bg-[#EA580C] px-2.5 py-0.5 text-[10px] font-bold text-white">
                          Recommended
                        </span>
                      )}
                    </div>
                    <div className="mt-3 text-3xl font-extrabold tabular-nums text-[#18181B]">
                      ₹{price.toLocaleString("en-IN")}
                      <span className="text-xs font-normal text-[#64748B]">/mo</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#64748B]">{p.description}</p>
                    <ul className="mt-5 space-y-2.5 text-xs text-[#3F3F46]">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                        {p.pageLimit >= 1000 ? "Unlimited pages" : `${p.pageLimit} live pages`}
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                        {p.tier === "FREE" ? "72h Smart Tracking trial" : `${p.trackingSlots} Smart Tracking slots`}
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                        {p.templateLimit} templates unlocked
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                        {p.customDomain ? "Custom domains + SSL" : "1 free subdomain"}
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => (user ? router.push("/billing") : setAuthModal("signup"))}
                    className={`mt-6 w-full rounded-xl py-2.5 text-xs font-bold transition ${
                      p.recommended
                        ? "bg-[#EA580C] text-white hover:bg-[#C2410C]"
                        : "bg-[#18181B] text-white hover:opacity-90"
                    }`}
                  >
                    {p.tier === "FREE" ? "Start free" : `Choose ${p.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faqs" className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-extrabold text-[#18181B]">
          Frequently Asked Questions
        </h2>
        <div className="mt-7 space-y-3">
          {[
            [
              "Does a button click count as a Telegram join?",
              "No. PulsePage tracks visitors, button clicks, join requests, and confirmed joins separately. Meta CAPI fires only on verified join requests.",
            ],
            [
              "What do I need to connect Telegram and Meta?",
              "A Telegram bot added as a channel admin with Invite Users permission, your Meta Pixel ID, and a Conversions API access token.",
            ],
            [
              "Which payment methods are supported?",
              "Razorpay (UPI, debit/credit cards, net banking, wallets) and direct UPI UTR verification.",
            ],
          ].map(([q, a]) => (
            <details key={q} className="rounded-2xl border border-[#EBE7E0] bg-white px-5 py-4">
              <summary className="cursor-pointer text-sm font-bold text-[#18181B]">{q}</summary>
              <p className="mt-2 text-xs leading-relaxed text-[#64748B]">{a}</p>
            </details>
          ))}
        </div>

        {/* Contact / Support Box */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-[#18181B] p-7 text-white">
          <div>
            <h3 className="text-lg font-bold">Need help setting up your funnel?</h3>
            <p className="mt-1 text-xs text-slate-300">
              Our onboarding team helps you verify your Telegram bot and Meta CAPI test events.
            </p>
          </div>
          <Link
            href="/support"
            className="inline-flex items-center gap-2 rounded-full bg-[#EA580C] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#C2410C]"
          >
            <Mail className="h-4 w-4" /> Contact Support
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#EBE7E0] bg-[#FAF8F5] py-9">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <BrandLogo className="h-6" />
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#64748B]">
            <Link href="/login" className="hover:text-[#18181B]">Log in</Link>
            <Link href="/signup" className="hover:text-[#18181B]">Sign up</Link>
            <Link href="/privacy" className="hover:text-[#18181B]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#18181B]">Terms of Service</Link>
            <Link href="/refund-policy" className="hover:text-[#18181B]">Refund Policy</Link>
          </div>
          <div className="text-xs text-[#64748B]">
            © {new Date().getFullYear()} PulsePage
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      {authModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-[#EBE7E0] bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setAuthModal(null)}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-lg p-1 text-[#64748B] hover:bg-[#FAF8F5] hover:text-[#18181B]"
            >
              <X className="h-5 w-5" />
            </button>
            <AuthPanel
              initialMode={authModal}
              onSuccess={() => setAuthModal(null)}
            />
          </div>
        </div>
      )}

      <HelpWidget user={user} />
    </div>
  );
}
