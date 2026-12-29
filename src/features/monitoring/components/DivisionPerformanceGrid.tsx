"use client";

import { cn } from "@/lib/utils";
import type { DivisionPerformanceItem } from "../types/monitoring.types";

interface DivisionPerformanceGridProps {
  items: DivisionPerformanceItem[];
  onViewMembers: (divisionId: string) => void;
}

export function DivisionPerformanceGrid({
  items,
  onViewMembers,
}: DivisionPerformanceGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map((item, idx) => (
        <div
          key={item.division.id}
          className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold",
                    idx === 0
                      ? "bg-[#00338D] text-white"
                      : "bg-slate-100 text-slate-700"
                  )}
                >
                  #{idx + 1}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {item.division.name}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {item.memberCount} anggota &middot; {item.highCount} sangat
                    aktif
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="font-mono text-xl font-extrabold text-[#00338D]">
                  {item.avgPoints}
                </span>
                <span className="block text-[10px] font-bold text-slate-400">
                  RATA-RATA
                </span>
              </div>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                style={{ width: `${Math.min(100, item.avgPoints)}%` }}
                className={cn(
                  "h-full rounded-full",
                  idx === 0 ? "bg-[#00338D]" : "bg-blue-500"
                )}
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-[#FAFAF8] p-2.5">
                <p className="font-mono text-sm font-extrabold text-slate-900">
                  {item.totalHadir}
                </p>
                <p className="text-[10px] font-medium text-slate-500">
                  Hadir Event
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAFAF8] p-2.5">
                <p className="font-mono text-sm font-extrabold text-slate-900">
                  {item.totalTasks}
                </p>
                <p className="text-[10px] font-medium text-slate-500">
                  Tugas Selesai
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAFAF8] p-2.5">
                <p className="font-mono text-sm font-extrabold text-slate-900">
                  {item.totalActivities}
                </p>
                <p className="text-[10px] font-medium text-slate-500">
                  Rekam Jejak
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="text-[11px] text-slate-600">
              {item.topMember ? (
                <>
                  Top:{" "}
                  <strong className="text-slate-900">
                    {item.topMember.user.fullName}
                  </strong>{" "}
                  ({item.topMember.user.points} pts)
                </>
              ) : (
                "Belum ada anggota"
              )}
            </div>

            <button
              type="button"
              onClick={() => onViewMembers(item.division.id)}
              className="text-xs font-bold text-[#00338D] hover:underline cursor-pointer"
            >
              Lihat Anggota &rarr;
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
