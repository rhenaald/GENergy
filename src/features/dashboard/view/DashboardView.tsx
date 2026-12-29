"use client";

import { Search } from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import {
  canViewContentProject,
  canViewEvent,
  canViewTask,
  getPredicate,
} from "@/lib/utils";
import type { MainTab } from "@/types/shared";
import { ContentProgressCard } from "../components/ContentProgressCard";
import { DashboardMobileHeader } from "../components/DashboardMobileHeader";
import { FocusTodayCard } from "../components/FocusTodayCard";
import { MiniCalendarCard } from "../components/MiniCalendarCard";
import { PodiumLeaderboard } from "../components/PodiumLeaderboard";
import { PointsHeroCard } from "../components/PointsHeroCard";
import { SuperUserRoleControl } from "../components/SuperUserRoleControl";

interface DashboardViewProps {
  onNavigate: (tab: MainTab) => void;
  onOpenSearch?: () => void;
}

export function DashboardView({ onNavigate, onOpenSearch }: DashboardViewProps) {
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

  return (
    <div className="space-y-5 sm:space-y-6">
      <DashboardMobileHeader
        currentUser={currentUser}
        hasOpenEvents={openEventsToAttend.length > 0}
        onNavigate={onNavigate}
      />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <PointsHeroCard
          currentUser={currentUser}
          divisionName={currentDivision?.name}
          myRank={myRank}
          totalUsers={state.users.length}
          predicateLabel={predicate.label}
          onNavigate={onNavigate}
        />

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

        <FocusTodayCard
          openEventsToAttend={openEventsToAttend}
          pendingTasks={pendingTasks}
          activeContent={activeContent}
          onNavigate={onNavigate}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <PodiumLeaderboard
          topThree={topThree}
          restUsers={restUsers}
          divisions={state.divisions}
          currentUserId={currentUser.id}
          maxPoints={maxPoints}
        />

        <div className="space-y-6 lg:col-span-5">
          <MiniCalendarCard events={visibleEvents} onNavigate={onNavigate} />
          <ContentProgressCard
            projects={visibleContentProjects}
            onNavigate={onNavigate}
          />
        </div>
      </div>

      {currentUser.role === "super_user" && (
        <SuperUserRoleControl
          users={state.users}
          currentUserId={currentUser.id}
          onUpdateRole={updateUserRole}
          onResetDemo={resetDemoData}
        />
      )}
    </div>
  );
}
