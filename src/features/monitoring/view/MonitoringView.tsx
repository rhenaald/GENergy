"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useGenbi } from "@/context/GenbiContext";
import { cn } from "@/lib/utils";
import type { User } from "@/types/genbi";
import { DivisionBarChart } from "../components/DivisionBarChart";
import { DivisionPerformanceGrid } from "../components/DivisionPerformanceGrid";
import { MemberDetailModal } from "../components/MemberDetailModal";
import { MemberListPanel } from "../components/MemberListPanel";
import { MonitoringKpis } from "../components/MonitoringKpis";
import { StatusDonutChart } from "../components/StatusDonutChart";
import type { MonitoringTab, StatusFilter } from "../types/monitoring.types";
import {
  buildDivisionChartData,
  buildDivisionPerformance,
  buildMemberStats,
  buildStatusBreakdown,
} from "../utils/monitoring.utils";

export function MonitoringView() {
  const { state } = useGenbi();
  const [viewTab, setViewTab] = useState<MonitoringTab>("members");
  const [search, setSearch] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const memberStats = useMemo(() => buildMemberStats(state), [state]);
  const divisionChartData = useMemo(
    () => buildDivisionChartData(state),
    [state]
  );
  const divisionPerformance = useMemo(
    () => buildDivisionPerformance(state.divisions, memberStats),
    [state.divisions, memberStats]
  );
  const statusBreakdown = useMemo(
    () => buildStatusBreakdown(state.users),
    [state.users]
  );

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return memberStats
      .filter((item) => {
        if (divisionFilter !== "all" && item.user.divisionId !== divisionFilter)
          return false;
        if (statusFilter === "high" && item.user.points < 85) return false;
        if (
          statusFilter === "mid" &&
          (item.user.points < 70 || item.user.points >= 85)
        )
          return false;
        if (statusFilter === "low" && item.user.points >= 70) return false;
        if (!q) return true;
        return (
          item.user.fullName.toLowerCase().includes(q) ||
          item.user.nim.toLowerCase().includes(q) ||
          item.user.prodi.toLowerCase().includes(q) ||
          item.divisionName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.user.points - a.user.points);
  }, [memberStats, search, divisionFilter, statusFilter]);

  const avgPoints = useMemo(() => {
    if (state.users.length === 0) return 0;
    const total = state.users.reduce((acc, u) => acc + u.points, 0);
    return Math.round(total / state.users.length);
  }, [state.users]);

  const lowActiveCount = useMemo(
    () => state.users.filter((u) => u.points < 70).length,
    [state.users]
  );

  const selectedDetail: User | null =
    state.users.find((u) => u.id === selectedUserId) ?? null;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Monitoring Anggota GenBI
        </h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Pantau keaktifan, kehadiran, tugas, dan rekam jejak prestasi seluruh
          anggota GenBI Unsil.
        </p>
      </div>

      <MonitoringKpis
        totalUsers={state.users.length}
        totalDivisions={state.divisions.length}
        avgPoints={avgPoints}
        totalActivities={state.activities.length}
        lowActiveCount={lowActiveCount}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <DivisionBarChart
          items={divisionChartData}
          divisionFilter={divisionFilter}
          onSelectDivision={setDivisionFilter}
        />
        <StatusDonutChart
          breakdown={statusBreakdown}
          statusFilter={statusFilter}
          onSelectStatus={setStatusFilter}
        />
      </div>

      <div className="flex items-center gap-6 border-b border-slate-200/80">
        <button
          type="button"
          onClick={() => setViewTab("members")}
          className={cn(
            "relative pb-2.5 text-xs font-bold transition-colors cursor-pointer sm:text-sm",
            viewTab === "members"
              ? "text-[#00338D]"
              : "text-slate-500 hover:text-slate-800"
          )}
        >
          Daftar Anggota ({filteredMembers.length})
          {viewTab === "members" && (
            <motion.div
              layoutId="monitoring-tab-underline"
              className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#00338D]"
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setViewTab("divisions")}
          className={cn(
            "relative pb-2.5 text-xs font-bold transition-colors cursor-pointer sm:text-sm",
            viewTab === "divisions"
              ? "text-[#00338D]"
              : "text-slate-500 hover:text-slate-800"
          )}
        >
          Performa Tiap Divisi ({divisionPerformance.length})
          {viewTab === "divisions" && (
            <motion.div
              layoutId="monitoring-tab-underline"
              className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#00338D]"
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
            />
          )}
        </button>
      </div>

      {viewTab === "divisions" ? (
        <DivisionPerformanceGrid
          items={divisionPerformance}
          onViewMembers={(divId) => {
            setDivisionFilter(divId);
            setViewTab("members");
          }}
        />
      ) : (
        <MemberListPanel
          divisions={state.divisions}
          members={filteredMembers}
          search={search}
          divisionFilter={divisionFilter}
          statusFilter={statusFilter}
          onSearchChange={setSearch}
          onDivisionFilterChange={setDivisionFilter}
          onStatusFilterChange={setStatusFilter}
          onSelectUser={setSelectedUserId}
        />
      )}

      <MemberDetailModal
        user={selectedDetail}
        divisionName={
          selectedDetail
            ? state.divisions.find((d) => d.id === selectedDetail.divisionId)
                ?.name
            : undefined
        }
        attendances={
          selectedDetail
            ? state.attendances.filter(
                (a) =>
                  a.userId === selectedDetail.id &&
                  a.verificationStatus === "approved"
              )
            : []
        }
        events={state.events}
        tasks={
          selectedDetail
            ? state.taskSubmissions.filter(
                (s) => s.userId === selectedDetail.id
              )
            : []
        }
        contents={
          selectedDetail
            ? state.contentProjects.filter((cp) =>
                cp.memberIds.includes(selectedDetail.id)
              )
            : []
        }
        activities={
          selectedDetail
            ? state.activities.filter(
                (act) => act.userId === selectedDetail.id
              )
            : []
        }
        onClose={() => setSelectedUserId(null)}
      />
    </div>
  );
}
