"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  beginMutationToast,
  resolveMutationToastError,
  resolveMutationToastSuccess,
} from "@/lib/mutation-toast";
import { queryKeys } from "@/lib/query-keys";
import type { ContentBrief, ContentSubmission } from "@/types/genbi";

export interface CreateTeamPayload {
  teamName: string;
  theme: string;
  description: string;
  divisionId?: string;
  memberIds: string[];
  briefDeadline?: string;
  contentDeadline?: string;
  pointsReward: number;
}

export interface UpdateThemePayload {
  projectId: string;
  theme: string;
  description: string;
  briefDeadline?: string;
  contentDeadline?: string;
}

export interface SubmitBriefPayload {
  projectId: string;
  brief: Omit<ContentBrief, "submittedAt" | "submittedBy">;
}

export interface ReviewBriefPayload {
  projectId: string;
  decision: "brief_acc" | "revision";
  feedback: string;
}

export interface FinalSubmitPayload {
  projectId: string;
  submission: Omit<ContentSubmission, "submittedAt" | "submittedBy">;
}

export function useCreateTeamMutation(
  createFn: (payload: CreateTeamPayload) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateTeamPayload) => {
      createFn(payload);
    },
    onMutate: () => beginMutationToast("Membentuk team konten..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Team konten berhasil dibentuk.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.content });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal membentuk team konten.");
    },
  });
}

export function useCreateTeamsBatchMutation(
  createBatchFn: (payloads: CreateTeamPayload[]) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payloads: CreateTeamPayload[]) => {
      createBatchFn(payloads);
      return payloads.length;
    },
    onMutate: () => beginMutationToast("Menyimpan batch team konten..."),
    onSuccess: (count, _vars, ctx) => {
      resolveMutationToastSuccess(
        ctx,
        `${count} team konten berhasil disimpan.`
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.content });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal menyimpan batch team.");
    },
  });
}

export function useUpdateThemeMutation(
  updateFn: (
    projectId: string,
    theme: string,
    description: string,
    briefDeadline?: string,
    contentDeadline?: string
  ) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateThemePayload) => {
      updateFn(
        payload.projectId,
        payload.theme,
        payload.description,
        payload.briefDeadline,
        payload.contentDeadline
      );
    },
    onMutate: () => beginMutationToast("Memperbarui tema & deadline..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Tema dan deadline berhasil diperbarui.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.content });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal memperbarui tema & deadline.");
    },
  });
}

export function useSubmitBriefMutation(
  submitFn: (
    projectId: string,
    brief: Omit<ContentBrief, "submittedAt" | "submittedBy">
  ) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: SubmitBriefPayload) => {
      submitFn(payload.projectId, payload.brief);
    },
    onMutate: () => beginMutationToast("Mengirim brief ke admin..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Brief berhasil dikirim untuk ditinjau.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.content });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal mengirim brief.");
    },
  });
}

export function useReviewBriefMutation(
  reviewFn: (
    projectId: string,
    decision: "brief_acc" | "revision",
    feedback: string
  ) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ReviewBriefPayload) => {
      reviewFn(payload.projectId, payload.decision, payload.feedback);
      return payload.decision;
    },
    onMutate: () => beginMutationToast("Menyimpan hasil review brief..."),
    onSuccess: (decision, _vars, ctx) => {
      resolveMutationToastSuccess(
        ctx,
        decision === "brief_acc"
          ? "Brief disetujui (ACC)."
          : "Permintaan revisi brief dikirim."
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.content });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal menyimpan review brief.");
    },
  });
}

export function useSubmitFinalContentMutation(
  submitFn: (
    projectId: string,
    submission: Omit<ContentSubmission, "submittedAt" | "submittedBy">
  ) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: FinalSubmitPayload) => {
      submitFn(payload.projectId, payload.submission);
    },
    onMutate: () => beginMutationToast("Mengirim hasil konten final..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(
        ctx,
        "Hasil konten final berhasil disubmit."
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.content });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal mengirim konten final.");
    },
  });
}
