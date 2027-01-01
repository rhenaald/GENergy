"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, FileUp, Loader2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import type { ContentBrief, ContentProject } from "@/types/genbi";
import { useSubmitBriefMutation } from "../hooks/use-content-mutations";
import { briefSchema, type BriefFormInput } from "../schemas/content.schema";

interface BriefModalProps {
  project: ContentProject | null;
  onClose: () => void;
  onSubmitBrief: (
    projectId: string,
    brief: Omit<ContentBrief, "submittedAt" | "submittedBy">
  ) => void;
}

function BriefForm({
  project,
  onClose,
  onSubmitBrief,
}: {
  project: ContentProject;
  onClose: () => void;
  onSubmitBrief: BriefModalProps["onSubmitBrief"];
}) {
  const submitBriefMutation = useSubmitBriefMutation(onSubmitBrief);
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    formState: { errors },
  } = useForm<BriefFormInput>({
    resolver: zodResolver(briefSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      summary: project.brief?.summary ?? "",
      targetPlatform:
        project.brief?.targetPlatform ?? "Instagram Reels & Carousel",
      refLink: project.brief?.refLink ?? "",
      fileName: project.brief?.fileName ?? "",
    },
  });

  const fileName = useWatch({ control, name: "fileName" });
  const submitting = submitBriefMutation.isPending;

  const onSubmit = async (values: BriefFormInput) => {
    try {
      await submitBriefMutation.mutateAsync({
        projectId: project.id,
        brief: {
          summary: values.summary,
          targetPlatform: values.targetPlatform,
          refLink: values.refLink || undefined,
          fileName: values.fileName || undefined,
        },
      });
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message: err instanceof Error ? err.message : "Gagal mengirim brief.",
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
          name="summary"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="br-summary" className="text-xs font-semibold">
                Ringkasan Konsep &amp; Alur Konten
              </FieldLabel>
              <Textarea
                {...field}
                id="br-summary"
                rows={4}
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Jelaskan konsep konten, alur slide/video, dan pesan utama..."
                className="min-h-24 rounded-xl bg-secondary text-sm"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Controller
            control={control}
            name="targetPlatform"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="br-platform" className="text-xs font-semibold">
                  Target Platform
                </FieldLabel>
                <Input
                  {...field}
                  id="br-platform"
                  disabled={submitting}
                  aria-invalid={fieldState.invalid}
                  placeholder="IG Reels / Carousel"
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="refLink"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="br-ref" className="text-xs font-semibold">
                  Link Referensi (Opsional)
                </FieldLabel>
                <Input
                  {...field}
                  id="br-ref"
                  disabled={submitting}
                  aria-invalid={fieldState.invalid}
                  placeholder="https://figma.com/..."
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>

        <Field>
          <FieldLabel htmlFor="br-file" className="text-xs font-semibold">
            Lampiran File Brief (Opsional)
          </FieldLabel>
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            nativeButton={false}
            render={
              <label
                htmlFor="br-file"
                className="h-10 w-full cursor-pointer justify-start rounded-xl border-dashed bg-secondary px-3.5 text-xs font-normal text-muted-foreground hover:border-primary"
              />
            }
          >
            <FileUp className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">
              {fileName || "Pilih file brief (.pdf / .docx / gambar)"}
            </span>
          </Button>
          <input
            id="br-file"
            type="file"
            disabled={submitting}
            className="sr-only"
            onChange={(e) =>
              setValue("fileName", e.target.files?.[0]?.name ?? "", {
                shouldDirty: true,
              })
            }
          />
        </Field>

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
            <span>{submitting ? "Mengirim..." : "Kirim Brief ke Admin"}</span>
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export function BriefModal({
  project,
  onClose,
  onSubmitBrief,
}: BriefModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(project)}
      onClose={onClose}
      title={
        project?.status === "revision"
          ? "Upload Revisi Brief"
          : "Upload Brief Konten"
      }
      subtitle={
        project
          ? `${project.teamName}${project.theme ? ` • ${project.theme}` : ""}`
          : undefined
      }
    >
      {project && (
        <BriefForm
          key={project.id}
          project={project}
          onClose={onClose}
          onSubmitBrief={onSubmitBrief}
        />
      )}
    </ResponsiveModal>
  );
}
