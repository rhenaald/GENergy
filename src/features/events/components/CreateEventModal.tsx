"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import type { Division, EventCategory } from "@/types/genbi";
import {
  useCreateEventMutation,
  type CreateEventPayload,
} from "../hooks/use-event-mutations";
import {
  createEventSchema,
  type CreateEventFormInput,
} from "../schemas/event.schema";

const CATEGORY_LABELS: Record<EventCategory, string> = {
  bidang: "Bidang",
  genbi: "GenBI (Umum Komisariat)",
  bi: "BI (Bank Indonesia)",
};

interface CreateEventModalProps {
  open: boolean;
  defaultCategory: EventCategory;
  defaultDivisionId: string;
  divisions: Division[];
  onClose: () => void;
  onCreate: (payload: CreateEventPayload) => void;
}

function CreateEventForm({
  defaultCategory,
  defaultDivisionId,
  divisions,
  onClose,
  onCreate,
}: Omit<CreateEventModalProps, "open">) {
  const createEventMutation = useCreateEventMutation(onCreate);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    trigger,
    formState: { errors },
  } = useForm<CreateEventFormInput>({
    resolver: zodResolver(createEventSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      category: defaultCategory,
      divisionId: defaultDivisionId,
      eventDate: "2026-12-29T09:00",
      location: "",
      pointsReward: 12,
    },
  });

  const category = useWatch({ control, name: "category" });
  const submitting = createEventMutation.isPending;

  const onSubmit = async (values: CreateEventFormInput) => {
    try {
      await createEventMutation.mutateAsync({
        title: values.title,
        description: values.description,
        category: values.category,
        divisionId: values.category === "bidang" ? values.divisionId : undefined,
        eventDate: new Date(values.eventDate).toISOString(),
        location: values.location,
        pointsReward: values.pointsReward,
      });
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "Gagal mempublikasikan event.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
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

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Controller
              control={control}
              name="title"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="ev-title" className="text-xs font-semibold">
                    Judul Event
                  </FieldLabel>
                  <Input
                    {...field}
                    id="ev-title"
                    disabled={submitting}
                    aria-invalid={fieldState.invalid}
                    placeholder="Contoh: Seminar Nasional Ekonomi Syariah"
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
            name="category"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="ev-category" className="text-xs font-semibold">
                  Kategori Event
                </FieldLabel>
                <Select
                  disabled={submitting}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value as EventCategory);
                    field.onBlur();
                    void trigger("divisionId");
                  }}
                >
                  <SelectTrigger
                    id="ev-category"
                    className="h-10 w-full rounded-xl bg-secondary text-sm"
                  >
                    <SelectValue>
                      {(val: string | null) =>
                        val
                          ? CATEGORY_LABELS[val as EventCategory] ?? val
                          : "Pilih kategori"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bidang">Bidang</SelectItem>
                    <SelectItem value="genbi">GenBI (Umum Komisariat)</SelectItem>
                    <SelectItem value="bi">BI (Bank Indonesia)</SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {category === "bidang" && (
            <Controller
              control={control}
              name="divisionId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="ev-division" className="text-xs font-semibold">
                    Pilih Bidang
                  </FieldLabel>
                  <Select
                    disabled={submitting}
                    value={field.value ?? ""}
                    onValueChange={(value) => {
                      field.onChange(value ?? "");
                      field.onBlur();
                    }}
                  >
                    <SelectTrigger
                      id="ev-division"
                      aria-invalid={fieldState.invalid}
                      className="h-10 w-full rounded-xl bg-secondary text-sm"
                    >
                      <SelectValue placeholder="Pilih bidang">
                        {(val: string | null) =>
                          divisions.find((d) => d.id === val)?.name ??
                          "Pilih bidang"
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
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          )}

          <Controller
            control={control}
            name="eventDate"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="ev-date" className="text-xs font-semibold">
                  Tanggal &amp; Waktu
                </FieldLabel>
                <Input
                  {...field}
                  id="ev-date"
                  type="datetime-local"
                  disabled={submitting}
                  aria-invalid={fieldState.invalid}
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="location"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="ev-location" className="text-xs font-semibold">
                  Lokasi / Platform
                </FieldLabel>
                <Input
                  {...field}
                  id="ev-location"
                  disabled={submitting}
                  aria-invalid={fieldState.invalid}
                  placeholder="Gedung Mandala Unsil / Zoom"
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="pointsReward"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="ev-points" className="text-xs font-semibold">
                  Poin Kehadiran
                </FieldLabel>
                <Input
                  id="ev-points"
                  type="number"
                  min={1}
                  max={50}
                  disabled={submitting}
                  aria-invalid={fieldState.invalid}
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  value={Number.isNaN(field.value) ? "" : field.value}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === "" ? Number.NaN : e.target.valueAsNumber
                    )
                  }
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="sm:col-span-2">
            <Controller
              control={control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="ev-desc" className="text-xs font-semibold">
                    Deskripsi Singkat
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id="ev-desc"
                    rows={2}
                    disabled={submitting}
                    aria-invalid={fieldState.invalid}
                    placeholder="Informasi agenda, dresscode, atau ketentuan absensi..."
                    className="rounded-xl bg-secondary text-sm"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        </div>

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
            className="h-9 cursor-pointer gap-1.5 rounded-full px-5 text-xs font-bold"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>
              {submitting ? "Mempublikasikan..." : "Publikasikan Event"}
            </span>
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export function CreateEventModal({
  open,
  defaultCategory,
  defaultDivisionId,
  divisions,
  onClose,
  onCreate,
}: CreateEventModalProps) {
  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Buat Event Baru"
      subtitle="Pilih kategori Bidang, GenBI, atau Bank Indonesia."
    >
      {open && (
        <CreateEventForm
          defaultCategory={defaultCategory}
          defaultDivisionId={defaultDivisionId}
          divisions={divisions}
          onClose={onClose}
          onCreate={onCreate}
        />
      )}
    </ResponsiveModal>
  );
}
