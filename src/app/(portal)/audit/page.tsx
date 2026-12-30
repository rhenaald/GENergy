import { Suspense } from "react";
import { AuditView } from "@/features/users";
import { listAuditLogs } from "@/features/users/server";
import { requireSuperUser } from "@/lib/auth-guard";

async function AuditContent() {
  await requireSuperUser();
  const logs = await listAuditLogs({ limit: 200 });
  return <AuditView logs={logs} />;
}

export default function AuditPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-xs font-medium text-slate-500">
          Memuat audit log...
        </div>
      }
    >
      <AuditContent />
    </Suspense>
  );
}
