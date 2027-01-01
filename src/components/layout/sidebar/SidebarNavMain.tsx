"use client";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import type { MainTab, NavGroup, NavItem } from "@/types/shared";
import { NavIcon } from "../NavIcon";

const GROUP_LABELS: Record<NavGroup, string> = {
  UTAMA: "Utama",
  KOLABORASI: "Kolaborasi",
  EVALUASI: "Evaluasi",
};

interface SidebarNavMainProps {
  navGroups: NavGroup[];
  visibleNavItems: NavItem[];
  activeTab: MainTab | null;
  onNavigate: (tab: MainTab) => void;
}

export function SidebarNavMain({
  navGroups,
  visibleNavItems,
  activeTab,
  onNavigate,
}: SidebarNavMainProps) {
  return (
    <>
      {navGroups.map((groupName) => {
        const items = visibleNavItems.filter((i) => i.group === groupName);
        if (items.length === 0) return null;

        return (
          <SidebarGroup key={groupName} className="group-data-[collapsible=icon]:py-0.5">
            <SidebarGroupLabel className="text-[11px] font-medium text-muted-foreground">
              {GROUP_LABELS[groupName]}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-1.5">
                {items.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        type="button"
                        isActive={isActive}
                        tooltip={item.label}
                        onClick={() => onNavigate(item.id)}
                        className={cn(
                          "h-9 cursor-pointer rounded-lg px-2.5 text-[13px] font-medium transition-colors group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&_svg]:size-5!",
                          isActive
                            ? "data-active:bg-sidebar-primary data-active:font-semibold data-active:text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground"
                            : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        )}
                      >
                        <NavIcon
                          id={item.id}
                          className={cn(
                            "size-4 shrink-0",
                            isActive
                              ? "text-sidebar-primary-foreground"
                              : "text-muted-foreground"
                          )}
                        />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {item.label}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        );
      })}
    </>
  );
}
