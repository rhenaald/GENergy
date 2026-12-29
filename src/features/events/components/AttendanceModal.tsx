"use client";

import { useState, type FormEvent } from "react";
import { FileUp } from "lucide-react";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
import type { GenbiEvent } from "@/types/genbi";

interface AttendanceModalProps {
  event: GenbiEvent | null;
  fallbackInitials: string;
  onClose: () => void;
  onSubmit: (payload: {
    eventId: string;
    status: "hadir" | "izin" | "sakit";
    notes: string;
    proofFileName: string;
  }) => void;
}

export function AttendanceModal({
  event,
  fallbackInitials,
  onClose,
  onSubmit,
}: AttendanceModalProps) {
  const [attStatus, setAttStatus] = useState<"hadir" | "izin" | "sakit">(
    "hadir"
  );
  const [attNotes, setAttNotes] = useState("");
  const [attFileName, setAttFileName] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!event) return;
    onSubmit({
      eventId: event.id,
      status: attStatus,
      notes: attNotes || "Hadir mengikuti kegiatan.",
      proofFileName:
        attFileName || `bukti_${fallbackInitials.toLowerCase()}.jpg`,
    });
    setAttNotes("");
    setAttFileName("");
    onClose();
  };

  return (
    <ResponsiveModal
      open={Boolean(event)}
      onClose={onClose}
      title="Form Kehadiran Event"
      subtitle={event?.title}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-700">
            Status Kehadiran
          </label>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {(["hadir", "izin", "sakit"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setAttStatus(st)}
                className={cn(
                  "rounded-xl border py-2 text-xs font-bold capitalize transition-colors cursor-pointer",
                  attStatus === st
                    ? "border-[#00338D] bg-[#00338D] text-white"
                    : "border-slate-200 bg-[#FAFAF8] text-slate-600 hover:bg-slate-100"
                )}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">
            Catatan Kehadiran
          </label>
          <textarea
            rows={2}
            value={attNotes}
            onChange={(e) => setAttNotes(e.target.value)}
            placeholder="Catatan kehadiran atau alasan izin..."
            className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">
            Bukti Kehadiran
          </label>
          <label className="mt-1 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-600 hover:border-[#00338D]">
            <span className="flex items-center gap-2 truncate">
              <FileUp className="h-4 w-4 shrink-0 text-[#00338D]" />
              <span className="truncate">
                {attFileName || "Upload bukti foto / surat izin"}
              </span>
            </span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => setAttFileName(e.target.files?.[0]?.name ?? "")}
            />
          </label>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="flex-1 rounded-full bg-[#00338D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#E31E24] cursor-pointer"
          >
            Kirim Absensi
          </button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
