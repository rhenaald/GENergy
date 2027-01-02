"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  Award,
  History,
  Home,
  LogOut,
  Menu,
  Settings,
  Users,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { MainTab, NavItem } from "@/types/shared";
import { NavIcon } from "./NavIcon";

export interface MobileBottomNavProps {
  activeTab: MainTab | null;
  visibleNavItems: NavItem[];
  canManageUsers: boolean;
  canViewAudit: boolean;
  hasMultipleRoles: boolean;
  onNavigate: (tab: MainTab) => void;
  onLogout: () => void;
}

interface MobileNavItemProps {
  id: Exclude<MainTab, "dashboard">;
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

export function MobileBottomNav({
  activeTab,
  visibleNavItems,
  canManageUsers,
  canViewAudit,
  hasMultipleRoles,
  onNavigate,
  onLogout,
}: MobileBottomNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  const hasTab = (id: MainTab) => visibleNavItems.some((item) => item.id === id);

  const selectTab = (tab: MainTab) => {
    onNavigate(tab);
    setMoreOpen(false);
  };

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid h-[72px] grid-cols-5 items-center gap-[2px] border-t border-slate-200/90 bg-white/95 px-2 backdrop-blur-md md:hidden no-print">
        {hasTab("events") ? (
          <MobileNavItem
            id="events"
            label="Event"
            active={activeTab === "events"}
            onSelect={() => onNavigate("events")}
          />
        ) : (
          <span />
        )}

        {hasTab("monitoring") ? (
          <MobileNavItem
            id="monitoring"
            label="Pantau"
            active={activeTab === "monitoring"}
            onSelect={() => onNavigate("monitoring")}
          />
        ) : hasTab("tasks") ? (
          <MobileNavItem
            id="tasks"
            label="Tugas"
            active={activeTab === "tasks"}
            onSelect={() => onNavigate("tasks")}
          />
        ) : (
          <span />
        )}

        <MobileCenterNavButton
          active={activeTab === "dashboard"}
          onSelect={() => onNavigate("dashboard")}
        />

        {hasTab("content") ? (
          <MobileNavItem
            id="content"
            label="Konten"
            active={activeTab === "content"}
            onSelect={() => onNavigate("content")}
          />
        ) : (
          <Link
            href="/settings"
            className="flex flex-col items-center justify-center gap-1 py-1 text-[12px] font-medium text-slate-500 transition-colors"
          >
            <Settings className="h-6 w-6" />
            <span>Akun</span>
          </Link>
        )}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-1 text-[12px] font-medium transition-colors cursor-pointer",
            activeTab === "rapor" ? "text-[#00338D] font-bold" : "text-slate-500"
          )}
        >
          <Menu className="h-6 w-6" />
          <span>Lainnya</span>
        </button>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl p-4 md:hidden">
          <SheetHeader className="text-left pb-2">
            <SheetTitle className="text-sm font-bold">Menu Lainnya</SheetTitle>
            <SheetDescription className="text-xs">
              Menu yang ditampilkan menyesuaikan mode role aktif Anda.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-1 py-2 text-sm">
            {hasTab("rapor") && (
              <button
                type="button"
                onClick={() => selectTab("rapor")}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left font-medium text-slate-800 hover:bg-muted"
              >
                <Award className="size-4 text-primary" />
                <span>Rapor &amp; Prestasi</span>
              </button>
            )}

            {hasTab("monitoring") && (
              <button
                type="button"
                onClick={() => selectTab("monitoring")}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left font-medium text-slate-800 hover:bg-muted"
              >
                <Users className="size-4 text-primary" />
                <span>Monitoring &amp; Laporan</span>
              </button>
            )}

            {hasMultipleRoles && (
              <Link
                href="/select-role"
                onClick={() => setMoreOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-slate-800 hover:bg-muted"
              >
                <ArrowLeftRight className="size-4 text-slate-500" />
                <span>Ganti Mode Role</span>
              </Link>
            )}

            <Link
              href="/settings"
              onClick={() => setMoreOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-slate-800 hover:bg-muted"
            >
              <Settings className="size-4 text-slate-500" />
              <span>Pengaturan &amp; Password</span>
            </Link>

            {canManageUsers && (
              <Link
                href="/users"
                onClick={() => setMoreOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-slate-800 hover:bg-muted"
              >
                <Users className="size-4 text-slate-500" />
                <span>Manajemen Akun</span>
              </Link>
            )}

            {canViewAudit && (
              <Link
                href="/audit"
                onClick={() => setMoreOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-slate-800 hover:bg-muted"
              >
                <History className="size-4 text-slate-500" />
                <span>Audit Log</span>
              </Link>
            )}

            <Link
              href="/"
              onClick={() => setMoreOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-slate-800 hover:bg-muted"
            >
              <Home className="size-4 text-slate-500" />
              <span>Beranda</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onLogout();
              }}
              className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold text-destructive hover:bg-destructive/10"
            >
              <LogOut className="size-4" />
              <span>Keluar</span>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
