"use client";

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { Division, User } from "@/types/genbi";
import {
  useCreateTeamsBatchMutation,
  type CreateTeamPayload,
} from "../hooks/use-content-mutations";
import {
  batchGeneratorSchema,
  type BatchGeneratorFormInput,
} from "../schemas/content.schema";
import { computeBatchBuckets } from "../utils/content.utils";
import { BatchConfigPanel } from "./BatchConfigPanel";
import { BatchPreviewGrid } from "./BatchPreviewGrid";

interface BatchGeneratorModalProps {
  open: boolean;
  users: User[];
  divisions: Division[];
  activeTeamByUser: Map<string, string[]>;
  onClose: () => void;
  onSaveBatch: (projects: CreateTeamPayload[]) => void;
}

function BatchGeneratorForm({
  users,
  divisions,
  activeTeamByUser,
  onClose,
  onSaveBatch,
}: Omit<BatchGeneratorModalProps, "open">) {
  const batchMutation = useCreateTeamsBatchMutation(onSaveBatch);

  const {
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<BatchGeneratorFormInput>({
    resolver: zodResolver(batchGeneratorSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      batchMode: "team_count",
      batchTeamCount: 3,
      batchMembersPerTeam: 10,
      batchPrefix: "Team",
      batchNaming: "number",
      batchAnchorDivision: "div-branding",
      batchIncludeAssigned: false,
      batchBriefDeadline: "",
      batchContentDeadline: "",
      pointsReward: 20,
      previewBuckets: [],
    },
  });

  const { fields, replace } = useFieldArray({
    control,
    name: "previewBuckets",
  });

  const batchMode = useWatch({ control, name: "batchMode" });
  const batchTeamCount = useWatch({ control, name: "batchTeamCount" }) || 1;
  const batchMembersPerTeam =
    useWatch({ control, name: "batchMembersPerTeam" }) || 1;
  const batchPrefix = useWatch({ control, name: "batchPrefix" }) || "Team";
  const batchNaming = useWatch({ control, name: "batchNaming" });
  const batchAnchorDivision = useWatch({
    control,
    name: "batchAnchorDivision",
  });
  const batchIncludeAssigned = useWatch({
    control,
    name: "batchIncludeAssigned",
  });

  const batchEligibleUsers = useMemo(
    () =>
      batchIncludeAssigned
        ? users
        : users.filter((u) => !activeTeamByUser.has(u.id)),
    [users, activeTeamByUser, batchIncludeAssigned]
  );

  const computedBatchTeamCount =
    batchMode === "team_count"
      ? Math.max(1, batchTeamCount)
      : Math.max(
          1,
          Math.ceil(
            Math.max(1, batchEligibleUsers.length) /
              Math.max(1, batchMembersPerTeam)
          )
        );

  const handleGenerate = () => {
    const generated = computeBatchBuckets({
      eligibleUsers: batchEligibleUsers,
      teamCount: computedBatchTeamCount,
      prefix: batchPrefix,
      naming: batchNaming,
      anchorDivision: batchAnchorDivision,
    });
    replace(generated);
  };

  const nonEmptyCount = fields.filter((b) => b.memberIds.length > 0).length;
  const submitting = batchMutation.isPending;

  const onSubmit = async (values: BatchGeneratorFormInput) => {
    const nonEmpty = values.previewBuckets.filter((b) => b.memberIds.length > 0);
    if (nonEmpty.length === 0) {
      setError("root.server", {
        type: "manual",
        message: "Generate preview pembagian team terlebih dahulu.",
      });
      return;
    }

    try {
      await batchMutation.mutateAsync(
        nonEmpty.map((b) => ({
          teamName: b.teamName.trim() || "Team Konten",
          theme: "",
          description: "",
          memberIds: b.memberIds,
          briefDeadline: values.batchBriefDeadline
            ? new Date(values.batchBriefDeadline).toISOString()
            : undefined,
          contentDeadline: values.batchContentDeadline
            ? new Date(values.batchContentDeadline).toISOString()
            : undefined,
          pointsReward: values.pointsReward,
        }))
      );
      reset();
      onClose();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "Gagal menyimpan batch team.",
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
          <BatchConfigPanel
            control={control}
            divisions={divisions}
            batchMode={batchMode}
            eligibleCount={batchEligibleUsers.length}
            computedTeamCount={computedBatchTeamCount}
            hasPreview={fields.length > 0}
            submitting={submitting}
            onGenerate={handleGenerate}
          />

          <div className="lg:col-span-7">
            <BatchPreviewGrid
              fields={fields}
              control={control}
              users={users}
              anchorDivision={batchAnchorDivision}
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
            disabled={submitting || nonEmptyCount === 0}
            className="h-9 cursor-pointer gap-1.5 rounded-full px-5 text-xs font-semibold"
          >
            {submitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>
              {submitting
                ? "Menyimpan..."
                : `Simpan ${nonEmptyCount || ""} Team`}
            </span>
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export function BatchGeneratorModal({
  open,
  users,
  divisions,
  activeTeamByUser,
  onClose,
  onSaveBatch,
}: BatchGeneratorModalProps) {
  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Generate Banyak Team Sekaligus"
      subtitle="Bagi rata divisi inti (misal Branding/Medinkom) lalu sebar merata sisa anggota. Tema bisa diisi menyusul."
      size="xl"
    >
      {open && (
        <BatchGeneratorForm
          users={users}
          divisions={divisions}
          activeTeamByUser={activeTeamByUser}
          onClose={onClose}
          onSaveBatch={onSaveBatch}
        />
      )}
    </ResponsiveModal>
  );
}
