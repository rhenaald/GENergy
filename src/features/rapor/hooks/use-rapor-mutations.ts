"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  beginMutationToast,
  resolveMutationToastError,
  resolveMutationToastSuccess,
} from "@/lib/mutation-toast";
import { queryKeys } from "@/lib/query-keys";

export interface AddActivityPayload {
  type: "kesibukan" | "prestasi";
  title: string;
  categoryOrLevel: string;
  organizer?: string;
  periodOrYear: string;
  fileName?: string;
  proofImageUrl?: string;
}

export function useAddActivityMutation(
  addFn: (payload: AddActivityPayload) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: AddActivityPayload) => {
      addFn(payload);
    },
    onMutate: () => beginMutationToast("Menyimpan rekam jejak..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Rekam jejak berhasil ditambahkan.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.rapor });
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal menyimpan rekam jejak.");
    },
  });
}
