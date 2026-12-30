"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, Loader2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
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

const inputCls =
  "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60";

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
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    formState: { errors },
  } = useForm<BriefFormInput>({
    resolver: zodResolver(briefSchema),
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
          htmlFor="br-summary"
          className="text-xs font-semibold text-foreground"
        >
          Ringkasan Konsep &amp; Alur Konten
        </label>
        <textarea
          id="br-summary"
          rows={4}
          disabled={submitting}
          aria-invalid={Boolean(errors.summary)}
          placeholder="Jelaskan konsep konten, alur slide/video, dan pesan utama..."
          className={cn(
            inputCls,
            "py-2.5",
            errors.summary && "border-destructive focus:border-destructive"
          )}
          {...register("summary")}
        />
        <FieldError message={errors.summary?.message} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="br-platform"
            className="text-xs font-semibold text-foreground"
          >
            Target Platform
          </label>
          <input
            id="br-platform"
            disabled={submitting}
            aria-invalid={Boolean(errors.targetPlatform)}
            placeholder="IG Reels / Carousel"
            className={cn(
              inputCls,
              errors.targetPlatform && "border-destructive focus:border-destructive"
            )}
            {...register("targetPlatform")}
          />
          <FieldError message={errors.targetPlatform?.message} />
        </div>

        <div>
          <label
            htmlFor="br-ref"
            className="text-xs font-semibold text-foreground"
          >
            Link Referensi (Opsional)
          </label>
          <input
            id="br-ref"
            disabled={submitting}
            aria-invalid={Boolean(errors.refLink)}
            placeholder="https://figma.com/..."
            className={cn(
              inputCls,
              errors.refLink && "border-destructive focus:border-destructive"
            )}
            {...register("refLink")}
          />
          <FieldError message={errors.refLink?.message} />
        </div>
      </div>

      <div>
        <span className="text-xs font-semibold text-foreground">
          Lampiran File Brief (Opsional)
        </span>
        <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-input bg-secondary px-3.5 py-2.5 text-xs text-muted-foreground hover:border-primary">
          <FileUp className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">
            {fileName || "Pilih file brief (.pdf / .docx / gambar)"}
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
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Mengirim..." : "Kirim Brief ke Admin"}</span>
        </button>
      </div>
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
