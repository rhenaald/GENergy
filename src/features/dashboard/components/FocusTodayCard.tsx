"use client";

import { CalendarDays, ClipboardList, Film, Flame } from "lucide-react";
import type { MainTab } from "@/types/shared";
import type { ContentProject, GenbiEvent, Task } from "@/types/genbi";

interface FocusTodayCardProps {
  openEventsToAttend: GenbiEvent[];
  pendingTasks: Task[];
  activeContent: ContentProject[];
  onNavigate: (tab: MainTab) => void;
}

export function FocusTodayCard({
  openEventsToAttend,
  pendingTasks,
  activeContent,
  onNavigate,
}: FocusTodayCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs lg:col-span-6">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 text-[#E31E24]">
          <Flame className="h-3.5 w-3.5" />
        </span>
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Fokus Terdekat
        </h2>
      </div>

      <div className="mt-2.5 space-y-1.5">
        {openEventsToAttend.slice(0, 1).map((ev) => (
          <div
            key={ev.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/50 px-3 py-2"
          >
            <div className="flex min-w-0 items-center gap-2">
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#00338D]" />
              <p className="truncate text-xs font-semibold text-slate-900">
                {ev.title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("events")}
              className="shrink-0 rounded-full bg-[#00338D] px-3 py-1 text-[10px] font-bold text-white hover:bg-[#E31E24] cursor-pointer"
            >
              Absen
            </button>
          </div>
        ))}

        {pendingTasks.slice(0, 1).map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-[#FAFAF8] px-3 py-2"
          >
            <div className="flex min-w-0 items-center gap-2">
              <ClipboardList className="h-3.5 w-3.5 shrink-0 text-[#E31E24]" />
              <p className="truncate text-xs font-semibold text-slate-900">
                {t.title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("tasks")}
              className="shrink-0 rounded-full border border-slate-300 bg-white px-3 py-1 text-[10px] font-bold text-slate-800 hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
            >
              Kerjakan
            </button>
          </div>
        ))}

        {activeContent.slice(0, 1).map((cp) => (
          <div
            key={cp.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-[#FAFAF8] px-3 py-2"
          >
            <div className="flex min-w-0 items-center gap-2">
              <Film className="h-3.5 w-3.5 shrink-0 text-[#00338D]" />
              <p className="truncate text-xs font-semibold text-slate-900">
                {cp.teamName}: {cp.theme}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("content")}
              className="shrink-0 rounded-full border border-slate-300 bg-white px-3 py-1 text-[10px] font-bold text-slate-800 hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
            >
              Buka
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
