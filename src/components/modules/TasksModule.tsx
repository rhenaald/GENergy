"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileUp,
  Plus,
  Send,
} from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { ResponsiveModal } from "@/components/ui/skiper";
import { canViewTask, canViewUser, formatDateTimeID } from "@/lib/utils";

export function TasksModule() {
  const { state, currentUser, createTask, submitTask, gradeTaskSubmission } =
    useGenbi();

  const isManager =
    currentUser.role === "super_user" || currentUser.role === "admin";

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [deadline, setDeadline] = useState("2026-12-30T23:59");
  const [maxPoints, setMaxPoints] = useState(15);
  const [submissionType, setSubmissionType] = useState<"link" | "file" | "text">(
    "link"
  );

  // Submission modal state
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [subContent, setSubContent] = useState("");
  const [subFile, setSubFile] = useState("");

  // Grading page & submission flow
  const [viewMode, setViewMode] = useState<"tasks" | "grading">("tasks");
  const [reviewTaskId, setReviewTaskId] = useState<string | null>(null);
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeScore, setGradeScore] = useState(12);
  const [gradeFeedback, setGradeFeedback] = useState("");
  const [subStatusFilter, setSubStatusFilter] = useState<
    "all" | "submitted" | "graded"
  >("all");

  const activeTask =
    state.tasks.find((t) => t.id === activeTaskId) ?? null;
  const gradingSubmission =
    state.taskSubmissions.find((s) => s.id === gradingId) ?? null;
  const gradingTask = gradingSubmission
    ? state.tasks.find((t) => t.id === gradingSubmission.taskId) ?? null
    : null;
  const gradingUser = gradingSubmission
    ? state.users.find((u) => u.id === gradingSubmission.userId) ?? null
    : null;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createTask({
      title,
      description,
      divisionId: divisionId || undefined,
      deadline: new Date(deadline).toISOString(),
      maxPoints: Number(maxPoints) || 10,
      submissionType,
    });
    setTitle("");
    setDescription("");
    setShowCreate(false);
  };

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTaskId || (!subContent.trim() && !subFile)) return;
    submitTask({
      taskId: activeTaskId,
      content: subContent || "Terlampir file tugas",
      fileName: subFile || undefined,
    });
    setActiveTaskId(null);
    setSubContent("");
    setSubFile("");
  };

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingId) return;
    gradeTaskSubmission(gradingId, gradeScore, gradeFeedback);
    setGradingId(null);
  };

  const visibleTasks = state.tasks.filter((t) => canViewTask(t, currentUser));

  const visibleSubmissions = state.taskSubmissions.filter((s) => {
    const t = state.tasks.find((task) => task.id === s.taskId);
    const submitter = state.users.find((u) => u.id === s.userId);
    return (
      Boolean(t && canViewTask(t, currentUser)) &&
      Boolean(submitter && canViewUser(submitter, currentUser))
    );
  });

  const pendingCount = visibleSubmissions.filter(
    (s) => s.status === "submitted"
  ).length;

  const reviewTask =
    visibleTasks.find((t) => t.id === reviewTaskId) ?? null;

  const taskSubmissionsForReview = reviewTask
    ? visibleSubmissions.filter((s) => s.taskId === reviewTask.id)
    : [];

  const reviewPendingCount = taskSubmissionsForReview.filter(
    (s) => s.status === "submitted"
  ).length;
  const reviewGradedCount = taskSubmissionsForReview.filter(
    (s) => s.status === "graded"
  ).length;

  const filteredSubmissions = taskSubmissionsForReview.filter((s) => {
    if (subStatusFilter !== "all" && s.status !== subStatusFilter) return false;
    return true;
  });

  if (isManager && viewMode === "grading") {
    return (
      <div className="space-y-5">
        {/* Grading Page Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => {
                if (reviewTask) {
                  setReviewTaskId(null);
                } else {
                  setViewMode("tasks");
                }
              }}
              className="mb-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#00338D] hover:underline cursor-pointer"
            >
              &larr;{" "}
              {reviewTask
                ? "Semua Tugas untuk Dinilai"
                : "Kembali ke Daftar Tugas"}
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
                onClick={() => setSubStatusFilter("all")}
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
                onClick={() => setSubStatusFilter("submitted")}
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
                onClick={() => setSubStatusFilter("graded")}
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

        {/* Step 1: List of Tasks to Grade */}
        {!reviewTask ? (
          visibleTasks.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-10 text-center text-xs text-slate-500">
              Belum ada tugas yang tersedia.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {visibleTasks.map((t) => {
                const div = state.divisions.find((d) => d.id === t.divisionId);
                const subs = visibleSubmissions.filter((s) => s.taskId === t.id);
                const pending = subs.filter(
                  (s) => s.status === "submitted"
                ).length;
                const graded = subs.filter((s) => s.status === "graded").length;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setReviewTaskId(t.id);
                      setSubStatusFilter("all");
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
              const user = state.users.find((u) => u.id === sub.userId);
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
                    onClick={() => {
                      setGradingId(sub.id);
                      setGradeScore(
                        isGraded ? sub.score ?? 10 : reviewTask.maxPoints
                      );
                      setGradeFeedback(
                        sub.feedback || "Bagus, lengkap dan tepat waktu."
                      );
                    }}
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

        {/* Quick Score Input Modal */}
        <ResponsiveModal
          open={Boolean(gradingSubmission)}
          onClose={() => setGradingId(null)}
          title="Beri Nilai Tugas"
          subtitle={
            gradingUser && gradingTask
              ? `${gradingUser.fullName} — ${gradingTask.title}`
              : undefined
          }
        >
          <form onSubmit={handleSaveGrade} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Poin (Maks {gradingTask?.maxPoints ?? 50} pts)
              </label>
              <input
                type="number"
                min={0}
                max={gradingTask?.maxPoints ?? 50}
                value={gradeScore}
                onChange={(e) => setGradeScore(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Catatan Feedback
              </label>
              <textarea
                rows={2}
                value={gradeFeedback}
                onChange={(e) => setGradeFeedback(e.target.value)}
                placeholder="Tuliskan catatan penilaian..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setGradingId(null)}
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
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 md:hidden">
            Tugas &amp; Evaluasi
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            {visibleTasks.length} tugas tersedia untuk Anda.
          </p>
        </div>

        {isManager && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setReviewTaskId(null);
                setGradingId(null);
                setSubStatusFilter("all");
                setViewMode("grading");
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition-colors hover:border-[#00338D] hover:text-[#00338D] cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#00338D]" />
              <span>Nilai Tugas</span>
              {pendingCount > 0 && (
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-800">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#00338D] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#E31E24] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Buat Tugas</span>
            </button>
          </div>
        )}
      </div>

      {/* Create Task Modal (Desktop) / Bottom Sheet (Mobile) */}
      <ResponsiveModal
        open={isManager && showCreate}
        onClose={() => setShowCreate(false)}
        title="Buat Tugas Baru"
        subtitle="Tambahkan tugas umum atau khusus bidang tertentu."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">
                Judul Tugas
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Ringkasan Materi Leadership GenBI"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Target Bidang (Opsional)
              </label>
              <select
                value={divisionId}
                onChange={(e) => setDivisionId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              >
                <option value="">Semua Anggota GenBI Unsil</option>
                {state.divisions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Deadline
              </label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Maksimal Poin
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={maxPoints}
                onChange={(e) => setMaxPoints(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Format Pengumpulan
              </label>
              <select
                value={submissionType}
                onChange={(e) =>
                  setSubmissionType(e.target.value as "link" | "file" | "text")
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              >
                <option value="link">Link / URL</option>
                <option value="file">File Dokumen</option>
                <option value="text">Teks Langsung</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">
                Instruksi Tugas
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan detail tugas dan kriteria penilaian..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#E31E24] cursor-pointer"
            >
              Simpan Tugas
            </button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Submit Task Modal (Desktop) / Bottom Sheet (Mobile) */}
      <ResponsiveModal
        open={Boolean(activeTask)}
        onClose={() => setActiveTaskId(null)}
        title="Pengumpulan Tugas"
        subtitle={activeTask?.title}
      >
        <form onSubmit={handleSubmitTask} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              {activeTask?.submissionType === "link"
                ? "Link Hasil Tugas (Google Drive / Docs)"
                : "Jawaban Tugas"}
            </label>
            <textarea
              rows={3}
              required
              value={subContent}
              onChange={(e) => setSubContent(e.target.value)}
              placeholder={
                activeTask?.submissionType === "link"
                  ? "Tempel link Google Drive / Docs..."
                  : "Tulis jawaban Anda..."
              }
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Lampiran File (Opsional)
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-600 hover:border-[#00338D]">
              <FileUp className="h-4 w-4 shrink-0 text-[#00338D]" />
              <span className="truncate">
                {subFile || "Pilih file dokumen / PDF"}
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => setSubFile(e.target.files?.[0]?.name ?? "")}
              />
            </label>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveTaskId(null)}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#00338D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#E31E24] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Kirim Tugas</span>
            </button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Task Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleTasks.map((task) => {
          const div = state.divisions.find((d) => d.id === task.divisionId);
          const mySub = state.taskSubmissions.find(
            (s) => s.taskId === task.id && s.userId === currentUser.id
          );

          return (
            <div
              key={task.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#00338D]">
                    {div ? div.name : "Semua Bidang"}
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
                {mySub ? (
                  <div className="space-y-1.5 rounded-2xl border border-slate-200/80 bg-[#FAFAF8] p-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {mySub.status === "graded"
                          ? `Dinilai: ${mySub.score} pts`
                          : "Sudah Dikumpulkan"}
                      </span>
                    </div>
                    {mySub.feedback && (
                      <p className="text-[11px] text-slate-600">
                        Feedback: &ldquo;{mySub.feedback}&rdquo;
                      </p>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTaskId(task.id)}
                    className="w-full rounded-full bg-[#00338D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#E31E24] cursor-pointer"
                  >
                    Kerjakan / Submit Tugas
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
