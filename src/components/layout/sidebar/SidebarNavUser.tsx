"use client";

import Link from "next/link";
import {
  ArrowLeftRight,
  ChevronsUpDown,
  History,
  Home,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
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

export interface SidebarUserInfo {
  fullName: string;
  avatarInitials: string;
  nim: string;
  divisionName?: string | null;
}

interface SidebarNavUserProps {
  user: SidebarUserInfo;
  canManageUsers: boolean;
  canViewAudit: boolean;
  hasMultipleRoles: boolean;
  onLogout: () => void;
}

export function SidebarNavUser({
  user,
  canManageUsers,
  canViewAudit,
  hasMultipleRoles,
  onLogout,
}: SidebarNavUserProps) {
  const { isMobile } = useSidebar();
  const secondaryLabel = user.divisionName ?? "Umum";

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
                  {user.avatarInitials}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-xs font-semibold text-sidebar-foreground">
                  {user.fullName}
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
                        {user.avatarInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 leading-tight">
                      <span className="truncate text-xs font-semibold text-foreground">
                        {user.fullName}
                      </span>
                      <span className="truncate text-[11px] text-muted-foreground">
                        {secondaryLabel} · {user.nim}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuItem
                  render={<Link href="/settings" />}
                  className="cursor-pointer"
                >
                  <Settings className="size-4" />
                  <span>Pengaturan &amp; Password</span>
                </DropdownMenuItem>

                {hasMultipleRoles && (
                  <DropdownMenuItem
                    render={<Link href="/select-role" />}
                    className="cursor-pointer"
                  >
                    <ArrowLeftRight className="size-4" />
                    <span>Ganti Mode Role</span>
                  </DropdownMenuItem>
                )}

                {canManageUsers && (
                  <DropdownMenuItem
                    render={<Link href="/users" />}
                    className="cursor-pointer"
                  >
                    <Users className="size-4" />
                    <span>Manajemen Akun</span>
                  </DropdownMenuItem>
                )}

                {canViewAudit && (
                  <DropdownMenuItem
                    render={<Link href="/audit" />}
                    className="cursor-pointer"
                  >
                    <History className="size-4" />
                    <span>Audit Log</span>
                  </DropdownMenuItem>
                )}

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
