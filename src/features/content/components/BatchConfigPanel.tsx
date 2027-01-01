"use client";

import { Loader2, Shuffle } from "lucide-react";
import { Controller, type Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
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
import type { Division } from "@/types/genbi";
import type { BatchGeneratorFormInput } from "../schemas/content.schema";
import type { BatchMode, BatchNaming } from "../types/content.types";

interface BatchConfigPanelProps {
  control: Control<BatchGeneratorFormInput>;
  divisions: Division[];
  batchMode: BatchMode;
  eligibleCount: number;
  computedTeamCount: number;
  hasPreview: boolean;
  submitting: boolean;
  onGenerate: () => void;
}

export function BatchConfigPanel({
  control,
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
          <Controller
            control={control}
            name="batchMode"
            render={({ field }) => (
              <Field>
                <FieldLabel className="text-xs font-semibold">
                  Mode Pembagian
                </FieldLabel>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-muted p-1">
                  <Button
                    type="button"
                    variant={field.value === "team_count" ? "secondary" : "ghost"}
                    disabled={submitting}
                    onClick={() => field.onChange("team_count")}
                    className={
                      field.value === "team_count"
                        ? "h-8 cursor-pointer rounded-lg bg-card text-xs font-semibold text-primary shadow-2xs hover:bg-card"
                        : "h-8 cursor-pointer rounded-lg text-xs font-semibold text-muted-foreground"
                    }
                  >
                    Berdasarkan Jumlah Team
                  </Button>
                  <Button
                    type="button"
                    variant={field.value === "per_team" ? "secondary" : "ghost"}
                    disabled={submitting}
                    onClick={() => field.onChange("per_team")}
                    className={
                      field.value === "per_team"
                        ? "h-8 cursor-pointer rounded-lg bg-card text-xs font-semibold text-primary shadow-2xs hover:bg-card"
                        : "h-8 cursor-pointer rounded-lg text-xs font-semibold text-muted-foreground"
                    }
                  >
                    Berdasarkan Orang / Team
                  </Button>
                </div>
              </Field>
            )}
          />
        </div>

        <Controller
          control={control}
          name={
            batchMode === "team_count"
              ? "batchTeamCount"
              : "batchMembersPerTeam"
          }
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="bg-count" className="text-xs font-semibold">
                {batchMode === "team_count"
                  ? "Jumlah Team"
                  : "Target Orang per Team"}
              </FieldLabel>
              <Input
                id="bg-count"
                type="number"
                min={1}
                max={batchMode === "team_count" ? 50 : 100}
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
              <FieldDescription className="text-[10px] font-medium">
                Estimasi: {eligibleCount} anggota &rarr;{" "}
                <strong className="text-primary">
                  {computedTeamCount} team
                </strong>{" "}
                (~{Math.max(1, Math.round(eligibleCount / computedTeamCount))}{" "}
                orang/team)
              </FieldDescription>
            </Field>
          )}
        />

        <Field>
          <FieldLabel htmlFor="bg-prefix" className="text-xs font-semibold">
            Format Nama Team
          </FieldLabel>
          <div className="flex gap-1.5">
            <Controller
              control={control}
              name="batchPrefix"
              render={({ field, fieldState }) => (
                <div className="min-w-0 flex-1 space-y-1">
                  <Input
                    {...field}
                    id="bg-prefix"
                    disabled={submitting}
                    aria-invalid={fieldState.invalid}
                    placeholder="Team"
                    className="h-10 rounded-xl bg-secondary text-sm"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </div>
              )}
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
                  <SelectTrigger className="h-10 w-20 rounded-xl bg-secondary text-xs font-semibold">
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
        </Field>

        <div className="sm:col-span-2">
          <Controller
            control={control}
            name="batchAnchorDivision"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="bg-anchor" className="text-xs font-semibold">
                  Divisi Anchor (Dibagi Rata Duluan ke Setiap Team)
                </FieldLabel>
                <Select
                  disabled={submitting}
                  value={field.value}
                  onValueChange={(value) => field.onChange(value ?? "none")}
                >
                  <SelectTrigger
                    id="bg-anchor"
                    className="h-10 w-full rounded-xl bg-secondary text-sm"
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
              </Field>
            )}
          />
        </div>

        <Controller
          control={control}
          name="batchBriefDeadline"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="bg-brief-dl" className="text-xs font-semibold">
                Deadline Brief (Opsional)
              </FieldLabel>
              <Input
                {...field}
                id="bg-brief-dl"
                type="date"
                disabled={submitting}
                className="h-10 rounded-xl bg-secondary text-sm"
              />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="batchContentDeadline"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="bg-content-dl" className="text-xs font-semibold">
                Deadline Konten (Opsional)
              </FieldLabel>
              <Input
                {...field}
                id="bg-content-dl"
                type="date"
                disabled={submitting}
                className="h-10 rounded-xl bg-secondary text-sm"
              />
            </Field>
          )}
        />

        <div className="sm:col-span-2">
          <Controller
            control={control}
            name="pointsReward"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="bg-points" className="text-xs font-semibold">
                  Poin Reward per Anggota
                </FieldLabel>
                <Input
                  id="bg-points"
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
                      e.target.value === "" ? Number.NaN : e.target.valueAsNumber
                    )
                  }
                  className="h-10 rounded-xl bg-secondary text-sm"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>
      </div>

      <Controller
        control={control}
        name="batchIncludeAssigned"
        render={({ field }) => (
          <Field orientation="horizontal">
            <Checkbox
              id="bg-include-assigned"
              disabled={submitting}
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(Boolean(checked))}
            />
            <FieldLabel
              htmlFor="bg-include-assigned"
              className="cursor-pointer text-xs font-normal text-muted-foreground"
            >
              Sertakan anggota di team aktif lain ({eligibleCount} tersedia)
            </FieldLabel>
          </Field>
        )}
      />

      <Button
        type="button"
        variant="secondary"
        onClick={onGenerate}
        disabled={submitting || eligibleCount === 0}
        className="h-10 w-full cursor-pointer gap-2 rounded-2xl border border-primary/30 bg-accent text-xs font-bold text-accent-foreground hover:bg-accent/80"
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
      </Button>
    </div>
  );
}
