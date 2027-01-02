"use client";

import { Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROLE_META, formatRoleScopeLabel } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { SessionUserDTO } from "@/types/shared";
import { ChangePasswordForm } from "../components/ChangePasswordForm";
import { EditProfileForm } from "../components/EditProfileForm";
import { LogoutButton } from "../components/LogoutButton";

interface SettingsViewProps {
  sessionUser: SessionUserDTO;
  activePeriodLabel: string | null;
}

export function SettingsView({
  sessionUser,
  activePeriodLabel,
}: SettingsViewProps) {
  const isForcedChange = sessionUser.mustChangePassword;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Pengaturan Akun
          </h1>
          <p className="text-xs text-muted-foreground">
            Kelola keamanan password dan lihat peran aktif Anda
            {activePeriodLabel ? ` pada periode ${activePeriodLabel}` : ""}.
          </p>
        </div>

        {isForcedChange && (
          <LogoutButton variant="outline" className="rounded-full px-4" />
        )}
      </div>

      <Card className="rounded-2xl border-border/80">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-bold">
            <Shield className="size-4 text-primary" />
            <span>Identitas &amp; Peran Aktif</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-muted-foreground">Nama Lengkap</p>
              <p className="font-semibold text-foreground">{sessionUser.name}</p>
            </div>
            <div>
              <p className="text-muted-foreground">NPM</p>
              <p className="font-mono font-semibold text-foreground">
                {sessionUser.username}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-medium text-foreground">{sessionUser.email}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Divisi Utama</p>
              <p className="font-medium text-foreground">
                {sessionUser.divisionName ?? "Umum"}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <p className="mb-2 text-muted-foreground">Role Aktif</p>
            <div className="flex flex-wrap gap-1.5">
              {sessionUser.activeRoles.length === 0 ? (
                <Badge variant="outline">Belum ada role aktif</Badge>
              ) : (
                sessionUser.activeRoles.map((role) => {
                  const meta = ROLE_META[role.role];
                  const isCurrent = sessionUser.activeRole?.id === role.id;
                  return (
                    <Badge
                      key={role.id}
                      variant="outline"
                      className={cn(
                        "border font-medium",
                        meta.badgeClassName,
                        isCurrent && "ring-2 ring-primary/30"
                      )}
                    >
                      {meta.shortLabel} · {formatRoleScopeLabel(role)}
                      {isCurrent ? " (Aktif)" : ""}
                    </Badge>
                  );
                })
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {!isForcedChange && <EditProfileForm sessionUser={sessionUser} />}

      <ChangePasswordForm mustChangePassword={isForcedChange} />
    </div>
  );
}
