"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrapActionResult } from "@/lib/action-result";
import {
  beginMutationToast,
  resolveMutationToastError,
  resolveMutationToastSuccess,
} from "@/lib/mutation-toast";
import { queryKeys } from "@/lib/query-keys";
import {
  grantUserRoleAction,
  revokeUserRoleAction,
} from "../actions/role.actions";
import {
  createUserAction,
  importUsersCsvAction,
  resetUserPasswordAction,
  toggleUserActiveAction,
} from "../actions/user.actions";
import type {
  CreateUserInput,
  CsvImportInput,
  GrantRoleInput,
  ResetPasswordInput,
} from "../schemas/user.schema";

function useRefreshUsers() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.users });
    router.refresh();
  };
}

export function useCreateUserMutation() {
  const refreshUsers = useRefreshUsers();
  return useMutation({
    mutationFn: (input: CreateUserInput) =>
      unwrapActionResult(createUserAction(input)),
    onMutate: () => beginMutationToast("Membuat akun baru..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Akun anggota berhasil dibuat.");
      refreshUsers();
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal membuat akun baru.");
    },
  });
}

export function useImportUsersCsvMutation() {
  const refreshUsers = useRefreshUsers();
  return useMutation({
    mutationFn: (input: CsvImportInput) =>
      unwrapActionResult(importUsersCsvAction(input)),
    onMutate: () => beginMutationToast("Mengimpor data anggota CSV..."),
    onSuccess: (data, _vars, ctx) => {
      resolveMutationToastSuccess(
        ctx,
        `Import selesai: ${data.createdCount} dibuat, ${data.skippedCount} dilewati.`
      );
      if (data.createdCount > 0) {
        refreshUsers();
      }
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal mengimpor data CSV.");
    },
  });
}

export function useGrantUserRoleMutation() {
  const refreshUsers = useRefreshUsers();
  return useMutation({
    mutationFn: (input: GrantRoleInput) =>
      unwrapActionResult(grantUserRoleAction(input)),
    onMutate: () => beginMutationToast("Menambahkan role..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(ctx, "Role berhasil ditambahkan.");
      refreshUsers();
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal menambahkan role.");
    },
  });
}

export function useRevokeUserRoleMutation() {
  const refreshUsers = useRefreshUsers();
  return useMutation({
    mutationFn: (input: { userRoleId: string }) =>
      unwrapActionResult(revokeUserRoleAction(input)),
    onMutate: () => beginMutationToast("Mencabut role..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(
        ctx,
        "Role berhasil dicabut dan sesi terkait diperbarui."
      );
      refreshUsers();
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal mencabut role.");
    },
  });
}

export function useResetPasswordMutation() {
  const refreshUsers = useRefreshUsers();
  return useMutation({
    mutationFn: (input: ResetPasswordInput) =>
      unwrapActionResult(resetUserPasswordAction(input)),
    onMutate: () => beginMutationToast("Mereset password pengguna..."),
    onSuccess: (_data, _vars, ctx) => {
      resolveMutationToastSuccess(
        ctx,
        "Password sementara baru berhasil ditetapkan."
      );
      refreshUsers();
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal mereset password pengguna.");
    },
  });
}

export function useToggleUserActiveMutation() {
  const refreshUsers = useRefreshUsers();
  return useMutation({
    mutationFn: (input: { userId: string; isActive: boolean }) =>
      unwrapActionResult(toggleUserActiveAction(input)),
    onMutate: (vars) =>
      beginMutationToast(
        vars.isActive ? "Mengaktifkan akun..." : "Menonaktifkan akun..."
      ),
    onSuccess: (_data, vars, ctx) => {
      resolveMutationToastSuccess(
        ctx,
        vars.isActive ? "Akun berhasil diaktifkan." : "Akun berhasil dinonaktifkan."
      );
      refreshUsers();
    },
    onError: (err, _vars, ctx) => {
      resolveMutationToastError(ctx, err, "Gagal memperbarui status akun.");
    },
  });
}
