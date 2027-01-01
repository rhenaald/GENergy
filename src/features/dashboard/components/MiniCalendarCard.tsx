"use client";

import { cn } from "@/lib/utils";
import type { MainTab } from "@/types/shared";
import type { GenbiEvent } from "@/types/genbi";
import { DEC_DAYS, WEEKDAYS } from "../data/calendar.data";

interface MiniCalendarCardProps {
  events: GenbiEvent[];
  onNavigate: (tab: MainTab) => void;
}

export function MiniCalendarCard({
  events,
  onNavigate,
}: MiniCalendarCardProps) {
  // Map December 2026 events by day number
  const eventsByDay = new Map<number, GenbiEvent[]>();
  events.forEach((ev) => {
    const d = new Date(ev.eventDate);
    if (d.getMonth() === 11 && d.getFullYear() === 2026) {
      const day = d.getDate();
      eventsByDay.set(day, [...(eventsByDay.get(day) ?? []), ev]);
    }
  });

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Jadwal Bulan Ini</h2>
          <p className="text-[11px] text-slate-500">Desember 2026</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("events")}
          className="text-xs font-semibold text-[#00338D] hover:underline cursor-pointer"
        >
          Semua Event &rarr;
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((w) => (
          <span
            key={w}
            className="py-1 font-mono text-[10px] font-semibold text-slate-400"
          >
            {w}
          </span>
        ))}
        {/* Dec 1, 2026 is Tuesday -> 1 empty offset */}
        <span />
        {DEC_DAYS.map((day) => {
          const dayEvents = eventsByDay.get(day) ?? [];
          const isToday = day === 27;
          const hasBI = dayEvents.some((e) => e.category === "bi");
          const hasGenbi = dayEvents.some((e) => e.category === "genbi");
          const hasBidang = dayEvents.some((e) => e.category === "bidang");

          return (
            <button
              key={day}
              type="button"
              onClick={() => dayEvents.length > 0 && onNavigate("events")}
              title={dayEvents.map((e) => e.title).join(", ")}
              className={cn(
                "relative flex h-8 flex-col items-center justify-center rounded-xl text-[11px] font-semibold transition-colors",
                isToday
                  ? "bg-[#00338D] text-white"
                  : dayEvents.length > 0
                  ? "bg-blue-50/70 text-[#00338D] hover:bg-blue-100 cursor-pointer"
                  : "text-slate-600"
              )}
            >
              <span>{day}</span>
              {dayEvents.length > 0 && (
                <span className="mt-0.5 flex gap-0.5">
                  {hasBI && <span className="h-1 w-1 rounded-full bg-[#E31E24]" />}
                  {hasGenbi && (
                    <span className="h-1 w-1 rounded-full bg-[#00338D]" />
                  )}
                  {hasBidang && (
                    <span className="h-1 w-1 rounded-full bg-indigo-500" />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[10px] font-semibold text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#E31E24]" /> BI
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#00338D]" /> GenBI
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-indigo-500" /> Bidang
        </span>
      </div>
    </section>
  );
}
