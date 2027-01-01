"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EventFilterCategory } from "../types/events.types";

const CATEGORY_TABS = [
  { id: "all", label: "Semua" },
  { id: "bi", label: "BI" },
  { id: "genbi", label: "GenBI" },
  { id: "bidang", label: "Bidang" },
] as const;

interface EventCategoryTabsProps {
  activeFilter: EventFilterCategory;
  isManager: boolean;
  onFilterChange: (filter: EventFilterCategory) => void;
  onCreateClick: () => void;
}

export function EventCategoryTabs({
  activeFilter,
  isManager,
  onFilterChange,
  onCreateClick,
}: EventCategoryTabsProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-200/90 sm:flex-row sm:items-center sm:justify-between">
      <div className="grid grid-cols-4 sm:flex sm:items-center sm:gap-7">
        {CATEGORY_TABS.map((tab) => {
          const active = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={cn(
                "relative py-2.5 text-center text-xs font-semibold transition-colors cursor-pointer sm:px-1",
                active
                  ? tab.id === "bi"
                    ? "text-[#E31E24]"
                    : "text-[#00338D]"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              <span>{tab.label}</span>
              {active && (
                <motion.span
                  layoutId="event-category-underline"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className={cn(
                    "absolute inset-x-0 -bottom-px h-0.5 rounded-full",
                    tab.id === "bi" ? "bg-[#E31E24]" : "bg-[#00338D]"
                  )}
                />
              )}
            </button>
          );
        })}
      </div>

      {isManager && (
        <div className="pb-2 sm:pb-1.5">
          <button
            type="button"
            onClick={onCreateClick}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#00338D] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#E31E24] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Buat Event</span>
          </button>
        </div>
      )}
    </div>
  );
}
