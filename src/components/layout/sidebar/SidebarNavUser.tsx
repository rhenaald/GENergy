"use client";

import Link from "next/link";
import { ChevronsUpDown, Home, LogOut, Shield } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Role, User } from "@/types/genbi";

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "anggota", label: "Anggota" },
  { value: "admin", label: "Admin / Kabid" },
  { value: "super_user", label: "Super User" },
];

interface SidebarNavUserProps {
  currentUser: User;
  divisionName?: string;
  onSwitchRoleDemo: (role: Role) => void;
  onLogout: () => void;
}

export function SidebarNavUser({
  currentUser,
  divisionName,
  onSwitchRoleDemo,
  onLogout,
}: SidebarNavUserProps) {
  const { isMobile } = useSidebar();
  const secondaryLabel = divisionName ?? "Umum";

  return (
    <SidebarFooter>
      <SidebarMenu className="group-data-[collapsible=icon]:items-center">
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton
                  size="lg"
                  className="cursor-pointer rounded-lg data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground hover:bg-sidebar-accent group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
                />
              }
            >
              <Avatar className="size-8 rounded-lg after:rounded-lg group-data-[collapsible=icon]:size-9">
                <AvatarFallback className="rounded-lg bg-sidebar-primary text-[11px] font-bold text-sidebar-primary-foreground">
                  {currentUser.avatarInitials}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-xs font-semibold text-sidebar-foreground">
                  {currentUser.fullName}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {secondaryLabel}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              className="min-w-60 rounded-xl"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={8}
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className="p-1.5 font-normal">
                  <div className="flex items-center gap-2.5 text-left">
                    <Avatar className="size-8 rounded-lg after:rounded-lg">
                      <AvatarFallback className="rounded-lg bg-sidebar-primary text-[11px] font-bold text-sidebar-primary-foreground">
                        {currentUser.avatarInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 leading-tight">
                      <span className="truncate text-xs font-semibold text-foreground">
                        {currentUser.fullName}
                      </span>
                      <span className="truncate text-[11px] text-muted-foreground">
                        {secondaryLabel} · {currentUser.nim}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Shield className="size-3.5" />
                  <span>Ganti role (demo)</span>
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={currentUser.role}
                  onValueChange={(value) => onSwitchRoleDemo(value as Role)}
                >
                  {ROLE_OPTIONS.map((option) => (
                    <DropdownMenuRadioItem
                      key={option.value}
                      value={option.value}
                      className="cursor-pointer"
                    >
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuItem
                  render={<Link href="/" />}
                  className="cursor-pointer"
                >
                  <Home className="size-4" />
                  <span>Beranda</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                variant="destructive"
                onClick={onLogout}
                className="cursor-pointer"
              >
                <LogOut className="size-4" />
                <span>Keluar</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}
