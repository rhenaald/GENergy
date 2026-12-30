import { Suspense } from "react";
import { SettingsView } from "@/features/auth";
import { requireSession } from "@/lib/auth-guard";

async function SettingsContent() {
  const session = await requireSession({ allowPasswordChange: true });
  return (
    <SettingsView
      sessionUser={session.user}
      activePeriodLabel={session.activePeriod?.label ?? null}
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-xs font-medium text-slate-500">
          Memuat pengaturan akun...
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
