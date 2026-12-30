"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { applyServerFieldErrors } from "@/lib/action-result";
import { useChangePasswordMutation } from "../hooks/use-auth-mutations";
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "../schemas/auth.schema";

interface ChangePasswordFormProps {
  mustChangePassword: boolean;
}

export function ChangePasswordForm({
  mustChangePassword,
}: ChangePasswordFormProps) {
  const router = useRouter();
  const [showPasswords, setShowPasswords] = useState(false);
  const changePasswordMutation = useChangePasswordMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const submitting = changePasswordMutation.isPending;

  const onSubmit = async (values: ChangePasswordInput) => {
    try {
      await changePasswordMutation.mutateAsync(values);
      reset();
      router.refresh();
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) {
        setError("root.server", {
          type: "server",
          message:
            err instanceof Error && err.message.trim().length > 0
              ? err.message
              : "Gagal memperbarui password. Silakan coba lagi.",
        });
      }
    }
  };

  return (
    <Card className="rounded-2xl border-border/80">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-base font-bold">
              Ubah Password Akun
            </CardTitle>
            <CardDescription className="text-xs">
              Gunakan minimal 8 karakter. Sesi lain milik akun ini akan keluar
              otomatis setelah password diperbarui.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowPasswords((v) => !v)}
            className="cursor-pointer shrink-0 gap-1.5 text-xs"
          >
            {showPasswords ? (
              <>
                <EyeOff className="size-3.5" /> Sembunyikan
              </>
            ) : (
              <>
                <Eye className="size-3.5" /> Tampilkan
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {mustChangePassword && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning-subtle p-3 text-xs text-warning"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
            <p>
              Anda sedang menggunakan password sementara. Silakan ganti password
              terlebih dahulu untuk melanjutkan ke portal.
            </p>
          </div>
        )}

        {errors.root?.server?.message && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {errors.root.server.message}
          </div>
        )}

        {changePasswordMutation.isSuccess && !isDirty && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-success/30 bg-success-subtle px-3.5 py-2.5 text-xs font-medium text-success"
          >
            <CheckCircle2 className="size-4 shrink-0" />
            <span>Password berhasil diperbarui.</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="current-password" className="text-xs font-semibold">
              Password Saat Ini
            </Label>
            <Input
              id="current-password"
              type={showPasswords ? "text" : "password"}
              autoComplete="current-password"
              disabled={submitting}
              aria-invalid={Boolean(errors.currentPassword)}
              placeholder="Masukkan password saat ini"
              className="h-10 rounded-xl"
              {...register("currentPassword")}
            />
            <FieldError message={errors.currentPassword?.message} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="new-password" className="text-xs font-semibold">
                Password Baru
              </Label>
              <Input
                id="new-password"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                disabled={submitting}
                aria-invalid={Boolean(errors.newPassword)}
                placeholder="Minimal 8 karakter"
                className="h-10 rounded-xl"
                {...register("newPassword")}
              />
              <FieldError message={errors.newPassword?.message} />
            </div>

            <div className="space-y-1">
              <Label
                htmlFor="confirm-password"
                className="text-xs font-semibold"
              >
                Konfirmasi Password Baru
              </Label>
              <Input
                id="confirm-password"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                disabled={submitting}
                aria-invalid={Boolean(errors.confirmPassword)}
                placeholder="Ulangi password baru"
                className="h-10 rounded-xl"
                {...register("confirmPassword")}
              />
              <FieldError message={errors.confirmPassword?.message} />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              disabled={submitting}
              className="h-9 cursor-pointer rounded-full px-5 text-xs font-semibold"
            >
              {submitting && <Loader2 className="size-3.5 animate-spin" />}
              <span>{submitting ? "Menyimpan..." : "Simpan Password"}</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
