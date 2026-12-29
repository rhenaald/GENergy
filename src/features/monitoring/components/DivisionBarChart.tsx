"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { DivisionChartItem } from "../types/monitoring.types";

interface DivisionBarChartProps {
  items: DivisionChartItem[];
  divisionFilter: string;
  onSelectDivision: (divisionId: string) => void;
}

export function DivisionBarChart({
  items,
  divisionFilter,
  onSelectDivision,
}: DivisionBarChartProps) {
  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-7">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Rata-rata Poin per Bidang / Biro
          </h2>
          <p className="text-[11px] text-slate-500">
            Klik batang divisi untuk memfilter daftar anggota di bawah
          </p>
        </div>
        {divisionFilter !== "all" && (
          <button
            type="button"
            onClick={() => onSelectDivision("all")}
            className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-[#00338D] hover:bg-blue-100 cursor-pointer"
          >
            Reset Divisi
          </button>
        )}
      </div>

      <div className="mt-4 space-y-2.5">
        {items.map((div) => {
          const active = divisionFilter === div.id;
          return (
            <button
              key={div.id}
              type="button"
              onClick={() => onSelectDivision(active ? "all" : div.id)}
              className={cn(
                "block w-full rounded-xl p-1.5 text-left transition-colors cursor-pointer",
                active ? "bg-blue-50/80" : "hover:bg-slate-50"
              )}
            >
              <div className="flex items-center justify-between text-xs">
                <span
                  className={cn(
                    "font-semibold",
                    active ? "text-[#00338D]" : "text-slate-700"
                  )}
                >
                  {div.name}{" "}
                  <span className="font-normal text-slate-400">
                    ({div.count} org)
                  </span>
                </span>
                <span className="font-mono font-bold text-[#00338D]">
                  {div.avgPoints} pts
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, div.avgPoints)}%` }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "h-full rounded-full",
                    active ? "bg-[#E31E24]" : "bg-[#00338D]"
                  )}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
