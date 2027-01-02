"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  AlertTriangle,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ROLE_META,
  ROLE_TYPES,
  formatRoleScopeLabel,
  roleRequiresDivision,
} from "@/lib/permissions";
import { cn, formatDateTimeID } from "@/lib/utils";
import type { DivisionDTO, RoleType } from "@/types/shared";
import {
  useGrantUserRoleMutation,
  useRevokeUserRoleMutation,
} from "../hooks/use-user-mutations";
import { grantRoleSchema, type GrantRoleInput } from "../schemas/user.schema";
import type { ManagedUserDTO } from "../types/users.types";

interface ManageRolesModalProps {
  user: ManagedUserDTO | null;
  divisions: DivisionDTO[];
  activeKetua: { userId: string; name: string } | null;
  onClose: () => void;
}

function ManageRolesContent({
  user,
  divisions,
  activeKetua,
  onClose,
}: {
  user: ManagedUserDTO;
  divisions: DivisionDTO[];
  activeKetua: { userId: string; name: string } | null;
  onClose: () => void;
}) {
  const grantMutation = useGrantUserRoleMutation();
  const revokeMutation = useRevokeUserRoleMutation();

  const {
    control,
    handleSubmit,
    setError,
    trigger,
    formState: { errors },
  } = useForm<GrantRoleInput>({
    resolver: zodResolver(grantRoleSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      userId: user.id,
      role: "KEPALA_BIDANG",
      divisionId: divisions[0]?.id ?? "",
    },
  });

  const selectedRole = useWatch({ control, name: "role" });
  const needsDivision = roleRequiresDivision(selectedRole);
  const willReassignKetua =
    selectedRole === "KETUA" &&
    activeKetua !== null &&
    activeKetua.userId !== user.id;
  const isBusy = grantMutation.isPending || revokeMutation.isPending;
  const revokingId = revokeMutation.isPending
    ? revokeMutation.variables?.userRoleId ?? null
    : null;

  const onGrant = async (values: GrantRoleInput) => {
    try {
      await grantMutation.mutateAsync({
        userId: user.id,
        role: values.role,
        divisionId: roleRequiresDivision(values.role) ? values.divisionId : null,
      });
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error && err.message.trim().length > 0
            ? err.message
            : "Gagal menambahkan role.",
      });
    }
  };

  const handleRevoke = async (userRoleId: string) => {
    try {
      await revokeMutation.mutateAsync({ userRoleId });
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error && err.message.trim().length > 0
            ? err.message
            : "Gagal mencabut role.",
      });
    }
  };

  return (
    <div className="space-y-4">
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

      <div className="space-y-2">
        <p className="text-xs font-semibold text-foreground">
          Role Aktif ({user.activeRoles.length})
        </p>
        {user.activeRoles.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Belum ada role aktif pada periode berjalan.
          </p>
        ) : (
          <div className="space-y-1.5">
            {user.activeRoles.map((r) => {
              const meta = ROLE_META[r.role];
              return (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className={cn("border font-medium", meta.badgeClassName)}
                    >
                      {meta.shortLabel}
                    </Badge>
                    <span className="text-xs font-medium text-foreground">
                      {formatRoleScopeLabel(r)}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      ({r.periodLabel})
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isBusy}
                    onClick={() => void handleRevoke(r.id)}
                    className="cursor-pointer gap-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    {revokingId === r.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                    <span>Cabut</span>
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit(onGrant)}
        noValidate
        className="space-y-3 rounded-xl border border-border p-3.5"
      >
        <p className="text-xs font-semibold text-foreground">Tambah Role Baru</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Controller
            control={control}
            name="role"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="mr-role" className="text-xs">
                  Role
                </FieldLabel>
                <Select
                  disabled={isBusy}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value as RoleType);
                    field.onBlur();
                    void trigger("divisionId");
                  }}
                >
                  <SelectTrigger
                    id="mr-role"
                    className="h-9 w-full rounded-xl bg-card"
                  >
                    <SelectValue placeholder="Pilih role">
                      {(val: string | null) =>
                        val && val in ROLE_META
                          ? ROLE_META[val as RoleType].label
                          : "Pilih role"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_TYPES.map((roleType) => (
                      <SelectItem key={roleType} value={roleType}>
                        {ROLE_META[roleType].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {needsDivision ? (
            <Controller
              control={control}
              name="divisionId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="mr-div" className="text-xs">
                    Cakupan Divisi
                  </FieldLabel>
                  <Select
                    disabled={isBusy}
                    value={field.value ?? ""}
                    onValueChange={(value) => {
                      field.onChange(value ?? "");
                      field.onBlur();
                    }}
                  >
                    <SelectTrigger
                      id="mr-div"
                      aria-invalid={fieldState.invalid}
                      className="h-9 w-full rounded-xl bg-card"
                    >
                      <SelectValue placeholder="Pilih divisi">
                        {(val: string | null) =>
                          divisions.find((d) => d.id === val)?.name ??
                          "Pilih divisi"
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
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          ) : (
            <div className="flex flex-col justify-end pb-1">
              <p className="text-[11px] font-medium text-muted-foreground">
                Cakupan otomatis:{" "}
                <span className="font-semibold text-foreground">Global</span>
              </p>
            </div>
          )}
        </div>

        {willReassignKetua && (
          <Alert className="rounded-xl border-amber-300 bg-amber-50 px-3 py-2 text-amber-900">
            <AlertTriangle className="text-amber-700" />
            <AlertDescription className="text-[11px] leading-relaxed text-amber-900">
              Saat ini role <strong>Ketua Organisasi</strong> dipegang oleh{" "}
              <strong>{activeKetua.name}</strong>. Memberikan role ini akan
              otomatis mencabut jabatan Ketua sebelumnya dan me-reset sesi aktif
              terkait (tercatat di Audit Log sebagai{" "}
              <code className="font-mono">KETUA_REASSIGNED</code>).
            </AlertDescription>
          </Alert>
        )}

        <Button
          type="submit"
          disabled={isBusy}
          className="h-9 cursor-pointer gap-1.5 rounded-full px-4 text-xs"
        >
          {grantMutation.isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Plus className="size-3.5" />
          )}
          <span>{willReassignKetua ? "Reassign Ketua" : "Berikan Role"}</span>
        </Button>
      </form>

      {user.revokedRoles.length > 0 && (
        <div className="space-y-1.5 border-t border-border pt-3">
          <p className="text-xs font-semibold text-muted-foreground">
            Riwayat Role Dicabut ({user.revokedRoles.length})
          </p>
          <div className="max-h-32 space-y-1 overflow-y-auto pr-1">
            {user.revokedRoles.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between text-[11px] text-muted-foreground"
              >
                <span>
                  {ROLE_META[r.role].shortLabel} · {formatRoleScopeLabel(r)} (
                  {r.periodLabel})
                </span>
                <span>
                  Dicabut {r.revokedAt ? formatDateTimeID(r.revokedAt) : "-"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={onClose}
          className="h-9 cursor-pointer rounded-full px-4"
        >
          Tutup
        </Button>
      </DialogFooter>
    </div>
  );
}

export function ManageRolesModal({
  user,
  divisions,
  activeKetua,
  onClose,
}: ManageRolesModalProps) {
  return (
    <Dialog open={Boolean(user)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            Kelola Role — {user?.name}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Mendukung rangkap jabatan 5-role ter-scope. Setiap sesi hanya
            mengaktifkan 1 role. Mencabut role langsung me-reset sesi yang
            memakainya.
          </DialogDescription>
        </DialogHeader>

        {user && (
          <ManageRolesContent
            key={user.id}
            user={user}
            divisions={divisions}
            activeKetua={activeKetua}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
