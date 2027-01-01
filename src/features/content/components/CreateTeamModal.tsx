"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ResponsiveModal } from "@/components/ui/skiper";
import { Textarea } from "@/components/ui/textarea";
import type { Division, User } from "@/types/genbi";
import {
  useCreateTeamMutation,
  type CreateTeamPayload,
} from "../hooks/use-content-mutations";
import {
  createTeamSchema,
  type CreateTeamFormInput,
} from "../schemas/content.schema";
import { MemberPickerPanel } from "./MemberPickerPanel";

interface CreateTeamModalProps {
  open: boolean;
  users: User[];
  divisions: Division[];
  activeTeamByUser: Map<string, string[]>;
  onClose: () => void;
  onCreate: (payload: CreateTeamPayload) => void;
}

function CreateTeamForm({
  users,
  divisions,
  activeTeamByUser,
  onClose,
  onCreate,
}: Omit<CreateTeamModalProps, "open">) {
  const createTeamMutation = useCreateTeamMutation(onCreate);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateTeamFormInput>({
    resolver: zodResolver(createTeamSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      teamName: "",
      pointsReward: 20,
      theme: "",
      description: "",
      briefDeadline: "2026-12-27",
      contentDeadline: "2026-12-31",
      memberIds: [],
    },
  });

  const submitting = createTeamMutation.isPending;

  const onSubmit = async (values: CreateTeamFormInput) => {
    try {
      await createTeamMutation.mutateAsync({
        teamName: values.teamName,
        theme: values.theme,
        description: values.description,
        memberIds: values.memberIds,
        briefDeadline: values.briefDeadline
          ? new Date(values.briefDeadline).toISOString()
          : undefined,
        contentDeadline: values.contentDeadline
          ? new Date(values.contentDeadline).toISOString()
          : undefined,
        pointsReward: values.pointsReward,
      });
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "Gagal membentuk team konten.",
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

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-6 lg:content-start">
            <Controller
              control={control}
              name="teamName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="ct-name" className="text-xs font-semibold">
                    Nama Team
                  </FieldLabel>
                  <Input
                    {...field}
                    id="ct-name"
                    disabled={submitting}
                    aria-invalid={fieldState.invalid}
                    placeholder="Contoh: Team Delta"
                    className="h-10 rounded-xl bg-secondary text-sm"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="pointsReward"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="ct-points" className="text-xs font-semibold">
                    Poin Reward per Anggota
                  </FieldLabel>
                  <Input
                    id="ct-points"
                    type="number"
                    min={5}
                    max={50}
                    disabled={submitting}
                    aria-invalid={fieldState.invalid}
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === ""
                          ? Number.NaN
                          : e.target.valueAsNumber
                      )
                    }
                    className="h-10 rounded-xl bg-secondary text-sm"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="sm:col-span-2">
              <Controller
                control={control}
                name="theme"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex items-center justify-between gap-2">
                      <FieldLabel htmlFor="ct-theme" className="text-xs font-semibold">
                        Tema Konten
                      </FieldLabel>
                      <FieldDescription className="text-[11px]">
                        Opsional (bisa menyusul)
                      </FieldDescription>
                    </div>
                    <Input
                      {...field}
                      id="ct-theme"
                      disabled={submitting}
                      aria-invalid={fieldState.invalid}
                      placeholder="Kosongkan jika tema akan ditambahkan menyusul..."
                      className="h-10 rounded-xl bg-secondary text-sm"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <div className="sm:col-span-2">
              <Controller
                control={control}
                name="description"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="ct-desc" className="text-xs font-semibold">
                      Arahan / Deskripsi Tema (Opsional)
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id="ct-desc"
                      rows={2}
                      disabled={submitting}
                      aria-invalid={fieldState.invalid}
                      placeholder="Jelaskan objektif konten dan pesan utama..."
                      className="rounded-xl bg-secondary text-sm"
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
              name="briefDeadline"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="ct-brief-dl" className="text-xs font-semibold">
                    Deadline Brief
                  </FieldLabel>
                  <Input
                    {...field}
                    id="ct-brief-dl"
                    type="date"
                    disabled={submitting}
                    className="h-10 rounded-xl bg-secondary text-sm"
                  />
                </Field>
              )}
            />

            <Controller
              control={control}
              name="contentDeadline"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="ct-content-dl" className="text-xs font-semibold">
                    Deadline Konten Final
                  </FieldLabel>
                  <Input
                    {...field}
                    id="ct-content-dl"
                    type="date"
                    disabled={submitting}
                    className="h-10 rounded-xl bg-secondary text-sm"
                  />
                </Field>
              )}
            />
          </div>

          <div className="lg:col-span-6">
            <Controller
              control={control}
              name="memberIds"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <MemberPickerPanel
                    users={users}
                    divisions={divisions}
                    activeTeamByUser={activeTeamByUser}
                    selectedMembers={field.value}
                    onSelectedMembersChange={(next) => {
                      field.onChange(next);
                      field.onBlur();
                    }}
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
            className="h-9 cursor-pointer gap-1.5 rounded-full px-5 text-xs font-semibold"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>{submitting ? "Menyimpan..." : "Simpan Team"}</span>
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export function CreateTeamModal({
  open,
  users,
  divisions,
  activeTeamByUser,
  onClose,
  onCreate,
}: CreateTeamModalProps) {
  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Bentuk Team Konten"
      subtitle="Pilih anggota team dan tenggat. Tema bisa diisi sekarang atau menyusul."
      size="xl"
    >
      {open && (
        <CreateTeamForm
          users={users}
          divisions={divisions}
          activeTeamByUser={activeTeamByUser}
          onClose={onClose}
          onCreate={onCreate}
        />
      )}
    </ResponsiveModal>
  );
}
