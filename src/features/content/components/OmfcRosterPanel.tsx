"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Film, Search, Users, X } from "lucide-react";
import { cn, formatDateID } from "@/lib/utils";
import type { ContentProject, User } from "@/types/genbi";
import type { ContentFilter } from "../types/content.types";
import { getContentStatusBadge } from "../utils/content.utils";
import { ContentFilterTabs } from "./ContentFilterTabs";

interface OmfcRosterPanelProps {
  visibleProjects: ContentProject[];
  filteredProjects: ContentProject[];
  users: User[];
  currentUserId: string;
  isManager: boolean;
  filter: ContentFilter;
  onFilterChange: (filter: ContentFilter) => void;
  onSelectProject: (project: ContentProject) => void;
}

export function OmfcRosterPanel({
  visibleProjects,
  filteredProjects,
  users,
  currentUserId,
  isManager,
  filter,
  onFilterChange,
  onSelectProject,
}: OmfcRosterPanelProps) {
  const [search, setSearch] = useState("");

  const rosterProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return filteredProjects;
    return filteredProjects.filter((cp) => {
      const memberNames = users
        .filter((u) => cp.memberIds.includes(u.id))
        .map((u) => u.fullName.toLowerCase())
        .join(" ");
      return (
        cp.teamName.toLowerCase().includes(q) ||
        cp.theme.toLowerCase().includes(q) ||
        memberNames.includes(q)
      );
    });
  }, [filteredProjects, search, users]);

  return (
    <div className="space-y-4">
      {isManager && (
        <ContentFilterTabs
          visibleProjects={visibleProjects}
          currentUserId={currentUserId}
          activeFilter={filter}
          onFilterChange={onFilterChange}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kelompok, tema, atau nama anggota..."
            aria-label="Cari kelompok konten"
            className="w-full rounded-full border border-slate-200 bg-white py-2 pr-9 pl-9 text-xs text-slate-900 shadow-2xs focus:border-[#00338D] focus:outline-none"
          />
          {search && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <span className="font-mono text-[11px] font-semibold text-slate-500">
          {rosterProjects.length} kelompok
        </span>
      </div>

      {rosterProjects.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <Film className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2.5 text-sm font-bold text-slate-700">
            Belum ada kelompok yang cocok
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isManager
              ? "Klik 'Bentuk Team' atau 'Generate Banyak Team' untuk membuat kelompok baru."
              : "Coba kata kunci lain atau tunggu pembagian kelompok dari BM."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {rosterProjects.map((cp, idx) => {
            const badge = getContentStatusBadge(cp.status);
            const members = users.filter((u) => cp.memberIds.includes(u.id));
            const klpNumber = String(idx + 1).padStart(2, "0");
            const previewNames = members
              .slice(0, 3)
              .map((m) => m.fullName)
              .join(" · ");
            const extraCount = Math.max(0, members.length - 3);

            return (
              <button
                key={cp.id}
                type="button"
                onClick={() => onSelectProject(cp)}
                className="group flex w-full cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-2xs transition-all hover:border-[#00338D]/40 hover:shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-blue-50 text-[#00338D]">
                    <span className="font-mono text-[9px] font-bold uppercase leading-none text-blue-500">
                      KLP
                    </span>
                    <span className="mt-0.5 font-mono text-base font-extrabold leading-none">
                      {klpNumber}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {cp.theme || `${cp.teamName} (Tema menyusul)`}
                      </h3>
                      <span className="font-mono text-[10px] font-bold uppercase text-slate-400">
                        {cp.teamName}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {cp.briefDeadline
                        ? `Brief: ${formatDateID(cp.briefDeadline)}`
                        : "Brief menyusul"}
                      {cp.bmEvaluation
                        ? ` · Nilai BM: ${cp.bmEvaluation.finalScore}`
                        : ""}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-600">
                      <Users className="mr-1 inline h-3 w-3 text-slate-400" />
                      {previewNames}
                      {extraCount > 0 ? ` + ${extraCount} anggota` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-xs font-bold text-slate-900">
                      {cp.contentDeadline
                        ? formatDateID(cp.contentDeadline)
                        : "Jadwal menyusul"}
                    </p>
                    <span
                      className={cn(
                        "mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                        badge.cls
                      )}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#00338D]" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
