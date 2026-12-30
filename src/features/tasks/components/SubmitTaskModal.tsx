"use client";

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, Loader2, Send } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/genbi";
import {
  useSubmitTaskMutation,
  type SubmitTaskPayload,
} from "../hooks/use-task-mutations";
import {
  createSubmitTaskSchema,
  type SubmitTaskFormInput,
} from "../schemas/task.schema";

interface SubmitTaskModalProps {
  task: Task | null;
  onClose: () => void;
  onSubmit: (payload: SubmitTaskPayload) => void;
}

function SubmitTaskForm({
  task,
  onClose,
  onSubmit,
}: {
  task: Task;
  onClose: () => void;
  onSubmit: (payload: SubmitTaskPayload) => void;
}) {
  const submitTaskMutation = useSubmitTaskMutation(onSubmit);
  const schema = useMemo(
    () => createSubmitTaskSchema(task.submissionType),
    [task.submissionType]
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    formState: { errors },
  } = useForm<SubmitTaskFormInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      taskId: task.id,
      content: "",
      fileName: "",
    },
  });

  const fileName = useWatch({ control, name: "fileName" });
  const submitting = submitTaskMutation.isPending;

  const handleFormSubmit = async (values: SubmitTaskFormInput) => {
    try {
      await submitTaskMutation.mutateAsync({
        taskId: task.id,
        content: values.content || "Terlampir file tugas",
        fileName: values.fileName || undefined,
      });
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "Gagal mengumpulkan tugas.",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="space-y-4"
    >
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
          htmlFor="sub-content"
          className="text-xs font-semibold text-foreground"
        >
          {task.submissionType === "link"
            ? "Link Hasil Tugas (https://...)"
            : "Jawaban Tugas"}
        </label>
        <textarea
          id="sub-content"
          rows={3}
          disabled={submitting}
          aria-invalid={Boolean(errors.content)}
          placeholder={
            task.submissionType === "link"
              ? "https://drive.google.com/..."
              : "Tulis jawaban Anda..."
          }
          className={cn(
            "mt-1.5 w-full rounded-xl border border-input bg-secondary px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60",
            errors.content && "border-destructive focus:border-destructive"
          )}
          {...register("content")}
        />
        <FieldError message={errors.content?.message} />
      </div>

      <div>
        <span className="text-xs font-semibold text-foreground">
          Lampiran File (Opsional)
        </span>
        <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-input bg-secondary px-3.5 py-2.5 text-xs text-muted-foreground hover:border-primary">
          <FileUp className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">
            {fileName || "Pilih file dokumen / PDF"}
          </span>
          <input
            type="file"
            disabled={submitting}
            className="hidden"
            onChange={(e) =>
              setValue("fileName", e.target.files?.[0]?.name ?? "", {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
          />
        </label>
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
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          <span>{submitting ? "Mengirim..." : "Kirim Tugas"}</span>
        </button>
      </div>
    </form>
  );
}

export function SubmitTaskModal({
  task,
  onClose,
  onSubmit,
}: SubmitTaskModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(task)}
      onClose={onClose}
      title="Pengumpulan Tugas"
      subtitle={task?.title}
    >
      {task && (
        <SubmitTaskForm key={task.id} task={task} onClose={onClose} onSubmit={onSubmit} />
      )}
    </ResponsiveModal>
  );
}
