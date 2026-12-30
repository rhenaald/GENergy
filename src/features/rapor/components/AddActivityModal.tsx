"use client";

import type { ChangeEvent } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, Loader2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FieldError } from "@/components/ui/field-error";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
import {
  useAddActivityMutation,
  type AddActivityPayload,
} from "../hooks/use-rapor-mutations";
import {
  KESIBUKAN_TYPES,
  PRESTASI_LEVELS,
  addActivitySchema,
  validateProofImageFile,
  type AddActivityFormInput,
} from "../schemas/rapor.schema";

const TYPE_LABELS: Record<"prestasi" | "kesibukan", string> = {
  prestasi: "Prestasi Anggota",
  kesibukan: "Data Kesibukan (Magang/Panitia)",
};

interface AddActivityModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (payload: AddActivityPayload) => void;
}

const inputCls =
  "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60";

function AddActivityForm({ onClose, onAdd }: Omit<AddActivityModalProps, "open">) {
  const addActivityMutation = useAddActivityMutation(onAdd);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<AddActivityFormInput>({
    resolver: zodResolver(addActivitySchema),
    defaultValues: {
      type: "prestasi",
      title: "",
      categoryOrLevel: "Nasional",
      periodOrYear: "2026",
      organizer: "",
      fileName: "",
      proofImageUrl: "",
    },
  });

  const actType = useWatch({ control, name: "type" });
  const fileName = useWatch({ control, name: "fileName" });
  const proofImageUrl = useWatch({ control, name: "proofImageUrl" });
  const submitting = addActivityMutation.isPending;
  const levelOptions =
    actType === "prestasi" ? PRESTASI_LEVELS : KESIBUKAN_TYPES;

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setValue("fileName", "", { shouldDirty: true });
      setValue("proofImageUrl", "", { shouldDirty: true });
      clearErrors("proofImageUrl");
      return;
    }

    const validationError = validateProofImageFile(file);
    if (validationError) {
      e.target.value = "";
      setValue("fileName", "", { shouldDirty: true });
      setValue("proofImageUrl", "", { shouldDirty: true });
      setError("proofImageUrl", { type: "manual", message: validationError });
      toast.error(validationError);
      return;
    }

    clearErrors("proofImageUrl");
    setValue("fileName", file.name, { shouldDirty: true });
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setValue("proofImageUrl", reader.result, { shouldDirty: true });
      }
    };
    reader.onerror = () => {
      const msg = "Gagal membaca file gambar. Silakan coba lagi.";
      setError("proofImageUrl", { type: "manual", message: msg });
      toast.error(msg);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (values: AddActivityFormInput) => {
    try {
      await addActivityMutation.mutateAsync({
        type: values.type,
        title: values.title,
        categoryOrLevel: values.categoryOrLevel,
        organizer: values.organizer || undefined,
        periodOrYear: values.periodOrYear,
        fileName: values.fileName || undefined,
        proofImageUrl: values.proofImageUrl || undefined,
      });
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "Gagal menyimpan rekam jejak.",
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

      <div>
        <label
          htmlFor="act-type"
          className="text-xs font-semibold text-foreground"
        >
          Kategori
        </label>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <Select
              disabled={submitting}
              value={field.value}
              onValueChange={(value) => {
                const next = value as "kesibukan" | "prestasi";
                field.onChange(next);
                setValue(
                  "categoryOrLevel",
                  next === "prestasi"
                    ? "Nasional"
                    : "Organisasi / Kepanitiaan",
                  { shouldValidate: true }
                );
              }}
            >
              <SelectTrigger
                id="act-type"
                className="mt-1 h-10 w-full rounded-xl bg-secondary text-sm"
              >
                <SelectValue>
                  {(val: string | null) =>
                    val
                      ? TYPE_LABELS[val as "prestasi" | "kesibukan"] ?? val
                      : "Pilih kategori"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="prestasi">Prestasi Anggota</SelectItem>
                <SelectItem value="kesibukan">
                  Data Kesibukan (Magang/Panitia)
                </SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        <FieldError message={errors.type?.message} />
      </div>

      <div>
        <label
          htmlFor="act-title"
          className="text-xs font-semibold text-foreground"
        >
          {actType === "prestasi"
            ? "Nama Prestasi"
            : "Nama Kesibukan / Kegiatan"}
        </label>
        <input
          id="act-title"
          disabled={submitting}
          aria-invalid={Boolean(errors.title)}
          placeholder={
            actType === "prestasi"
              ? "Contoh: Juara 1 Lomba Esai Nasional"
              : "Contoh: Magang Kampus Merdeka / Panitia PKKMB"
          }
          className={cn(
            inputCls,
            errors.title && "border-destructive focus:border-destructive"
          )}
          {...register("title")}
        />
        <FieldError message={errors.title?.message} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="act-level"
            className="text-xs font-semibold text-foreground"
          >
            {actType === "prestasi" ? "Tingkat" : "Jenis Kesibukan"}
          </label>
          <Controller
            control={control}
            name="categoryOrLevel"
            render={({ field }) => (
              <Select
                disabled={submitting}
                value={field.value}
                onValueChange={(value) => field.onChange(value ?? "")}
              >
                <SelectTrigger
                  id="act-level"
                  aria-invalid={Boolean(errors.categoryOrLevel)}
                  className="mt-1 h-10 w-full rounded-xl bg-secondary text-sm"
                >
                  <SelectValue placeholder="Pilih opsi" />
                </SelectTrigger>
                <SelectContent>
                  {levelOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError message={errors.categoryOrLevel?.message} />
        </div>

        <div>
          <label
            htmlFor="act-year"
            className="text-xs font-semibold text-foreground"
          >
            Tahun / Periode
          </label>
          <input
            id="act-year"
            disabled={submitting}
            aria-invalid={Boolean(errors.periodOrYear)}
            placeholder="2026"
            className={cn(
              inputCls,
              errors.periodOrYear && "border-destructive focus:border-destructive"
            )}
            {...register("periodOrYear")}
          />
          <FieldError message={errors.periodOrYear?.message} />
        </div>
      </div>

      <div>
        <label
          htmlFor="act-organizer"
          className="text-xs font-semibold text-foreground"
        >
          Tempat / Penyelenggara
        </label>
        <input
          id="act-organizer"
          disabled={submitting}
          aria-invalid={Boolean(errors.organizer)}
          placeholder="Contoh: Bank Indonesia / Kemdikbud / Universitas Siliwangi"
          className={cn(
            inputCls,
            errors.organizer && "border-destructive focus:border-destructive"
          )}
          {...register("organizer")}
        />
        <FieldError message={errors.organizer?.message} />
      </div>

      <div>
        <span className="text-xs font-semibold text-foreground">
          Bukti Foto (Maks 5 MB)
        </span>
        <label
          className={cn(
            "mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-input bg-secondary px-3.5 py-2.5 text-xs text-muted-foreground hover:border-primary",
            errors.proofImageUrl && "border-destructive"
          )}
        >
          <FileUp className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">
            {fileName || "Upload bukti foto (JPG, PNG, WEBP)"}
          </span>
          <input
            type="file"
            disabled={submitting}
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handlePhotoChange}
          />
        </label>
        <FieldError message={errors.proofImageUrl?.message} />
        {proofImageUrl && (
          <Image
            src={proofImageUrl}
            alt="Preview bukti foto"
            width={144}
            height={96}
            unoptimized
            className="mt-2 h-24 w-36 rounded-xl border border-border object-cover"
          />
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          disabled={submitting}
          onClick={onClose}
          className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted cursor-pointer disabled:opacity-60"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Menyimpan..." : "Simpan Data"}</span>
        </button>
      </div>
    </form>
  );
}

export function AddActivityModal({
  open,
  onClose,
  onAdd,
}: AddActivityModalProps) {
  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Tambah Rekam Jejak"
      subtitle="Catat prestasi atau kesibukan terbaru Anda di luar/dalam kampus."
    >
      {open && <AddActivityForm onClose={onClose} onAdd={onAdd} />}
    </ResponsiveModal>
  );
}
