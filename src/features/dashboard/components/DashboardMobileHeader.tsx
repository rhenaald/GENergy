"use client";

import { Bell } from "lucide-react";
import type { MainTab } from "@/types/shared";
import type { User } from "@/types/genbi";

interface DashboardMobileHeaderProps {
  currentUser: User;
  hasOpenEvents: boolean;
  onNavigate: (tab: MainTab) => void;
}

export function DashboardMobileHeader({
  currentUser,
  hasOpenEvents,
  onNavigate,
}: DashboardMobileHeaderProps) {
  return (
    <div className="flex items-center justify-between md:hidden">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-xs font-extrabold text-[#00338D]">
          {currentUser.avatarInitials}
        </div>
        <div className="leading-tight">
          <p className="text-[11px] font-medium text-slate-500">
            Selamat datang,
          </p>
          <p className="text-sm font-bold text-slate-900">
            {currentUser.fullName}
          </p>
        </div>
      </div>

      <button
        type="button"
        aria-label="Agenda Event"
        onClick={() => onNavigate("events")}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs"
      >
        <Bell className="h-4 w-4" />
        {hasOpenEvents && (
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#00338D]" />
        )}
      </button>
    </div>
  );
}
