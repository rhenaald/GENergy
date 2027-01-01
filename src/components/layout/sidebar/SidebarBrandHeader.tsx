"use client";

import Image from "next/image";
import Link from "next/link";
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function SidebarBrandHeader() {
  return (
    <SidebarHeader>
      <SidebarMenu className="group-data-[collapsible=icon]:items-center">
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            tooltip="GENergy — GenBI Unsil"
            render={<Link href="/" />}
            className="hover:bg-sidebar-accent/80 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
          >
            <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-white ring-1 ring-sidebar-border/80 group-data-[collapsible=icon]:size-9">
              <Image
                src="/images/logo-genbi-unsil.png"
                alt="Logo GenBI Unsil"
                width={24}
                height={24}
                className="size-6 object-contain"
              />
            </div>
            <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate text-sm font-extrabold tracking-tight text-sidebar-primary">
                GENergy
              </span>
              <span className="truncate text-[11px] font-medium text-muted-foreground">
                GenBI Unsil
              </span>
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
  );
}
