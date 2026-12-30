"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  beginMutationToast,
  resolveMutationToastError,
  resolveMutationToastSuccess,
} from "@/lib/mutation-toast";
import { queryKeys } from "@/lib/query-keys";
import type { EventCategory } from "@/types/genbi";

export interface CreateEventPayload {
  title: string;
  description: string;
  category: EventCategory;
  divisionId?: string;
  eventDate: string;
  location: string;
  pointsReward: number;
}

export interface SubmitAttendancePayload {
  eventId: string;
  status: "hadir" | "izin" | "sakit";
  notes: string;
  proofFileName: string;
}

export function useCreateEventMutation(
  createEventFn: (payload: CreateEventPayload) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateEventPayload) => {
      createEventFn(payload);
    },
    onMutate: () => beginMutationToast("Mempublikasikan event..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Event berhasil dipublikasikan.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.events });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal mempublikasikan event.");
    },
  });
}

export function useSubmitAttendanceMutation(
  submitAttendanceFn: (payload: SubmitAttendancePayload) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: SubmitAttendancePayload) => {
      submitAttendanceFn(payload);
    },
    onMutate: () => beginMutationToast("Mengirim kehadiran..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Kehadiran berhasil dicatat.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.events });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal mengirim absensi.");
    },
  });
}
