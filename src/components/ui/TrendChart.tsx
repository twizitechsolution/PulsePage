"use client";

import React, { useState } from "react";

export interface TrendPoint {
  date: string;
  visits: number;
  requests: number;
  joins: number;
}

export function TrendChart({
  data,
  series,
}: {
  data: TrendPoint[];
  series: "visits" | "requests" | "joins";
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!data.length) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] text-xs text-[var(--pp-muted)]">
        Publish a page and send traffic to populate your conversion timeline.
      </div>
    );
  }

  const width = 640;
  const height = 180;
  const padX = 20;
  const padY = 18;
  const maxVal = Math.max(1, ...data.map((d) => d[series]));

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (i / (data.length - 1)) * (width - padX * 2);
    const y = height - padY - (d[series] / maxVal) * (height - padY * 2);
    return { x, y, d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
      : "";

  const active = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-48 w-full overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="pp-area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EA580C" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((frac) => {
          const gy = height - padY - frac * (height - padY * 2);
          return (
            <line
              key={frac}
              x1={padX}
              x2={width - padX}
              y1={gy}
              y2={gy}
              stroke="var(--pp-border)"
              strokeDasharray="3 3"
            />
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#pp-area-grad)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#EA580C"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((p, i) => (
          <g key={p.d.date} onMouseEnter={() => setHoverIdx(i)} className="cursor-pointer">
            <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
            <circle
              cx={p.x}
              cy={p.y}
              r={hoverIdx === i ? 5 : 3.5}
              fill={hoverIdx === i ? "#EA580C" : "#ffffff"}
              stroke="#EA580C"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>

      <div className="mt-1 flex justify-between px-2 text-[11px] font-medium text-[var(--pp-muted)]">
        <span>{data[0]?.date}</span>
        {active && (
          <span className="font-semibold text-[var(--pp-accent)]">
            {active.d.date}: {active.d[series]} {series}
          </span>
        )}
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}
