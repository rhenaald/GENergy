"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, FileUp, Loader2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { ResponsiveModal } from "@/components/ui/skiper";
import { Textarea } from "@/components/ui/textarea";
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
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    trigger,
    formState: { errors },
  } = useForm<AttendanceFormInput>({
    resolver: zodResolver(attendanceSchema),
    mode: "all",
    reValidateMode: "onChange",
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
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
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

        <Controller
          control={control}
          name="status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel className="text-xs font-semibold">
                Status Kehadiran
              </FieldLabel>
              <div className="grid grid-cols-3 gap-2">
                {(["hadir", "izin", "sakit"] as const).map((st) => (
                  <Button
                    key={st}
                    type="button"
                    variant={field.value === st ? "default" : "outline"}
                    disabled={submitting}
                    onClick={() => {
                      field.onChange(st);
                      field.onBlur();
                      void trigger("notes");
                    }}
                    className="h-9 cursor-pointer rounded-xl text-xs font-bold capitalize"
                  >
                    {st}
                  </Button>
                ))}
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="att-notes" className="text-xs font-semibold">
                Catatan Kehadiran{" "}
                {selectedStatus !== "hadir" && (
                  <span className="text-destructive">*</span>
                )}
              </FieldLabel>
              <Textarea
                {...field}
                id="att-notes"
                rows={2}
                disabled={submitting}
                aria-invalid={fieldState.invalid}
                placeholder={
                  selectedStatus === "hadir"
                    ? "Catatan kehadiran (opsional)..."
                    : "Wajib jelaskan alasan izin/sakit minimal 5 karakter..."
                }
                className="rounded-xl bg-secondary text-xs"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Field>
          <FieldLabel htmlFor="att-proof" className="text-xs font-semibold">
            Bukti Kehadiran
          </FieldLabel>
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            nativeButton={false}
            render={
              <label
                htmlFor="att-proof"
                className="h-10 w-full cursor-pointer justify-start rounded-xl border-dashed bg-secondary px-3.5 text-xs font-normal text-muted-foreground hover:border-primary"
              />
            }
          >
            <FileUp className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">
              {proofFileName || "Upload bukti foto / surat izin"}
            </span>
          </Button>
          <input
            id="att-proof"
            type="file"
            disabled={submitting}
            className="sr-only"
            onChange={(e) =>
              setValue("proofFileName", e.target.files?.[0]?.name ?? "", {
                shouldDirty: true,
              })
            }
          />
        </Field>

        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={onClose}
            className="h-10 cursor-pointer rounded-full px-5 text-xs font-semibold"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="h-10 flex-1 cursor-pointer gap-1.5 rounded-full text-xs font-bold"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>{submitting ? "Mengirim..." : "Kirim Absensi"}</span>
          </Button>
        </div>
      </FieldGroup>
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
