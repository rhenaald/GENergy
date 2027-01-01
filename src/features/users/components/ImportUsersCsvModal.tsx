"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2, Upload } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Textarea } from "@/components/ui/textarea";
import { useImportUsersCsvMutation } from "../hooks/use-user-mutations";
import {
  importCsvFormSchema,
  parseCsvLines,
  type ImportCsvFormInput,
} from "../schemas/user.schema";

interface ImportUsersCsvModalProps {
  open: boolean;
  onClose: () => void;
}

function ImportUsersCsvForm({ onClose }: { onClose: () => void }) {
  const importMutation = useImportUsersCsvMutation();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ImportCsvFormInput>({
    resolver: zodResolver(importCsvFormSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      defaultPassword: "",
      csvText: "",
    },
  });

  const submitting = importMutation.isPending;
  const result = importMutation.data;

  const onSubmit = async (values: ImportCsvFormInput) => {
    try {
      const rows = parseCsvLines(values.csvText);
      await importMutation.mutateAsync({
        defaultPassword: values.defaultPassword,
        rows,
      });
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error && err.message.trim().length > 0
            ? err.message
            : "Gagal mengimpor data CSV.",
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

        {result && (
          <Alert className="rounded-xl border-success/30 bg-success-subtle p-3 text-success">
            <CheckCircle2 />
            <AlertTitle className="text-xs font-semibold">
              Import selesai: {result.createdCount} dibuat, {result.skippedCount}{" "}
              dilewati.
            </AlertTitle>
            {result.errors.length > 0 && (
              <AlertDescription className="text-destructive">
                <ul className="list-disc pl-4 text-[11px]">
                  {result.errors.slice(0, 5).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </AlertDescription>
            )}
          </Alert>
        )}

        <Controller
          control={control}
          name="defaultPassword"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="csv-pw" className="text-xs font-semibold">
                Password Sementara Default
              </FieldLabel>
              <Input
                {...field}
                id="csv-pw"
                type="password"
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Minimal 8 karakter (wajib diganti saat login)"
                className="h-9 rounded-xl bg-card"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="csvText"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="csv-body" className="text-xs font-semibold">
                Data CSV
              </FieldLabel>
              <Textarea
                {...field}
                id="csv-body"
                rows={6}
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="247006101,Budi Santoso,budi@unsil.ac.id,MEDINKOM,Informatika"
                className="min-h-32 rounded-xl bg-background font-mono text-xs"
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
            Tutup
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="h-9 cursor-pointer rounded-full px-5"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>{submitting ? "Mengimpor..." : "Mulai Import"}</span>
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  );
}

export function ImportUsersCsvModal({
  open,
  onClose,
}: ImportUsersCsvModalProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Upload className="size-4 text-primary" />
            <span>Import Anggota via CSV</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Format tiap baris: <code>npm,nama,email,kode_divisi,prodi</code>{" "}
            (kode: BPH, SOSLINGMAS, PEND, EKRAF, BRANDING, MSDM, MEDINKOM).
          </DialogDescription>
        </DialogHeader>

        {open && <ImportUsersCsvForm onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
