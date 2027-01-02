"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";
import { unwrapActionResult } from "@/lib/action-result";
import {
  beginMutationToast,
  resolveMutationToastError,
  resolveMutationToastSuccess,
} from "@/lib/mutation-toast";
import {
  changePasswordAction,
  switchActiveRoleAction,
  updateProfileAction,
} from "../actions/auth.actions";
import type {
  ChangePasswordInput,
  LoginInput,
  UpdateProfileInput,
} from "../schemas/auth.schema";
import type { SwitchActiveRoleInput } from "../schemas/role-switch.schema";

export function useLoginMutation() {
  return useMutation({
    mutationFn: async (input: LoginInput) => {
      const result = await authClient.signIn.username({
        username: input.username.trim().toLowerCase(),
        password: input.password,
      });

      if (result.error) {
        if (result.error.status === 429) {
          throw new Error(
            "Terlalu banyak percobaan login. Silakan tunggu 1 menit lalu coba lagi."
          );
        }
        if (result.error.status && result.error.status >= 500) {
          throw new Error("Terjadi kesalahan pada server. Silakan coba lagi.");
        }
        throw new Error("NPM atau password salah.");
      }

      return result.data;
    },
    onMutate: () => beginMutationToast("Memverifikasi akun..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Berhasil masuk. Mengalihkan...");
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(
        ctx,
        err,
        "Tidak dapat terhubung ke server. Silakan coba lagi."
      );
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) =>
      unwrapActionResult(changePasswordAction(input)),
    onMutate: () => beginMutationToast("Memperbarui password..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Password berhasil diperbarui.");
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(
        ctx,
        err,
        "Gagal memperbarui password. Silakan coba lagi."
      );
    },
  });
}

export function useUpdateProfileMutation() {
  return useMutation({
    mutationFn: (input: UpdateProfileInput) =>
      unwrapActionResult(updateProfileAction(input)),
    onMutate: () => beginMutationToast("Menyimpan perubahan profil..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Profil berhasil diperbarui.");
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(
        ctx,
        err,
        "Gagal memperbarui profil. Silakan coba lagi."
      );
    },
  });
}

export function useSwitchRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SwitchActiveRoleInput) =>
      unwrapActionResult(switchActiveRoleAction(input)),
    onMutate: () => beginMutationToast("Mengganti mode role aktif..."),
    onSuccess: (_data, _vars, ctx) => {
      queryClient.clear();
      resolveMutationToastSuccess(ctx, "Mode role aktif berhasil diperbarui.");
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(
        ctx,
        err,
        "Gagal mengganti mode role aktif. Silakan coba lagi."
      );
    },
  });
}
