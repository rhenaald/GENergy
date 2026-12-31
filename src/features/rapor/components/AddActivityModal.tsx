"use client";

import type { ChangeEvent } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, FileUp, Loader2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "@/components/ui/toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
import { ResponsiveModal } from "@/components/ui/skiper";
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

function AddActivityForm({ onClose, onAdd }: Omit<AddActivityModalProps, "open">) {
  const addActivityMutation = useAddActivityMutation(onAdd);

  const {
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<AddActivityFormInput>({
    resolver: zodResolver(addActivitySchema),
    mode: "all",
    reValidateMode: "onChange",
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
      toast.add({ title: validationError, type: "error" });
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
      toast.add({ title: msg, type: "error" });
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
          name="type"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="act-type" className="text-xs font-semibold">
                Kategori
              </FieldLabel>
              <Select
                disabled={submitting}
                value={field.value}
                onValueChange={(value) => {
                  const next = value as "kesibukan" | "prestasi";
                  field.onChange(next);
                  field.onBlur();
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
                  className="h-10 w-full rounded-xl bg-secondary text-sm"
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
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="title"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="act-title" className="text-xs font-semibold">
                {actType === "prestasi"
                  ? "Nama Prestasi"
                  : "Nama Kesibukan / Kegiatan"}
              </FieldLabel>
              <Input
                {...field}
                id="act-title"
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder={
                  actType === "prestasi"
                    ? "Contoh: Juara 1 Lomba Esai Nasional"
                    : "Contoh: Magang Kampus Merdeka / Panitia PKKMB"
                }
                className="h-10 rounded-xl bg-secondary text-sm"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Controller
            control={control}
            name="categoryOrLevel"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="act-level" className="text-xs font-semibold">
                  {actType === "prestasi" ? "Tingkat" : "Jenis Kesibukan"}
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
                    id="act-level"
                    aria-invalid={fieldState.invalid}
                    className="h-10 w-full rounded-xl bg-secondary text-sm"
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
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="periodOrYear"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="act-year" className="text-xs font-semibold">
                  Tahun / Periode
                </FieldLabel>
                <Input
                  {...field}
                  id="act-year"
                  disabled={submitting}
                  aria-invalid={fieldState.invalid}
                  placeholder="2026"
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <Controller
          control={control}
          name="organizer"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="act-organizer" className="text-xs font-semibold">
                Tempat / Penyelenggara
              </FieldLabel>
              <Input
                {...field}
                id="act-organizer"
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder="Contoh: Bank Indonesia / Kemdikbud / Universitas Siliwangi"
                className="h-10 rounded-xl bg-secondary text-sm"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Field data-invalid={Boolean(errors.proofImageUrl)}>
          <FieldLabel htmlFor="act-proof" className="text-xs font-semibold">
            Bukti Foto (Maks 5 MB)
          </FieldLabel>
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            aria-invalid={Boolean(errors.proofImageUrl)}
            nativeButton={false}
            render={
              <label
                htmlFor="act-proof"
                className="h-10 w-full cursor-pointer justify-start rounded-xl border-dashed bg-secondary px-3.5 text-xs font-normal text-muted-foreground hover:border-primary"
              />
            }
          >
            <FileUp className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">
              {fileName || "Upload bukti foto (JPG, PNG, WEBP)"}
            </span>
          </Button>
          <input
            id="act-proof"
            type="file"
            disabled={submitting}
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={handlePhotoChange}
          />
          {errors.proofImageUrl && (
            <FieldError errors={[errors.proofImageUrl]} />
          )}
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
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={onClose}
            className="h-9 cursor-pointer rounded-full px-4 text-xs font-semibold"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="h-9 cursor-pointer gap-1.5 rounded-full px-5 text-xs font-semibold"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>{submitting ? "Menyimpan..." : "Simpan Data"}</span>
          </Button>
        </div>
      </FieldGroup>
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
