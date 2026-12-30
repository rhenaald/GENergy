"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { ContentProject } from "@/types/genbi";
import { useUpdateThemeMutation } from "../hooks/use-content-mutations";
import {
  themeDeadlineSchema,
  type ThemeDeadlineFormInput,
} from "../schemas/content.schema";

interface ThemeDeadlineModalProps {
  project: ContentProject | null;
  onClose: () => void;
  onUpdate: (
    projectId: string,
    theme: string,
    description: string,
    briefDeadline?: string,
    contentDeadline?: string
  ) => void;
}

const inputCls =
  "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60";

function ThemeDeadlineForm({
  project,
  onClose,
  onUpdate,
}: {
  project: ContentProject;
  onClose: () => void;
  onUpdate: ThemeDeadlineModalProps["onUpdate"];
}) {
  const updateMutation = useUpdateThemeMutation(onUpdate);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ThemeDeadlineFormInput>({
    resolver: zodResolver(themeDeadlineSchema),
    defaultValues: {
      theme: project.theme ?? "",
      description: project.description ?? "",
      briefDeadline: project.briefDeadline
        ? project.briefDeadline.slice(0, 10)
        : "",
      contentDeadline: project.contentDeadline
        ? project.contentDeadline.slice(0, 10)
        : "",
    },
  });

  const submitting = updateMutation.isPending;

  const onSubmit = async (values: ThemeDeadlineFormInput) => {
    try {
      await updateMutation.mutateAsync({
        projectId: project.id,
        theme: values.theme,
        description: values.description,
        briefDeadline: values.briefDeadline
          ? new Date(values.briefDeadline).toISOString()
          : undefined,
        contentDeadline: values.contentDeadline
          ? new Date(values.contentDeadline).toISOString()
          : undefined,
      });
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error
            ? err.message
            : "Gagal memperbarui tema & deadline.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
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
          htmlFor="td-theme"
          className="text-xs font-semibold text-foreground"
        >
          Tema Konten (Opsional)
        </label>
        <input
          id="td-theme"
          disabled={submitting}
          placeholder="Contoh: Edukasi QRIS Lintas Negara"
          className={inputCls}
          {...register("theme")}
        />
        <FieldError message={errors.theme?.message} />
      </div>

      <div>
        <label
          htmlFor="td-desc"
          className="text-xs font-semibold text-foreground"
        >
          Arahan / Deskripsi Tema (Opsional)
        </label>
        <textarea
          id="td-desc"
          rows={3}
          disabled={submitting}
          placeholder="Jelaskan objektif konten dan pesan utama..."
          className={inputCls}
          {...register("description")}
        />
        <FieldError message={errors.description?.message} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="td-brief-dl"
            className="text-xs font-semibold text-foreground"
          >
            Deadline Brief
          </label>
          <input
            id="td-brief-dl"
            type="date"
            disabled={submitting}
            className={inputCls}
            {...register("briefDeadline")}
          />
        </div>

        <div>
          <label
            htmlFor="td-content-dl"
            className="text-xs font-semibold text-foreground"
          >
            Deadline Konten Final
          </label>
          <input
            id="td-content-dl"
            type="date"
            disabled={submitting}
            className={inputCls}
            {...register("contentDeadline")}
          />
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
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Menyimpan..." : "Simpan Perubahan"}</span>
        </button>
      </div>
    </form>
  );
}

export function ThemeDeadlineModal({
  project,
  onClose,
  onUpdate,
}: ThemeDeadlineModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(project)}
      onClose={onClose}
      title="Atur Tema & Deadline"
      subtitle={project ? project.teamName : undefined}
    >
      {project && (
        <ThemeDeadlineForm
          key={project.id}
          project={project}
          onClose={onClose}
          onUpdate={onUpdate}
        />
      )}
    </ResponsiveModal>
  );
}
