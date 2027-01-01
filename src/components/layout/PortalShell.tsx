"use client";

import type { CSSProperties, ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "@bprogress/next/app";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { authClient } from "@/lib/auth-client";
import { canMonitorMembers, isSuperUser } from "@/lib/permissions";
import type { MainTab, SessionUserDTO } from "@/types/shared";
import { DesktopSidebar } from "./DesktopSidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { PortalInsetHeader } from "./PortalInsetHeader";
import { PORTAL_NAV_GROUPS, PORTAL_NAV_ITEMS } from "./nav.data";

const PAGE_TITLES: Record<string, string> = {
  "/settings": "Pengaturan Akun",
  "/users": "Manajemen Akun & Role",
  "/audit": "Audit Log",
};

export const PORTAL_OPEN_SEARCH_EVENT = "genergy:open-search";

export interface PortalShellProps {
  sessionUser: SessionUserDTO;
  children: ReactNode;
}

export function PortalShell({ sessionUser, children }: PortalShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const canMonitor = canMonitorMembers(sessionUser.activeRoles);
  const superUser = isSuperUser(sessionUser.activeRoles);

  const visibleNavItems = PORTAL_NAV_ITEMS.filter(
    (item) => item.id !== "monitoring" || canMonitor
  );

  const isPortalRoute = pathname === "/portal";
  const tabParam = searchParams.get("tab");
  const activeTab: MainTab | null = isPortalRoute
    ? visibleNavItems.some((item) => item.id === tabParam)
      ? (tabParam as MainTab)
      : "dashboard"
    : null;

  const activeNav = activeTab
    ? visibleNavItems.find((item) => item.id === activeTab)
    : undefined;
  const pageTitle = activeNav ? undefined : PAGE_TITLES[pathname] ?? "Portal";

  const handleNavigate = (tab: MainTab) => {
    const href = tab === "dashboard" ? "/portal" : `/portal?tab=${tab}`;
    if (isPortalRoute) {
      router.replace(href, { scroll: false });
      return;
    }
    router.push(href);
  };

  const handleOpenSearch = isPortalRoute
    ? () => {
        window.dispatchEvent(new CustomEvent(PORTAL_OPEN_SEARCH_EVENT));
      }
    : undefined;

  const handleLogout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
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
          user={{
            fullName: sessionUser.name,
            avatarInitials: sessionUser.avatarInitials,
            nim: sessionUser.username,
            divisionName: sessionUser.divisionName,
          }}
          isSuperUser={superUser}
          onNavigate={handleNavigate}
          onOpenSearch={handleOpenSearch}
          onLogout={handleLogout}
        />

        <SidebarInset className="min-w-0 pb-24 md:pb-10">
          <PortalInsetHeader
            activeNav={activeNav}
            pageTitle={pageTitle}
            onOpenSearch={handleOpenSearch}
            onNavigateHome={() => handleNavigate("dashboard")}
          />

          <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 md:px-8 md:pt-6">
            {children}
          </div>
        </SidebarInset>

        <MobileBottomNav
          activeTab={activeTab}
          canMonitor={canMonitor}
          isSuperUser={superUser}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      </SidebarProvider>
    </TooltipProvider>
  );
}
