import React from "react";

export function BrandLogo({ className = "h-7" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-bold tracking-tight ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="#EA580C" />
        <path
          d="M7 17H11.5L14.2 10.5L17.8 21.5L20.5 15H25"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[18px] font-extrabold tracking-tight text-[var(--pp-ink)]">
        Pulse<span className="text-[#EA580C]">Page</span>
      </span>
    </span>
  );
}
