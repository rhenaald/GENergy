"use client";

import { CheckCircle2, ClipboardList, Clock } from "lucide-react";
import { formatDateTimeID } from "@/lib/utils";
import type { Task, TaskSubmission } from "@/types/genbi";

interface TaskCardProps {
  task: Task;
  divisionName?: string;
  mySubmission?: TaskSubmission;
  onSubmitClick: (taskId: string) => void;
}

export function TaskCard({
  task,
  divisionName,
  mySubmission,
  onSubmitClick,
}: TaskCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#00338D]">
            {divisionName ?? "Semua Bidang"}
          </span>
          <span className="font-mono text-xs font-bold text-[#00338D]">
            +{task.maxPoints} pts
          </span>
        </div>

        <h3 className="mt-3 flex items-start gap-2 text-base font-bold leading-snug text-slate-900">
          <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-[#00338D]" />
          <span>{task.title}</span>
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          {task.description}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <Clock className="h-3.5 w-3.5 text-[#E31E24]" />
          <span>Deadline: {formatDateTimeID(task.deadline)}</span>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        {mySubmission ? (
          <div className="space-y-1.5 rounded-2xl border border-slate-200/80 bg-[#FAFAF8] p-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {mySubmission.status === "graded"
                  ? `Dinilai: ${mySubmission.score} pts`
                  : "Sudah Dikumpulkan"}
              </span>
            </div>
            {mySubmission.feedback && (
              <p className="text-[11px] text-slate-600">
                Feedback: &ldquo;{mySubmission.feedback}&rdquo;
              </p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onSubmitClick(task.id)}
            className="w-full rounded-full bg-[#00338D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#E31E24] cursor-pointer"
          >
            Kerjakan / Submit Tugas
          </button>
        )}
      </div>
    </div>
  );
}
