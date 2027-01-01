"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2, Save, User } from "lucide-react";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { applyServerFieldErrors } from "@/lib/action-result";
import type { SessionUserDTO } from "@/types/shared";
import { useUpdateProfileMutation } from "../hooks/use-auth-mutations";
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from "../schemas/auth.schema";

interface EditProfileFormProps {
  sessionUser: SessionUserDTO;
}

export function EditProfileForm({ sessionUser }: EditProfileFormProps) {
  const router = useRouter();
  const updateProfileMutation = useUpdateProfileMutation();

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      name: sessionUser.name,
      prodi: sessionUser.prodi ?? "",
    },
  });

  useEffect(() => {
    reset({
      name: sessionUser.name,
      prodi: sessionUser.prodi ?? "",
    });
  }, [sessionUser.name, sessionUser.prodi, reset]);

  const submitting = updateProfileMutation.isPending;

  const onSubmit = async (values: UpdateProfileInput) => {
    try {
      const result = await updateProfileMutation.mutateAsync(values);
      reset({
        name: result.name,
        prodi: result.prodi ?? "",
      });
      router.refresh();
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) {
        setError("root.server", {
          type: "server",
          message:
            err instanceof Error && err.message.trim().length > 0
              ? err.message
              : "Gagal memperbarui profil. Silakan coba lagi.",
        });
      }
    }
  };

  return (
    <Card className="rounded-2xl border-border/80">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-bold">
          <User className="size-4 text-primary" />
          <span>Edit Profil</span>
        </CardTitle>
        <CardDescription className="text-xs">
          Perbarui nama lengkap dan program studi Anda. Perubahan email dikelola
          melalui admin hingga verifikasi email aktif.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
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

        {updateProfileMutation.isSuccess && !isDirty && (
          <Alert className="rounded-xl border-success/30 bg-success-subtle px-3.5 py-2.5 text-success">
            <CheckCircle2 />
            <AlertDescription className="text-xs font-medium text-success">
              Profil berhasil diperbarui.
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Controller
                control={control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="profile-name"
                      className="text-xs font-semibold"
                    >
                      Nama Lengkap
                    </FieldLabel>
                    <Input
                      {...field}
                      id="profile-name"
                      disabled={submitting}
                      aria-invalid={fieldState.invalid}
                      placeholder="Nama lengkap Anda"
                      className="h-10 rounded-xl bg-card"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={control}
                name="prodi"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="profile-prodi"
                      className="text-xs font-semibold"
                    >
                      Program Studi
                    </FieldLabel>
                    <Input
                      {...field}
                      id="profile-prodi"
                      disabled={submitting}
                      aria-invalid={fieldState.invalid}
                      placeholder="Contoh: Sistem Informasi"
                      className="h-10 rounded-xl bg-card"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Field>
              <FieldLabel
                htmlFor="profile-email-readonly"
                className="text-xs font-semibold"
              >
                Email Unsil
              </FieldLabel>
              <Input
                id="profile-email-readonly"
                type="email"
                value={sessionUser.email}
                readOnly
                disabled
                className="h-10 rounded-xl bg-muted/60 text-muted-foreground"
              />
              <FieldDescription className="text-[11px]">
                Email bersifat read-only. Hubungi Super User apabila memerlukan
                perubahan alamat email.
              </FieldDescription>
            </Field>

            <div className="flex justify-end gap-2 pt-1">
              {isDirty && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() =>
                    reset({
                      name: sessionUser.name,
                      prodi: sessionUser.prodi ?? "",
                    })
                  }
                  className="h-9 cursor-pointer rounded-full px-4 text-xs font-semibold"
                >
                  Batal
                </Button>
              )}
              <Button
                type="submit"
                disabled={submitting || !isDirty}
                className="h-9 cursor-pointer gap-1.5 rounded-full px-5 text-xs font-semibold"
              >
                {submitting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )}
                <span>{submitting ? "Menyimpan..." : "Simpan Profil"}</span>
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
