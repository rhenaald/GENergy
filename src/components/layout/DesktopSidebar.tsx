"use client";

import { Sidebar, SidebarContent } from "@/components/ui/sidebar";
import type { Role, User } from "@/types/genbi";
import type { MainTab, NavGroup, NavItem } from "@/types/shared";
import { SidebarBrandHeader } from "./sidebar/SidebarBrandHeader";
import { SidebarNavMain } from "./sidebar/SidebarNavMain";
import { SidebarNavSecondary } from "./sidebar/SidebarNavSecondary";
import { SidebarNavUser } from "./sidebar/SidebarNavUser";

export interface DesktopSidebarProps {
  navGroups: NavGroup[];
  visibleNavItems: NavItem[];
  activeTab: MainTab;
  currentUser: User;
  divisionName?: string;
  onNavigate: (tab: MainTab) => void;
  onOpenSearch: () => void;
  onSwitchRoleDemo: (role: Role) => void;
  onLogout: () => void;
}

export function DesktopSidebar({
  navGroups,
  visibleNavItems,
  activeTab,
  currentUser,
  divisionName,
  onNavigate,
  onOpenSearch,
  onSwitchRoleDemo,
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
        currentUser={currentUser}
        divisionName={divisionName}
        onSwitchRoleDemo={onSwitchRoleDemo}
        onLogout={onLogout}
      />
    </Sidebar>
  );
}
