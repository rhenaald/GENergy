"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload } from "lucide-react";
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
import { cn } from "@/lib/utils";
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
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ImportCsvFormInput>({
    resolver: zodResolver(importCsvFormSchema),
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
      {errors.root?.server?.message && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {errors.root.server.message}
        </div>
      )}

      {result && (
        <div className="space-y-1 rounded-xl border border-success/30 bg-success-subtle p-3 text-xs text-success">
          <p className="font-semibold">
            Import selesai: {result.createdCount} dibuat, {result.skippedCount}{" "}
            dilewati.
          </p>
          {result.errors.length > 0 && (
            <ul className="list-disc pl-4 text-[11px] text-destructive">
              {result.errors.slice(0, 5).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="space-y-1">
        <Label htmlFor="csv-pw" className="text-xs font-semibold">
          Password Sementara Default
        </Label>
        <Input
          id="csv-pw"
          type="password"
          disabled={submitting}
          aria-invalid={Boolean(errors.defaultPassword)}
          placeholder="Minimal 8 karakter (wajib diganti saat login)"
          className="h-9 rounded-xl"
          {...register("defaultPassword")}
        />
        <FieldError message={errors.defaultPassword?.message} />
      </div>

      <div className="space-y-1">
        <Label htmlFor="csv-body" className="text-xs font-semibold">
          Data CSV
        </Label>
        <textarea
          id="csv-body"
          rows={6}
          disabled={submitting}
          aria-invalid={Boolean(errors.csvText)}
          placeholder="247006101,Budi Santoso,budi@unsil.ac.id,MEDINKOM,Informatika"
          {...register("csvText")}
          className={cn(
            "w-full rounded-xl border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:opacity-60",
            errors.csvText && "border-destructive focus:border-destructive"
          )}
        />
        <FieldError message={errors.csvText?.message} />
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={submitting}
          onClick={onClose}
          className="cursor-pointer rounded-full"
        >
          Tutup
        </Button>
        <Button
          type="submit"
          disabled={submitting}
          className="cursor-pointer rounded-full px-5"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Mengimpor..." : "Mulai Import"}</span>
        </Button>
      </DialogFooter>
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
