"use client";

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
import type { Task, TaskSubmission, User } from "@/types/genbi";
import { useGradeSubmissionMutation } from "../hooks/use-task-mutations";
import {
  createGradeSubmissionSchema,
  type GradeSubmissionFormInput,
} from "../schemas/task.schema";

interface GradeSubmissionModalProps {
  submission: TaskSubmission | null;
  task: Task | null;
  user: User | null;
  onClose: () => void;
  onGrade: (submissionId: string, score: number, feedback: string) => void;
}

function GradeSubmissionForm({
  submission,
  task,
  onClose,
  onGrade,
}: {
  submission: TaskSubmission;
  task: Task;
  onClose: () => void;
  onGrade: (submissionId: string, score: number, feedback: string) => void;
}) {
  const gradeMutation = useGradeSubmissionMutation(onGrade);
  const schema = useMemo(
    () => createGradeSubmissionSchema(task.maxPoints),
    [task.maxPoints]
  );

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<GradeSubmissionFormInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      submissionId: submission.id,
      score:
        submission.status === "graded"
          ? submission.score ?? Math.min(10, task.maxPoints)
          : task.maxPoints,
      feedback: submission.feedback || "Bagus, lengkap dan tepat waktu.",
    },
  });

  const submitting = gradeMutation.isPending;

  const onSubmit = async (values: GradeSubmissionFormInput) => {
    try {
      await gradeMutation.mutateAsync(values);
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "Gagal menyimpan nilai tugas.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {errors.root?.server?.message && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {errors.root.server.message}
        </div>
      )}

      <div>
        <label
          htmlFor="grade-score"
          className="text-xs font-semibold text-foreground"
        >
          Poin (Maks {task.maxPoints} pts)
        </label>
        <input
          id="grade-score"
          type="number"
          min={0}
          max={task.maxPoints}
          disabled={submitting}
          aria-invalid={Boolean(errors.score)}
          className={cn(
            "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60",
            errors.score && "border-destructive focus:border-destructive"
          )}
          {...register("score", { valueAsNumber: true })}
        />
        <FieldError message={errors.score?.message} />
      </div>

      <div>
        <label
          htmlFor="grade-feedback"
          className="text-xs font-semibold text-foreground"
        >
          Catatan Feedback
        </label>
        <textarea
          id="grade-feedback"
          rows={2}
          disabled={submitting}
          aria-invalid={Boolean(errors.feedback)}
          placeholder="Tuliskan catatan penilaian..."
          className={cn(
            "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-xs text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60",
            errors.feedback && "border-destructive focus:border-destructive"
          )}
          {...register("feedback")}
        />
        <FieldError message={errors.feedback?.message} />
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          disabled={submitting}
          onClick={onClose}
          className="rounded-full border border-border px-5 py-2.5 text-xs font-semibold text-muted-foreground hover:bg-muted cursor-pointer disabled:opacity-60"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-success cursor-pointer disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Menyimpan..." : "Simpan Nilai"}</span>
        </button>
      </div>
    </form>
  );
}

export function GradeSubmissionModal({
  submission,
  task,
  user,
  onClose,
  onGrade,
}: GradeSubmissionModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(submission && task)}
      onClose={onClose}
      title="Beri Nilai Tugas"
      subtitle={user && task ? `${user.fullName} — ${task.title}` : undefined}
    >
      {submission && task && (
        <GradeSubmissionForm
          key={submission.id}
          submission={submission}
          task={task}
          onClose={onClose}
          onGrade={onGrade}
        />
      )}
    </ResponsiveModal>
  );
}
