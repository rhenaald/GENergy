"use client";

import {
  CalendarCheck,
  ClipboardCheck,
  Film,
  Search,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Division } from "@/types/genbi";
import type { MemberStatItem, StatusFilter } from "../types/monitoring.types";

interface MemberListPanelProps {
  divisions: Division[];
  members: MemberStatItem[];
  search: string;
  divisionFilter: string;
  statusFilter: StatusFilter;
  onSearchChange: (value: string) => void;
  onDivisionFilterChange: (value: string) => void;
  onStatusFilterChange: (value: StatusFilter) => void;
  onSelectUser: (userId: string) => void;
}

export function MemberListPanel({
  divisions,
  members,
  search,
  divisionFilter,
  statusFilter,
  onSearchChange,
  onDivisionFilterChange,
  onStatusFilterChange,
  onSelectUser,
}: MemberListPanelProps) {
  return (
    <>
      <div className="flex flex-col gap-2.5 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama, NPM, atau prodi..."
            className="w-full rounded-full border border-slate-200 bg-[#FAFAF8] py-2 pr-4 pl-10 text-xs text-slate-800 focus:border-[#00338D] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={divisionFilter}
          onChange={(e) => onDivisionFilterChange(e.target.value)}
          className="rounded-full border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-[#00338D] focus:outline-none"
        >
          <option value="all">Semua Divisi</option>
          {divisions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value as StatusFilter)}
          className="rounded-full border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-[#00338D] focus:outline-none"
        >
          <option value="all">Semua Status</option>
          <option value="high">Sangat Aktif (&ge; 85)</option>
          <option value="mid">Aktif (70–84)</option>
          <option value="low">Perlu Perhatian (&lt; 70)</option>
        </select>
      </div>

      {members.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          Tidak ada anggota yang sesuai dengan filter pencarian.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {members.map((item) => {
            const { user } = item;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => onSelectUser(user.id)}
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
  );
}
