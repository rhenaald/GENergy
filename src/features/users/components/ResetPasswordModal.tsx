"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "all",
    reValidateMode: "onChange",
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="gap-3.5">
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
          name="newPassword"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="rp-new" className="text-xs font-semibold">
                Password Sementara Baru
              </FieldLabel>
              <Input
                {...field}
                id="rp-new"
                type="password"
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Minimal 8 karakter"
                className="h-9 rounded-xl bg-card"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={onClose}
            className="h-9 cursor-pointer rounded-full px-4"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="h-9 cursor-pointer rounded-full px-5"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>{submitting ? "Mereset..." : "Reset Password"}</span>
          </Button>
        </DialogFooter>
      </FieldGroup>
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
