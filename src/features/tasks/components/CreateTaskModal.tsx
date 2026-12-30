"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
import type { Division } from "@/types/genbi";
import {
  useCreateTaskMutation,
  type CreateTaskPayload,
} from "../hooks/use-task-mutations";
import {
  createTaskSchema,
  type CreateTaskFormInput,
} from "../schemas/task.schema";

const SUBMISSION_TYPE_LABELS: Record<"link" | "file" | "text", string> = {
  link: "Link / URL",
  file: "File Dokumen",
  text: "Teks Langsung",
};

interface CreateTaskModalProps {
  open: boolean;
  divisions: Division[];
  onClose: () => void;
  onCreate: (payload: CreateTaskPayload) => void;
}

const inputCls =
  "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60";

function CreateTaskForm({
  divisions,
  onClose,
  onCreate,
}: Omit<CreateTaskModalProps, "open">) {
  const createTaskMutation = useCreateTaskMutation(onCreate);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateTaskFormInput>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      divisionId: "",
      deadline: "2026-12-30T23:59",
      maxPoints: 15,
      submissionType: "link",
    },
  });

  const submitting = createTaskMutation.isPending;

  const onSubmit = async (values: CreateTaskFormInput) => {
    try {
      await createTaskMutation.mutateAsync({
        title: values.title,
        description: values.description,
        divisionId:
          values.divisionId && values.divisionId !== "all"
            ? values.divisionId
            : undefined,
        deadline: new Date(values.deadline).toISOString(),
        maxPoints: values.maxPoints,
        submissionType: values.submissionType,
      });
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message: err instanceof Error ? err.message : "Gagal menyimpan tugas.",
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

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="task-title"
            className="text-xs font-semibold text-foreground"
          >
            Judul Tugas
          </label>
          <input
            id="task-title"
            disabled={submitting}
            aria-invalid={Boolean(errors.title)}
            placeholder="Contoh: Ringkasan Materi Leadership GenBI"
            className={cn(
              inputCls,
              errors.title && "border-destructive focus:border-destructive"
            )}
            {...register("title")}
          />
          <FieldError message={errors.title?.message} />
        </div>

        <div>
          <label
            htmlFor="task-division"
            className="text-xs font-semibold text-foreground"
          >
            Target Bidang (Opsional)
          </label>
          <Controller
            control={control}
            name="divisionId"
            render={({ field }) => (
              <Select
                disabled={submitting}
                value={field.value || "all"}
                onValueChange={(value) =>
                  field.onChange(value === "all" || !value ? "" : value)
                }
              >
                <SelectTrigger
                  id="task-division"
                  className="mt-1 h-10 w-full rounded-xl bg-secondary text-sm"
                >
                  <SelectValue>
                    {(val: string | null) =>
                      !val || val === "all"
                        ? "Semua Anggota GenBI Unsil"
                        : divisions.find((d) => d.id === val)?.name ?? val
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Anggota GenBI Unsil</SelectItem>
                  {divisions.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div>
          <label
            htmlFor="task-deadline"
            className="text-xs font-semibold text-foreground"
          >
            Deadline
          </label>
          <input
            id="task-deadline"
            type="datetime-local"
            disabled={submitting}
            aria-invalid={Boolean(errors.deadline)}
            className={cn(
              inputCls,
              errors.deadline && "border-destructive focus:border-destructive"
            )}
            {...register("deadline")}
          />
          <FieldError message={errors.deadline?.message} />
        </div>

        <div>
          <label
            htmlFor="task-max-points"
            className="text-xs font-semibold text-foreground"
          >
            Maksimal Poin
          </label>
          <input
            id="task-max-points"
            type="number"
            min={1}
            max={50}
            disabled={submitting}
            aria-invalid={Boolean(errors.maxPoints)}
            className={cn(
              inputCls,
              errors.maxPoints && "border-destructive focus:border-destructive"
            )}
            {...register("maxPoints", { valueAsNumber: true })}
          />
          <FieldError message={errors.maxPoints?.message} />
        </div>

        <div>
          <label
            htmlFor="task-type"
            className="text-xs font-semibold text-foreground"
          >
            Format Pengumpulan
          </label>
          <Controller
            control={control}
            name="submissionType"
            render={({ field }) => (
              <Select
                disabled={submitting}
                value={field.value}
                onValueChange={(value) =>
                  field.onChange(value as "link" | "file" | "text")
                }
              >
                <SelectTrigger
                  id="task-type"
                  className="mt-1 h-10 w-full rounded-xl bg-secondary text-sm"
                >
                  <SelectValue>
                    {(val: string | null) =>
                      val
                        ? SUBMISSION_TYPE_LABELS[val as "link" | "file" | "text"] ??
                          val
                        : "Pilih format"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="link">Link / URL</SelectItem>
                  <SelectItem value="file">File Dokumen</SelectItem>
                  <SelectItem value="text">Teks Langsung</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          <FieldError message={errors.submissionType?.message} />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="task-desc"
            className="text-xs font-semibold text-foreground"
          >
            Instruksi Tugas
          </label>
          <textarea
            id="task-desc"
            rows={2}
            disabled={submitting}
            aria-invalid={Boolean(errors.description)}
            placeholder="Jelaskan detail tugas dan kriteria penilaian..."
            className={cn(
              inputCls,
              errors.description && "border-destructive focus:border-destructive"
            )}
            {...register("description")}
          />
          <FieldError message={errors.description?.message} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          disabled={submitting}
          onClick={onClose}
          className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted cursor-pointer disabled:opacity-60"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary-hover cursor-pointer disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Menyimpan..." : "Simpan Tugas"}</span>
        </button>
      </div>
    </form>
  );
}

export function CreateTaskModal({
  open,
  divisions,
  onClose,
  onCreate,
}: CreateTaskModalProps) {
  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Buat Tugas Baru"
      subtitle="Tambahkan tugas umum atau khusus bidang tertentu."
    >
      {open && (
        <CreateTaskForm
          divisions={divisions}
          onClose={onClose}
          onCreate={onCreate}
        />
      )}
    </ResponsiveModal>
  );
}
