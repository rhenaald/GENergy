"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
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
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ReviewBriefFormInput>({
    resolver: zodResolver(reviewBriefSchema),
    mode: "all",
    reValidateMode: "onChange",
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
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
          name="feedback"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="rb-feedback" className="text-xs font-semibold">
                Catatan untuk Team
              </FieldLabel>
              <Textarea
                {...field}
                id="rb-feedback"
                rows={3}
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Catatan persetujuan atau poin revisi (wajib saat meminta revisi)..."
                className="min-h-20 rounded-xl bg-secondary text-sm"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="destructive"
            disabled={submitting}
            onClick={() => submitWithDecision("revision")}
            className="h-9 cursor-pointer rounded-full border border-destructive/30 px-4 text-xs font-semibold"
          >
            Minta Revisi
          </Button>
          <Button
            type="button"
            disabled={submitting}
            onClick={() => submitWithDecision("brief_acc")}
            className="h-9 cursor-pointer gap-1.5 rounded-full bg-success px-5 text-xs font-semibold text-success-foreground hover:bg-success/90"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            <span>ACC Brief</span>
          </Button>
        </div>
      </FieldGroup>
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
