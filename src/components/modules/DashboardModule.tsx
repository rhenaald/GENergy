"use client";

import React from "react";
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  ClipboardList,
  Crown,
  Film,
  Flame,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { AnimatedNumber } from "@/components/ui/skiper";
import {
  canViewContentProject,
  canViewEvent,
  canViewTask,
  cn,
  formatDateID,
  getPredicate,
} from "@/lib/utils";
import { Role } from "@/types/genbi";

export type MainTab =
  | "dashboard"
  | "events"
  | "tasks"
  | "content"
  | "rapor"
  | "monitoring"
  | "profile";

const DEC_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function DashboardModule({
  onNavigate,
  onOpenSearch,
}: {
  onNavigate: (tab: MainTab) => void;
  onOpenSearch?: () => void;
}) {
  const { state, currentUser, updateUserRole, resetDemoData } = useGenbi();

  const predicate = getPredicate(currentUser.points);
  const currentDivision = state.divisions.find(
    (d) => d.id === currentUser.divisionId
  );

  const allRankedUsers = [...state.users].sort((a, b) => b.points - a.points);
  const sortedUsers = allRankedUsers.slice(0, 10);

  const topThree = sortedUsers.slice(0, 3);
  const restUsers = sortedUsers.slice(3);
  const maxPoints = Math.max(100, sortedUsers[0]?.points ?? 100);

  const myRank =
    allRankedUsers.findIndex((u) => u.id === currentUser.id) + 1;

  const visibleEvents = state.events.filter((ev) =>
    canViewEvent(ev, currentUser)
  );
  const visibleTasks = state.tasks.filter((t) => canViewTask(t, currentUser));

  // Actionable "Fokus Terdekat" items
  const openEventsToAttend = visibleEvents.filter(
    (ev) =>
      ev.attendanceOpen &&
      !state.attendances.some(
        (a) => a.eventId === ev.id && a.userId === currentUser.id
      )
  );
  const pendingTasks = visibleTasks.filter(
    (t) =>
      !state.taskSubmissions.some(
        (s) => s.taskId === t.id && s.userId === currentUser.id
      )
  );
  const visibleContentProjects = state.contentProjects.filter((cp) =>
    canViewContentProject(cp, currentUser)
  );
  const activeContent = visibleContentProjects.filter(
    (cp) => cp.status !== "completed"
  );

  // Map December 2026 events by day number
  const eventsByDay = new Map<number, typeof state.events>();
  visibleEvents.forEach((ev) => {
    const d = new Date(ev.eventDate);
    if (d.getMonth() === 11 && d.getFullYear() === 2026) {
      const day = d.getDate();
      eventsByDay.set(day, [...(eventsByDay.get(day) ?? []), ev]);
    }
  });

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Mobile Native-Style Header (Single Greeting, no duplicate headline) */}
      <div className="flex items-center justify-between md:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-xs font-extrabold text-[#00338D]">
            {currentUser.avatarInitials}
          </div>
          <div className="leading-tight">
            <p className="text-[11px] font-medium text-slate-500">
              Selamat datang,
            </p>
            <p className="text-sm font-bold text-slate-900">
              {currentUser.fullName}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Agenda Event"
          onClick={() => onNavigate("events")}
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs"
        >
          <Bell className="h-4 w-4" />
          {openEventsToAttend.length > 0 && (
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#00338D]" />
          )}
        </button>
      </div>

      {/* Row 1: Compact Gradient Greeting + Big Points (Left) & Slim Fokus Terdekat (Right) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Clean GenBI Blue Gradient Greeting + Larger Progress Ring */}
        <div className="relative flex items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#001845] via-[#00338D] to-[#1D4ED8] px-6 py-5 text-white shadow-xs lg:col-span-6">
          <div className="min-w-0">
            <p className="hidden text-xs font-medium text-blue-100 md:block">
              Selamat datang kembali,
            </p>
            <h1 className="mt-0.5 hidden truncate text-xl font-extrabold tracking-tight md:block sm:text-2xl">
              {currentUser.fullName}
            </h1>
            <h2 className="text-xl font-extrabold tracking-tight text-white md:hidden">
              Kartu Keaktifan
            </h2>
            <p className="mt-0.5 truncate text-xs text-blue-100/90">
              {currentDivision?.name} &middot; NPM {currentUser.nim}
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                #{myRank} dari {state.users.length}
              </span>
              <span className="rounded-full bg-[#E31E24] px-2.5 py-0.5 text-[10px] font-bold text-white">
                {predicate.label}
              </span>
              <button
                type="button"
                onClick={() => onNavigate("rapor")}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#00338D] transition-transform hover:scale-105 cursor-pointer"
              >
                <span>Rapor</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("content")}
                className="inline-flex items-center gap-1.5 rounded-full bg-lime-300 px-3 py-1 text-[10px] font-bold text-slate-900 shadow-2xs transition-transform hover:scale-105 hover:bg-lime-200 cursor-pointer"
              >
                <span>Lanjutkan ke kelompokku</span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>

          {/* Big Bold Points Display (No Ring Chart) */}
          <div className="shrink-0 text-right">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-200">
              Poin Keaktifan
            </p>
            <div className="mt-0.5 flex items-baseline justify-end gap-1">
              <AnimatedNumber
                value={currentUser.points}
                className="text-5xl font-extrabold leading-none tracking-tight text-white sm:text-6xl"
              />
              <span className="text-xs font-semibold text-blue-200">
                / 100
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Search Pill Placed Below Hero Card */}
        {onOpenSearch && (
          <div className="md:hidden">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-500 shadow-2xs active:scale-[0.99] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Search className="h-4 w-4 text-[#00338D]" />
                <span>Cari cepat event, tugas, atau tim...</span>
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                Cari
              </span>
            </button>
          </div>
        )}

        {/* Right: Slim Fokus Terdekat */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs lg:col-span-6">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 text-[#E31E24]">
              <Flame className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Fokus Terdekat
            </h2>
          </div>

          <div className="mt-2.5 space-y-1.5">
            {openEventsToAttend.slice(0, 1).map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/50 px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#00338D]" />
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {ev.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("events")}
                  className="shrink-0 rounded-full bg-[#00338D] px-3 py-1 text-[10px] font-bold text-white hover:bg-[#E31E24] cursor-pointer"
                >
                  Absen
                </button>
              </div>
            ))}

            {pendingTasks.slice(0, 1).map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-[#FAFAF8] px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <ClipboardList className="h-3.5 w-3.5 shrink-0 text-[#E31E24]" />
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {t.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("tasks")}
                  className="shrink-0 rounded-full border border-slate-300 bg-white px-3 py-1 text-[10px] font-bold text-slate-800 hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
                >
                  Kerjakan
                </button>
              </div>
            ))}

            {activeContent.slice(0, 1).map((cp) => (
              <div
                key={cp.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-[#FAFAF8] px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Film className="h-3.5 w-3.5 shrink-0 text-[#00338D]" />
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {cp.teamName}: {cp.theme}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("content")}
                  className="shrink-0 rounded-full border border-slate-300 bg-white px-3 py-1 text-[10px] font-bold text-slate-800 hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
                >
                  Buka
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Row 2: Visual Podium + Leaderboard (Left) & Mini Calendar + Content Progress (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Top 3 Podium + Progress Bar Leaderboard */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Podium &amp; Leaderboard Keaktifan
              </h2>
              <p className="text-xs text-slate-500">
                3 besar anggota paling aktif periode berjalan
              </p>
            </div>

            <span className="rounded-full border border-slate-200 bg-[#FAFAF8] px-3 py-1 text-[11px] font-semibold text-slate-600">
              Top 10 Anggota
            </span>
          </div>

          {/* Visual Top 3 Podium (#2 - #1 - #3) */}
          {topThree.length > 0 && (
            <div className="mt-5 grid grid-cols-3 items-end gap-2.5 sm:gap-3">
              {/* Rank #2 */}
              {topThree[1] && (
                <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-[#FAFAF8] p-3 text-center">
                  <span className="font-mono text-[10px] font-bold text-slate-400">
                    #2
                  </span>
                  <div className="mt-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-800">
                    {topThree[1].avatarInitials}
                  </div>
                  <p className="mt-2 w-full truncate text-xs font-bold text-slate-900">
                    {topThree[1].fullName}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-extrabold text-[#00338D]">
                    {topThree[1].points} pts
                  </p>
                </div>
              )}

              {/* Rank #1 Elevated */}
              {topThree[0] && (
                <div className="flex flex-col items-center rounded-2xl bg-[#00338D] p-4 text-center text-white shadow-sm">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E31E24] text-white">
                    <Crown className="h-3.5 w-3.5" />
                  </span>
                  <div className="mt-2 flex h-12 w-12 items-center justify-center rounded-full bg-white text-sm font-extrabold text-[#00338D]">
                    {topThree[0].avatarInitials}
                  </div>
                  <p className="mt-2 w-full truncate text-xs font-bold text-white">
                    {topThree[0].fullName}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-blue-200">
                    {topThree[0].points} pts
                  </p>
                </div>
              )}

              {/* Rank #3 */}
              {topThree[2] && (
                <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-[#FAFAF8] p-3 text-center">
                  <span className="font-mono text-[10px] font-bold text-amber-700">
                    #3
                  </span>
                  <div className="mt-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-900">
                    {topThree[2].avatarInitials}
                  </div>
                  <p className="mt-2 w-full truncate text-xs font-bold text-slate-900">
                    {topThree[2].fullName}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-extrabold text-[#00338D]">
                    {topThree[2].points} pts
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Remaining Ranks with Progress Bars */}
          <div className="mt-4 space-y-2">
            {restUsers.map((user, idx) => {
              const rank = idx + 4;
              const div = state.divisions.find((d) => d.id === user.divisionId);
              const isMe = user.id === currentUser.id;
              const pct = Math.round((user.points / maxPoints) * 100);
              return (
                <div
                  key={user.id}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors",
                    isMe
                      ? "border-[#00338D]/30 bg-blue-50/70"
                      : "border-slate-100 bg-[#FAFAF8]"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="w-5 font-mono text-xs font-bold text-slate-400">
                      #{rank}
                    </span>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00338D] text-[10px] font-bold text-white">
                      {user.avatarInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {user.fullName}
                        {isMe && (
                          <span className="ml-1.5 rounded-full bg-[#00338D] px-2 py-0.5 text-[9px] font-bold text-white">
                            Anda
                          </span>
                        )}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {div?.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-slate-200 sm:block">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-[#00338D]"
                      />
                    </div>
                    <span className="w-14 text-right font-mono text-xs font-bold text-[#00338D]">
                      {user.points} pts
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Mini Kalender Event + Progres Team Konten */}
        <div className="space-y-6 lg:col-span-5">
          {/* Mini Kalender Bulan Ini */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Jadwal Bulan Ini
                </h2>
                <p className="text-[11px] text-slate-500">Desember 2026</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("events")}
                className="text-xs font-semibold text-[#00338D] hover:underline cursor-pointer"
              >
                Semua Event &rarr;
              </button>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((w) => (
                <span
                  key={w}
                  className="py-1 font-mono text-[10px] font-semibold text-slate-400"
                >
                  {w}
                </span>
              ))}
              {/* Dec 1, 2026 is Tuesday -> 1 empty offset */}
              <span />
              {DEC_DAYS.map((day) => {
                const dayEvents = eventsByDay.get(day) ?? [];
                const isToday = day === 27;
                const hasBI = dayEvents.some((e) => e.category === "bi");
                const hasGenbi = dayEvents.some((e) => e.category === "genbi");
                const hasBidang = dayEvents.some((e) => e.category === "bidang");

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => dayEvents.length > 0 && onNavigate("events")}
                    title={dayEvents.map((e) => e.title).join(", ")}
                    className={cn(
                      "relative flex h-8 flex-col items-center justify-center rounded-xl text-[11px] font-semibold transition-colors",
                      isToday
                        ? "bg-[#00338D] text-white"
                        : dayEvents.length > 0
                        ? "bg-blue-50/70 text-[#00338D] hover:bg-blue-100 cursor-pointer"
                        : "text-slate-600"
                    )}
                  >
                    <span>{day}</span>
                    {dayEvents.length > 0 && (
                      <span className="mt-0.5 flex gap-0.5">
                        {hasBI && (
                          <span className="h-1 w-1 rounded-full bg-[#E31E24]" />
                        )}
                        {hasGenbi && (
                          <span className="h-1 w-1 rounded-full bg-[#00338D]" />
                        )}
                        {hasBidang && (
                          <span className="h-1 w-1 rounded-full bg-indigo-500" />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[10px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#E31E24]" /> BI
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#00338D]" /> GenBI
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-indigo-500" /> Bidang
              </span>
            </div>
          </section>

          {/* Progres Team Konten */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Progres Team Konten
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("content")}
                className="text-xs font-semibold text-[#00338D] hover:underline cursor-pointer"
              >
                Kelola &rarr;
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {visibleContentProjects.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-200 bg-[#FAFAF8] p-4 text-center text-xs text-slate-500">
                  Belum ada team konten yang ditugaskan kepada Anda.
                </p>
              ) : (
                visibleContentProjects.slice(0, 3).map((cp) => {
                const progress =
                  cp.status === "completed"
                    ? 100
                    : cp.status === "content_submitted"
                    ? 85
                    : cp.status === "brief_acc"
                    ? 65
                    : cp.status === "review_brief"
                    ? 40
                    : 20;

                return (
                  <div
                    key={cp.id}
                    onClick={() => onNavigate("content")}
                    className="rounded-2xl border border-slate-100 bg-[#FAFAF8] p-3.5 transition-colors hover:border-slate-300 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#00338D]">
                        {cp.teamName}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-slate-500">
                        {progress}%
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-700">
                      {cp.theme}
                    </p>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        style={{ width: `${progress}%` }}
                        className={cn(
                          "h-full rounded-full",
                          cp.status === "brief_acc" || cp.status === "completed"
                            ? "bg-emerald-500"
                            : "bg-[#00338D]"
                        )}
                      />
                    </div>
                  </div>
                );
              })
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Super User Role Control */}
      {currentUser.role === "super_user" && (
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#00338D]" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Kontrol Super User
                </h2>
                <p className="text-xs text-slate-500">
                  Kelola role anggota menjadi Admin / Kepala Bidang atau reset
                  data demo.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {state.users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-[#FAFAF8] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {u.fullName}
                  </p>
                  <p className="text-[11px] text-slate-500">{u.nim}</p>
                </div>
                <select
                  value={u.role}
                  disabled={u.id === currentUser.id}
                  onChange={(e) => updateUserRole(u.id, e.target.value as Role)}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 disabled:opacity-60"
                >
                  <option value="super_user">Super User</option>
                  <option value="admin">Admin / Kabid</option>
                  <option value="anggota">Anggota</option>
                </select>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
