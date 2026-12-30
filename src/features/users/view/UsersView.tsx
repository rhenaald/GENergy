"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, History, Plus, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DivisionDTO } from "@/types/shared";
import { toggleUserActiveAction } from "../actions/user.actions";
import { CreateUserModal } from "../components/CreateUserModal";
import { ImportUsersCsvModal } from "../components/ImportUsersCsvModal";
import { ManageRolesModal } from "../components/ManageRolesModal";
import { ResetPasswordModal } from "../components/ResetPasswordModal";
import { UsersTable } from "../components/UsersTable";
import type { ManagedUserDTO } from "../types/users.types";

interface UsersViewProps {
  initialUsers: ManagedUserDTO[];
  divisions: DivisionDTO[];
  currentUserId: string;
}

export function UsersView({
  initialUsers,
  divisions,
  currentUserId,
}: UsersViewProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [roleUserId, setRoleUserId] = useState<string | null>(null);
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialUsers;
    return initialUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.divisionName ?? "").toLowerCase().includes(q)
    );
  }, [initialUsers, search]);

  const roleTarget = initialUsers.find((u) => u.id === roleUserId) ?? null;
  const resetTarget = initialUsers.find((u) => u.id === resetUserId) ?? null;

  const refresh = () => router.refresh();

  const handleToggleActive = async (user: ManagedUserDTO) => {
    setError("");
    setTogglingId(user.id);
    try {
      const res = await toggleUserActiveAction({
        userId: user.id,
        isActive: !user.isActive,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      refresh();
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon-sm"
            nativeButton={false}
            render={<Link href="/portal" aria-label="Kembali ke Portal" />}
            className="rounded-full"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Manajemen Akun &amp; Role
            </h1>
            <p className="text-xs text-muted-foreground">
              Kelola akun anggota, penugasan rangkap jabatan, dan reset password
              (khusus Super User).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/audit" />}
            className="cursor-pointer gap-1.5 rounded-full px-4"
          >
            <History className="size-3.5" />
            <span>Audit Log</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowImport(true)}
            className="cursor-pointer gap-1.5 rounded-full px-4"
          >
            <Upload className="size-3.5" />
            <span>Import CSV</span>
          </Button>
          <Button
            onClick={() => setShowCreate(true)}
            className="cursor-pointer gap-1.5 rounded-full px-4"
          >
            <Plus className="size-3.5" />
            <span>Tambah Akun</span>
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, NPM, email, atau divisi..."
          className="h-9 rounded-full pl-9 text-xs"
        />
      </div>

      <UsersTable
        users={filteredUsers}
        currentUserId={currentUserId}
        togglingId={togglingId}
        onManageRoles={(u) => setRoleUserId(u.id)}
        onResetPassword={(u) => setResetUserId(u.id)}
        onToggleActive={handleToggleActive}
      />

      <CreateUserModal
        open={showCreate}
        divisions={divisions}
        onClose={() => setShowCreate(false)}
        onSuccess={refresh}
      />
      <ImportUsersCsvModal
        open={showImport}
        onClose={() => setShowImport(false)}
        onSuccess={refresh}
      />
      <ManageRolesModal
        user={roleTarget}
        divisions={divisions}
        onClose={() => setRoleUserId(null)}
        onSuccess={refresh}
      />
      <ResetPasswordModal
        user={resetTarget}
        onClose={() => setResetUserId(null)}
        onSuccess={refresh}
      />
    </div>
  );
}
