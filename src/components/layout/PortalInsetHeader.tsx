"use client";

import { Search } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import type { NavItem } from "@/types/shared";

export interface PortalInsetHeaderProps {
  activeNav?: NavItem;
  pageTitle?: string;
  onOpenSearch?: () => void;
  onNavigateHome: () => void;
}

export function PortalInsetHeader({
  activeNav,
  pageTitle,
  onOpenSearch,
  onNavigateHome,
}: PortalInsetHeaderProps) {
  const title = pageTitle ?? activeNav?.label ?? "Portal";

  return (
    <header className="hidden md:flex md:h-14 md:shrink-0 md:items-center md:justify-between md:border-b md:border-border/70 md:bg-background/90 md:px-6 md:sticky md:top-0 md:z-30 md:backdrop-blur-md md:rounded-t-xl no-print">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger
          className="-ml-1 cursor-pointer text-muted-foreground hover:text-foreground"
          aria-label="Tutup atau buka sidebar"
        />
        <Separator
          orientation="vertical"
          className="mr-1 data-vertical:h-4 data-vertical:self-auto"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden lg:inline-flex">
              <BreadcrumbLink
                render={<button type="button" onClick={onNavigateHome} />}
                className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Portal
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden lg:inline-flex" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-xs font-semibold text-foreground">
                {title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {onOpenSearch && (
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Search className="size-3.5" />
          <span>Cari cepat</span>
          <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            ⌘K
          </kbd>
        </button>
      )}
    </header>
  );
}
