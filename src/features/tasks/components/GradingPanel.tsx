"use client";

import type { FormEvent } from "react";
import type { Division, Task, TaskSubmission, User } from "@/types/genbi";
import type { SubmissionStatusFilter } from "../types/tasks.types";
import { GradeSubmissionModal } from "./GradeSubmissionModal";

interface GradingPanelProps {
  visibleTasks: Task[];
  visibleSubmissions: TaskSubmission[];
  divisions: Division[];
  users: User[];
  reviewTaskId: string | null;
  subStatusFilter: SubmissionStatusFilter;
  gradingId: string | null;
  gradeScore: number;
  gradeFeedback: string;
  onBackToTasks: () => void;
  onSelectReviewTask: (taskId: string | null) => void;
  onStatusFilterChange: (filter: SubmissionStatusFilter) => void;
  onOpenGrade: (sub: TaskSubmission, defaultMaxPoints: number) => void;
  onCloseGrade: () => void;
  onGradeScoreChange: (value: number) => void;
  onGradeFeedbackChange: (value: string) => void;
  onSaveGrade: (e: FormEvent<HTMLFormElement>) => void;
}

export function GradingPanel({
  visibleTasks,
  visibleSubmissions,
  divisions,
  users,
  reviewTaskId,
  subStatusFilter,
  gradingId,
  gradeScore,
  gradeFeedback,
  onBackToTasks,
  onSelectReviewTask,
  onStatusFilterChange,
  onOpenGrade,
  onCloseGrade,
  onGradeScoreChange,
  onGradeFeedbackChange,
  onSaveGrade,
}: GradingPanelProps) {
  const reviewTask = visibleTasks.find((t) => t.id === reviewTaskId) ?? null;
  const taskSubmissionsForReview = reviewTask
    ? visibleSubmissions.filter((s) => s.taskId === reviewTask.id)
    : [];
  const reviewPendingCount = taskSubmissionsForReview.filter(
    (s) => s.status === "submitted"
  ).length;
  const reviewGradedCount = taskSubmissionsForReview.filter(
    (s) => s.status === "graded"
  ).length;
  const filteredSubmissions = taskSubmissionsForReview.filter((s) =>
    subStatusFilter === "all" ? true : s.status === subStatusFilter
  );

  const gradingSubmission =
    visibleSubmissions.find((s) => s.id === gradingId) ?? null;
  const gradingTask = gradingSubmission
    ? visibleTasks.find((t) => t.id === gradingSubmission.taskId) ?? null
    : null;
  const gradingUser = gradingSubmission
    ? users.find((u) => u.id === gradingSubmission.userId) ?? null
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => {
              if (reviewTask) onSelectReviewTask(null);
              else onBackToTasks();
            }}
            className="mb-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#00338D] hover:underline cursor-pointer"
          >
            &larr;{" "}
            {reviewTask ? "Semua Tugas untuk Dinilai" : "Kembali ke Daftar Tugas"}
          </button>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            {reviewTask ? reviewTask.title : "Penilaian Tugas Anggota"}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            {reviewTask
              ? `${taskSubmissionsForReview.length} pengumpulan tercatat (Maks ${reviewTask.maxPoints} pts)`
              : "Pilih tugas untuk melihat dan menilai pengumpulan anggota."}
          </p>
        </div>

        {reviewTask && (
          <div className="flex items-center gap-1 self-start rounded-full bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onStatusFilterChange("all")}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                subStatusFilter === "all"
                  ? "bg-white text-[#00338D] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Semua ({taskSubmissionsForReview.length})
            </button>
            <button
              type="button"
              onClick={() => onStatusFilterChange("submitted")}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                subStatusFilter === "submitted"
                  ? "bg-white text-amber-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Menunggu ({reviewPendingCount})
            </button>
            <button
              type="button"
              onClick={() => onStatusFilterChange("graded")}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                subStatusFilter === "graded"
                  ? "bg-white text-emerald-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Dinilai ({reviewGradedCount})
            </button>
          </div>
        )}
      </div>

      {!reviewTask ? (
        visibleTasks.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-10 text-center text-xs text-slate-500">
            Belum ada tugas yang tersedia.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {visibleTasks.map((t) => {
              const div = divisions.find((d) => d.id === t.divisionId);
              const subs = visibleSubmissions.filter((s) => s.taskId === t.id);
              const pending = subs.filter((s) => s.status === "submitted").length;
              const graded = subs.filter((s) => s.status === "graded").length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSelectReviewTask(t.id);
                    onStatusFilterChange("all");
                  }}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 text-left shadow-2xs transition-all hover:border-[#00338D] hover:shadow-sm cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#00338D]">
                        {div ? div.name : "Semua Bidang"}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#00338D]">
                        Maks {t.maxPoints} pts
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-slate-900">
                      {t.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {subs.length} pengumpulan anggota
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
                    {pending > 0 && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        {pending} menunggu nilai
                      </span>
                    )}
                    {graded > 0 && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        {graded} sudah dinilai
                      </span>
                    )}
                    {subs.length === 0 && (
                      <span className="text-[11px] text-slate-400">
                        Belum ada pengumpulan
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )
      ) : filteredSubmissions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-10 text-center text-xs text-slate-500">
          Belum ada pengumpulan tugas untuk kategori ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredSubmissions.map((sub) => {
            const user = users.find((u) => u.id === sub.userId);
            const isGraded = sub.status === "graded";
            return (
              <div
                key={sub.id}
                className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {user?.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        NPM {user?.nim}
                      </p>
                    </div>
                    {isGraded ? (
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                        {sub.score} / {reviewTask.maxPoints} pts
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-800">
                        Menunggu Nilai
                      </span>
                    )}
                  </div>
                  <p className="mt-3 break-all rounded-2xl border border-slate-200/70 bg-[#FAFAF8] p-3 text-xs text-slate-700">
                    {sub.content}
                  </p>
                  {sub.fileName && (
                    <p className="mt-1.5 font-mono text-[11px] text-slate-500">
                      Lampiran: {sub.fileName}
                    </p>
                  )}
                  {isGraded && sub.feedback && (
                    <p className="mt-2 text-xs text-emerald-700">
                      Feedback: &ldquo;{sub.feedback}&rdquo;
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenGrade(sub, reviewTask.maxPoints)}
                  className={`w-full rounded-full py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                    isGraded
                      ? "border border-slate-200 bg-white text-slate-700 hover:border-[#00338D] hover:text-[#00338D]"
                      : "bg-[#00338D] text-white hover:bg-[#E31E24]"
                  }`}
                >
                  {isGraded ? "Ubah Nilai / Feedback" : "Beri Nilai"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <GradeSubmissionModal
        submission={gradingSubmission}
        task={gradingTask}
        user={gradingUser}
        score={gradeScore}
        feedback={gradeFeedback}
        onScoreChange={onGradeScoreChange}
        onFeedbackChange={onGradeFeedbackChange}
        onClose={onCloseGrade}
        onSave={onSaveGrade}
      />
    </div>
  );
}
