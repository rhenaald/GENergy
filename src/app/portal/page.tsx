"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  CalendarDays,
  ClipboardList,
  Command,
  Film,
  Home,
  LayoutDashboard,
  LogOut,
  User as UserIcon,
  Users,
} from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { CommandItem, CommandPalette } from "@/components/ui/skiper";
import { DashboardModule, MainTab } from "@/components/modules/DashboardModule";
import { EventsModule } from "@/components/modules/EventsModule";
import { TasksModule } from "@/components/modules/TasksModule";
import { ContentModule } from "@/components/modules/ContentModule";
import { RaporModule } from "@/components/modules/RaporModule";
import { MonitoringModule } from "@/components/modules/MonitoringModule";
import { ProfileModule } from "@/components/modules/ProfileModule";
import {
  canMonitorMembers,
  canViewContentProject,
  canViewEvent,
  cn,
} from "@/lib/utils";
import { Role } from "@/types/genbi";

interface NavItem {
  id: MainTab;
  group: "UTAMA" | "KOLABORASI" | "EVALUASI";
  label: string;
  shortLabel: string;
  subtitle: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    group: "UTAMA",
    label: "Dashboard",
    shortLabel: "Dashboard",
    subtitle: "Ringkasan poin keaktifan, peringkat & agenda",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    id: "events",
    group: "UTAMA",
    label: "Event & Absensi",
    shortLabel: "Event",
    subtitle: "Agenda Bidang, GenBI, BI & form kehadiran",
    icon: <CalendarDays className="h-4 w-4" />,
  },
  {
    id: "tasks",
    group: "KOLABORASI",
    label: "Tugas & Evaluasi",
    shortLabel: "Tugas",
    subtitle: "Daftar tugas aktif dan penilaian poin",
    icon: <ClipboardList className="h-4 w-4" />,
  },
  {
    id: "content",
    group: "KOLABORASI",
    label: "Team Konten",
    shortLabel: "Konten",
    subtitle: "Pembagian tim, tema, brief, ACC & submit",
    icon: <Film className="h-4 w-4" />,
  },
  {
    id: "rapor",
    group: "EVALUASI",
    label: "Rapor & Prestasi",
    shortLabel: "Rapor",
    subtitle: "Rekam jejak kesibukan, prestasi & cetak PDF",
    icon: <Award className="h-4 w-4" />,
  },
  {
    id: "monitoring",
    group: "EVALUASI",
    label: "Monitoring Anggota",
    shortLabel: "Pantau",
    subtitle: "Pantau keaktifan, kehadiran & prestasi anggota GenBI",
    icon: <Users className="h-4 w-4" />,
  },
  {
    id: "profile",
    group: "EVALUASI",
    label: "Profil Saya",
    shortLabel: "Profil",
    subtitle: "Kelola data diri & informasi akun GenBI Unsil",
    icon: <UserIcon className="h-4 w-4" />,
  },
];

const NAV_GROUPS: ("UTAMA" | "KOLABORASI" | "EVALUASI")[] = [
  "UTAMA",
  "KOLABORASI",
  "EVALUASI",
];

export default function PortalPage() {
  const router = useRouter();
  const {
    state,
    currentUser,
    isAuthenticated,
    isHydrated,
    switchRoleDemo,
    logout,
  } = useGenbi();
  const [activeTab, setActiveTab] = useState<MainTab>("dashboard");
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isHydrated, isAuthenticated, router]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-xs font-medium text-slate-500">
        Memuat portal GENergy...
      </div>
    );
  }

  const canMonitor = canMonitorMembers(currentUser);
  const visibleNavItems = NAV_ITEMS.filter(
    (n) => n.id !== "monitoring" || canMonitor
  );
  const activeNav =
    visibleNavItems.find((n) => n.id === activeTab) ?? visibleNavItems[0];
  const currentDivision = state.divisions.find(
    (d) => d.id === currentUser.divisionId
  );

  const commandItems: CommandItem[] = [
    ...visibleNavItems.map((n) => ({
      id: `nav-${n.id}`,
      title: n.label,
      subtitle: n.subtitle,
      group: "Navigasi",
      onSelect: () => setActiveTab(n.id),
    })),
    ...state.events
      .filter((ev) => canViewEvent(ev, currentUser))
      .map((ev) => ({
        id: `cmd-ev-${ev.id}`,
        title: ev.title,
        subtitle: `${ev.category.toUpperCase()} • ${ev.location}`,
        group: "Event",
        onSelect: () => setActiveTab("events"),
      })),
    ...state.contentProjects
      .filter((cp) => canViewContentProject(cp, currentUser))
      .map((cp) => ({
        id: `cmd-cp-${cp.id}`,
        title: `${cp.teamName}: ${cp.theme}`,
        subtitle: `Status: ${cp.status}`,
        group: "Konten",
        onSelect: () => setActiveTab("content"),
      })),
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0F172A]">
      <div className="flex min-h-screen">
        {/* Editorial Light Sidebar */}
        <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-slate-200/70 md:bg-white/80 md:backdrop-blur-md md:sticky md:top-0 md:h-screen no-print">
          <div className="p-5">
            {/* Brand */}
            <Link
              href="/"
              className="flex items-center gap-2.5 border-b border-slate-100 pb-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo-genbi-unsil.png"
                alt="Logo GenBI Unsil"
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

            {/* Grouped Navigation */}
            <div className="mt-5 space-y-5">
              {NAV_GROUPS.map((groupName) => (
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
                            onClick={() => setActiveTab(item.id)}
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
                              {item.icon}
                            </span>
                            <span className="relative z-10">{item.label}</span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar Bottom: User Card + Role Switcher + Actions */}
          <div className="space-y-3 border-t border-slate-100 p-4">
            <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className="flex w-full items-center gap-2.5 rounded-lg text-left transition-opacity hover:opacity-80 cursor-pointer"
                title="Edit Profil Saya"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00338D] text-[11px] font-bold text-white">
                  {currentUser.avatarInitials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {currentUser.fullName}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {currentDivision?.name ?? "Umum"}
                  </p>
                </div>
              </button>

              <select
                aria-label="Pilih Role Demo"
                value={currentUser.role}
                onChange={(e) => switchRoleDemo(e.target.value as Role)}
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
                onClick={() => {
                  logout();
                  router.push("/login");
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace Column */}
        <div className="flex min-w-0 flex-1 flex-col pb-24 md:pb-10">
          {/* Desktop Clean Context Header */}
          <div className="hidden md:flex md:h-16 md:items-center md:justify-between md:border-b md:border-slate-200/70 md:bg-[#FAFAF8]/90 md:px-8 md:sticky md:top-0 md:z-30 md:backdrop-blur-md no-print">
            <div>
              <p className="text-sm font-bold text-slate-900">
                {activeNav.label}
              </p>
              <p className="text-xs text-slate-500">{activeNav.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 cursor-pointer"
            >
              <Command className="h-3.5 w-3.5 text-slate-400" />
              <span>Cari cepat...</span>
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Page Content */}
          <main className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 md:px-8 md:pt-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeTab === "dashboard" && (
                  <DashboardModule
                    onNavigate={setActiveTab}
                    onOpenSearch={() => setCmdOpen(true)}
                  />
                )}
                {activeTab === "events" && <EventsModule />}
                {activeTab === "tasks" && <TasksModule />}
                {activeTab === "content" && <ContentModule />}
                {activeTab === "rapor" && <RaporModule />}
                {activeTab === "monitoring" && canMonitor && (
                  <MonitoringModule />
                )}
                {activeTab === "profile" && (
                  <ProfileModule onNavigate={setActiveTab} />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation (72px height, 24px icons, 12px font, 2px gap, 52px elevated center button) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid h-[72px] grid-cols-5 items-center gap-[2px] border-t border-slate-200/90 bg-white/95 px-2 backdrop-blur-md md:hidden no-print">
        {/* Slot 1: Event */}
        <button
          type="button"
          onClick={() => setActiveTab("events")}
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-1 text-[12px] font-medium transition-colors cursor-pointer",
            activeTab === "events" ? "text-[#00338D] font-bold" : "text-slate-500"
          )}
        >
          <CalendarDays className="h-6 w-6" />
          <span>Event</span>
        </button>

        {/* Slot 2: Tugas */}
        <button
          type="button"
          onClick={() => setActiveTab("tasks")}
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-1 text-[12px] font-medium transition-colors cursor-pointer",
            activeTab === "tasks" ? "text-[#00338D] font-bold" : "text-slate-500"
          )}
        >
          <ClipboardList className="h-6 w-6" />
          <span>Tugas</span>
        </button>

        {/* Slot 3 (Center): Elevated 52px Circular Home/Dashboard Button (lifted higher) */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            aria-label="Dashboard"
            onClick={() => setActiveTab("dashboard")}
            className={cn(
              "-mt-10 flex h-[52px] w-[52px] items-center justify-center rounded-full ring-4 ring-[#FAFAF8] shadow-lg transition-transform active:scale-95 cursor-pointer",
              activeTab === "dashboard"
                ? "bg-[#00338D] text-white"
                : "bg-[#00338D]/90 text-white"
            )}
          >
            <Home className="h-6 w-6" />
          </button>
        </div>

        {/* Slot 4: Konten */}
        <button
          type="button"
          onClick={() => setActiveTab("content")}
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-1 text-[12px] font-medium transition-colors cursor-pointer",
            activeTab === "content" ? "text-[#00338D] font-bold" : "text-slate-500"
          )}
        >
          <Film className="h-6 w-6" />
          <span>Konten</span>
        </button>

        {/* Slot 5: Profil */}
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-1 text-[12px] font-medium transition-colors cursor-pointer",
            activeTab === "profile" ? "text-[#00338D] font-bold" : "text-slate-500"
          )}
        >
          <UserIcon className="h-6 w-6" />
          <span>Profil</span>
        </button>
      </nav>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        items={commandItems}
      />
    </div>
  );
}
