"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTimeID } from "@/lib/utils";
import type { AuditLogDTO } from "../types/users.types";

interface AuditLogTableProps {
  logs: AuditLogDTO[];
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Waktu</TableHead>
            <TableHead>Aksi</TableHead>
            <TableHead>Pelaku</TableHead>
            <TableHead>Entitas</TableHead>
            <TableHead>Detail</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="py-10 text-center text-xs text-muted-foreground"
              >
                Belum ada catatan audit log.
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                  {formatDateTimeID(log.createdAt)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      log.action.includes("FAILED") ||
                      log.action.includes("REVOKED") ||
                      log.action.includes("DEACTIVATED")
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {log.action}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs">
                  {log.actorName ? (
                    <span>
                      {log.actorName}{" "}
                      <span className="font-mono text-[11px] text-muted-foreground">
                        ({log.actorUsername ?? "-"})
                      </span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Sistem</span>
                  )}
                </TableCell>
                <TableCell className="font-mono text-[11px] text-muted-foreground">
                  {log.entityType}:{log.entityId.slice(0, 10)}
                </TableCell>
                <TableCell className="max-w-xs truncate font-mono text-[11px] text-muted-foreground">
                  {log.metadata ? JSON.stringify(log.metadata) : "-"}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
