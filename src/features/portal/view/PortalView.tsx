"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@bprogress/next/app";
import { AnimatePresence, motion } from "framer-motion";
import {
  PORTAL_NAV_ITEMS,
  PORTAL_OPEN_SEARCH_EVENT,
} from "@/components/layout";
import { CommandPalette } from "@/components/ui/skiper";
import { useGenbi } from "@/context/GenbiContext";
import { ContentView } from "@/features/content";
import { DashboardView } from "@/features/dashboard";
import { EventsView } from "@/features/events";
import { MonitoringView } from "@/features/monitoring";
import { RaporView } from "@/features/rapor";
import { TasksView } from "@/features/tasks";
import { canMonitorMembers } from "@/lib/permissions";
import type { MainTab, SessionUserDTO } from "@/types/shared";
import { buildPortalCommandItems } from "../utils/portal-commands.utils";

interface PortalViewProps {
  sessionUser: SessionUserDTO;
}

export function PortalView({ sessionUser }: PortalViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state, currentUser, isHydrated } = useGenbi();
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    const onOpenSearch = () => setCmdOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(PORTAL_OPEN_SEARCH_EVENT, onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(PORTAL_OPEN_SEARCH_EVENT, onOpenSearch);
    };
  }, []);

  if (!isHydrated) {
    return (
      <div className="py-12 text-center text-xs font-medium text-muted-foreground">
        Memuat portal GENergy...
      </div>
    );
  }

  const canMonitor = canMonitorMembers(sessionUser.activeRoles);
  const visibleNavItems = PORTAL_NAV_ITEMS.filter(
    (n) => n.id !== "monitoring" || canMonitor
  );

  const tabParam = searchParams.get("tab");
  const activeTab: MainTab = visibleNavItems.some((n) => n.id === tabParam)
    ? (tabParam as MainTab)
    : "dashboard";

  const handleNavigate = (tab: MainTab) => {
    const href = tab === "dashboard" ? "/portal" : `/portal?tab=${tab}`;
    router.replace(href, { scroll: false });
  };

  const commandItems = buildPortalCommandItems({
    navItems: visibleNavItems,
    events: state.events,
    contentProjects: state.contentProjects,
    currentUser,
    onNavigate: handleNavigate,
  });

  return (
    <>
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
              onNavigate={handleNavigate}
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

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        items={commandItems}
      />
    </>
  );
}
