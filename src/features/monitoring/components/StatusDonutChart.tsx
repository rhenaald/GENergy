"use client";

import { cn } from "@/lib/utils";
import type { StatusBreakdown, StatusFilter } from "../types/monitoring.types";
import { computeDonutSegments } from "../utils/donut-segments";

const DONUT_RADIUS = 46;

interface StatusDonutChartProps {
  breakdown: StatusBreakdown;
  statusFilter: StatusFilter;
  onSelectStatus: (filter: StatusFilter) => void;
}

export function StatusDonutChart({
  breakdown,
  statusFilter,
  onSelectStatus,
}: StatusDonutChartProps) {
  const segments = computeDonutSegments(
    breakdown.items,
    breakdown.total,
    DONUT_RADIUS
  );

  return (
    <section className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-5">
      <div>
        <h2 className="text-sm font-bold text-slate-900">
          Distribusi Status Keaktifan
        </h2>
        <p className="text-[11px] text-slate-500">
          Proporsi anggota berdasarkan rentang poin
        </p>
      </div>

      <div className="my-auto flex flex-col items-center gap-5 py-4 sm:flex-row lg:flex-col">
        <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle
              cx="60"
              cy="60"
              r={DONUT_RADIUS}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="14"
            />
            {segments.map((seg) => (
              <circle
                key={seg.key}
                cx="60"
                cy="60"
                r={DONUT_RADIUS}
                fill="none"
                stroke={seg.color}
                strokeWidth="14"
                strokeDasharray={`${seg.segLen} ${seg.gapLen}`}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-2xl font-extrabold text-slate-900">
              {breakdown.total}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Anggota
            </span>
          </div>
        </div>

        <div className="w-full space-y-2">
          {breakdown.items.map((item) => {
            const active = statusFilter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectStatus(active ? "all" : item.key)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                  active
                    ? "border-[#00338D] bg-blue-50/70"
                    : "border-slate-100 bg-[#FAFAF8] hover:border-slate-200"
                )}
              >
                <span className="flex items-center gap-2 whitespace-nowrap font-semibold text-slate-700">
                  <span
                    className={cn(
                      "h-2.5 w-2.5 shrink-0 rounded-full",
                      item.dotCls
                    )}
                  />
                  {item.label}
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-xs font-bold text-slate-900">
                  {item.count}{" "}
                  <span className="font-normal text-slate-400">
                    ({item.pct}%)
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
