"use client";

import type { FormEvent } from "react";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { Task, TaskSubmission, User } from "@/types/genbi";

interface GradeSubmissionModalProps {
  submission: TaskSubmission | null;
  task: Task | null;
  user: User | null;
  score: number;
  feedback: string;
  onScoreChange: (value: number) => void;
  onFeedbackChange: (value: string) => void;
  onClose: () => void;
  onSave: (e: FormEvent<HTMLFormElement>) => void;
}

export function GradeSubmissionModal({
  submission,
  task,
  user,
  score,
  feedback,
  onScoreChange,
  onFeedbackChange,
  onClose,
  onSave,
}: GradeSubmissionModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(submission)}
      onClose={onClose}
      title="Beri Nilai Tugas"
      subtitle={user && task ? `${user.fullName} — ${task.title}` : undefined}
    >
      <form onSubmit={onSave} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-700">
            Poin (Maks {task?.maxPoints ?? 50} pts)
          </label>
          <input
            type="number"
            min={0}
            max={task?.maxPoints ?? 50}
            value={score}
            onChange={(e) => onScoreChange(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">
            Catatan Feedback
          </label>
          <textarea
            rows={2}
            value={feedback}
            onChange={(e) => onFeedbackChange(e.target.value)}
            placeholder="Tuliskan catatan penilaian..."
            className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
          />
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
            className="flex-1 rounded-full bg-[#00338D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-600 cursor-pointer"
          >
            Simpan Nilai
          </button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
