"use client";

import { useRouter } from "@bprogress/next/app";
import { Check, ChevronsUpDown, Loader2, Shield } from "lucide-react";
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
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSwitchRoleMutation } from "@/features/auth";
import { ROLE_META, formatRoleScopeLabel } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { SessionUserDTO } from "@/types/shared";

export interface RoleSwitcherProps {
  sessionUser: SessionUserDTO;
  variant?: "sidebar" | "compact";
}

export function RoleSwitcher({
  sessionUser,
  variant = "sidebar",
}: RoleSwitcherProps) {
  const router = useRouter();
  const switchRoleMutation = useSwitchRoleMutation();
  const { activeRole, activeRoles } = sessionUser;

  if (!activeRole) {
    return null;
  }

  const meta = ROLE_META[activeRole.role];
  const scopeLabel = formatRoleScopeLabel(activeRole);
  const canSwitch = activeRoles.length >= 2;

  const handleSwitch = async (userRoleId: string) => {
    if (userRoleId === activeRole.id || switchRoleMutation.isPending) return;
    try {
      const result = await switchRoleMutation.mutateAsync({ userRoleId });
      router.replace(result.redirectTo);
      router.refresh();
    } catch {
      // Toast handled inside useSwitchRoleMutation
    }
  };

  if (variant === "compact") {
    return (
      <RoleSwitcherCompact
        sessionUser={sessionUser}
        metaLabel={meta.shortLabel}
        scopeLabel={scopeLabel}
        badgeClassName={meta.badgeClassName}
        accentClassName={meta.accentClassName}
        canSwitch={canSwitch}
        isPending={switchRoleMutation.isPending}
        onSwitch={handleSwitch}
      />
    );
  }

  return (
    <RoleSwitcherSidebar
      sessionUser={sessionUser}
      metaLabel={meta.shortLabel}
      scopeLabel={scopeLabel}
      badgeClassName={meta.badgeClassName}
      accentClassName={meta.accentClassName}
      canSwitch={canSwitch}
      isPending={switchRoleMutation.isPending}
      onSwitch={handleSwitch}
    />
  );
}

interface RoleSwitcherViewProps {
  sessionUser: SessionUserDTO;
  metaLabel: string;
  scopeLabel: string;
  badgeClassName: string;
  accentClassName: string;
  canSwitch: boolean;
  isPending: boolean;
  onSwitch: (userRoleId: string) => void;
}

function RoleDropdownList({
  sessionUser,
  isPending,
  onSwitch,
}: Pick<RoleSwitcherViewProps, "sessionUser" | "isPending" | "onSwitch">) {
  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground">
          Ganti Mode Role Aktif
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        {sessionUser.activeRoles.map((roleItem) => {
          const itemMeta = ROLE_META[roleItem.role];
          const itemScope = formatRoleScopeLabel(roleItem);
          const isCurrent = sessionUser.activeRole?.id === roleItem.id;
          return (
            <DropdownMenuItem
              key={roleItem.id}
              disabled={isPending}
              onClick={() => onSwitch(roleItem.id)}
              className="cursor-pointer items-start gap-2.5 py-2"
            >
              <span
                className={cn(
                  "mt-1 size-2 shrink-0 rounded-full",
                  itemMeta.accentClassName
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-foreground">
                  {itemMeta.label}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {itemScope}
                </p>
              </div>
              {isCurrent && (
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuGroup>
    </>
  );
}

function RoleSwitcherCompact({
  sessionUser,
  metaLabel,
  scopeLabel,
  badgeClassName,
  accentClassName,
  canSwitch,
  isPending,
  onSwitch,
}: RoleSwitcherViewProps) {
  const pillContent = (
    <>
      {isPending ? (
        <Loader2 className="size-3 shrink-0 animate-spin" />
      ) : (
        <span className={cn("size-2 shrink-0 rounded-full", accentClassName)} />
      )}
      <span className="truncate font-semibold">{metaLabel}</span>
      <span className="hidden truncate opacity-75 sm:inline">· {scopeLabel}</span>
      {canSwitch && <ChevronsUpDown className="size-3 shrink-0 opacity-70" />}
    </>
  );

  if (!canSwitch) {
    return (
      <div
        className={cn(
          "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px]",
          badgeClassName
        )}
      >
        {pillContent}
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            disabled={isPending}
            className={cn(
              "inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition hover:opacity-90 disabled:opacity-60",
              badgeClassName
            )}
          >
            {pillContent}
          </button>
        }
      />
      <DropdownMenuContent align="end" sideOffset={6} className="min-w-60 rounded-xl">
        <RoleDropdownList
          sessionUser={sessionUser}
          isPending={isPending}
          onSwitch={onSwitch}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RoleSwitcherSidebar({
  sessionUser,
  metaLabel,
  scopeLabel,
  badgeClassName,
  accentClassName,
  canSwitch,
  isPending,
  onSwitch,
}: RoleSwitcherViewProps) {
  const { isMobile } = useSidebar();
  const tooltipText = `${metaLabel} · ${scopeLabel}`;

  if (!canSwitch) {
    return (
      <SidebarMenu className="mt-1 group-data-[collapsible=icon]:items-center">
        <SidebarMenuItem>
          <SidebarMenuButton
            size="sm"
            tooltip={tooltipText}
            className={cn(
              "h-auto cursor-default rounded-lg border px-2.5 py-1.5 hover:bg-transparent group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!",
              badgeClassName
            )}
          >
            <span className={cn("size-2 shrink-0 rounded-full", accentClassName)} />
            <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate text-[11px] font-bold">{metaLabel}</span>
              <span className="truncate text-[10px] opacity-80">{scopeLabel}</span>
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <SidebarMenu className="mt-1 group-data-[collapsible=icon]:items-center">
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="sm"
                disabled={isPending}
                tooltip={`Mode: ${tooltipText} (klik untuk ganti)`}
                className={cn(
                  "h-auto cursor-pointer rounded-lg border px-2.5 py-1.5 transition hover:opacity-90 group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!",
                  badgeClassName
                )}
              >
                {isPending ? (
                  <Loader2 className="size-3.5 shrink-0 animate-spin" />
                ) : (
                  <Shield className="size-3.5 shrink-0" />
                )}
                <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate text-[11px] font-bold">{metaLabel}</span>
                  <span className="truncate text-[10px] opacity-80">{scopeLabel}</span>
                </div>
                <ChevronsUpDown className="ml-auto size-3.5 shrink-0 opacity-75 group-data-[collapsible=icon]:hidden" />
              </SidebarMenuButton>
            }
          />
          <DropdownMenuContent
            className="min-w-60 rounded-xl"
            side={isMobile ? "bottom" : "right"}
            align="start"
            sideOffset={8}
          >
            <RoleDropdownList
              sessionUser={sessionUser}
              isPending={isPending}
              onSwitch={onSwitch}
            />
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
