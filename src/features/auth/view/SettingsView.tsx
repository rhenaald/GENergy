"use client";

import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {!sessionUser.mustChangePassword && (
            <Button
              variant="outline"
              size="icon-sm"
              nativeButton={false}
              render={<Link href="/portal" aria-label="Kembali ke Portal" />}
              className="rounded-full"
            >
              <ArrowLeft className="size-4" />
            </Button>
          )}
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Pengaturan Akun
            </h1>
            <p className="text-xs text-muted-foreground">
              Kelola keamanan password dan lihat peran aktif Anda
              {activePeriodLabel ? ` pada periode ${activePeriodLabel}` : ""}.
            </p>
          </div>
        </div>

        <LogoutButton variant="outline" className="rounded-full px-4" />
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
                sessionUser.activeRoles.map((role) => (
                  <Badge
                    key={role.id}
                    variant={
                      role.role === "SUPER_USER"
                        ? "destructive"
                        : role.role === "ADMIN"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {role.role}
                    {role.divisionName ? ` · ${role.divisionName}` : " · Global"}
                  </Badge>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {!sessionUser.mustChangePassword && (
        <EditProfileForm sessionUser={sessionUser} />
      )}

      <ChangePasswordForm mustChangePassword={sessionUser.mustChangePassword} />
    </div>
  );
}
