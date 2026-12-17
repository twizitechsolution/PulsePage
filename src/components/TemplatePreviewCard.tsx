"use client";

import React, { useMemo } from "react";

interface TemplatePreviewCardProps {
  name: string;
  html?: string;
  css?: string;
  fallbackBg?: string;
  heightClass?: string;
}

export function TemplatePreviewCard({
  name,
  html,
  css,
  fallbackBg = "#0f172a",
  heightClass = "h-44",
}: TemplatePreviewCardProps) {
  const srcDoc = useMemo(() => {
    if (!html) return "";
    return `<!doctype html><html><head><meta charset="utf-8"><style>${css || ""}html,body{margin:0;padding:0;overflow:hidden;pointer-events:none;user-select:none;}</style></head><body>${html}</body></html>`;
  }, [html, css]);

  if (!srcDoc) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl ${heightClass}`}
        style={{ backgroundColor: fallbackBg }}
      />
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-black/10 ${heightClass}`}
      style={{ backgroundColor: fallbackBg }}
    >
      <iframe
        title={`${name} preview`}
        srcDoc={srcDoc}
        sandbox=""
        loading="lazy"
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[760px] w-[420px] origin-top-left border-0"
        style={{
          transform: "scale(0.56)",
          width: "179%",
        }}
      />
    </div>
  );
}
