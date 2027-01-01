"use client";

import { Calendar, Clock, Lock, MapPin, Unlock } from "lucide-react";
import { cn, formatDateTimeID } from "@/lib/utils";
import type { Attendance, GenbiEvent } from "@/types/genbi";

interface EventCardProps {
  event: GenbiEvent;
  divisionName?: string;
  myAttendance?: Attendance;
  isManager: boolean;
  onToggleAttendance: (eventId: string) => void;
  onOpenAttendanceForm: (eventId: string) => void;
}

export function EventCard({
  event,
  divisionName,
  myAttendance,
  isManager,
  onToggleAttendance,
  onOpenAttendanceForm,
}: EventCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
              event.category === "bi" && "bg-rose-50 text-[#E31E24]",
              event.category === "genbi" && "bg-blue-50 text-[#00338D]",
              event.category === "bidang" && "bg-indigo-50 text-indigo-700"
            )}
          >
            {event.category === "bi"
              ? "Bank Indonesia"
              : event.category === "genbi"
              ? "GenBI"
              : divisionName ?? "Bidang"}
          </span>

          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] font-bold text-[#00338D]">
              +{event.pointsReward} pts
            </span>

            {isManager && (
              <button
                type="button"
                onClick={() => onToggleAttendance(event.id)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold cursor-pointer",
                  event.attendanceOpen
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border border-slate-200 bg-slate-100 text-slate-600"
                )}
              >
                {event.attendanceOpen ? (
                  <>
                    <Unlock className="h-3 w-3" /> Dibuka
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" /> Ditutup
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
          {event.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          {event.description}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-[#00338D]" />
            <span>{formatDateTimeID(event.eventDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-[#E31E24]" />
            <span>{event.location}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        {myAttendance ? (
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-[#FAFAF8] px-3.5 py-2.5">
            <div>
              <p className="text-xs font-semibold text-slate-800">
                Status:{" "}
                <span className="uppercase">{myAttendance.status}</span>
              </p>
              <p className="text-[11px] text-slate-500">
                Bukti: {myAttendance.proofFileName}
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
              Tercatat
            </span>
          </div>
        ) : event.attendanceOpen ? (
          <button
            type="button"
            onClick={() => onOpenAttendanceForm(event.id)}
            className="w-full rounded-full bg-[#00338D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#E31E24] cursor-pointer"
          >
            Isi Form Kehadiran
          </button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-[#FAFAF8] py-2 text-xs font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            <span>Absensi sedang ditutup</span>
          </div>
        )}
      </div>
    </div>
  );
}
