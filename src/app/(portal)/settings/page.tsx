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
        <div className="py-12 text-center text-xs font-medium text-muted-foreground">
          Memuat pengaturan akun...
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
