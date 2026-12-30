"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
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

const inputCls =
  "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60";

function CreateEventForm({
  defaultCategory,
  defaultDivisionId,
  divisions,
  onClose,
  onCreate,
}: Omit<CreateEventModalProps, "open">) {
  const createEventMutation = useCreateEventMutation(onCreate);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateEventFormInput>({
    resolver: zodResolver(createEventSchema),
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {errors.root?.server?.message && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {errors.root.server.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="ev-title"
            className="text-xs font-semibold text-foreground"
          >
            Judul Event
          </label>
          <input
            id="ev-title"
            disabled={submitting}
            aria-invalid={Boolean(errors.title)}
            placeholder="Contoh: Seminar Nasional Ekonomi Syariah"
            className={cn(
              inputCls,
              errors.title && "border-destructive focus:border-destructive"
            )}
            {...register("title")}
          />
          <FieldError message={errors.title?.message} />
        </div>

        <div>
          <label
            htmlFor="ev-category"
            className="text-xs font-semibold text-foreground"
          >
            Kategori Event
          </label>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Select
                disabled={submitting}
                value={field.value}
                onValueChange={(value) => field.onChange(value as EventCategory)}
              >
                <SelectTrigger
                  id="ev-category"
                  className="mt-1 h-10 w-full rounded-xl bg-secondary text-sm"
                >
                  <SelectValue>
                    {(val: string | null) =>
                      val ? CATEGORY_LABELS[val as EventCategory] ?? val : "Pilih kategori"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bidang">Bidang</SelectItem>
                  <SelectItem value="genbi">GenBI (Umum Komisariat)</SelectItem>
                  <SelectItem value="bi">BI (Bank Indonesia)</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          <FieldError message={errors.category?.message} />
        </div>

        {category === "bidang" && (
          <div>
            <label
              htmlFor="ev-division"
              className="text-xs font-semibold text-foreground"
            >
              Pilih Bidang
            </label>
            <Controller
              control={control}
              name="divisionId"
              render={({ field }) => (
                <Select
                  disabled={submitting}
                  value={field.value ?? ""}
                  onValueChange={(value) => field.onChange(value ?? "")}
                >
                  <SelectTrigger
                    id="ev-division"
                    aria-invalid={Boolean(errors.divisionId)}
                    className="mt-1 h-10 w-full rounded-xl bg-secondary text-sm"
                  >
                    <SelectValue placeholder="Pilih bidang">
                      {(val: string | null) =>
                        divisions.find((d) => d.id === val)?.name ?? "Pilih bidang"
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
        )}

        <div>
          <label
            htmlFor="ev-date"
            className="text-xs font-semibold text-foreground"
          >
            Tanggal &amp; Waktu
          </label>
          <input
            id="ev-date"
            type="datetime-local"
            disabled={submitting}
            aria-invalid={Boolean(errors.eventDate)}
            className={cn(
              inputCls,
              errors.eventDate && "border-destructive focus:border-destructive"
            )}
            {...register("eventDate")}
          />
          <FieldError message={errors.eventDate?.message} />
        </div>

        <div>
          <label
            htmlFor="ev-location"
            className="text-xs font-semibold text-foreground"
          >
            Lokasi / Platform
          </label>
          <input
            id="ev-location"
            disabled={submitting}
            aria-invalid={Boolean(errors.location)}
            placeholder="Gedung Mandala Unsil / Zoom"
            className={cn(
              inputCls,
              errors.location && "border-destructive focus:border-destructive"
            )}
            {...register("location")}
          />
          <FieldError message={errors.location?.message} />
        </div>

        <div>
          <label
            htmlFor="ev-points"
            className="text-xs font-semibold text-foreground"
          >
            Poin Kehadiran
          </label>
          <input
            id="ev-points"
            type="number"
            min={1}
            max={50}
            disabled={submitting}
            aria-invalid={Boolean(errors.pointsReward)}
            className={cn(
              inputCls,
              errors.pointsReward && "border-destructive focus:border-destructive"
            )}
            {...register("pointsReward", { valueAsNumber: true })}
          />
          <FieldError message={errors.pointsReward?.message} />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="ev-desc"
            className="text-xs font-semibold text-foreground"
          >
            Deskripsi Singkat
          </label>
          <textarea
            id="ev-desc"
            rows={2}
            disabled={submitting}
            aria-invalid={Boolean(errors.description)}
            placeholder="Informasi agenda, dresscode, atau ketentuan absensi..."
            className={cn(
              inputCls,
              errors.description && "border-destructive focus:border-destructive"
            )}
            {...register("description")}
          />
          <FieldError message={errors.description?.message} />
        </div>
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
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary-hover cursor-pointer disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Mempublikasikan..." : "Publikasikan Event"}</span>
        </button>
      </div>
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
