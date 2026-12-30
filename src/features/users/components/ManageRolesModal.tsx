"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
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
  grantUserRoleAction,
  revokeUserRoleAction,
} from "../actions/role.actions";
import type { ManagedUserDTO } from "../types/users.types";

interface ManageRolesModalProps {
  user: ManagedUserDTO | null;
  divisions: DivisionDTO[];
  onClose: () => void;
  onSuccess: () => void;
}

export function ManageRolesModal({
  user,
  divisions,
  onClose,
  onSuccess,
}: ManageRolesModalProps) {
  const [role, setRole] = useState<RoleType>("ADMIN");
  const [divisionId, setDivisionId] = useState(divisions[0]?.id ?? "");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleGrant = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    setError("");
    setBusyId("grant");
    try {
      const res = await grantUserRoleAction({
        userId: user.id,
        role,
        divisionId: role === "SUPER_USER" ? null : divisionId,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onSuccess();
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async (userRoleId: string) => {
    setError("");
    setBusyId(userRoleId);
    try {
      const res = await revokeUserRoleAction({ userRoleId });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onSuccess();
    } finally {
      setBusyId(null);
    }
  };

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
          <div className="space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                {error}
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
                        disabled={busyId !== null}
                        onClick={() => handleRevoke(r.id)}
                        className="cursor-pointer gap-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        {busyId === r.id ? (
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
              onSubmit={handleGrant}
              className="space-y-3 rounded-xl border border-border p-3.5"
            >
              <p className="text-xs font-semibold text-foreground">
                Tambah Role Baru
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="mr-role" className="text-xs">
                    Role
                  </Label>
                  <Select
                    value={role}
                    onValueChange={(value) => setRole(value as RoleType)}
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
                </div>

                {role !== "SUPER_USER" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="mr-div" className="text-xs">
                      Cakupan Divisi
                    </Label>
                    <Select
                      value={divisionId}
                      onValueChange={(value) => setDivisionId(value ?? "")}
                    >
                      <SelectTrigger
                        id="mr-div"
                        className="h-9 w-full rounded-xl"
                      >
                        <SelectValue placeholder="Pilih divisi" />
                      </SelectTrigger>
                      <SelectContent>
                        {divisions.map((d) => (
                          <SelectItem key={d.id} value={d.id}>
                            {d.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <Button
                type="submit"
                disabled={busyId !== null}
                className="cursor-pointer gap-1.5 rounded-full px-4 text-xs"
              >
                {busyId === "grant" ? (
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
                onClick={onClose}
                className="cursor-pointer rounded-full"
              >
                Tutup
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
