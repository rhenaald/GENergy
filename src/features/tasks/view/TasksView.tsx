"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { canViewTask, canViewUser } from "@/lib/utils";
import type { TaskSubmission } from "@/types/genbi";
import { CreateTaskModal } from "../components/CreateTaskModal";
import { GradingPanel } from "../components/GradingPanel";
import { SubmitTaskModal } from "../components/SubmitTaskModal";
import { TaskCard } from "../components/TaskCard";
import type {
  SubmissionStatusFilter,
  TasksViewMode,
} from "../types/tasks.types";

export function TasksView() {
  const { state, currentUser, createTask, submitTask, gradeTaskSubmission } =
    useGenbi();

  const isManager =
    currentUser.role === "super_user" || currentUser.role === "admin";

  const [showCreate, setShowCreate] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<TasksViewMode>("tasks");
  const [reviewTaskId, setReviewTaskId] = useState<string | null>(null);
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeScore, setGradeScore] = useState(12);
  const [gradeFeedback, setGradeFeedback] = useState("");
  const [subStatusFilter, setSubStatusFilter] =
    useState<SubmissionStatusFilter>("all");

  const activeTask = state.tasks.find((t) => t.id === activeTaskId) ?? null;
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

  const handleOpenGrade = (sub: TaskSubmission, defaultMaxPoints: number) => {
    setGradingId(sub.id);
    setGradeScore(sub.status === "graded" ? sub.score ?? 10 : defaultMaxPoints);
    setGradeFeedback(sub.feedback || "Bagus, lengkap dan tepat waktu.");
  };

  const handleSaveGrade = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!gradingId) return;
    gradeTaskSubmission(gradingId, gradeScore, gradeFeedback);
    setGradingId(null);
  };

  if (isManager && viewMode === "grading") {
    return (
      <GradingPanel
        visibleTasks={visibleTasks}
        visibleSubmissions={visibleSubmissions}
        divisions={state.divisions}
        users={state.users}
        reviewTaskId={reviewTaskId}
        subStatusFilter={subStatusFilter}
        gradingId={gradingId}
        gradeScore={gradeScore}
        gradeFeedback={gradeFeedback}
        onBackToTasks={() => setViewMode("tasks")}
        onSelectReviewTask={setReviewTaskId}
        onStatusFilterChange={setSubStatusFilter}
        onOpenGrade={handleOpenGrade}
        onCloseGrade={() => setGradingId(null)}
        onGradeScoreChange={setGradeScore}
        onGradeFeedbackChange={setGradeFeedback}
        onSaveGrade={handleSaveGrade}
      />
    );
  }

  return (
    <div className="space-y-5">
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

      <CreateTaskModal
        open={isManager && showCreate}
        divisions={state.divisions}
        onClose={() => setShowCreate(false)}
        onCreate={createTask}
      />

      <SubmitTaskModal
        task={activeTask}
        onClose={() => setActiveTaskId(null)}
        onSubmit={submitTask}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleTasks.map((task) => {
          const div = state.divisions.find((d) => d.id === task.divisionId);
          const mySub = state.taskSubmissions.find(
            (s) => s.taskId === task.id && s.userId === currentUser.id
          );
          return (
            <TaskCard
              key={task.id}
              task={task}
              divisionName={div?.name}
              mySubmission={mySub}
              onSubmitClick={setActiveTaskId}
            />
          );
        })}
      </div>
    </div>
  );
}
