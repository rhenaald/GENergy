"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, Loader2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
import type { GenbiEvent } from "@/types/genbi";
import {
  useSubmitAttendanceMutation,
  type SubmitAttendancePayload,
} from "../hooks/use-event-mutations";
import {
  attendanceSchema,
  type AttendanceFormInput,
} from "../schemas/event.schema";

interface AttendanceModalProps {
  event: GenbiEvent | null;
  fallbackInitials: string;
  onClose: () => void;
  onSubmit: (payload: SubmitAttendancePayload) => void;
}

function AttendanceForm({
  event,
  fallbackInitials,
  onClose,
  onSubmit,
}: {
  event: GenbiEvent;
  fallbackInitials: string;
  onClose: () => void;
  onSubmit: (payload: SubmitAttendancePayload) => void;
}) {
  const attendanceMutation = useSubmitAttendanceMutation(onSubmit);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    formState: { errors },
  } = useForm<AttendanceFormInput>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: {
      eventId: event.id,
      status: "hadir",
      notes: "",
      proofFileName: "",
    },
  });

  const proofFileName = useWatch({ control, name: "proofFileName" });
  const selectedStatus = useWatch({ control, name: "status" });
  const submitting = attendanceMutation.isPending;

  const handleFormSubmit = async (values: AttendanceFormInput) => {
    try {
      await attendanceMutation.mutateAsync({
        eventId: event.id,
        status: values.status,
        notes: values.notes || "Hadir mengikuti kegiatan.",
        proofFileName:
          values.proofFileName || `bukti_${fallbackInitials.toLowerCase()}.jpg`,
      });
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "Gagal mengirim absensi.",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="space-y-4"
    >
      {errors.root?.server?.message && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {errors.root.server.message}
        </div>
      )}

      <div>
        <span className="text-xs font-semibold text-foreground">
          Status Kehadiran
        </span>
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(["hadir", "izin", "sakit"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={submitting}
                  onClick={() => field.onChange(st)}
                  className={cn(
                    "rounded-xl border py-2 text-xs font-bold capitalize transition-colors cursor-pointer disabled:opacity-60",
                    field.value === st
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-secondary text-muted-foreground hover:bg-muted"
                  )}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        />
        <FieldError message={errors.status?.message} />
      </div>

      <div>
        <label
          htmlFor="att-notes"
          className="text-xs font-semibold text-foreground"
        >
          Catatan Kehadiran{" "}
          {selectedStatus !== "hadir" && (
            <span className="text-destructive">*</span>
          )}
        </label>
        <textarea
          id="att-notes"
          rows={2}
          disabled={submitting}
          aria-invalid={Boolean(errors.notes)}
          placeholder={
            selectedStatus === "hadir"
              ? "Catatan kehadiran (opsional)..."
              : "Wajib jelaskan alasan izin/sakit minimal 5 karakter..."
          }
          className={cn(
            "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-xs text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60",
            errors.notes && "border-destructive focus:border-destructive"
          )}
          {...register("notes")}
        />
        <FieldError message={errors.notes?.message} />
      </div>

      <div>
        <span className="text-xs font-semibold text-foreground">
          Bukti Kehadiran
        </span>
        <label className="mt-1 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-input bg-secondary px-3.5 py-2.5 text-xs text-muted-foreground hover:border-primary">
          <span className="flex items-center gap-2 truncate">
            <FileUp className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">
              {proofFileName || "Upload bukti foto / surat izin"}
            </span>
          </span>
          <input
            type="file"
            disabled={submitting}
            className="hidden"
            onChange={(e) =>
              setValue("proofFileName", e.target.files?.[0]?.name ?? "", {
                shouldDirty: true,
              })
            }
          />
        </label>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          disabled={submitting}
          onClick={onClose}
          className="rounded-full border border-border px-5 py-2.5 text-xs font-semibold text-muted-foreground hover:bg-muted cursor-pointer disabled:opacity-60"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Mengirim..." : "Kirim Absensi"}</span>
        </button>
      </div>
    </form>
  );
}

export function AttendanceModal({
  event,
  fallbackInitials,
  onClose,
  onSubmit,
}: AttendanceModalProps) {
  return (
    <ResponsiveModal
      open={Boolean(event)}
      onClose={onClose}
      title="Form Kehadiran Event"
      subtitle={event?.title}
    >
      {event && (
        <AttendanceForm
          key={event.id}
          event={event}
          fallbackInitials={fallbackInitials}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </ResponsiveModal>
  );
}
