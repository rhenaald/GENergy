"use client";

import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "@bprogress/next/app";
import { useQueryClient } from "@tanstack/react-query";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { authClient } from "@/lib/auth-client";
import { canAccessNavTab, hasActivePermission } from "@/lib/permissions";
import type { MainTab, SessionUserDTO } from "@/types/shared";
import { DesktopSidebar } from "./DesktopSidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { PortalInsetHeader } from "./PortalInsetHeader";
import { RoleSwitcher } from "./RoleSwitcher";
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
  const queryClient = useQueryClient();

  const canManageUsers = hasActivePermission(
    sessionUser.activeRole,
    "users:manage"
  );
  const canViewAudit = hasActivePermission(
    sessionUser.activeRole,
    "audit:view"
  );

  const visibleNavItems = PORTAL_NAV_ITEMS.filter((item) =>
    canAccessNavTab(sessionUser.activeRole, item.id)
  );

  const isPortalRoute = pathname === "/portal";
  const tabParam = searchParams.get("tab");
  const activeTab: MainTab | null = isPortalRoute
    ? visibleNavItems.some((item) => item.id === tabParam)
      ? (tabParam as MainTab)
      : tabParam
        ? null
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
    queryClient.clear();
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
          sessionUser={sessionUser}
          user={{
            fullName: sessionUser.name,
            avatarInitials: sessionUser.avatarInitials,
            nim: sessionUser.username,
            divisionName: sessionUser.divisionName,
          }}
          canManageUsers={canManageUsers}
          canViewAudit={canViewAudit}
          onNavigate={handleNavigate}
          onOpenSearch={handleOpenSearch}
          onLogout={handleLogout}
        />

        <SidebarInset className="min-w-0 pb-24 md:pb-10">
          <div className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border/70 bg-background/95 px-4 backdrop-blur-md md:hidden no-print">
            <div className="flex min-w-0 items-center gap-2">
              <Image
                src="/images/logo-genbi-unsil.png"
                alt="Logo GenBI Unsil"
                width={24}
                height={24}
                className="size-6 shrink-0 object-contain"
              />
              <span className="truncate font-heading text-sm font-extrabold tracking-tight text-sidebar-primary">
                GENergy
              </span>
            </div>
            <RoleSwitcher sessionUser={sessionUser} variant="compact" />
          </div>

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
          visibleNavItems={visibleNavItems}
          canManageUsers={canManageUsers}
          canViewAudit={canViewAudit}
          hasMultipleRoles={sessionUser.activeRoles.length >= 2}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      </SidebarProvider>
    </TooltipProvider>
  );
}
