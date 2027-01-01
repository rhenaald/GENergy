"use client";

import Image from "next/image";
import { Award, Briefcase, Plus, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ActivityRecord, Division, User } from "@/types/genbi";

interface RaporSummaryCardProps {
  targetUser: User;
  division?: Division;
  predicateLabel: string;
  attendanceCount: number;
  taskCount: number;
  contentCount: number;
  activities: ActivityRecord[];
  canAddActivity: boolean;
  onAddClick: () => void;
}

export function RaporSummaryCard({
  targetUser,
  division,
  predicateLabel,
  attendanceCount,
  taskCount,
  contentCount,
  activities,
  canAddActivity,
  onAddClick,
}: RaporSummaryCardProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-blue-700">
            RAPOR EVALUASI ANGGOTA &middot; GENBI UNSIL
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
            {targetUser.fullName}
          </h2>
          <p className="text-xs text-slate-600">
            NIM {targetUser.nim} &middot; {targetUser.prodi} &middot;{" "}
            {division?.name}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-3 text-right">
          <p className="font-mono text-[10px] font-semibold uppercase text-blue-800">
            Total Poin Keaktifan
          </p>
          <p className="text-3xl font-extrabold text-blue-700">
            {targetUser.points} pts
          </p>
          <p className="text-[11px] font-bold text-emerald-700">
            {predicateLabel}
          </p>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs text-slate-500">Event Hadir</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {attendanceCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs text-slate-500">Tugas Selesai</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{taskCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs text-slate-500">Proyek Konten</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {contentCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs text-slate-500">Kesibukan &amp; Prestasi</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {activities.length}
          </p>
        </div>
      </div>

      {/* Kesibukan & Prestasi List */}
      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Rekam Jejak Kesibukan &amp; Prestasi
          </h3>
          {canAddActivity && (
            <button
              type="button"
              onClick={onAddClick}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 no-print cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Data
            </button>
          )}
        </div>

        <div className="mt-3 space-y-2">
          {activities.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
              Belum ada data kesibukan atau prestasi tercatat.
            </p>
          ) : (
            activities.map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl",
                      act.type === "prestasi"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-blue-100 text-blue-700"
                    )}
                  >
                    {act.type === "prestasi" ? (
                      <Trophy className="h-4 w-4" />
                    ) : (
                      <Briefcase className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {act.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {act.categoryOrLevel}
                      {act.organizer ? ` · ${act.organizer}` : ""} &middot;{" "}
                      {act.periodOrYear}
                      {act.fileName ? ` · Foto: ${act.fileName}` : ""}
                    </p>
                    {act.proofImageUrl && (
                      <Image
                        src={act.proofImageUrl}
                        alt={`Bukti ${act.title}`}
                        width={96}
                        height={64}
                        unoptimized
                        className="mt-2 h-16 w-24 rounded-lg border border-slate-200 object-cover"
                      />
                    )}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  <Award className="h-3 w-3" />
                  Tercatat
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
