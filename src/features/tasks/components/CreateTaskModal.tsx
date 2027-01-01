"use client";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResponsiveModal } from "@/components/ui/skiper";
import { Textarea } from "@/components/ui/textarea";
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

function CreateTaskForm({
  divisions,
  onClose,
  onCreate,
}: Omit<CreateTaskModalProps, "open">) {
  const createTaskMutation = useCreateTaskMutation(onCreate);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateTaskFormInput>({
    resolver: zodResolver(createTaskSchema),
    mode: "all",
    reValidateMode: "onChange",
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

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Controller
              control={control}
              name="title"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="task-title" className="text-xs font-semibold">
                    Judul Tugas
                  </FieldLabel>
                  <Input
                    {...field}
                    id="task-title"
                    disabled={submitting}
                    aria-invalid={fieldState.invalid}
                    placeholder="Contoh: Ringkasan Materi Leadership GenBI"
                    className="h-10 rounded-xl bg-secondary text-sm"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            control={control}
            name="divisionId"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="task-division" className="text-xs font-semibold">
                  Target Bidang (Opsional)
                </FieldLabel>
                <Select
                  disabled={submitting}
                  value={field.value || "all"}
                  onValueChange={(value) => {
                    field.onChange(value === "all" || !value ? "" : value);
                    field.onBlur();
                  }}
                >
                  <SelectTrigger
                    id="task-division"
                    className="h-10 w-full rounded-xl bg-secondary text-sm"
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
                    <SelectItem value="all">
                      Semua Anggota GenBI Unsil
                    </SelectItem>
                    {divisions.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="deadline"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="task-deadline" className="text-xs font-semibold">
                  Deadline
                </FieldLabel>
                <Input
                  {...field}
                  id="task-deadline"
                  type="datetime-local"
                  disabled={submitting}
                  aria-invalid={fieldState.invalid}
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="maxPoints"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="task-max-points" className="text-xs font-semibold">
                  Maksimal Poin
                </FieldLabel>
                <Input
                  id="task-max-points"
                  type="number"
                  min={1}
                  max={50}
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
            name="submissionType"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="task-type" className="text-xs font-semibold">
                  Format Pengumpulan
                </FieldLabel>
                <Select
                  disabled={submitting}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value as "link" | "file" | "text");
                    field.onBlur();
                  }}
                >
                  <SelectTrigger
                    id="task-type"
                    className="h-10 w-full rounded-xl bg-secondary text-sm"
                  >
                    <SelectValue>
                      {(val: string | null) =>
                        val
                          ? SUBMISSION_TYPE_LABELS[
                              val as "link" | "file" | "text"
                            ] ?? val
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
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="sm:col-span-2">
            <Controller
              control={control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="task-desc" className="text-xs font-semibold">
                    Instruksi Tugas
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id="task-desc"
                    rows={2}
                    disabled={submitting}
                    aria-invalid={fieldState.invalid}
                    placeholder="Jelaskan detail tugas dan kriteria penilaian..."
                    className="rounded-xl bg-secondary text-sm"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={onClose}
            className="h-9 cursor-pointer rounded-full px-4 text-xs font-semibold"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="h-9 cursor-pointer gap-1.5 rounded-full px-5 text-xs font-bold"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>{submitting ? "Menyimpan..." : "Simpan Tugas"}</span>
          </Button>
        </div>
      </FieldGroup>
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
