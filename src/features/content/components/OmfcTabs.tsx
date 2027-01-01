"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { OmfcTab } from "../types/content.types";

interface OmfcTabsProps {
  activeTab: OmfcTab;
  isManager: boolean;
  totalTeams: number;
  reviewQueueCount: number;
  insightCount: number;
  onTabChange: (tab: OmfcTab) => void;
}

export function OmfcTabs({
  activeTab,
  isManager,
  totalTeams,
  reviewQueueCount,
  insightCount,
  onTabChange,
}: OmfcTabsProps) {
  const tabs: { id: OmfcTab; label: string; badge?: number }[] = [
    { id: "teams", label: "Tim & Alur Konten", badge: totalTeams },
    ...(isManager
      ? [
          {
            id: "review_bm" as const,
            label: "Review BM",
            badge: reviewQueueCount,
          },
          {
            id: "penilaian_bm" as const,
            label: "Penilaian BM",
          },
        ]
      : []),
    { id: "insight", label: "Insight", badge: insightCount },
  ];

  return (
    <div className="no-scrollbar flex items-center gap-5 overflow-x-auto border-b border-slate-200/80">
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "relative flex shrink-0 cursor-pointer items-center gap-1.5 pb-2.5 text-xs font-semibold transition-colors",
              active ? "text-[#00338D]" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.badge === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold",
                  tab.id === "review_bm" && tab.badge > 0
                    ? "bg-amber-100 text-amber-800"
                    : active
                    ? "bg-blue-50 text-[#00338D]"
                    : "bg-slate-100 text-slate-500"
                )}
              >
                {tab.badge}
              </span>
            )}
            {active && (
              <motion.div
                layoutId="omfc-main-tabs"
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
