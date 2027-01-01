"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ContentProject } from "@/types/genbi";
import type { ContentFilter } from "../types/content.types";

interface ContentFilterTabsProps {
  visibleProjects: ContentProject[];
  currentUserId: string;
  activeFilter: ContentFilter;
  onFilterChange: (filter: ContentFilter) => void;
}

export function ContentFilterTabs({
  visibleProjects,
  currentUserId,
  activeFilter,
  onFilterChange,
}: ContentFilterTabsProps) {
  const tabs: { id: ContentFilter; label: string; count: number }[] = [
    { id: "all", label: "Semua Team", count: visibleProjects.length },
    {
      id: "mine",
      label: "Team Saya",
      count: visibleProjects.filter((cp) =>
        cp.memberIds.includes(currentUserId)
      ).length,
    },
    {
      id: "needs_review",
      label: "Perlu Review",
      count: visibleProjects.filter(
        (cp) =>
          cp.status === "review_brief" ||
          cp.status === "review_draft" ||
          cp.status === "content_submitted"
      ).length,
    },
  ];

  return (
    <div className="flex items-center gap-5 border-b border-slate-200/80 overflow-x-auto no-scrollbar">
      {tabs.map((tab) => {
        const active = activeFilter === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onFilterChange(tab.id)}
            className={cn(
              "relative flex shrink-0 items-center gap-1.5 pb-2.5 text-xs font-semibold transition-colors cursor-pointer",
              active ? "text-[#00338D]" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <span>{tab.label}</span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold",
                active
                  ? "bg-blue-50 text-[#00338D]"
                  : "bg-slate-100 text-slate-500"
              )}
            >
              {tab.count}
            </span>
            {active && (
              <motion.div
                layoutId="content-underline"
                className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#00338D]"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
