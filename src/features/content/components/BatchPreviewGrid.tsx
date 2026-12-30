"use client";

import { Sparkles } from "lucide-react";
import type { FieldArrayWithId, FieldErrors, UseFormRegister } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { cn } from "@/lib/utils";
import type { User } from "@/types/genbi";
import type { BatchGeneratorFormInput } from "../schemas/content.schema";

interface BatchPreviewGridProps {
  fields: FieldArrayWithId<BatchGeneratorFormInput, "previewBuckets", "id">[];
  register: UseFormRegister<BatchGeneratorFormInput>;
  errors: FieldErrors<BatchGeneratorFormInput>;
  users: User[];
  anchorDivision: string;
}

export function BatchPreviewGrid({
  fields,
  register,
  errors,
  users,
  anchorDivision,
}: BatchPreviewGridProps) {
  if (fields.length === 0) {
    return (
      <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-secondary p-6 text-center">
        <Sparkles className="h-7 w-7 text-muted-foreground/50" />
        <p className="mt-2 text-xs font-bold text-foreground">
          Preview Pembagian Team
        </p>
        <p className="mt-1 max-w-xs text-[11px] text-muted-foreground">
          Atur jumlah team atau target anggota di sebelah kiri, lalu klik
          &ldquo;Generate Preview&rdquo; untuk melihat hasil pembagian.
        </p>
      </div>
    );
  }

  return (
    <div className="grid max-h-[380px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
      {fields.map((bucket, idx) => {
        const anchorCount =
          anchorDivision !== "none"
            ? bucket.memberIds.filter(
                (id) =>
                  users.find((u) => u.id === id)?.divisionId === anchorDivision
              ).length
            : 0;
        const nameError = errors.previewBuckets?.[idx]?.teamName?.message;

        return (
          <div
            key={bucket.id}
            className="rounded-2xl border border-border bg-secondary p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <input
                  aria-label={`Nama team ${idx + 1}`}
                  aria-invalid={Boolean(nameError)}
                  {...register(`previewBuckets.${idx}.teamName`)}
                  className={cn(
                    "w-full max-w-32 rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-xs font-bold text-primary focus:border-input focus:bg-card focus:outline-none",
                    nameError && "border-destructive"
                  )}
                />
                <FieldError message={nameError} />
              </div>

              <div className="flex shrink-0 items-center gap-1 text-[10px] font-semibold">
                {anchorDivision !== "none" && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">
                    {anchorCount} Anchor
                  </span>
                )}
                <span className="rounded-full bg-muted px-2 py-0.5 text-foreground">
                  {bucket.memberIds.length} org
                </span>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap gap-1">
              {bucket.memberIds.length === 0 ? (
                <span className="text-[11px] italic text-muted-foreground">
                  Tidak ada anggota tersisa
                </span>
              ) : (
                bucket.memberIds.map((uid) => {
                  const u = users.find((usr) => usr.id === uid);
                  if (!u) return null;
                  const isAnchor =
                    anchorDivision !== "none" &&
                    u.divisionId === anchorDivision;
                  return (
                    <span
                      key={uid}
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                        isAnchor
                          ? "border-primary/30 bg-accent font-semibold text-accent-foreground"
                          : "border-border bg-card text-foreground"
                      )}
                    >
                      {u.fullName}
                    </span>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
