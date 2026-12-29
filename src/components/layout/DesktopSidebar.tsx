"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Home, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Role, User } from "@/types/genbi";
import type { MainTab, NavGroup, NavItem } from "@/types/shared";
import { NavIcon } from "./NavIcon";

export interface DesktopSidebarProps {
  navGroups: NavGroup[];
  visibleNavItems: NavItem[];
  activeTab: MainTab;
  currentUser: User;
  divisionName?: string;
  onNavigate: (tab: MainTab) => void;
  onSwitchRoleDemo: (role: Role) => void;
  onLogout: () => void;
}

function SidebarBrand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 border-b border-slate-100 pb-4"
    >
      <Image
        src="/images/logo-genbi-unsil.png"
        alt="Logo GenBI Unsil"
        width={32}
        height={32}
        className="h-8 w-8 object-contain"
      />
      <div className="leading-tight">
        <span className="block text-sm font-extrabold tracking-tight text-[#00338D]">
          GENergy
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E31E24]">
          GenBI Unsil
        </span>
      </div>
    </Link>
  );
}

interface SidebarNavGroupsProps {
  navGroups: NavGroup[];
  visibleNavItems: NavItem[];
  activeTab: MainTab;
  onNavigate: (tab: MainTab) => void;
}

function SidebarNavGroups({
  navGroups,
  visibleNavItems,
  activeTab,
  onNavigate,
}: SidebarNavGroupsProps) {
  return (
    <div className="mt-5 space-y-5">
      {navGroups.map((groupName) => (
        <div key={groupName}>
          <p className="mb-2 px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {groupName}
          </p>
          <div className="space-y-1">
            {visibleNavItems
              .filter((i) => i.group === groupName)
              .map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={cn(
                      "relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer",
                      isActive
                        ? "text-white"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="portal-sidebar-active"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-[#00338D]"
                      />
                    )}
                    <span
                      className={cn(
                        "relative z-10",
                        isActive ? "text-blue-200" : "text-slate-400"
                      )}
                    >
                      <NavIcon id={item.id} className="h-4 w-4" />
                    </span>
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}

interface SidebarUserFooterProps {
  currentUser: User;
  divisionName?: string;
  onSwitchRoleDemo: (role: Role) => void;
  onLogout: () => void;
}

function SidebarUserFooter({
  currentUser,
  divisionName,
  onSwitchRoleDemo,
  onLogout,
}: SidebarUserFooterProps) {
  return (
    <div className="space-y-3 border-t border-slate-100 p-4">
      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00338D] text-[11px] font-bold text-white">
            {currentUser.avatarInitials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900">
              {currentUser.fullName}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              {divisionName ?? "Umum"}
            </p>
          </div>
        </div>

        <select
          aria-label="Pilih Role Demo"
          value={currentUser.role}
          onChange={(e) => onSwitchRoleDemo(e.target.value as Role)}
          className="mt-2.5 w-full rounded-lg border border-[#00338D]/20 bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-[#00338D] focus:outline-none cursor-pointer"
        >
          <option value="anggota">Role: Anggota</option>
          <option value="admin">Role: Admin / Kabid</option>
          <option value="super_user">Role: Super User</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Beranda</span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}

export function DesktopSidebar({
  navGroups,
  visibleNavItems,
  activeTab,
  currentUser,
  divisionName,
  onNavigate,
  onSwitchRoleDemo,
  onLogout,
}: DesktopSidebarProps) {
  return (
    <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-slate-200/70 md:bg-white/80 md:backdrop-blur-md md:sticky md:top-0 md:h-screen no-print">
      <div className="p-5">
        <SidebarBrand />
        <SidebarNavGroups
          navGroups={navGroups}
          visibleNavItems={visibleNavItems}
          activeTab={activeTab}
          onNavigate={onNavigate}
        />
      </div>

      <SidebarUserFooter
        currentUser={currentUser}
        divisionName={divisionName}
        onSwitchRoleDemo={onSwitchRoleDemo}
        onLogout={onLogout}
      />
    </aside>
  );
}
