"use client";

import { Command } from "lucide-react";
import type { NavItem } from "@/types/shared";

interface PortalHeaderProps {
  activeNav: NavItem;
  onOpenSearch: () => void;
}

export function PortalHeader({ activeNav, onOpenSearch }: PortalHeaderProps) {
  return (
    <div className="hidden md:flex md:h-16 md:items-center md:justify-between md:border-b md:border-slate-200/70 md:bg-[#FAFAF8]/90 md:px-8 md:sticky md:top-0 md:z-30 md:backdrop-blur-md no-print">
      <div>
        <p className="text-sm font-bold text-slate-900">{activeNav.label}</p>
        <p className="text-xs text-slate-500">{activeNav.subtitle}</p>
      </div>

      <button
        type="button"
        onClick={onOpenSearch}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 cursor-pointer"
      >
        <Command className="h-3.5 w-3.5 text-slate-400" />
        <span>Cari cepat...</span>
        <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
          ⌘K
        </kbd>
      </button>
    </div>
  );
}
