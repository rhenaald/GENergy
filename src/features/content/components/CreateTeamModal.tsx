"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { ResponsiveModal } from "@/components/ui/skiper";
import { cn } from "@/lib/utils";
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

const inputCls =
  "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60";

function CreateTeamForm({
  users,
  divisions,
  activeTeamByUser,
  onClose,
  onCreate,
}: Omit<CreateTeamModalProps, "open">) {
  const createTeamMutation = useCreateTeamMutation(onCreate);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateTeamFormInput>({
    resolver: zodResolver(createTeamSchema),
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {errors.root?.server?.message && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {errors.root.server.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-6 lg:content-start">
          <div>
            <label
              htmlFor="ct-name"
              className="text-xs font-semibold text-foreground"
            >
              Nama Team
            </label>
            <input
              id="ct-name"
              disabled={submitting}
              aria-invalid={Boolean(errors.teamName)}
              placeholder="Contoh: Team Delta"
              className={cn(
                inputCls,
                errors.teamName && "border-destructive focus:border-destructive"
              )}
              {...register("teamName")}
            />
            <FieldError message={errors.teamName?.message} />
          </div>

          <div>
            <label
              htmlFor="ct-points"
              className="text-xs font-semibold text-foreground"
            >
              Poin Reward per Anggota
            </label>
            <input
              id="ct-points"
              type="number"
              min={5}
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
            <div className="flex items-center justify-between">
              <label
                htmlFor="ct-theme"
                className="text-xs font-semibold text-foreground"
              >
                Tema Konten
              </label>
              <span className="text-[11px] text-muted-foreground">
                Opsional (bisa menyusul)
              </span>
            </div>
            <input
              id="ct-theme"
              disabled={submitting}
              placeholder="Kosongkan jika tema akan ditambahkan menyusul..."
              className={inputCls}
              {...register("theme")}
            />
            <FieldError message={errors.theme?.message} />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="ct-desc"
              className="text-xs font-semibold text-foreground"
            >
              Arahan / Deskripsi Tema (Opsional)
            </label>
            <textarea
              id="ct-desc"
              rows={2}
              disabled={submitting}
              placeholder="Jelaskan objektif konten dan pesan utama..."
              className={inputCls}
              {...register("description")}
            />
            <FieldError message={errors.description?.message} />
          </div>

          <div>
            <label
              htmlFor="ct-brief-dl"
              className="text-xs font-semibold text-foreground"
            >
              Deadline Brief
            </label>
            <input
              id="ct-brief-dl"
              type="date"
              disabled={submitting}
              className={inputCls}
              {...register("briefDeadline")}
            />
          </div>

          <div>
            <label
              htmlFor="ct-content-dl"
              className="text-xs font-semibold text-foreground"
            >
              Deadline Konten Final
            </label>
            <input
              id="ct-content-dl"
              type="date"
              disabled={submitting}
              className={inputCls}
              {...register("contentDeadline")}
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          <Controller
            control={control}
            name="memberIds"
            render={({ field }) => (
              <MemberPickerPanel
                users={users}
                divisions={divisions}
                activeTeamByUser={activeTeamByUser}
                selectedMembers={field.value}
                onSelectedMembersChange={field.onChange}
              />
            )}
          />
          <FieldError message={errors.memberIds?.message} />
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
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
        >
          {submitting && <Loader2 className="size-3.5 animate-spin" />}
          <span>{submitting ? "Menyimpan..." : "Simpan Team"}</span>
        </button>
      </div>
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
