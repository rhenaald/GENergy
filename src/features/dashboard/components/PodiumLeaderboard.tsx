"use client";

import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Division, User } from "@/types/genbi";

interface PodiumLeaderboardProps {
  topThree: User[];
  restUsers: User[];
  divisions: Division[];
  currentUserId: string;
  maxPoints: number;
}

export function PodiumLeaderboard({
  topThree,
  restUsers,
  divisions,
  currentUserId,
  maxPoints,
}: PodiumLeaderboardProps) {
  return (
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
          const div = divisions.find((d) => d.id === user.divisionId);
          const isMe = user.id === currentUserId;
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
  );
}
