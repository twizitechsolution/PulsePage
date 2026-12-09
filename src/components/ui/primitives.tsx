import React from "react";

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "dark" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}) {
  const variants = {
    primary:
      "bg-[var(--pp-accent)] text-white hover:bg-[var(--pp-accent-hover)] shadow-xs",
    dark: "bg-[var(--pp-ink)] text-[var(--pp-surface)] hover:opacity-90",
    secondary:
      "border border-[var(--pp-border)] bg-[var(--pp-surface)] text-[var(--pp-ink)] hover:bg-[var(--pp-surface-subtle)]",
    ghost: "text-[var(--pp-muted)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-ink)]",
    danger: "bg-[var(--pp-danger)] text-white hover:opacity-90",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs rounded-lg",
    md: "px-4 py-2 text-xs font-semibold rounded-lg",
    lg: "px-5 py-2.5 text-sm font-semibold rounded-xl",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({
  tone = "neutral",
  className = "",
  children,
}: {
  tone?: "neutral" | "orange" | "success" | "warning" | "danger";
  className?: string;
  children: React.ReactNode;
}) {
  const tones = {
    neutral: "bg-[var(--pp-surface-subtle)] text-[var(--pp-ink-secondary)] border-[var(--pp-border)]",
    orange: "bg-[var(--pp-accent-soft)] text-[var(--pp-accent)] border-[var(--pp-accent-border)]",
    success: "bg-[var(--pp-success-soft)] text-[var(--pp-success)] border-transparent",
    warning: "bg-[var(--pp-warning-soft)] text-[var(--pp-warning)] border-transparent",
    danger: "bg-[var(--pp-danger-soft)] text-[var(--pp-danger)] border-transparent",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Input({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3.5 py-2.5 text-sm text-[var(--pp-ink)] outline-none transition placeholder:text-[var(--pp-muted)] focus:border-[var(--pp-accent)] focus:ring-2 focus:ring-[var(--pp-accent-soft)] disabled:bg-[var(--pp-surface-subtle)] disabled:text-[var(--pp-muted)] ${className}`}
      {...props}
    />
  );
}

export function Select({
  className = "",
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] px-3.5 py-2.5 text-sm text-[var(--pp-ink)] outline-none transition focus:border-[var(--pp-accent)] focus:ring-2 focus:ring-[var(--pp-accent-soft)] ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
