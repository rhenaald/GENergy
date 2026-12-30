"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { FieldError } from "@/components/ui/field-error";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDateTimeID } from "@/lib/utils";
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
  onClose: () => void;
}

function ManageRolesContent({
  user,
  divisions,
  onClose,
}: {
  user: ManagedUserDTO;
  divisions: DivisionDTO[];
  onClose: () => void;
}) {
  const grantMutation = useGrantUserRoleMutation();
  const revokeMutation = useRevokeUserRoleMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<GrantRoleInput>({
    resolver: zodResolver(grantRoleSchema),
    defaultValues: {
      userId: user.id,
      role: "ADMIN",
      divisionId: divisions[0]?.id ?? "",
    },
  });

  const selectedRole = useWatch({ control, name: "role" });
  const isBusy = grantMutation.isPending || revokeMutation.isPending;
  const revokingId = revokeMutation.isPending
    ? revokeMutation.variables?.userRoleId ?? null
    : null;

  const onGrant = async (values: GrantRoleInput) => {
    try {
      await grantMutation.mutateAsync({
        userId: user.id,
        role: values.role,
        divisionId: values.role === "SUPER_USER" ? null : values.divisionId,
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
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {errors.root.server.message}
        </div>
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
            {user.activeRoles.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      r.role === "SUPER_USER"
                        ? "destructive"
                        : r.role === "ADMIN"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {r.role}
                  </Badge>
                  <span className="text-xs font-medium text-foreground">
                    {r.divisionName ?? "Global"}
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
            ))}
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
          <div className="space-y-1">
            <Label htmlFor="mr-role" className="text-xs">
              Role
            </Label>
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <Select
                  disabled={isBusy}
                  value={field.value}
                  onValueChange={(value) => field.onChange(value as RoleType)}
                >
                  <SelectTrigger id="mr-role" className="h-9 w-full rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ANGGOTA">ANGGOTA</SelectItem>
                    <SelectItem value="ADMIN">ADMIN</SelectItem>
                    <SelectItem value="SUPER_USER">SUPER_USER</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError message={errors.role?.message} />
          </div>

          {selectedRole !== "SUPER_USER" && (
            <div className="space-y-1">
              <Label htmlFor="mr-div" className="text-xs">
                Cakupan Divisi
              </Label>
              <Controller
                control={control}
                name="divisionId"
                render={({ field }) => (
                  <Select
                    disabled={isBusy}
                    value={field.value ?? ""}
                    onValueChange={(value) => field.onChange(value ?? "")}
                  >
                    <SelectTrigger
                      id="mr-div"
                      aria-invalid={Boolean(errors.divisionId)}
                      className="h-9 w-full rounded-xl"
                    >
                      <SelectValue placeholder="Pilih divisi">
                        {(val: string | null) =>
                          divisions.find((d) => d.id === val)?.name ?? "Pilih divisi"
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
                )}
              />
              <FieldError message={errors.divisionId?.message} />
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={isBusy}
          className="cursor-pointer gap-1.5 rounded-full px-4 text-xs"
        >
          {grantMutation.isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Plus className="size-3.5" />
          )}
          <span>Berikan Role</span>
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
                  {r.role} · {r.divisionName ?? "Global"} ({r.periodLabel})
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
          className="cursor-pointer rounded-full"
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
            Mendukung rangkap jabatan (*scoped multi-role*). Mencabut role
            ADMIN/SUPER_USER otomatis menghapus sesi aktif agar izin langsung
            diperbarui.
          </DialogDescription>
        </DialogHeader>

        {user && (
          <ManageRolesContent
            key={user.id}
            user={user}
            divisions={divisions}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
