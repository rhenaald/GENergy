"use client";

import { Sidebar, SidebarContent } from "@/components/ui/sidebar";
import type { MainTab, NavGroup, NavItem, SessionUserDTO } from "@/types/shared";
import { RoleSwitcher } from "./RoleSwitcher";
import { SidebarBrandHeader } from "./sidebar/SidebarBrandHeader";
import { SidebarNavMain } from "./sidebar/SidebarNavMain";
import { SidebarNavSecondary } from "./sidebar/SidebarNavSecondary";
import { SidebarNavUser, type SidebarUserInfo } from "./sidebar/SidebarNavUser";

export interface DesktopSidebarProps {
  navGroups: NavGroup[];
  visibleNavItems: NavItem[];
  activeTab: MainTab | null;
  sessionUser: SessionUserDTO;
  user: SidebarUserInfo;
  canManageUsers: boolean;
  canViewAudit: boolean;
  onNavigate: (tab: MainTab) => void;
  onOpenSearch?: () => void;
  onLogout: () => void;
}

export function DesktopSidebar({
  navGroups,
  visibleNavItems,
  activeTab,
  sessionUser,
  user,
  canManageUsers,
  canViewAudit,
  onNavigate,
  onOpenSearch,
  onLogout,
}: DesktopSidebarProps) {
  return (
    <Sidebar variant="inset" collapsible="icon" className="no-print">
      <SidebarBrandHeader />
      <div className="px-2 pb-1 group-data-[collapsible=icon]:px-0">
        <RoleSwitcher sessionUser={sessionUser} variant="sidebar" />
      </div>
      <SidebarContent>
        <SidebarNavMain
          navGroups={navGroups}
          visibleNavItems={visibleNavItems}
          activeTab={activeTab}
          onNavigate={onNavigate}
        />
        <SidebarNavSecondary onOpenSearch={onOpenSearch} />
      </SidebarContent>
      <SidebarNavUser
        user={user}
        canManageUsers={canManageUsers}
        canViewAudit={canViewAudit}
        hasMultipleRoles={sessionUser.activeRoles.length >= 2}
        onLogout={onLogout}
      />
    </Sidebar>
  );
}
