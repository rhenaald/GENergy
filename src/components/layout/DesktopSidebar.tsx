"use client";

import { Sidebar, SidebarContent } from "@/components/ui/sidebar";
import type { MainTab, NavGroup, NavItem } from "@/types/shared";
import { SidebarBrandHeader } from "./sidebar/SidebarBrandHeader";
import { SidebarNavMain } from "./sidebar/SidebarNavMain";
import { SidebarNavSecondary } from "./sidebar/SidebarNavSecondary";
import { SidebarNavUser, type SidebarUserInfo } from "./sidebar/SidebarNavUser";

export interface DesktopSidebarProps {
  navGroups: NavGroup[];
  visibleNavItems: NavItem[];
  activeTab: MainTab | null;
  user: SidebarUserInfo;
  isSuperUser: boolean;
  onNavigate: (tab: MainTab) => void;
  onOpenSearch?: () => void;
  onLogout: () => void;
}

export function DesktopSidebar({
  navGroups,
  visibleNavItems,
  activeTab,
  user,
  isSuperUser,
  onNavigate,
  onOpenSearch,
  onLogout,
}: DesktopSidebarProps) {
  return (
    <Sidebar variant="inset" collapsible="icon" className="no-print">
      <SidebarBrandHeader />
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
        isSuperUser={isSuperUser}
        onLogout={onLogout}
      />
    </Sidebar>
  );
}
