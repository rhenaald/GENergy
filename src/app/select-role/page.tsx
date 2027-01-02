import { Suspense } from "react";
import { forbidden, redirect } from "next/navigation";
import { SelectRoleView } from "@/features/auth";
import { requireSession } from "@/lib/auth-guard";
import { getRoleLandingPath } from "@/lib/permissions";

async function SelectRoleContent() {
  const session = await requireSession();

  if (session.user.activeRoles.length === 0) {
    forbidden();
  }

  if (session.user.activeRoles.length === 1) {
    redirect(getRoleLandingPath(session.user.activeRoles[0].role));
  }

  return (
    <SelectRoleView
      sessionUser={session.user}
      activePeriodLabel={session.activePeriod?.label ?? null}
    />
  );
}

export default function SelectRolePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-xs font-medium text-muted-foreground">
          Memuat daftar peran aktif...
        </div>
      }
    >
      <SelectRoleContent />
    </Suspense>
  );
}
