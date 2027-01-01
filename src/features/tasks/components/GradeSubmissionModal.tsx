"use client";

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ResponsiveModal } from "@/components/ui/skiper";
import { Textarea } from "@/components/ui/textarea";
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
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<GradeSubmissionFormInput>({
    resolver: zodResolver(schema),
    mode: "all",
    reValidateMode: "onChange",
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        {errors.root?.server?.message && (
          <Alert
            variant="destructive"
            className="rounded-xl border-destructive/30 bg-destructive/10 px-3 py-2"
          >
            <AlertCircle />
            <AlertDescription className="text-xs font-medium">
              {errors.root.server.message}
            </AlertDescription>
          </Alert>
        )}

        <Controller
          control={control}
          name="score"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="grade-score" className="text-xs font-semibold">
                Poin (Maks {task.maxPoints} pts)
              </FieldLabel>
              <Input
                id="grade-score"
                type="number"
                min={0}
                max={task.maxPoints}
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={Number.isNaN(field.value) ? "" : field.value}
                onChange={(e) =>
                  field.onChange(
                    e.target.value === "" ? Number.NaN : e.target.valueAsNumber
                  )
                }
                className="h-10 rounded-xl bg-secondary text-sm"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="feedback"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor="grade-feedback"
                className="text-xs font-semibold"
              >
                Catatan Feedback
              </FieldLabel>
              <Textarea
                {...field}
                id="grade-feedback"
                rows={2}
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Tuliskan catatan penilaian..."
                className="rounded-xl bg-secondary text-xs"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={onClose}
            className="h-10 cursor-pointer rounded-full px-5 text-xs font-semibold"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="h-10 flex-1 cursor-pointer gap-1.5 rounded-full text-xs font-bold hover:bg-success"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>{submitting ? "Menyimpan..." : "Simpan Nilai"}</span>
          </Button>
        </div>
      </FieldGroup>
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
