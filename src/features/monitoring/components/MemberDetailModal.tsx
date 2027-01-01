"use client";

import Image from "next/image";
import { Briefcase, Trophy } from "lucide-react";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn, formatDateID } from "@/lib/utils";
import type {
  ActivityRecord,
  Attendance,
  ContentProject,
  GenbiEvent,
  TaskSubmission,
  User,
} from "@/types/genbi";

interface MemberDetailModalProps {
  user: User | null;
  divisionName?: string;
  attendances: Attendance[];
  events: GenbiEvent[];
  tasks: TaskSubmission[];
  contents: ContentProject[];
  activities: ActivityRecord[];
  onClose: () => void;
}

export function MemberDetailModal({
  user,
  divisionName,
  attendances,
  events,
  tasks,
  contents,
  activities,
  onClose,
}: MemberDetailModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(user)}
      onClose={onClose}
      title={user?.fullName ?? "Detail Anggota"}
      subtitle={
        user
          ? `${divisionName ?? ""} • NPM ${user.nim} • ${user.prodi}`
          : undefined
      }
      size="lg"
    >
      {user && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3">
              <p className="font-mono text-xl font-extrabold text-[#00338D]">
                {user.points}
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Poin Keaktifan
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3">
              <p className="font-mono text-xl font-extrabold text-slate-900">
                {attendances.length}
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Event Diikuti
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3">
              <p className="font-mono text-xl font-extrabold text-slate-900">
                {tasks.length}
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Tugas Dikirim
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Rekam Jejak Prestasi &amp; Kesibukan ({activities.length})
            </h3>
            <div className="mt-2 space-y-2">
              {activities.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-200 py-4 text-center text-xs text-slate-400">
                  Belum ada rekam jejak tercatat.
                </p>
              ) : (
                activities.map((act) => (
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
                        <Image
                          src={act.proofImageUrl}
                          alt={act.title}
                          width={128}
                          height={80}
                          unoptimized
                          className="mt-2 h-20 w-32 rounded-xl border border-slate-200 object-cover"
                        />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Team Konten ({contents.length})
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {contents.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Belum tergabung di team konten.
                </p>
              ) : (
                contents.map((cp) => (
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

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Kehadiran Event Terakhir ({attendances.length})
            </h3>
            <div className="mt-2 space-y-1.5">
              {attendances.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Belum ada catatan kehadiran.
                </p>
              ) : (
                attendances.slice(0, 4).map((att) => {
                  const ev = events.find((e) => e.id === att.eventId);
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
  );
}
