"use client";

import Link from "next/link";
import { Home, Search } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

interface SidebarNavSecondaryProps {
  onOpenSearch?: () => void;
}

export function SidebarNavSecondary({
  onOpenSearch,
}: SidebarNavSecondaryProps) {
  return (
    <SidebarGroup className="mt-auto">
      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-1.5">
          {onOpenSearch && (
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                size="sm"
                tooltip="Cari cepat (⌘K)"
                onClick={onOpenSearch}
                className="h-8 cursor-pointer rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&_svg]:size-5!"
              >
                <Search className="size-4 shrink-0" />
                <span className="group-data-[collapsible=icon]:hidden">
                  Cari cepat
                </span>
                <kbd className="ml-auto rounded border border-sidebar-border bg-white/80 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground group-data-[collapsible=icon]:hidden">
                  ⌘K
                </kbd>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}

          <SidebarMenuItem>
            <SidebarMenuButton
              size="sm"
              tooltip="Kembali ke beranda"
              render={<Link href="/" />}
              className="h-8 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&_svg]:size-5!"
            >
              <Home className="size-4 shrink-0" />
              <span className="group-data-[collapsible=icon]:hidden">
                Beranda
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
