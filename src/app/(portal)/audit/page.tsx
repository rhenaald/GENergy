import { Suspense } from "react";
import { AuditView } from "@/features/users";
import { listAuditLogs } from "@/features/users/server";
import { requireActivePermission } from "@/lib/auth-guard";

async function AuditContent() {
  await requireActivePermission("audit:view");
  const logs = await listAuditLogs({ limit: 200 });
  return <AuditView logs={logs} />;
}

export default function AuditPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-xs font-medium text-muted-foreground">
          Memuat audit log...
        </div>
      }
    >
      <AuditContent />
    </Suspense>
  );
}
