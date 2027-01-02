"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "@bprogress/next/app";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SessionUserDTO } from "@/types/shared";
import { LogoutButton } from "../components/LogoutButton";
import { RoleSelectorCard } from "../components/RoleSelectorCard";
import { useSwitchRoleMutation } from "../hooks/use-auth-mutations";

interface SelectRoleViewProps {
  sessionUser: SessionUserDTO;
  activePeriodLabel: string | null;
}

export function SelectRoleView({
  sessionUser,
  activePeriodLabel,
}: SelectRoleViewProps) {
  const router = useRouter();
  const switchRoleMutation = useSwitchRoleMutation();
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);

  const handleSelectRole = async (userRoleId: string) => {
    if (switchRoleMutation.isPending) return;
    setSelectedRoleId(userRoleId);
    try {
      const result = await switchRoleMutation.mutateAsync({ userRoleId });
      router.replace(result.redirectTo);
      router.refresh();
    } catch {
      setSelectedRoleId(null);
    }
  };

  return (
    <main className="light-studio-bg flex min-h-screen items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-3xl space-y-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo-genbi-unsil.png"
              alt="Logo GenBI Universitas Siliwangi"
              width={44}
              height={44}
              className="size-11 object-contain"
            />
            <div>
              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-slate-900">
                Pilih Mode Role Aktif
              </h1>
              <p className="text-xs text-slate-600">
                Akun Anda memiliki lebih dari satu peran. Setiap sesi hanya
                mengaktifkan 1 ruang kerja dalam satu waktu.
              </p>
            </div>
          </div>

          <LogoutButton variant="outline" className="shrink-0 rounded-full px-4" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-xs backdrop-blur">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 font-bold text-primary">
              {sessionUser.avatarInitials}
            </div>
            <div>
              <p className="font-semibold text-slate-900">{sessionUser.name}</p>
              <p className="text-slate-500">
                <span className="font-mono">{sessionUser.username}</span>
                {sessionUser.divisionName ? ` · ${sessionUser.divisionName}` : ""}
              </p>
            </div>
          </div>

          {activePeriodLabel && (
            <Badge variant="secondary" className="gap-1 font-medium">
              <ShieldCheck className="size-3.5" />
              Periode {activePeriodLabel}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {sessionUser.activeRoles.map((roleItem) => (
            <RoleSelectorCard
              key={roleItem.id}
              roleItem={roleItem}
              isCurrent={sessionUser.activeRole?.id === roleItem.id}
              isPending={
                switchRoleMutation.isPending && selectedRoleId === roleItem.id
              }
              disabled={switchRoleMutation.isPending}
              onSelect={handleSelectRole}
            />
          ))}
        </div>

        <p className="text-center text-[11px] text-slate-500">
          Anda dapat berpindah mode role kapan saja dari menu switcher di dalam
          portal.
        </p>
      </div>
    </main>
  );
}
