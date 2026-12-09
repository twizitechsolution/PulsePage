"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, CheckCircle2 } from "lucide-react";
import { apiFetch, setClientCsrf } from "@/lib/client-api";
import { useToast } from "@/components/ui/ToastProvider";
import { Button, Input } from "@/components/ui/primitives";

export function AuthPanel({
  initialMode = "login",
  onSuccess,
  onModeChange,
}: {
  initialMode?: "login" | "signup" | "forgot";
  onSuccess?: () => void;
  onModeChange?: (mode: "login" | "signup" | "forgot") => void;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  function switchMode(next: "login" | "signup" | "forgot") {
    setMode(next);
    setError("");
    setOtpSent(false);
    setOtp("");
    setDevOtpHint("");
    setShowPass(false);
    onModeChange?.(next);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ csrf: string }>("/api/auth/login", {
        method: "POST",
        body: { email, password, rememberMe },
      });
      setClientCsrf(res.csrf);
      toast("Signed in successfully.", "success");
      onSuccess?.();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  async function sendSignupOtp() {
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ devCode?: string }>("/api/auth/signup-code", {
        method: "POST",
        body: { email, password, phone },
      });
      setOtpSent(true);
      setCooldown(30);
      if (res.devCode) setDevOtpHint(res.devCode);
      toast("6-digit verification code sent.", "info");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send verification code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (!otpSent) {
      await sendSignupOtp();
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ csrf: string }>("/api/auth/signup", {
        method: "POST",
        body: { email, password, phone, code: otp },
      });
      setClientCsrf(res.csrf);
      toast("Workspace created!", "success");
      onSuccess?.();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!otpSent) {
        const res = await apiFetch<{ devCode?: string }>("/api/auth/forgot", {
          method: "POST",
          body: { email },
        });
        setOtpSent(true);
        setCooldown(30);
        if (res.devCode) setDevOtpHint(res.devCode);
        toast("Reset code sent to your email.", "info");
      } else {
        await apiFetch("/api/auth/reset", {
          method: "POST",
          body: { email, code: otp, password },
        });
        toast("Password updated. Please sign in.", "success");
        switchMode("login");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-xl font-extrabold tracking-tight text-[var(--pp-ink)]">
          {mode === "login"
            ? "Welcome back"
            : mode === "signup"
              ? "Create your free workspace"
              : "Reset your password"}
        </h2>
        <p className="mt-1 text-xs text-[var(--pp-muted)]">
          {mode === "login"
            ? "Sign in to manage your landing pages and Smart Tracking."
            : mode === "signup"
              ? "Launch your first tracked Telegram page in 60 seconds."
              : "Enter your account email to receive a 6-digit verification code."}
        </p>
      </div>

      {mode === "login" && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
              Work Email
            </label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-[var(--pp-ink-secondary)]">Password</label>
              <button
                type="button"
                onClick={() => switchMode("forgot")}
                className="text-xs font-medium text-[var(--pp-accent)] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-2.5 text-[var(--pp-muted)] hover:text-[var(--pp-ink)]"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--pp-ink-secondary)]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[var(--pp-border-strong)] accent-[#EA580C]"
            />
            <span>Keep me signed in for 14 days</span>
          </label>

          {error && (
            <div className="rounded-lg bg-[var(--pp-danger-soft)] px-3 py-2 text-xs font-medium text-[var(--pp-danger)]">
              {error}
            </div>
          )}

          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {loading ? "Signing in..." : <>Sign in <ArrowRight className="h-4 w-4" /></>}
          </Button>

          <div className="pt-1 text-center text-xs text-[var(--pp-muted)]">
            New to PulsePage?{" "}
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className="font-semibold text-[var(--pp-accent)] hover:underline"
            >
              Create free account
            </button>
          </div>
        </form>
      )}

      {mode === "signup" && (
        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
              Mobile Number (optional, 10-digit)
            </label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
              Email Address
            </label>
            <Input
              type="email"
              required
              readOnly={otpSent}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
              Password (minimum 10 characters)
            </label>
            <div className="relative">
              <Input
                type={showPass ? "text" : "password"}
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 10 characters"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-2.5 text-[var(--pp-muted)] hover:text-[var(--pp-ink)]"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {otpSent && (
            <div className="rounded-xl border border-[var(--pp-accent-border)] bg-[var(--pp-accent-soft)] p-3.5">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[var(--pp-ink)]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--pp-accent)]" />
                  Enter 6-digit email code
                </span>
                <button
                  type="button"
                  disabled={cooldown > 0}
                  onClick={sendSignupOtp}
                  className="text-[11px] font-semibold text-[var(--pp-accent)] disabled:text-[var(--pp-muted)]"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend"}
                </button>
              </div>
              <Input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="tracking-[0.35em] font-mono font-bold"
              />
              {devOtpHint && (
                <p className="mt-1.5 text-[11px] font-medium text-[var(--pp-ink-secondary)]">
                  Dev verification code: <span className="font-mono font-bold">{devOtpHint}</span>
                </p>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-[var(--pp-danger-soft)] px-3 py-2 text-xs font-medium text-[var(--pp-danger)]">
              {error}
            </div>
          )}

          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {loading
              ? "Please wait..."
              : otpSent
                ? <>Verify &amp; Launch Workspace <ArrowRight className="h-4 w-4" /></>
                : "Send Verification Code"}
          </Button>

          <div className="pt-1 text-center text-xs text-[var(--pp-muted)]">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="font-semibold text-[var(--pp-accent)] hover:underline"
            >
              Sign in
            </button>
          </div>
        </form>
      )}

      {mode === "forgot" && (
        <form onSubmit={handleForgot} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
              Account Email
            </label>
            <Input
              type="email"
              required
              readOnly={otpSent}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </div>

          {otpSent && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
                  6-Digit Reset Code
                </label>
                <Input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="tracking-[0.35em] font-mono font-bold"
                />
                {devOtpHint && (
                  <p className="mt-1 text-[11px] font-medium text-[var(--pp-accent)]">
                    Dev reset code: <span className="font-mono font-bold">{devOtpHint}</span>
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--pp-ink-secondary)]">
                  New Password (min 10 chars)
                </label>
                <Input
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Choose a strong password"
                />
              </div>
            </>
          )}

          {error && (
            <div className="rounded-lg bg-[var(--pp-danger-soft)] px-3 py-2 text-xs font-medium text-[var(--pp-danger)]">
              {error}
            </div>
          )}

          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {otpSent ? "Save New Password" : "Send Reset Code"}
          </Button>

          <div className="pt-1 text-center text-xs text-[var(--pp-muted)]">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="font-semibold text-[var(--pp-accent)] hover:underline"
            >
              Back to sign in
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
