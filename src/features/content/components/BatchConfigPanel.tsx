"use client";

import { Loader2, Shuffle } from "lucide-react";
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Division } from "@/types/genbi";
import type { BatchGeneratorFormInput } from "../schemas/content.schema";
import type { BatchMode, BatchNaming } from "../types/content.types";

interface BatchConfigPanelProps {
  control: Control<BatchGeneratorFormInput>;
  register: UseFormRegister<BatchGeneratorFormInput>;
  errors: FieldErrors<BatchGeneratorFormInput>;
  divisions: Division[];
  batchMode: BatchMode;
  eligibleCount: number;
  computedTeamCount: number;
  hasPreview: boolean;
  submitting: boolean;
  onGenerate: () => void;
}

const inputCls =
  "mt-1 w-full rounded-xl border border-input bg-secondary px-3.5 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60";

export function BatchConfigPanel({
  control,
  register,
  errors,
  divisions,
  batchMode,
  eligibleCount,
  computedTeamCount,
  hasPreview,
  submitting,
  onGenerate,
}: BatchConfigPanelProps) {
  return (
    <div className="space-y-3 lg:col-span-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <span className="text-xs font-semibold text-foreground">
            Mode Pembagian
          </span>
          <Controller
            control={control}
            name="batchMode"
            render={({ field }) => (
              <div className="mt-1 grid grid-cols-2 gap-1.5 rounded-xl bg-muted p-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => field.onChange("team_count")}
                  className={cn(
                    "rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    field.value === "team_count"
                      ? "bg-card text-primary shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Berdasarkan Jumlah Team
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => field.onChange("per_team")}
                  className={cn(
                    "rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    field.value === "per_team"
                      ? "bg-card text-primary shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Berdasarkan Orang / Team
                </button>
              </div>
            )}
          />
        </div>

        <div>
          <label
            htmlFor="bg-count"
            className="text-xs font-semibold text-foreground"
          >
            {batchMode === "team_count"
              ? "Jumlah Team"
              : "Target Orang per Team"}
          </label>
          {batchMode === "team_count" ? (
            <>
              <input
                id="bg-count"
                type="number"
                min={1}
                max={50}
                disabled={submitting}
                className={inputCls}
                {...register("batchTeamCount", { valueAsNumber: true })}
              />
              <FieldError message={errors.batchTeamCount?.message} />
            </>
          ) : (
            <>
              <input
                id="bg-count"
                type="number"
                min={1}
                max={100}
                disabled={submitting}
                className={inputCls}
                {...register("batchMembersPerTeam", { valueAsNumber: true })}
              />
              <FieldError message={errors.batchMembersPerTeam?.message} />
            </>
          )}
          <p className="mt-1 text-[10px] font-medium text-muted-foreground">
            Estimasi: {eligibleCount} anggota &rarr;{" "}
            <strong className="text-primary">{computedTeamCount} team</strong>{" "}
            (~{Math.max(1, Math.round(eligibleCount / computedTeamCount))}{" "}
            orang/team)
          </p>
        </div>

        <div>
          <label
            htmlFor="bg-prefix"
            className="text-xs font-semibold text-foreground"
          >
            Format Nama Team
          </label>
          <div className="mt-1 flex gap-1.5">
            <input
              id="bg-prefix"
              disabled={submitting}
              placeholder="Team"
              className="min-w-0 flex-1 rounded-xl border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
              {...register("batchPrefix")}
            />
            <Controller
              control={control}
              name="batchNaming"
              render={({ field }) => (
                <Select
                  disabled={submitting}
                  value={field.value}
                  onValueChange={(value) => field.onChange(value as BatchNaming)}
                >
                  <SelectTrigger className="h-9.5 w-20 rounded-xl bg-secondary text-xs font-semibold">
                    <SelectValue>
                      {(val: string | null) =>
                        val === "alpha" ? "A, B, C" : "1, 2, 3"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="number">1, 2, 3</SelectItem>
                    <SelectItem value="alpha">A, B, C</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <FieldError message={errors.batchPrefix?.message} />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="bg-anchor"
            className="text-xs font-semibold text-foreground"
          >
            Divisi Anchor (Dibagi Rata Duluan ke Setiap Team)
          </label>
          <Controller
            control={control}
            name="batchAnchorDivision"
            render={({ field }) => (
              <Select
                disabled={submitting}
                value={field.value}
                onValueChange={(value) => field.onChange(value ?? "none")}
              >
                <SelectTrigger
                  id="bg-anchor"
                  className="mt-1 h-10 w-full rounded-xl bg-secondary text-sm"
                >
                  <SelectValue>
                    {(val: string | null) =>
                      !val || val === "none"
                        ? "Tidak ada (Acak merata semua anggota)"
                        : divisions.find((d) => d.id === val)?.name ?? val
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    Tidak ada (Acak merata semua anggota)
                  </SelectItem>
                  {divisions.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div>
          <label
            htmlFor="bg-brief-dl"
            className="text-xs font-semibold text-foreground"
          >
            Deadline Brief (Opsional)
          </label>
          <input
            id="bg-brief-dl"
            type="date"
            disabled={submitting}
            className={inputCls}
            {...register("batchBriefDeadline")}
          />
        </div>

        <div>
          <label
            htmlFor="bg-content-dl"
            className="text-xs font-semibold text-foreground"
          >
            Deadline Konten (Opsional)
          </label>
          <input
            id="bg-content-dl"
            type="date"
            disabled={submitting}
            className={inputCls}
            {...register("batchContentDeadline")}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="bg-points"
            className="text-xs font-semibold text-foreground"
          >
            Poin Reward per Anggota
          </label>
          <input
            id="bg-points"
            type="number"
            min={5}
            max={50}
            disabled={submitting}
            className={inputCls}
            {...register("pointsReward", { valueAsNumber: true })}
          />
          <FieldError message={errors.pointsReward?.message} />
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
        <input
          type="checkbox"
          disabled={submitting}
          className="h-4 w-4 rounded border-input text-primary"
          {...register("batchIncludeAssigned")}
        />
        <span>
          Sertakan anggota di team aktif lain ({eligibleCount} tersedia)
        </span>
      </label>

      <button
        type="button"
        onClick={onGenerate}
        disabled={submitting || eligibleCount === 0}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-accent px-4 py-2.5 text-xs font-bold text-accent-foreground transition-colors hover:opacity-90 disabled:opacity-50 cursor-pointer"
      >
        {submitting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Shuffle className="h-3.5 w-3.5" />
        )}
        <span>
          {hasPreview
            ? "Acak Ulang Pembagian"
            : `Generate Preview (${eligibleCount} anggota → ${computedTeamCount} team)`}
        </span>
      </button>
    </div>
  );
}
