"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  beginMutationToast,
  resolveMutationToastError,
  resolveMutationToastSuccess,
} from "@/lib/mutation-toast";
import { queryKeys } from "@/lib/query-keys";

export interface CreateTaskPayload {
  title: string;
  description: string;
  divisionId?: string;
  deadline: string;
  maxPoints: number;
  submissionType: "link" | "file" | "text";
}

export interface SubmitTaskPayload {
  taskId: string;
  content: string;
  fileName?: string;
}

export interface GradeSubmissionPayload {
  submissionId: string;
  score: number;
  feedback: string;
}

export function useCreateTaskMutation(
  createTaskFn: (payload: CreateTaskPayload) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateTaskPayload) => {
      createTaskFn(payload);
    },
    onMutate: () => beginMutationToast("Menyimpan tugas baru..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Tugas baru berhasil dibuat.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal menyimpan tugas.");
    },
  });
}

export function useSubmitTaskMutation(
  submitTaskFn: (payload: SubmitTaskPayload) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: SubmitTaskPayload) => {
      submitTaskFn(payload);
    },
    onMutate: () => beginMutationToast("Mengirim pengumpulan tugas..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Tugas berhasil dikumpulkan.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal mengumpulkan tugas.");
    },
  });
}

export function useGradeSubmissionMutation(
  gradeFn: (submissionId: string, score: number, feedback: string) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: GradeSubmissionPayload) => {
      gradeFn(payload.submissionId, payload.score, payload.feedback);
    },
    onMutate: () => beginMutationToast("Menyimpan nilai tugas..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Nilai dan feedback berhasil disimpan.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal menyimpan nilai tugas.");
    },
  });
}
