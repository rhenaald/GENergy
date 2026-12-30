"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  DesktopSidebar,
  MobileBottomNav,
  PortalInsetHeader,
} from "@/components/layout";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { CommandPalette } from "@/components/ui/skiper";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGenbi } from "@/context/GenbiContext";
import { ContentView } from "@/features/content";
import { DashboardView } from "@/features/dashboard";
import { EventsView } from "@/features/events";
import { MonitoringView } from "@/features/monitoring";
import { RaporView } from "@/features/rapor";
import { TasksView } from "@/features/tasks";
import { canMonitorMembers } from "@/lib/utils";
import type { MainTab } from "@/types/shared";
import { PORTAL_NAV_GROUPS, PORTAL_NAV_ITEMS } from "../data/portal-nav.data";
import { buildPortalCommandItems } from "../utils/portal-commands.utils";

export function PortalView() {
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
  const visibleNavItems = PORTAL_NAV_ITEMS.filter(
    (n) => n.id !== "monitoring" || canMonitor
  );
  const activeNav =
    visibleNavItems.find((n) => n.id === activeTab) ?? visibleNavItems[0];
  const currentDivision = state.divisions.find(
    (d) => d.id === currentUser.divisionId
  );

  const commandItems = buildPortalCommandItems({
    navItems: visibleNavItems,
    events: state.events,
    contentProjects: state.contentProjects,
    currentUser,
    onNavigate: setActiveTab,
  });

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <TooltipProvider>
      <SidebarProvider
        style={
          {
            "--sidebar-width-icon": "3.5rem",
          } as CSSProperties
        }
      >
        <DesktopSidebar
          navGroups={PORTAL_NAV_GROUPS}
          visibleNavItems={visibleNavItems}
          activeTab={activeTab}
          currentUser={currentUser}
          divisionName={currentDivision?.name}
          onNavigate={setActiveTab}
          onOpenSearch={() => setCmdOpen(true)}
          onSwitchRoleDemo={switchRoleDemo}
          onLogout={handleLogout}
        />

        <SidebarInset className="min-w-0 pb-24 md:pb-10">
          <PortalInsetHeader
            activeNav={activeNav}
            onOpenSearch={() => setCmdOpen(true)}
            onNavigateHome={() => setActiveTab("dashboard")}
          />

          <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 md:px-8 md:pt-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeTab === "dashboard" && (
                  <DashboardView
                    onNavigate={setActiveTab}
                    onOpenSearch={() => setCmdOpen(true)}
                  />
                )}
                {activeTab === "events" && <EventsView />}
                {activeTab === "tasks" && <TasksView />}
                {activeTab === "content" && <ContentView />}
                {activeTab === "rapor" && <RaporView />}
                {activeTab === "monitoring" && canMonitor && <MonitoringView />}
              </motion.div>
            </AnimatePresence>
          </div>
        </SidebarInset>

        <MobileBottomNav activeTab={activeTab} onNavigate={setActiveTab} />

        <CommandPalette
          open={cmdOpen}
          onClose={() => setCmdOpen(false)}
          items={commandItems}
        />
      </SidebarProvider>
    </TooltipProvider>
  );
}
