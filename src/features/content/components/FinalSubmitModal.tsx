"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, Loader2, Send } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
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

const inputCls =
  "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60";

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
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    formState: { errors },
  } = useForm<FinalSubmitFormInput>({
    resolver: zodResolver(finalSubmitSchema),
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
          htmlFor="fs-link"
          className="text-xs font-semibold text-foreground"
        >
          Link Hasil Konten
        </label>
        <input
          id="fs-link"
          disabled={submitting}
          aria-invalid={Boolean(errors.contentLink)}
          placeholder="https://drive.google.com/... atau link IG/TikTok"
          className={cn(
            inputCls,
            errors.contentLink && "border-destructive focus:border-destructive"
          )}
          {...register("contentLink")}
        />
        <FieldError message={errors.contentLink?.message} />
      </div>

      <div>
        <label
          htmlFor="fs-caption"
          className="text-xs font-semibold text-foreground"
        >
          Caption Publikasi
        </label>
        <textarea
          id="fs-caption"
          rows={3}
          disabled={submitting}
          aria-invalid={Boolean(errors.caption)}
          placeholder="Tulis caption atau catatan publikasi..."
          className={cn(
            inputCls,
            errors.caption && "border-destructive focus:border-destructive"
          )}
          {...register("caption")}
        />
        <FieldError message={errors.caption?.message} />
      </div>

      <div>
        <span className="text-xs font-semibold text-foreground">
          Lampiran File Konten (Opsional)
        </span>
        <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-input bg-secondary px-3.5 py-2.5 text-xs text-muted-foreground hover:border-success">
          <FileUp className="h-4 w-4 shrink-0 text-success" />
          <span className="truncate">
            {fileName || "Upload file konten (opsional)"}
          </span>
          <input
            type="file"
            disabled={submitting}
            className="hidden"
            onChange={(e) =>
              setValue("fileName", e.target.files?.[0]?.name ?? "", {
                shouldDirty: true,
              })
            }
          />
        </label>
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
          className="inline-flex items-center gap-1.5 rounded-full bg-success px-5 py-2 text-xs font-semibold text-success-foreground hover:opacity-90 cursor-pointer disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          <span>{submitting ? "Mengirim..." : "Kirim Konten"}</span>
        </button>
      </div>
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
