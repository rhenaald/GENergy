"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useResetPasswordMutation } from "../hooks/use-user-mutations";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "../schemas/user.schema";
import type { ManagedUserDTO } from "../types/users.types";

interface ResetPasswordModalProps {
  user: ManagedUserDTO | null;
  onClose: () => void;
}

function ResetPasswordForm({
  user,
  onClose,
}: {
  user: ManagedUserDTO;
  onClose: () => void;
}) {
  const resetMutation = useResetPasswordMutation();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      userId: user.id,
      newPassword: "",
    },
  });

  const submitting = resetMutation.isPending;

  const onSubmit = async (values: ResetPasswordInput) => {
    try {
      await resetMutation.mutateAsync(values);
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error && err.message.trim().length > 0
            ? err.message
            : "Gagal mereset password pengguna.",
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

      <div className="space-y-1">
        <Label htmlFor="rp-new" className="text-xs font-semibold">
          Password Sementara Baru
        </Label>
        <Input
          id="rp-new"
          type="password"
          disabled={submitting}
          aria-invalid={Boolean(errors.newPassword)}
          placeholder="Minimal 8 karakter"
          className="h-9 rounded-xl"
          {...register("newPassword")}
        />
        <FieldError message={errors.newPassword?.message} />
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={submitting}
          onClick={onClose}
          className="cursor-pointer rounded-full"
        >
          Batal
        </Button>
        <Button
          type="submit"
          disabled={submitting}
          className="cursor-pointer rounded-full px-5"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Mereset..." : "Reset Password"}</span>
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ResetPasswordModal({
  user,
  onClose,
}: ResetPasswordModalProps) {
  return (
    <Dialog open={Boolean(user)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            Reset Password — {user?.name}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Sesi aktif akun ini akan dicabut dan pengguna wajib mengganti
            password saat login berikutnya.
          </DialogDescription>
        </DialogHeader>

        {user && (
          <ResetPasswordForm key={user.id} user={user} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}
