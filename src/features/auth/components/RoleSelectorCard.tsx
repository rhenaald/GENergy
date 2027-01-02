"use client";

import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ROLE_META, formatRoleScopeLabel } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { UserRoleDTO } from "@/types/shared";

interface RoleSelectorCardProps {
  roleItem: UserRoleDTO;
  isCurrent: boolean;
  isPending: boolean;
  disabled: boolean;
  onSelect: (userRoleId: string) => void;
}

export function RoleSelectorCard({
  roleItem,
  isCurrent,
  isPending,
  disabled,
  onSelect,
}: RoleSelectorCardProps) {
  const meta = ROLE_META[roleItem.role];
  const scopeLabel = formatRoleScopeLabel(roleItem);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(roleItem.id)}
      className={cn(
        "group relative flex w-full cursor-pointer flex-col justify-between rounded-2xl border bg-white p-5 text-left transition-all",
        "hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0",
        isCurrent
          ? "border-primary/50 bg-primary/[0.03] ring-1 ring-primary/20"
          : "border-slate-200/90"
      )}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <Badge
            variant="outline"
            className={cn("border font-semibold", meta.badgeClassName)}
          >
            {meta.shortLabel}
          </Badge>
          {isCurrent && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
              <CheckCircle2 className="size-3.5" />
              Aktif
            </span>
          )}
        </div>

        <div>
          <h2 className="font-heading text-base font-bold text-slate-900">
            {meta.label}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Cakupan:{" "}
            <span className="font-semibold text-slate-700">{scopeLabel}</span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-primary">
        <span>
          {isPending
            ? "Membuka ruang kerja..."
            : isCurrent
              ? "Lanjutkan dengan role ini"
              : "Masuk sebagai role ini"}
        </span>
        {isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        )}
      </div>
    </button>
  );
}
