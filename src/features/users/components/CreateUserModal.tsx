"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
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
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
      {errors.root?.server?.message && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {errors.root.server.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="cu-npm" className="text-xs font-semibold">
            NPM
          </Label>
          <Input
            id="cu-npm"
            disabled={submitting}
            aria-invalid={Boolean(errors.username)}
            placeholder="247006099"
            className="h-9 rounded-xl"
            {...register("username")}
          />
          <FieldError message={errors.username?.message} />
        </div>

        <div className="space-y-1">
          <Label htmlFor="cu-divisi" className="text-xs font-semibold">
            Divisi
          </Label>
          <Controller
            control={control}
            name="divisionId"
            render={({ field }) => (
              <Select
                disabled={submitting}
                value={field.value}
                onValueChange={(value) => field.onChange(value ?? "")}
              >
                <SelectTrigger
                  id="cu-divisi"
                  aria-invalid={Boolean(errors.divisionId)}
                  className="h-9 w-full rounded-xl"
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
            )}
          />
          <FieldError message={errors.divisionId?.message} />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="cu-name" className="text-xs font-semibold">
          Nama Lengkap
        </Label>
        <Input
          id="cu-name"
          disabled={submitting}
          aria-invalid={Boolean(errors.name)}
          placeholder="Contoh: Aulia Rahmawati"
          className="h-9 rounded-xl"
          {...register("name")}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div className="space-y-1">
        <Label htmlFor="cu-email" className="text-xs font-semibold">
          Email
        </Label>
        <Input
          id="cu-email"
          type="email"
          disabled={submitting}
          aria-invalid={Boolean(errors.email)}
          placeholder="nama@unsil.ac.id"
          className="h-9 rounded-xl"
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div className="space-y-1">
        <Label htmlFor="cu-prodi" className="text-xs font-semibold">
          Program Studi
        </Label>
        <Input
          id="cu-prodi"
          disabled={submitting}
          aria-invalid={Boolean(errors.prodi)}
          placeholder="Informatika"
          className="h-9 rounded-xl"
          {...register("prodi")}
        />
        <FieldError message={errors.prodi?.message} />
      </div>

      <div className="space-y-1">
        <Label htmlFor="cu-pass" className="text-xs font-semibold">
          Password Sementara
        </Label>
        <Input
          id="cu-pass"
          type="password"
          disabled={submitting}
          aria-invalid={Boolean(errors.temporaryPassword)}
          placeholder="Minimal 8 karakter"
          className="h-9 rounded-xl"
          {...register("temporaryPassword")}
        />
        <FieldError message={errors.temporaryPassword?.message} />
      </div>

      <DialogFooter className="pt-2">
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
          <span>{submitting ? "Menyimpan..." : "Buat Akun"}</span>
        </Button>
      </DialogFooter>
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
