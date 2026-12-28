"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Award,
  Briefcase,
  CalendarCheck,
  ClipboardCheck,
  Film,
  Search,
  Trophy,
  Users,
} from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn, formatDateID, getPredicate } from "@/lib/utils";
import { User } from "@/types/genbi";

type StatusFilter = "all" | "high" | "mid" | "low";

export function MonitoringModule() {
  const { state } = useGenbi();
  const [viewTab, setViewTab] = useState<"members" | "divisions">("members");
  const [search, setSearch] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const memberStats = useMemo(() => {
    return state.users.map((u) => {
      const div = state.divisions.find((d) => d.id === u.divisionId);
      const hadirCount = state.attendances.filter(
        (a) =>
          a.userId === u.id &&
          a.status === "hadir" &&
          a.verificationStatus === "approved"
      ).length;
      const taskSubs = state.taskSubmissions.filter((s) => s.userId === u.id);
      const contentTeams = state.contentProjects.filter((cp) =>
        cp.memberIds.includes(u.id)
      );
      const activities = state.activities.filter((act) => act.userId === u.id);
      const prestasiCount = activities.filter(
        (a) => a.type === "prestasi"
      ).length;
      const kesibukanCount = activities.filter(
        (a) => a.type === "kesibukan"
      ).length;

      return {
        user: u,
        divisionName: div?.name ?? "-",
        hadirCount,
        taskCount: taskSubs.length,
        contentCount: contentTeams.length,
        prestasiCount,
        kesibukanCount,
        totalActivities: activities.length,
        predicate: getPredicate(u.points),
      };
    });
  }, [state]);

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

  const divisionChartData = useMemo(() => {
    return state.divisions
      .map((div) => {
        const divUsers = state.users.filter((u) => u.divisionId === div.id);
        const avg =
          divUsers.length > 0
            ? Math.round(
                divUsers.reduce((acc, u) => acc + u.points, 0) / divUsers.length
              )
            : 0;
        return {
          id: div.id,
          name: div.name,
          code: div.code,
          count: divUsers.length,
          avgPoints: avg,
        };
      })
      .sort((a, b) => b.avgPoints - a.avgPoints);
  }, [state.divisions, state.users]);

  const divisionPerformance = useMemo(() => {
    return state.divisions
      .map((div) => {
        const members = memberStats.filter(
          (m) => m.user.divisionId === div.id
        );
        const avgPointsDiv =
          members.length > 0
            ? Math.round(
                members.reduce((acc, m) => acc + m.user.points, 0) /
                  members.length
              )
            : 0;
        const totalHadir = members.reduce((acc, m) => acc + m.hadirCount, 0);
        const totalTasks = members.reduce((acc, m) => acc + m.taskCount, 0);
        const totalActivities = members.reduce(
          (acc, m) => acc + m.totalActivities,
          0
        );
        const highCount = members.filter((m) => m.user.points >= 85).length;
        const lowCount = members.filter((m) => m.user.points < 70).length;
        const topMember = [...members].sort(
          (a, b) => b.user.points - a.user.points
        )[0];

        return {
          division: div,
          memberCount: members.length,
          avgPoints: avgPointsDiv,
          totalHadir,
          totalTasks,
          totalActivities,
          highCount,
          lowCount,
          topMember,
        };
      })
      .sort((a, b) => b.avgPoints - a.avgPoints);
  }, [state.divisions, memberStats]);

  const statusBreakdown = useMemo(() => {
    const total = Math.max(1, state.users.length);
    const high = state.users.filter((u) => u.points >= 85).length;
    const mid = state.users.filter(
      (u) => u.points >= 70 && u.points < 85
    ).length;
    const low = state.users.filter((u) => u.points < 70).length;
    return {
      total: state.users.length,
      items: [
        {
          key: "high" as const,
          label: "Sangat Aktif (≥ 85)",
          count: high,
          pct: Math.round((high / total) * 100),
          color: "#00338D",
          dotCls: "bg-[#00338D]",
        },
        {
          key: "mid" as const,
          label: "Aktif (70–84)",
          count: mid,
          pct: Math.round((mid / total) * 100),
          color: "#10B981",
          dotCls: "bg-emerald-500",
        },
        {
          key: "low" as const,
          label: "Perlu Perhatian (< 70)",
          count: low,
          pct: Math.round((low / total) * 100),
          color: "#E31E24",
          dotCls: "bg-[#E31E24]",
        },
      ],
    };
  }, [state.users]);

  const selectedDetail: User | null =
    state.users.find((u) => u.id === selectedUserId) ?? null;

  const selectedAttendances = selectedDetail
    ? state.attendances.filter(
        (a) =>
          a.userId === selectedDetail.id && a.verificationStatus === "approved"
      )
    : [];
  const selectedTasks = selectedDetail
    ? state.taskSubmissions.filter((s) => s.userId === selectedDetail.id)
    : [];
  const selectedContents = selectedDetail
    ? state.contentProjects.filter((cp) =>
        cp.memberIds.includes(selectedDetail.id)
      )
    : [];
  const selectedActivities = selectedDetail
    ? state.activities.filter((act) => act.userId === selectedDetail.id)
    : [];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Monitoring Anggota GenBI
        </h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Pantau keaktifan, kehadiran, tugas, dan rekam jejak prestasi seluruh
          anggota GenBI Unsil.
        </p>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Anggota</span>
            <Users className="h-4 w-4 text-[#00338D]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
            {state.users.length}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {state.divisions.length} bidang &amp; biro
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Rata-rata Poin</span>
            <Award className="h-4 w-4 text-[#00338D]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-[#00338D]">
            {avgPoints}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Skala keaktifan 0–100
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Prestasi &amp; Kesibukan</span>
            <Trophy className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
            {state.activities.length}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Rekam jejak tercatat
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Perlu Perhatian</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-rose-600">
            {lowActiveCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Poin di bawah 70
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Bar Chart: Rata-rata Poin per Divisi */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Rata-rata Poin per Bidang / Biro
              </h2>
              <p className="text-[11px] text-slate-500">
                Klik batang divisi untuk memfilter daftar anggota di bawah
              </p>
            </div>
            {divisionFilter !== "all" && (
              <button
                type="button"
                onClick={() => setDivisionFilter("all")}
                className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-[#00338D] hover:bg-blue-100 cursor-pointer"
              >
                Reset Divisi
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {divisionChartData.map((div) => {
              const active = divisionFilter === div.id;
              return (
                <button
                  key={div.id}
                  type="button"
                  onClick={() =>
                    setDivisionFilter(active ? "all" : div.id)
                  }
                  className={cn(
                    "block w-full rounded-xl p-1.5 text-left transition-colors cursor-pointer",
                    active ? "bg-blue-50/80" : "hover:bg-slate-50"
                  )}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={cn(
                        "font-semibold",
                        active ? "text-[#00338D]" : "text-slate-700"
                      )}
                    >
                      {div.name}{" "}
                      <span className="font-normal text-slate-400">
                        ({div.count} org)
                      </span>
                    </span>
                    <span className="font-mono font-bold text-[#00338D]">
                      {div.avgPoints} pts
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, div.avgPoints)}%` }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className={cn(
                        "h-full rounded-full",
                        active ? "bg-[#E31E24]" : "bg-[#00338D]"
                      )}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Donut Chart: Distribusi Status Keaktifan */}
        <section className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Distribusi Status Keaktifan
            </h2>
            <p className="text-[11px] text-slate-500">
              Proporsi anggota berdasarkan rentang poin
            </p>
          </div>

          <div className="my-auto flex flex-col items-center gap-5 py-4 sm:flex-row lg:flex-col">
            {/* SVG Donut */}
            <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="14"
                />
                {(() => {
                  const r = 46;
                  const c = 2 * Math.PI * r;
                  const total = Math.max(1, statusBreakdown.total);
                  let offset = 0;
                  return statusBreakdown.items.map((item) => {
                    const segLen = (item.count / total) * c;
                    const dashOffset = -offset;
                    offset += segLen;
                    if (item.count === 0) return null;
                    return (
                      <circle
                        key={item.key}
                        cx="60"
                        cy="60"
                        r={r}
                        fill="none"
                        stroke={item.color}
                        strokeWidth="14"
                        strokeDasharray={`${segLen} ${c - segLen}`}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="butt"
                      />
                    );
                  });
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-extrabold text-slate-900">
                  {statusBreakdown.total}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Anggota
                </span>
              </div>
            </div>

            {/* Interactive Legend */}
            <div className="w-full space-y-2">
              {statusBreakdown.items.map((item) => {
                const active = statusFilter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      setStatusFilter(active ? "all" : item.key)
                    }
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                      active
                        ? "border-[#00338D] bg-blue-50/70"
                        : "border-slate-100 bg-[#FAFAF8] hover:border-slate-200"
                    )}
                  >
                    <span className="flex items-center gap-2 whitespace-nowrap font-semibold text-slate-700">
                      <span
                        className={cn(
                          "h-2.5 w-2.5 shrink-0 rounded-full",
                          item.dotCls
                        )}
                      />
                      {item.label}
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-mono text-xs font-bold text-slate-900">
                      {item.count}{" "}
                      <span className="font-normal text-slate-400">
                        ({item.pct}%)
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Section Tabs: Daftar Anggota vs Performa Tiap Divisi */}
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {divisionPerformance.map((item, idx) => (
            <div
              key={item.division.id}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold",
                        idx === 0
                          ? "bg-[#00338D] text-white"
                          : "bg-slate-100 text-slate-700"
                      )}
                    >
                      #{idx + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {item.division.name}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {item.memberCount} anggota &middot; {item.highCount}{" "}
                        sangat aktif
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-xl font-extrabold text-[#00338D]">
                      {item.avgPoints}
                    </span>
                    <span className="block text-[10px] font-bold text-slate-400">
                      RATA-RATA
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    style={{ width: `${Math.min(100, item.avgPoints)}%` }}
                    className={cn(
                      "h-full rounded-full",
                      idx === 0 ? "bg-[#00338D]" : "bg-blue-500"
                    )}
                  />
                </div>

                {/* 4 Metrics */}
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-[#FAFAF8] p-2.5">
                    <p className="font-mono text-sm font-extrabold text-slate-900">
                      {item.totalHadir}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500">
                      Hadir Event
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FAFAF8] p-2.5">
                    <p className="font-mono text-sm font-extrabold text-slate-900">
                      {item.totalTasks}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500">
                      Tugas Selesai
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FAFAF8] p-2.5">
                    <p className="font-mono text-sm font-extrabold text-slate-900">
                      {item.totalActivities}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500">
                      Rekam Jejak
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="text-[11px] text-slate-600">
                  {item.topMember ? (
                    <>
                      Top:{" "}
                      <strong className="text-slate-900">
                        {item.topMember.user.fullName}
                      </strong>{" "}
                      ({item.topMember.user.points} pts)
                    </>
                  ) : (
                    "Belum ada anggota"
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDivisionFilter(item.division.id);
                    setViewTab("members");
                  }}
                  className="text-xs font-bold text-[#00338D] hover:underline cursor-pointer"
                >
                  Lihat Anggota &rarr;
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Filter Bar */}
      <div className="flex flex-col gap-2.5 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, NPM, atau prodi..."
            className="w-full rounded-full border border-slate-200 bg-[#FAFAF8] py-2 pr-4 pl-10 text-xs text-slate-800 focus:border-[#00338D] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={divisionFilter}
          onChange={(e) => setDivisionFilter(e.target.value)}
          className="rounded-full border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-[#00338D] focus:outline-none"
        >
          <option value="all">Semua Divisi</option>
          {state.divisions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="rounded-full border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-[#00338D] focus:outline-none"
        >
          <option value="all">Semua Status</option>
          <option value="high">Sangat Aktif (&ge; 85)</option>
          <option value="mid">Aktif (70–84)</option>
          <option value="low">Perlu Perhatian (&lt; 70)</option>
        </select>
      </div>

      {/* Member Monitoring Cards */}
      {filteredMembers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          Tidak ada anggota yang sesuai dengan filter pencarian.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredMembers.map((item) => {
            const { user } = item;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => setSelectedUserId(user.id)}
                className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-200/80 bg-white p-5 text-left shadow-2xs transition-all hover:border-[#00338D]/40 hover:shadow-sm cursor-pointer"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-xs font-extrabold text-[#00338D]">
                      {user.avatarInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {user.fullName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {item.divisionName} &middot; NPM {user.nim}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="font-mono text-lg font-extrabold text-[#00338D]">
                      {user.points}
                    </span>
                    <span className="block text-[10px] font-bold text-slate-400">
                      POIN
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 font-bold",
                      item.predicate.tone === "emerald"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.predicate.tone === "blue"
                        ? "bg-blue-100 text-[#00338D]"
                        : item.predicate.tone === "amber"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-100 text-slate-700"
                    )}
                  >
                    {item.predicate.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
                    <CalendarCheck className="h-3 w-3 text-[#00338D]" />
                    {item.hadirCount} Hadir
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
                    <ClipboardCheck className="h-3 w-3 text-emerald-600" />
                    {item.taskCount} Tugas
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
                    <Film className="h-3 w-3 text-blue-600" />
                    {item.contentCount} Team
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
                    <Trophy className="h-3 w-3 text-amber-600" />
                    {item.prestasiCount} Prestasi &middot; {item.kesibukanCount}{" "}
                    Kesibukan
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
        </>
      )}

      {/* Detail Member Modal */}
      <ResponsiveModal
        open={Boolean(selectedDetail)}
        onClose={() => setSelectedUserId(null)}
        title={selectedDetail?.fullName ?? "Detail Anggota"}
        subtitle={
          selectedDetail
            ? `${
                state.divisions.find((d) => d.id === selectedDetail.divisionId)
                  ?.name ?? ""
              } • NPM ${selectedDetail.nim} • ${selectedDetail.prodi}`
            : undefined
        }
        size="lg"
      >
        {selectedDetail && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3">
                <p className="font-mono text-xl font-extrabold text-[#00338D]">
                  {selectedDetail.points}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  Poin Keaktifan
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3">
                <p className="font-mono text-xl font-extrabold text-slate-900">
                  {selectedAttendances.length}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  Event Diikuti
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3">
                <p className="font-mono text-xl font-extrabold text-slate-900">
                  {selectedTasks.length}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  Tugas Dikirim
                </p>
              </div>
            </div>

            {/* Rekam Jejak */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Rekam Jejak Prestasi &amp; Kesibukan ({selectedActivities.length})
              </h3>
              <div className="mt-2 space-y-2">
                {selectedActivities.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-slate-200 py-4 text-center text-xs text-slate-400">
                    Belum ada rekam jejak tercatat.
                  </p>
                ) : (
                  selectedActivities.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3"
                    >
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                          act.type === "prestasi"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-[#00338D]"
                        )}
                      >
                        {act.type === "prestasi" ? (
                          <Trophy className="h-4 w-4" />
                        ) : (
                          <Briefcase className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900">
                          {act.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {act.categoryOrLevel}
                          {act.organizer ? ` · ${act.organizer}` : ""} &middot;{" "}
                          {act.periodOrYear}
                        </p>
                        {act.proofImageUrl && (
                          <img
                            src={act.proofImageUrl}
                            alt={act.title}
                            className="mt-2 h-20 w-32 rounded-xl border border-slate-200 object-cover"
                          />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Team Konten */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Team Konten ({selectedContents.length})
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedContents.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Belum tergabung di team konten.
                  </p>
                ) : (
                  selectedContents.map((cp) => (
                    <span
                      key={cp.id}
                      className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-[#00338D]"
                    >
                      {cp.teamName}
                      {cp.theme ? ` — ${cp.theme}` : ""}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Riwayat Event */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Kehadiran Event Terakhir ({selectedAttendances.length})
              </h3>
              <div className="mt-2 space-y-1.5">
                {selectedAttendances.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Belum ada catatan kehadiran.
                  </p>
                ) : (
                  selectedAttendances.slice(0, 4).map((att) => {
                    const ev = state.events.find((e) => e.id === att.eventId);
                    return (
                      <div
                        key={att.id}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#FAFAF8] px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-slate-800">
                          {ev?.title ?? "Event GenBI"}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatDateID(att.submittedAt)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </ResponsiveModal>
    </div>
  );
}
