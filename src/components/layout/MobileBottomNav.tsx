"use client";

import { Home } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MainTab } from "@/types/shared";
import { NavIcon } from "./NavIcon";

export interface MobileBottomNavProps {
  activeTab: MainTab;
  onNavigate: (tab: MainTab) => void;
}

interface MobileNavItemProps {
  id: Exclude<MainTab, "dashboard" | "monitoring">;
  label: string;
  active: boolean;
  onSelect: () => void;
}

function MobileNavItem({ id, label, active, onSelect }: MobileNavItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex flex-col items-center justify-center gap-1 py-1 text-[12px] font-medium transition-colors cursor-pointer",
        active ? "text-[#00338D] font-bold" : "text-slate-500"
      )}
    >
      <NavIcon id={id} className="h-6 w-6" />
      <span>{label}</span>
    </button>
  );
}

interface MobileCenterNavButtonProps {
  active: boolean;
  onSelect: () => void;
}

function MobileCenterNavButton({
  active,
  onSelect,
}: MobileCenterNavButtonProps) {
  return (
    <div className="flex items-center justify-center">
      <button
        type="button"
        aria-label="Dashboard"
        onClick={onSelect}
        className={cn(
          "-mt-10 flex h-[52px] w-[52px] items-center justify-center rounded-full ring-4 ring-[#FAFAF8] shadow-lg transition-transform active:scale-95 cursor-pointer",
          active ? "bg-[#00338D] text-white" : "bg-[#00338D]/90 text-white"
        )}
      >
        <Home className="h-6 w-6" />
      </button>
    </div>
  );
}

const LEFT_MOBILE_ITEMS: { id: "events" | "tasks"; label: string }[] = [
  { id: "events", label: "Event" },
  { id: "tasks", label: "Tugas" },
];

const RIGHT_MOBILE_ITEMS: { id: "content" | "rapor"; label: string }[] = [
  { id: "content", label: "Konten" },
  { id: "rapor", label: "Rapor" },
];

export function MobileBottomNav({
  activeTab,
  onNavigate,
}: MobileBottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid h-[72px] grid-cols-5 items-center gap-[2px] border-t border-slate-200/90 bg-white/95 px-2 backdrop-blur-md md:hidden no-print">
      {LEFT_MOBILE_ITEMS.map((item) => (
        <MobileNavItem
          key={item.id}
          id={item.id}
          label={item.label}
          active={activeTab === item.id}
          onSelect={() => onNavigate(item.id)}
        />
      ))}

      <MobileCenterNavButton
        active={activeTab === "dashboard"}
        onSelect={() => onNavigate("dashboard")}
      />

      {RIGHT_MOBILE_ITEMS.map((item) => (
        <MobileNavItem
          key={item.id}
          id={item.id}
          label={item.label}
          active={activeTab === item.id}
          onSelect={() => onNavigate(item.id)}
        />
      ))}
    </nav>
  );
}
