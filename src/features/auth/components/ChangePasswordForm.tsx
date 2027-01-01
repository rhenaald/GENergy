"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    trigger,
    formState: { errors, isDirty },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    mode: "all",
    reValidateMode: "onChange",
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
          <Alert className="rounded-xl border-warning/30 bg-warning-subtle p-3 text-warning">
            <AlertTriangle />
            <AlertDescription className="text-xs text-warning">
              Anda sedang menggunakan password sementara. Silakan ganti password
              terlebih dahulu untuk melanjutkan ke portal.
            </AlertDescription>
          </Alert>
        )}

        {errors.root?.server?.message && (
          <Alert
            variant="destructive"
            className="rounded-xl border-destructive/30 bg-destructive/10 px-3.5 py-2.5"
          >
            <AlertCircle />
            <AlertDescription className="text-xs font-medium">
              {errors.root.server.message}
            </AlertDescription>
          </Alert>
        )}

        {changePasswordMutation.isSuccess && !isDirty && (
          <Alert className="rounded-xl border-success/30 bg-success-subtle px-3.5 py-2.5 text-success">
            <CheckCircle2 />
            <AlertDescription className="text-xs font-medium text-success">
              Password berhasil diperbarui.
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Controller
              control={control}
              name="currentPassword"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel
                    htmlFor="current-password"
                    className="text-xs font-semibold"
                  >
                    Password Saat Ini
                  </FieldLabel>
                  <Input
                    {...field}
                    id="current-password"
                    type={showPasswords ? "text" : "password"}
                    autoComplete="current-password"
                    disabled={submitting}
                    aria-invalid={fieldState.invalid}
                    placeholder="Masukkan password saat ini"
                    className="h-10 rounded-xl bg-card"
                    onChange={(e) => {
                      field.onChange(e);
                      if (getValues("newPassword")) {
                        void trigger("newPassword");
                      }
                    }}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Controller
                control={control}
                name="newPassword"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="new-password"
                      className="text-xs font-semibold"
                    >
                      Password Baru
                    </FieldLabel>
                    <Input
                      {...field}
                      id="new-password"
                      type={showPasswords ? "text" : "password"}
                      autoComplete="new-password"
                      disabled={submitting}
                      aria-invalid={fieldState.invalid}
                      placeholder="Minimal 8 karakter"
                      className="h-10 rounded-xl bg-card"
                      onChange={(e) => {
                        field.onChange(e);
                        if (getValues("confirmPassword")) {
                          void trigger("confirmPassword");
                        }
                      }}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="confirm-password"
                      className="text-xs font-semibold"
                    >
                      Konfirmasi Password Baru
                    </FieldLabel>
                    <Input
                      {...field}
                      id="confirm-password"
                      type={showPasswords ? "text" : "password"}
                      autoComplete="new-password"
                      disabled={submitting}
                      aria-invalid={fieldState.invalid}
                      placeholder="Ulangi password baru"
                      className="h-10 rounded-xl bg-card"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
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
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
