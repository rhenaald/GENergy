"use client";

import { RotateCcw, ShieldCheck } from "lucide-react";
import type { Role, User } from "@/types/genbi";

interface SuperUserRoleControlProps {
  users: User[];
  currentUserId: string;
  onUpdateRole: (userId: string, role: Role) => void;
  onResetDemo: () => void;
}

export function SuperUserRoleControl({
  users,
  currentUserId,
  onUpdateRole,
  onResetDemo,
}: SuperUserRoleControlProps) {
  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#00338D]" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Kontrol Super User
            </h2>
            <p className="text-xs text-slate-500">
              Kelola role anggota menjadi Admin / Kepala Bidang atau reset data
              demo.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo</span>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {users.map((u) => (
          <div
            key={u.id}
            className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-[#FAFAF8] px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">
                {u.fullName}
              </p>
              <p className="text-[11px] text-slate-500">{u.nim}</p>
            </div>
            <select
              value={u.role}
              disabled={u.id === currentUserId}
              onChange={(e) => onUpdateRole(u.id, e.target.value as Role)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 disabled:opacity-60"
            >
              <option value="super_user">Super User</option>
              <option value="admin">Admin / Kabid</option>
              <option value="anggota">Anggota</option>
            </select>
          </div>
        ))}
      </div>
    </section>
  );
}
