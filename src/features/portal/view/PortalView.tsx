"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@bprogress/next/app";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowLeftRight, Clock, ShieldBan } from "lucide-react";
import {
  PORTAL_NAV_ITEMS,
  PORTAL_OPEN_SEARCH_EVENT,
} from "@/components/layout";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/ui/skiper";
import { useGenbi } from "@/context/GenbiContext";
import { DashboardView } from "@/features/dashboard";
import { EventsView } from "@/features/events";
import { MonitoringView } from "@/features/monitoring";
import { isFeatureEnabled } from "@/lib/features";
import {
  ROLE_META,
  TAB_ACCESS_RULES,
  canAccessNavTab,
  formatRoleScopeLabel,
} from "@/lib/permissions";
import type { MainTab, SessionUserDTO } from "@/types/shared";
import { buildPortalCommandItems } from "../utils/portal-commands.utils";

const ALL_TABS: readonly MainTab[] = [
  "dashboard",
  "events",
  "tasks",
  "content",
  "rapor",
  "monitoring",
];

interface PortalViewProps {
  sessionUser: SessionUserDTO;
}

export function PortalView({ sessionUser }: PortalViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state, currentUser, isHydrated } = useGenbi();
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    const onOpenSearch = () => setCmdOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(PORTAL_OPEN_SEARCH_EVENT, onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(PORTAL_OPEN_SEARCH_EVENT, onOpenSearch);
    };
  }, []);

  if (!isHydrated) {
    return (
      <div className="py-12 text-center text-xs font-medium text-muted-foreground">
        Memuat portal GENergy...
      </div>
    );
  }

  const activeRole = sessionUser.activeRole;
  const visibleNavItems = PORTAL_NAV_ITEMS.filter((item) =>
    canAccessNavTab(activeRole, item.id)
  );

  const rawTabParam = searchParams.get("tab");
  const isKnownTab =
    rawTabParam !== null && ALL_TABS.includes(rawTabParam as MainTab);
  const requestedTab: MainTab = isKnownTab
    ? (rawTabParam as MainTab)
    : "dashboard";

  const requestedRule = TAB_ACCESS_RULES[requestedTab];
  const isParkedModule =
    rawTabParam !== null &&
    isKnownTab &&
    Boolean(requestedRule.featureFlag) &&
    !isFeatureEnabled(requestedRule.featureFlag!);

  const isUnauthorizedTab =
    rawTabParam !== null &&
    isKnownTab &&
    !isParkedModule &&
    !canAccessNavTab(activeRole, requestedTab);

  const handleNavigate = (tab: MainTab) => {
    const href = tab === "dashboard" ? "/portal" : `/portal?tab=${tab}`;
    router.replace(href, { scroll: false });
  };

  const commandItems = buildPortalCommandItems({
    navItems: visibleNavItems,
    events: state.events,
    contentProjects: canAccessNavTab(activeRole, "content")
      ? state.contentProjects
      : [],
    currentUser,
    onNavigate: handleNavigate,
  });

  const activeRoleLabel = activeRole
    ? `${ROLE_META[activeRole.role].label} (${formatRoleScopeLabel(activeRole)})`
    : "Belum ada role aktif";

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={isParkedModule ? `parked-${requestedTab}` : isUnauthorizedTab ? `forbidden-${requestedTab}` : requestedTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          {isParkedModule ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
              <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                <Clock className="size-6" />
              </div>
              <p className="font-mono text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Modul Dinonaktifkan
              </p>
              <h2 className="mt-1.5 font-heading text-xl font-bold text-slate-900">
                Segera Hadir
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Modul ini sedang diparkir sementara pada fase ini dan belum
                dibuka untuk penggunaan operasional.
              </p>
              <Button
                type="button"
                className="mt-5 rounded-xl"
                onClick={() => handleNavigate("dashboard")}
              >
                <ArrowLeft className="size-4" />
                Kembali ke Dashboard
              </Button>
            </div>
          ) : isUnauthorizedTab ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs">
              <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <ShieldBan className="size-6" />
              </div>
              <p className="font-mono text-xs font-semibold tracking-wider text-rose-600 uppercase">
                HTTP 403 · Akses Ditolak
              </p>
              <h2 className="mt-1.5 font-heading text-xl font-bold text-slate-900">
                Tab Tidak Tersedia untuk Role Aktif
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Mode role aktif Anda saat ini ({activeRoleLabel}) tidak memiliki
                izin untuk membuka halaman ini.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  className="rounded-xl"
                  onClick={() => handleNavigate("dashboard")}
                >
                  <ArrowLeft className="size-4" />
                  Kembali ke Dashboard
                </Button>
                {sessionUser.activeRoles.length >= 2 && (
                  <Button
                    variant="outline"
                    className="rounded-xl"
                    render={<Link href="/select-role" />}
                  >
                    <ArrowLeftRight className="size-4" />
                    Ganti Mode Role
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
              {requestedTab === "dashboard" && (
                <DashboardView
                  onNavigate={handleNavigate}
                  onOpenSearch={() => setCmdOpen(true)}
                />
              )}
              {requestedTab === "events" && <EventsView />}
              {requestedTab === "monitoring" &&
                canAccessNavTab(activeRole, "monitoring") && (
                  <MonitoringView />
                )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        items={commandItems}
      />
    </>
  );
}
