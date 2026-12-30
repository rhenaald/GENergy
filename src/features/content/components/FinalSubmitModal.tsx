"use client";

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
import { Input } from "@/components/ui/input";
import { ResponsiveModal } from "@/components/ui/skiper";
import { Textarea } from "@/components/ui/textarea";
import type { ContentProject, ContentSubmission } from "@/types/genbi";
import { useSubmitFinalContentMutation } from "../hooks/use-content-mutations";
import {
  finalSubmitSchema,
  type FinalSubmitFormInput,
} from "../schemas/content.schema";

interface FinalSubmitModalProps {
  project: ContentProject | null;
  onClose: () => void;
  onSubmitFinal: (
    projectId: string,
    submission: Omit<ContentSubmission, "submittedAt" | "submittedBy">
  ) => void;
}

function FinalSubmitForm({
  project,
  onClose,
  onSubmitFinal,
}: {
  project: ContentProject;
  onClose: () => void;
  onSubmitFinal: FinalSubmitModalProps["onSubmitFinal"];
}) {
  const submitFinalMutation = useSubmitFinalContentMutation(onSubmitFinal);
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    formState: { errors },
  } = useForm<FinalSubmitFormInput>({
    resolver: zodResolver(finalSubmitSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      contentLink: "",
      caption: "",
      fileName: "",
    },
  });

  const fileName = useWatch({ control, name: "fileName" });
  const submitting = submitFinalMutation.isPending;

  const onSubmit = async (values: FinalSubmitFormInput) => {
    try {
      await submitFinalMutation.mutateAsync({
        projectId: project.id,
        submission: {
          contentLink: values.contentLink,
          caption: values.caption,
          fileName: values.fileName || undefined,
        },
      });
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "Gagal mengirim konten final.",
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
          name="contentLink"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="fs-link" className="text-xs font-semibold">
                Link Hasil Konten
              </FieldLabel>
              <Input
                {...field}
                id="fs-link"
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="https://drive.google.com/... atau link IG/TikTok"
                className="h-10 rounded-xl bg-secondary text-sm"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="caption"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="fs-caption" className="text-xs font-semibold">
                Caption Publikasi
              </FieldLabel>
              <Textarea
                {...field}
                id="fs-caption"
                rows={3}
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Tulis caption atau catatan publikasi..."
                className="min-h-20 rounded-xl bg-secondary text-sm"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Field>
          <FieldLabel htmlFor="fs-file" className="text-xs font-semibold">
            Lampiran File Konten (Opsional)
          </FieldLabel>
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            nativeButton={false}
            render={
              <label
                htmlFor="fs-file"
                className="h-10 w-full cursor-pointer justify-start rounded-xl border-dashed bg-secondary px-3.5 text-xs font-normal text-muted-foreground hover:border-success"
              />
            }
          >
            <FileUp className="h-4 w-4 shrink-0 text-success" />
            <span className="truncate">
              {fileName || "Upload file konten (opsional)"}
            </span>
          </Button>
          <input
            id="fs-file"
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
            className="h-9 cursor-pointer gap-1.5 rounded-full bg-success px-5 text-xs font-semibold text-success-foreground hover:bg-success/90"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{submitting ? "Mengirim..." : "Kirim Konten"}</span>
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export function FinalSubmitModal({
  project,
  onClose,
  onSubmitFinal,
}: FinalSubmitModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(project)}
      onClose={onClose}
      title="Submit Hasil Konten"
      subtitle={
        project
          ? `${project.teamName}${project.theme ? ` • ${project.theme}` : ""}`
          : undefined
      }
    >
      {project && (
        <FinalSubmitForm
          key={project.id}
          project={project}
          onClose={onClose}
          onSubmitFinal={onSubmitFinal}
        />
      )}
    </ResponsiveModal>
  );
}
