"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
import type { ContentProject } from "@/types/genbi";
import { useReviewBriefMutation } from "../hooks/use-content-mutations";
import {
  reviewBriefSchema,
  type ReviewBriefFormInput,
} from "../schemas/content.schema";

interface ReviewBriefModalProps {
  project: ContentProject | null;
  onClose: () => void;
  onDecision: (
    projectId: string,
    decision: "brief_acc" | "revision",
    feedback: string
  ) => void;
}

function ReviewBriefForm({
  project,
  onClose,
  onDecision,
}: {
  project: ContentProject;
  onClose: () => void;
  onDecision: ReviewBriefModalProps["onDecision"];
}) {
  const reviewMutation = useReviewBriefMutation(onDecision);
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ReviewBriefFormInput>({
    resolver: zodResolver(reviewBriefSchema),
    defaultValues: {
      decision: "brief_acc",
      feedback:
        "Brief disetujui! Silakan lanjutkan ke tahap produksi konten.",
    },
  });

  const submitting = reviewMutation.isPending;

  const onSubmit = async (values: ReviewBriefFormInput) => {
    try {
      await reviewMutation.mutateAsync({
        projectId: project.id,
        decision: values.decision,
        feedback: values.feedback,
      });
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "Gagal menyimpan review brief.",
      });
    }
  };

  const submitWithDecision = (decision: "brief_acc" | "revision") => {
    setValue("decision", decision, { shouldValidate: false });
    void handleSubmit(onSubmit)();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {project.brief && (
        <div className="rounded-2xl border border-border bg-secondary p-3.5 text-xs text-foreground">
          <p className="font-bold text-foreground">
            {project.brief.targetPlatform}
          </p>
          <p className="mt-1 leading-relaxed text-muted-foreground">
            {project.brief.summary}
          </p>
        </div>
      )}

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
          htmlFor="rb-feedback"
          className="text-xs font-semibold text-foreground"
        >
          Catatan untuk Team
        </label>
        <textarea
          id="rb-feedback"
          rows={3}
          disabled={submitting}
          aria-invalid={Boolean(errors.feedback)}
          placeholder="Catatan persetujuan atau poin revisi (wajib saat meminta revisi)..."
          className={cn(
            "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60",
            errors.feedback && "border-destructive focus:border-destructive"
          )}
          {...register("feedback")}
        />
        <FieldError message={errors.feedback?.message} />
      </div>

      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <button
          type="button"
          disabled={submitting}
          onClick={() => submitWithDecision("revision")}
          className="rounded-full border border-destructive/30 bg-destructive/10 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/15 cursor-pointer disabled:opacity-60"
        >
          Minta Revisi
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => submitWithDecision("brief_acc")}
          className="inline-flex items-center gap-1.5 rounded-full bg-success px-5 py-2 text-xs font-semibold text-success-foreground hover:opacity-90 cursor-pointer disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
          <span>ACC Brief</span>
        </button>
      </div>
    </form>
  );
}

export function ReviewBriefModal({
  project,
  onClose,
  onDecision,
}: ReviewBriefModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(project)}
      onClose={onClose}
      title="Review Brief Konten"
      subtitle={
        project
          ? `${project.teamName}${project.theme ? ` • ${project.theme}` : ""}`
          : undefined
      }
    >
      {project && (
        <ReviewBriefForm
          key={project.id}
          project={project}
          onClose={onClose}
          onDecision={onDecision}
        />
      )}
    </ResponsiveModal>
  );
}
