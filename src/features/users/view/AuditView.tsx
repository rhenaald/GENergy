"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AuditLogTable } from "../components/AuditLogTable";
import type { AuditLogDTO } from "../types/users.types";

const ACTION_FILTERS = [
  "ALL",
  "LOGIN_FAILED",
  "USER_CREATED",
  "USER_UPDATED",
  "PROFILE_UPDATED",
  "USER_IMPORTED",
  "USER_ACTIVATED",
  "USER_DEACTIVATED",
  "PASSWORD_CHANGED",
  "PASSWORD_RESET",
  "ROLE_GRANTED",
  "ROLE_REVOKED",
] as const;

interface AuditViewProps {
  logs: AuditLogDTO[];
}

export function AuditView({ logs }: AuditViewProps) {
  const [actionFilter, setActionFilter] = useState<string>("ALL");

  const filteredLogs = useMemo(
    () =>
      actionFilter === "ALL"
        ? logs
        : logs.filter((log) => log.action === actionFilter),
    [logs, actionFilter]
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon-sm"
            nativeButton={false}
            render={<Link href="/users" aria-label="Kembali ke Manajemen Akun" />}
            className="rounded-full"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Audit Log Autentikasi &amp; Role
            </h1>
            <p className="text-xs text-muted-foreground">
              Rekam jejak read-only perubahan akun, role, password, dan
              kegagalan login.
            </p>
          </div>
        </div>

        <Select
          value={actionFilter}
          onValueChange={(value) => setActionFilter(value ?? "ALL")}
        >
          <SelectTrigger className="h-9 w-48 rounded-full text-xs">
            <SelectValue placeholder="Filter aksi" />
          </SelectTrigger>
          <SelectContent>
            {ACTION_FILTERS.map((action) => (
              <SelectItem key={action} value={action}>
                {action === "ALL" ? "Semua Aksi" : action}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <AuditLogTable logs={filteredLogs} />
    </div>
  );
}
