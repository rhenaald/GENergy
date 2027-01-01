"use client";

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, FileUp, Loader2, Send } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { ResponsiveModal } from "@/components/ui/skiper";
import { Textarea } from "@/components/ui/textarea";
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
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    trigger,
    formState: { errors },
  } = useForm<SubmitTaskFormInput>({
    resolver: zodResolver(schema),
    mode: "all",
    reValidateMode: "onChange",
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
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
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
          name="content"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="sub-content" className="text-xs font-semibold">
                {task.submissionType === "link"
                  ? "Link Hasil Tugas (https://...)"
                  : "Jawaban Tugas"}
              </FieldLabel>
              <Textarea
                {...field}
                id="sub-content"
                rows={3}
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder={
                  task.submissionType === "link"
                    ? "https://drive.google.com/..."
                    : "Tulis jawaban Anda..."
                }
                className="min-h-20 rounded-xl bg-secondary text-xs"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Field>
          <FieldLabel htmlFor="sub-file" className="text-xs font-semibold">
            Lampiran File (Opsional)
          </FieldLabel>
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            nativeButton={false}
            render={
              <label
                htmlFor="sub-file"
                className="h-10 w-full cursor-pointer justify-start rounded-xl border-dashed bg-secondary px-3.5 text-xs font-normal text-muted-foreground hover:border-primary"
              />
            }
          >
            <FileUp className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">
              {fileName || "Pilih file dokumen / PDF"}
            </span>
          </Button>
          <input
            id="sub-file"
            type="file"
            disabled={submitting}
            className="sr-only"
            onChange={(e) => {
              setValue("fileName", e.target.files?.[0]?.name ?? "", {
                shouldValidate: true,
                shouldDirty: true,
              });
              void trigger("content");
            }}
          />
        </Field>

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
            className="h-10 flex-1 cursor-pointer gap-1.5 rounded-full text-xs font-bold"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{submitting ? "Mengirim..." : "Kirim Tugas"}</span>
          </Button>
        </div>
      </FieldGroup>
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
        <SubmitTaskForm
          key={task.id}
          task={task}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </ResponsiveModal>
  );
}
