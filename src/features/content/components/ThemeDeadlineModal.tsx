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
import { ResponsiveModal } from "@/components/ui/skiper";
import { Textarea } from "@/components/ui/textarea";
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
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ThemeDeadlineFormInput>({
    resolver: zodResolver(themeDeadlineSchema),
    mode: "all",
    reValidateMode: "onChange",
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="gap-3.5">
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
          name="theme"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="td-theme" className="text-xs font-semibold">
                Tema Konten (Opsional)
              </FieldLabel>
              <Input
                {...field}
                id="td-theme"
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Contoh: Edukasi QRIS Lintas Negara"
                className="h-10 rounded-xl bg-secondary text-sm"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="description"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="td-desc" className="text-xs font-semibold">
                Arahan / Deskripsi Tema (Opsional)
              </FieldLabel>
              <Textarea
                {...field}
                id="td-desc"
                rows={3}
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Jelaskan objektif konten dan pesan utama..."
                className="min-h-20 rounded-xl bg-secondary text-sm"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Controller
            control={control}
            name="briefDeadline"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="td-brief-dl" className="text-xs font-semibold">
                  Deadline Brief
                </FieldLabel>
                <Input
                  {...field}
                  id="td-brief-dl"
                  type="date"
                  disabled={submitting}
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
              </Field>
            )}
          />

          <Controller
            control={control}
            name="contentDeadline"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="td-content-dl" className="text-xs font-semibold">
                  Deadline Konten Final
                </FieldLabel>
                <Input
                  {...field}
                  id="td-content-dl"
                  type="date"
                  disabled={submitting}
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
              </Field>
            )}
          />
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
            className="h-9 cursor-pointer gap-1.5 rounded-full px-5 text-xs font-semibold"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>{submitting ? "Menyimpan..." : "Simpan Perubahan"}</span>
          </Button>
        </div>
      </FieldGroup>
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
