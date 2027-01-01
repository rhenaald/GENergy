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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { applyServerFieldErrors } from "@/lib/action-result";
import type { DivisionDTO } from "@/types/shared";
import { useCreateUserMutation } from "../hooks/use-user-mutations";
import { createUserSchema, type CreateUserInput } from "../schemas/user.schema";

interface CreateUserModalProps {
  open: boolean;
  divisions: DivisionDTO[];
  onClose: () => void;
}

function CreateUserForm({
  divisions,
  onClose,
}: {
  divisions: DivisionDTO[];
  onClose: () => void;
}) {
  const createMutation = useCreateUserMutation();
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      username: "",
      name: "",
      email: "",
      divisionId: divisions[0]?.id ?? "",
      prodi: "",
      temporaryPassword: "",
    },
  });

  const submitting = createMutation.isPending;

  const onSubmit = async (values: CreateUserInput) => {
    try {
      await createMutation.mutateAsync(values);
      reset();
      onClose();
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) {
        setError("root.server", {
          type: "server",
          message:
            err instanceof Error && err.message.trim().length > 0
              ? err.message
              : "Gagal membuat akun baru.",
        });
      }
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Controller
            control={control}
            name="username"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="cu-npm" className="text-xs font-semibold">
                  NPM
                </FieldLabel>
                <Input
                  {...field}
                  id="cu-npm"
                  disabled={submitting}
                  aria-invalid={fieldState.invalid}
                  placeholder="247006099"
                  className="h-9 rounded-xl bg-card"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="divisionId"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="cu-divisi" className="text-xs font-semibold">
                  Divisi
                </FieldLabel>
                <Select
                  disabled={submitting}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value ?? "");
                    field.onBlur();
                  }}
                >
                  <SelectTrigger
                    id="cu-divisi"
                    aria-invalid={fieldState.invalid}
                    className="h-9 w-full rounded-xl bg-card"
                  >
                    <SelectValue placeholder="Pilih divisi">
                      {(val: string | null) =>
                        divisions.find((d) => d.id === val)?.name ?? "Pilih divisi"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {divisions.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>

        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="cu-name" className="text-xs font-semibold">
                Nama Lengkap
              </FieldLabel>
              <Input
                {...field}
                id="cu-name"
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Contoh: Aulia Rahmawati"
                className="h-9 rounded-xl bg-card"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="cu-email" className="text-xs font-semibold">
                Email
              </FieldLabel>
              <Input
                {...field}
                id="cu-email"
                type="email"
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="nama@unsil.ac.id"
                className="h-9 rounded-xl bg-card"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="prodi"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="cu-prodi" className="text-xs font-semibold">
                Program Studi
              </FieldLabel>
              <Input
                {...field}
                id="cu-prodi"
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Informatika"
                className="h-9 rounded-xl bg-card"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="temporaryPassword"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="cu-pass" className="text-xs font-semibold">
                Password Sementara
              </FieldLabel>
              <Input
                {...field}
                id="cu-pass"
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

        <DialogFooter className="pt-2">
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
            <span>{submitting ? "Menyimpan..." : "Buat Akun"}</span>
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  );
}

export function CreateUserModal({
  open,
  divisions,
  onClose,
}: CreateUserModalProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            Tambah Akun Anggota
          </DialogTitle>
          <DialogDescription className="text-xs">
            Akun baru otomatis mendapat role ANGGOTA pada divisi pilihan dan
            wajib mengganti password saat login pertama.
          </DialogDescription>
        </DialogHeader>

        {open && <CreateUserForm divisions={divisions} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
