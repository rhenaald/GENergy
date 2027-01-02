"use client";

import { KeyRound, ShieldCheck, UserCheck, UserX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLE_META, formatRoleScopeLabel } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { ManagedUserDTO } from "../types/users.types";

interface UsersTableProps {
  users: ManagedUserDTO[];
  currentUserId: string;
  togglingId: string | null;
  onManageRoles: (user: ManagedUserDTO) => void;
  onResetPassword: (user: ManagedUserDTO) => void;
  onToggleActive: (user: ManagedUserDTO) => void;
}

export function UsersTable({
  users,
  currentUserId,
  togglingId,
  onManageRoles,
  onResetPassword,
  onToggleActive,
}: UsersTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Anggota</TableHead>
            <TableHead>Divisi &amp; Prodi</TableHead>
            <TableHead>Role Aktif</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="py-10 text-center text-xs text-muted-foreground"
              >
                Belum ada akun anggota yang sesuai pencarian.
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => {
              const isSelf = user.id === currentUserId;
              return (
                <TableRow key={user.id}>
                  <TableCell>
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {user.username} · {user.email}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-medium text-foreground">
                      {user.divisionName ?? "-"}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {user.prodi ?? "-"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {user.activeRoles.length === 0 ? (
                        <Badge variant="outline">Tanpa role</Badge>
                      ) : (
                        user.activeRoles.map((r) => {
                          const meta = ROLE_META[r.role];
                          return (
                            <Badge
                              key={r.id}
                              variant="outline"
                              className={cn(
                                "border font-medium",
                                meta.badgeClassName
                              )}
                            >
                              {meta.shortLabel}
                              {r.divisionName
                                ? ` · ${r.divisionName}`
                                : ` · ${formatRoleScopeLabel(r)}`}
                            </Badge>
                          );
                        })
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 items-start">
                      <Badge variant={user.isActive ? "secondary" : "outline"}>
                        {user.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                      {user.mustChangePassword && (
                        <span className="text-[10px] font-medium text-amber-700">
                          Wajib ganti PW
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onManageRoles(user)}
                        className="cursor-pointer gap-1 rounded-full"
                      >
                        <ShieldCheck className="size-3" />
                        <span>Role</span>
                      </Button>

                      {!isSelf && (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onResetPassword(user)}
                            className="cursor-pointer gap-1 rounded-full"
                          >
                            <KeyRound className="size-3" />
                            <span>Reset</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={togglingId === user.id}
                            onClick={() => onToggleActive(user)}
                            className="cursor-pointer gap-1 rounded-full"
                          >
                            {user.isActive ? (
                              <>
                                <UserX className="size-3 text-destructive" />
                                <span className="text-destructive">
                                  Nonaktifkan
                                </span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="size-3 text-emerald-700" />
                                <span className="text-emerald-700">Aktifkan</span>
                              </>
                            )}
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
